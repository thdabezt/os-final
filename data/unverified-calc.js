import { bi, explainDisk, explainPages, explainSchedule, explainTimes, formatNumber, scheduleCPU, solveDiskScheduling, solvePageReplacement, totalLine } from '../solvers.js';
import { between, pick, randomDisk, randomRefs, retry, shuffled, worthScheduling } from './exercises.js';

const one = (right, options, rest) => ({ options, answer: options.indexOf(right), ...rest });
const fill = (right, wrong) => [right, ...[...new Set(wrong)].filter(w => w !== right).slice(0, 3)];
const near = (rand, value, step) => shuffled(rand, [-2, -1, 1, 2, 3]).map(k => value + k * step).filter(x => x > 0);
const some = answer => answer.length > 0 && answer.length < 4;
const processes = pairs => pairs.map(([arrival, burst], i) => ({ id: `P${i + 1}`, arrival, burst }));

const RULES = {
  srtf: bi('shortest remaining time first (SRTF). Thời gian còn lại bằng nhau thì chọn tiến trình đến trước', 'shortest remaining time first (SRTF). If the time left is equal, pick the process that arrived first'),
  rr: bi('round robin (RR). Tiến trình vừa hết quantum vào hàng đợi trước tiến trình đến đúng lúc đó', 'round robin (RR). A process whose quantum just ended joins the queue before one arriving at that same moment'),
};

const slices = res => res.segments.filter(s => s.id !== 'idle').flatMap(s => Array.from({ length: Math.ceil((s.end - s.start) / res.quantum) }, () => s.id)).join(', ');

const ASKS = {
  turnaround: (res, id) => {
    const m = res.metrics.find(x => x.id === id);
    return { text: bi(`Turnaround time của ${id}?`, `What is the turnaround time of ${id}?`), value: String(m.turnaround), steps: [`TAT(${id}) = CT − AT = ${m.completion} − ${m.arrival} = ${m.turnaround}.`] };
  },
  completion: (res, id) => {
    const m = res.metrics.find(x => x.id === id);
    return { text: bi(`Completion time của ${id} là bao nhiêu?`, `What is the completion time of ${id}?`), value: String(m.completion), steps: [bi(`Đoạn cuối cùng của ${id} kết thúc tại ${m.completion} ⇒ CT(${id}) = ${m.completion}.`, `The last segment of ${id} ends at ${m.completion} ⇒ CT(${id}) = ${m.completion}.`)] };
  },
  averageTurnaround: res => ({
    text: bi('Turnaround time trung bình là bao nhiêu?', 'What is the average turnaround time?'),
    value: formatNumber(res.averages.turnaround),
    steps: [...explainTimes(res), `ATAT = (${res.metrics.map(m => m.turnaround).join(' + ')}) / ${res.metrics.length} = ${formatNumber(res.averages.turnaround)}.`],
  }),
  totalWaiting: res => ({ text: bi('Tổng waiting time?', 'What is the total waiting time?'), value: String(res.totals.waiting), steps: [...explainTimes(res), totalLine('Total WT', res, 'waiting')] }),
  order: res => ({ text: bi('Thứ tự chạy các tiến trình là gì?', 'In what order do the processes run?'), value: slices(res), steps: [bi(`Ghi mỗi lượt chạy một lần: ${slices(res)}.`, `Write each turn once: ${slices(res)}.`)] }),
};

function cpu({ algorithm, quantum, list, ask, target }, options) {
  const jobs = processes(list);
  const res = scheduleCPU(jobs, { algorithm, quantum });
  const { text, value, steps } = ASKS[ask](res, target);
  const listed = jobs.map(p => `${p.id}(${p.arrival},${p.burst})`).join(', ');
  const q = quantum ? ` Quantum = ${quantum}.` : '';
  return one(value, typeof options === 'function' ? fill(value, options(res, value)) : options, {
    prompt: bi(`Giả sử hệ thống dùng lập lịch CPU với thuật toán ${RULES[algorithm].vi}. Thông tin tiến trình (thời điểm đến, burst): ${listed}.${q} ${text.vi}`, `A system schedules the CPU with ${RULES[algorithm].en}. Processes (arrival, burst): ${listed}.${q} ${text.en}`),
    visual: { kind: 'gantt', data: res },
    steps: [...explainSchedule(res, algorithm), ...steps],
  });
}

function randomSrtf(rand, ask) {
  const draw = () => {
    let arrival = 0;
    return [0, 1, 2, 3].map(i => [i ? (arrival += between(rand, 1, 4)) : 0, between(rand, i ? 2 : 8, i ? 9 : 16)]);
  };
  const list = retry(draw, l => worthScheduling(processes(l), { algorithm: 'srtf' }) && Number.isInteger(scheduleCPU(processes(l), { algorithm: 'srtf' }).averages.turnaround));
  return cpu({ algorithm: 'srtf', list, ask, target: pick(rand, ['P2', 'P3', 'P4']) }, (res, value) => near(rand, Number(value), 1).map(String));
}

function randomRr(rand, ask) {
  const quantum = ask === 'order' ? pick(rand, [5, 8]) : 10;
  const draw = () => (ask === 'order'
    ? [[0, between(rand, 12, 24)], [between(rand, 4, 26), between(rand, 6, 18)], [between(rand, 8, 32), between(rand, 6, 18)]]
    : [[0, 5 * between(rand, 4, 8)], [5 * between(rand, 1, 2), 5 * between(rand, 2, 4)], [5 * between(rand, 2, 4), 5 * between(rand, 2, 5)]]);
  const list = retry(draw, l => {
    const turns = slices(scheduleCPU(processes(l), { algorithm: 'rr', quantum })).split(', ');
    return l[1][0] < l[2][0] && turns.length > 5 && turns.length < 9;
  });
  const wrong = (res, value) => {
    if (ask !== 'order') return near(rand, Number(value), 5).map(String);
    const turns = value.split(', ');
    return Array.from({ length: 40 }, () => {
      const i = between(rand, 1, turns.length - 2);
      const copy = [...turns];
      [copy[i], copy[i + 1]] = [copy[i + 1], copy[i]];
      return copy.join(', ');
    });
  };
  return cpu({ algorithm: 'rr', quantum, list, ask, target: 'P3' }, wrong);
}

const seq = order => order.map(i => `P${i}`).join(', ');
const ORDERS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];

function follow(order, need, held, free) {
  const vi = [];
  const en = [];
  for (const i of order) {
    if (need[i] > free) return { ok: false, vi: [...vi, `P${i} cần ${need[i]} > ${free}`].join('; '), en: [...en, `P${i} needs ${need[i]} > ${free}`].join('; ') };
    free += held[i];
    vi.push(`P${i} cần ${need[i]}, xong thì rỗi ${free}`);
    en.push(`P${i} needs ${need[i]}, then ${free} are free`);
  }
  return { ok: true, vi: vi.join('; '), en: en.join('; ') };
}

function judge(claim, need, held, free) {
  if (claim.order) {
    const { ok, vi, en } = follow(claim.order, need, held, free);
    return { ok, why: bi(`Chuỗi ${seq(claim.order)}: ${vi} ⇒ ${ok ? 'an toàn' : 'không phải chuỗi an toàn'}.`, `Sequence ${seq(claim.order)}: ${en} ⇒ ${ok ? 'safe' : 'not a safe sequence'}.`) };
  }
  const { who, units } = claim;
  if (units > need[who]) return { ok: false, why: bi(`P${who} xin ${units} nhưng nhu cầu còn lại chỉ là ${need[who]} ⇒ vượt mức đã khai báo, không cấp.`, `P${who} asks for ${units} but only needs ${need[who]} more ⇒ above its declared maximum, refused.`) };
  if (units > free) return { ok: false, why: bi(`P${who} xin ${units} nhưng chỉ còn ${free} ⇒ phải chờ.`, `P${who} asks for ${units} but only ${free} are free ⇒ it must wait.`) };
  const give = (row, sign) => row.map((x, i) => (i === who ? x + sign * units : x));
  const found = ORDERS.find(o => follow(o, give(need, -1), give(held, 1), free - units).ok);
  return found
    ? { ok: true, why: bi(`P${who} xin ${units}: cấp thử thì còn ${free - units}, vẫn có chuỗi an toàn ${seq(found)} ⇒ cấp được.`, `P${who} asks for ${units}: after a trial grant ${free - units} are left and ${seq(found)} is still a safe sequence ⇒ granted.`) }
    : { ok: false, why: bi(`P${who} xin ${units}: cấp thử thì còn ${free - units}, không còn chuỗi an toàn nào ⇒ phải chờ.`, `P${who} asks for ${units}: after a trial grant ${free - units} are left and no safe sequence exists ⇒ it must wait.`) };
}

function bank({ total, max, held, claims, wanted }) {
  const need = max.map((m, i) => m - held[i]);
  const used = held.reduce((a, b) => a + b);
  const free = total - used;
  const results = claims.map(c => judge(c, need, held, free));
  const right = wanted === 'right';
  return {
    prompt: bi(`Xét một hệ thống có ${total} tài nguyên cùng loại và 3 tiến trình P0, P1, P2 với nhu cầu tối đa: P0: ${max[0]}, P1: ${max[1]}, P2: ${max[2]}. Tại thời điểm t₀, P0 chiếm ${held[0]}, P1 chiếm ${held[1]}, P2 chiếm ${held[2]}. Chọn các phát biểu ${right ? 'ĐÚNG' : 'SAI'}:`, `A system has ${total} resources of one type and 3 processes P0, P1, P2 with maximum needs P0: ${max[0]}, P1: ${max[1]}, P2: ${max[2]}. At time t₀, P0 holds ${held[0]}, P1 holds ${held[1]}, P2 holds ${held[2]}. Choose the ${right ? 'TRUE' : 'FALSE'} statements:`),
    options: claims.map(c => (c.order
      ? bi(`Tại t₀, hệ thống an toàn với chuỗi an toàn ${seq(c.order)}`, `At t₀ the system is safe with the safe sequence ${seq(c.order)}`)
      : bi(`Nếu tại t₁, P${c.who} yêu cầu thêm ${c.units} tài nguyên thì có thể cấp được`, `If P${c.who} requests ${c.units} more resources at t₁, they can be granted`))),
    answer: results.flatMap((r, i) => (r.ok === right ? [i] : [])),
    steps: [
      bi(`Còn rỗi: ${total} − (${held.join(' + ')}) = ${free}. Nhu cầu còn lại: P0 = ${need[0]}, P1 = ${need[1]}, P2 = ${need[2]}.`, `Free: ${total} − (${held.join(' + ')}) = ${free}. Remaining needs: P0 = ${need[0]}, P1 = ${need[1]}, P2 = ${need[2]}.`),
      ...results.map(r => r.why),
    ],
  };
}

function randomBank(rand) {
  return retry(() => {
    const held = [between(rand, 3, 7), between(rand, 2, 4), between(rand, 4, 6)];
    const max = held.map(h => h + between(rand, 2, 5));
    const orders = shuffled(rand, ORDERS).slice(0, 2).map(order => ({ order }));
    const asks = shuffled(rand, [0, 1, 2]).slice(0, 2).map(who => ({ who, units: Math.max(1, max[who] - held[who] - 1 + rand(3)) }));
    return bank({ total: held.reduce((a, b) => a + b) + between(rand, 2, 5), max, held, claims: shuffled(rand, [...orders, ...asks]), wanted: pick(rand, ['right', 'wrong']) });
  }, q => some(q.answer) && q.steps.some(s => s.vi.includes('⇒ an toàn')));
}

const place = ([p, d]) => `Page number = ${p}, offset = ${d}`;

function pageOffset({ kb, logical }, pairs) {
  const size = kb * 1024;
  const p = Math.floor(logical / size);
  const d = logical % size;
  return one(place([p, d]), pairs ? pairs.map(place) : fill(place([p, d]), [[p - 1, d + size], [p + 1, d], [p, d ? size - d : size - 1], [0, logical]].filter(x => x[0] >= 0).map(place)), {
    prompt: bi(`Page size = ${kb}KB. Địa chỉ logic = ${logical} (thập phân). Page number và offset là bao nhiêu?`, `Page size = ${kb}KB. Logical address = ${logical} (decimal). What are the page number and offset?`),
    steps: [`Page size = ${kb} × 1024 = ${size}.`, `Page number = ⌊${logical} / ${size}⌋ = ${p}.`, `Offset = ${logical} − ${p} × ${size} = ${d}.`],
  });
}

function randomPageOffset(rand) {
  const kb = pick(rand, [1, 2, 4]);
  const size = kb * 1024;
  return pageOffset({ kb, logical: size * between(rand, 1, 7) + pick(rand, [0, size - 1, between(rand, 1, 99), between(rand, 100, size - 2)]) });
}

const MFT = bi('HĐH dùng cấp phát MFT (multiple fixed-size partitions).', 'The OS uses MFT allocation (multiple fixed-size partitions).');
const MVT = bi('HĐH dùng cấp phát MVT (multiprogramming with variable number of tasks).', 'The OS uses MVT allocation (multiprogramming with a variable number of tasks).');

function fragmentation({ part, sizes, loss, holes, busy, free, list, need, chosen, big }) {
  const fits = sizes.filter(s => s <= part);
  const realLoss = fits.reduce((n, s) => n + part - s, 0);
  const realFree = holes.reduce((a, b) => a + b);
  const largest = Math.max(...holes);
  const worst = Math.max(...list);
  const layout = holes.flatMap((h, i) => [`Hole ${'ABCD'[i]}: ${h}KB`, ...(busy[i] ? [`Process P${i + 1}: ${busy[i]}KB`] : [])]).join(', ');
  const truth = [loss === realLoss, free === realFree, chosen === worst, big > largest];
  return {
    prompt: bi('Chọn các phát biểu ĐÚNG:', 'Choose the TRUE statements:'),
    options: [
      bi(`${MFT.vi} Mỗi partition có kích thước ${part}KB. Kích thước các tiến trình: ${sizes.map((s, i) => `P${i + 1} = ${s}KB`).join(', ')}. Tổng internal fragmentation (phân mảnh trong) là ${loss}KB`, `${MFT.en} Each partition is ${part}KB. Process sizes: ${sizes.map((s, i) => `P${i + 1} = ${s}KB`).join(', ')}. The total internal fragmentation is ${loss}KB`),
      bi(`${MVT.vi} Bộ nhớ có các vùng theo thứ tự: ${layout}. Tổng bộ nhớ trống là ${free}KB`, `${MVT.en} Memory holds, in order: ${layout}. The total free memory is ${free}KB`),
      bi(`${MVT.vi} Danh sách hole (theo thứ tự): ${list.map(x => `${x}KB`).join(', ')}. Cần cấp phát ${need}KB. Nếu sử dụng worst-fit, hole ${chosen}KB sẽ được chọn`, `${MVT.en} Hole list, in order: ${list.map(x => `${x}KB`).join(', ')}. ${need}KB must be allocated. With worst-fit, the ${chosen}KB hole is chosen`),
      bi(`${MVT.vi} Bộ nhớ có các vùng theo thứ tự: ${layout}. Nếu không làm compaction thì không thể cấp phát cho tiến trình P4 = ${big}KB`, `${MVT.en} Memory holds, in order: ${layout}. Without compaction, process P4 = ${big}KB cannot be allocated`),
    ],
    answer: truth.flatMap((ok, i) => (ok ? [i] : [])),
    steps: [
      bi(`MFT: chỉ tính tiến trình vừa partition ${part}KB: ${fits.map(s => `(${part} − ${s})`).join(' + ')} = ${realLoss}KB.${fits.length < sizes.length ? ` Tiến trình lớn hơn ${part}KB không nạp được nên không tạo phân mảnh trong.` : ''}`, `MFT: count only processes that fit in ${part}KB: ${fits.map(s => `(${part} − ${s})`).join(' + ')} = ${realLoss}KB.${fits.length < sizes.length ? ` A process larger than ${part}KB cannot be loaded, so it causes no internal fragmentation.` : ''}`),
      bi(`Tổng hole: ${holes.join(' + ')} = ${realFree}KB.`, `Total of the holes: ${holes.join(' + ')} = ${realFree}KB.`),
      bi(`Worst-fit chọn hole lớn nhất = ${worst}KB.`, `Worst-fit picks the largest hole = ${worst}KB.`),
      bi(`Hole lớn nhất là ${largest}KB, P4 cần ${big}KB ⇒ ${big > largest ? 'không cấp được nếu chưa dồn bộ nhớ' : 'cấp được ngay, không cần dồn bộ nhớ'}.`, `The largest hole is ${largest}KB and P4 needs ${big}KB ⇒ ${big > largest ? 'it cannot be allocated without compaction' : 'it can be allocated at once, without compaction'}.`),
    ],
  };
}

function randomFragmentation(rand) {
  return retry(() => {
    const part = pick(rand, [8, 10, 12, 16]);
    const sizes = [between(rand, 2, part - 1), between(rand, 2, part - 1), part, part + between(rand, 1, 4)];
    const loss = 2 * part - sizes[0] - sizes[1] + pick(rand, [0, part - 1]);
    const holes = [0, 1, 2, 3].map(() => 5 * between(rand, 2, 7));
    const total = holes.reduce((a, b) => a + b);
    const list = shuffled(rand, [5, 9, 12, 14, 18, 22, 26, 30]).slice(0, 5);
    const need = between(rand, 6, 11);
    const bestFit = Math.min(...list.filter(x => x >= need));
    return fragmentation({ part, sizes, loss, holes, busy: [30, 40, 35], free: total + pick(rand, [0, 10]), list, need, chosen: pick(rand, [bestFit, Math.max(...list)]), big: Math.max(...holes) + pick(rand, [-5, 5, 10]) });
  }, q => some(q.answer));
}

function noTlb({ ms }, options) {
  return one(`${2 * ms} ms`, options ?? [ms, ms * 0.8, ms * 2, ms * 0.9].map(x => `${x} ms`), {
    prompt: bi(`Một hệ thống KHÔNG sử dụng TLB để dịch địa chỉ trong phân trang (bảng trang 1 mức). Giả sử thời gian truy cập bộ nhớ là ${ms} ms. Thời gian truy cập hiệu dụng (EAT) của hệ thống là bao nhiêu?`, `A paging system does NOT use a TLB to translate addresses (1-level page table). The memory access time is ${ms} ms. What is the effective access time (EAT)?`),
    steps: [bi('Bảng trang nằm trong bộ nhớ, nên mỗi tham chiếu cần 2 lần truy cập: đọc bảng trang, rồi đọc dữ liệu.', 'The page table is in memory, so each reference takes 2 accesses: read the page table, then the data.'), `EAT = 2 × ${ms} = ${2 * ms} ms.`],
  });
}

function frameColumn({ ram, frame }) {
  const bits = Math.log2(ram * 1024 * 1024 / frame);
  return one('int (32 bit)', ['long (64 bit)', 'double (64 bit)', 'float (32 bit)', 'int (32 bit)'], {
    prompt: bi(`Giả sử một hệ thống có ${ram}GB RAM với phân trang, và kích thước frame là ${frame}KB. Kiểu dữ liệu của cột frame trong bảng trang là gì?`, `A system has ${ram}GB of RAM with paging, and the frame size is ${frame}KB. What is the data type of the frame column in the page table?`),
    steps: [bi(`Số frame = ${ram}GB / ${frame}KB = 2^${bits} ⇒ số hiệu frame cần ${bits} bit.`, `Number of frames = ${ram}GB / ${frame}KB = 2^${bits} ⇒ a frame number needs ${bits} bits.`), bi('Số hiệu frame là số nguyên và vừa trong 32 bit ⇒ int (32 bit). float và double là số thực; long 64 bit thì thừa.', 'A frame number is an integer that fits in 32 bits ⇒ int (32 bit). float and double are real numbers; a 64-bit long is more than needed.')],
  });
}

function tableSize({ ram, frame }, options) {
  const mb = 4 * ram / frame;
  return one(`${mb} MB`, options ?? [mb / 2, mb, mb * 2, mb * 4].map(x => `${x} MB`), {
    prompt: bi(`Giả sử một hệ thống có ${ram}GB RAM với phân trang, và kích thước frame là ${frame}KB. Mỗi mục bảng trang dài 4 byte. Kích thước tối đa của 1 bảng trang là bao nhiêu?`, `A system has ${ram}GB of RAM with paging, and the frame size is ${frame}KB. Each page table entry takes 4 bytes. What is the maximum size of 1 page table?`),
    steps: [bi(`Số mục tối đa = ${ram}GB / ${frame}KB = 2^${Math.log2(ram * 1024 * 1024 / frame)}.`, `Maximum number of entries = ${ram}GB / ${frame}KB = 2^${Math.log2(ram * 1024 * 1024 / frame)}.`), bi(`Mỗi mục 4 byte ⇒ kích thước = 2^${Math.log2(ram * 1024 * 1024 / frame)} × 4 byte = ${mb} MB.`, `4 bytes per entry ⇒ size = 2^${Math.log2(ram * 1024 * 1024 / frame)} × 4 bytes = ${mb} MB.`)],
  });
}

const randomMemory = rand => ({ ram: pick(rand, [2, 4, 8, 16]), frame: pick(rand, [1, 2, 4]) });

function cscan({ requests, head }, options) {
  const sol = solveDiskScheduling({ requests, head, algorithm: 'c-scan', direction: 'up' });
  const asc = [...requests].sort((a, b) => a - b);
  const up = asc.filter(x => x >= head);
  const down = asc.filter(x => x < head);
  const right = [...up, ...down].join(', ');
  return one(right, options ?? fill(right, [[...up, ...[...down].reverse()], [...[...down].reverse(), ...up], [...down, ...up]].map(x => x.join(', '))), {
    prompt: bi(`Giả sử một đĩa có 200 cylinder (0–199); đầu đọc hiện tại ở cylinder ${head} và hướng di chuyển về cylinder 199; chuỗi yêu cầu là: ${requests.join(', ')}. Giả sử sử dụng thuật toán C-SCAN, hãy cho biết thứ tự các yêu cầu được phục vụ?`, `A disk has 200 cylinders (0–199); the head is at cylinder ${head} and moving towards cylinder 199; the request string is ${requests.join(', ')}. With C-SCAN, in what order are the requests served?`),
    visual: { kind: 'disk', data: { ...sol, algorithm: bi('C-SCAN (tăng)', 'C-SCAN (up)') } },
    steps: [...explainDisk(sol, 'c-scan'), bi(`Chỉ tính các yêu cầu, bỏ hai biên 0 và 199: ${right}.`, `Requests only, without the edges 0 and 199: ${right}.`)],
  });
}

function optimal({ refs, frames, ask }, options) {
  const sol = solvePageReplacement(refs, frames, 'optimal');
  const list = sol.trace.filter(t => t.status === 'F').map(t => t.page);
  const count = ask === 'count';
  const right = count ? String(sol.faults) : list.join(', ');
  const other = [list.slice(0, -1), [...list, refs.at(-1)], [...list.slice(0, -1), refs.find(x => x !== list.at(-1))], [...list, list[0]]].map(x => x.join(', '));
  return one(right, options ?? fill(right, count ? [1, -1, 2, -2].map(k => String(sol.faults + k)) : other), {
    prompt: count
      ? bi(`Cho chuỗi tham chiếu trang: ${refs.join(' ')}. Giả sử hệ thống sử dụng thuật toán thay thế trang Optimal (tối ưu) với ${frames} frame (ban đầu rỗng). Tổng số lỗi trang là bao nhiêu?`, `Page reference string: ${refs.join(' ')}. The system uses Optimal page replacement with ${frames} frames (empty at first). What is the total number of page faults?`)
      : bi(`Cho chuỗi tham chiếu: ${refs.join(', ')}. Giả sử sử dụng thuật toán Optimal (thay thế trang tối ưu) với ${frames} frame, hãy cho biết các trang (theo thứ tự xuất hiện) gây ra lỗi trang.`, `Reference string: ${refs.join(', ')}. With Optimal page replacement and ${frames} frames, list the pages that cause a page fault, in order.`),
    visual: { kind: 'page-replacement', data: { algorithm: 'optimal', frameCount: frames, refs, ...sol } },
    steps: explainPages(refs, 'optimal', sol),
  });
}

const randomFourFrames = rand => retry(() => Array.from({ length: 12 }, () => between(rand, 1, 6)), refs => {
  const sol = solvePageReplacement(refs, 4, 'optimal');
  return refs.every((x, i) => x !== refs[i - 1]) && sol.replacements >= 1 && sol.hits >= 4;
});

function limits(claims) {
  const truth = claims.map(c => (c.address === undefined ? c.logical >= c.limit : c.address === c.base + c.logical));
  return {
    prompt: bi('Chọn các phát biểu ĐÚNG:', 'Choose the TRUE statements:'),
    options: claims.map(({ base, limit, logical, address }) => (address === undefined
      ? bi(`Địa chỉ base là ${base}, thanh ghi limit là ${limit}; tiến trình phát sinh địa chỉ logic ${logical} là không hợp lệ`, `Base address ${base}, limit register ${limit}; the process generating logical address ${logical} is invalid`)
      : bi(`Địa chỉ base là ${base}, thanh ghi limit là ${limit}, và một tham chiếu là ${logical}. Địa chỉ vật lý của tham chiếu trên là ${address}`, `Base address ${base}, limit register ${limit}, and a reference ${logical}. The physical address of that reference is ${address}`))),
    answer: truth.flatMap((ok, i) => (ok ? [i] : [])),
    steps: [
      bi('Địa chỉ logic hợp lệ khi 0 ≤ địa chỉ < limit. Khi hợp lệ: địa chỉ vật lý = base + địa chỉ logic.', 'A logical address is valid when 0 ≤ address < limit. If valid: physical address = base + logical address.'),
      ...claims.map(({ base, limit, logical, address }) => (address === undefined
        ? (logical < limit ? bi(`${logical} < ${limit} ⇒ hợp lệ, phát biểu sai.`, `${logical} < ${limit} ⇒ valid, the statement is false.`) : bi(`${logical} ≥ ${limit} ⇒ không hợp lệ, phát biểu đúng.`, `${logical} ≥ ${limit} ⇒ invalid, the statement is true.`))
        : bi(`${base} + ${logical} = ${base + logical} ⇒ ${address} là ${address === base + logical ? 'đúng' : 'sai'}.`, `${base} + ${logical} = ${base + logical} ⇒ ${address} is ${address === base + logical ? 'right' : 'wrong'}.`))),
    ],
  };
}

function randomLimits(rand) {
  const check = () => {
    const limit = 100 * between(rand, 3, 12);
    return { base: 100 * between(rand, 10, 90), limit, logical: pick(rand, [limit, limit - 10 * between(rand, 1, 9), limit + 10 * between(rand, 1, 9)]) };
  };
  const base = 100 * between(rand, 90, 180);
  const limit = 100 * between(rand, 6, 15);
  const logical = between(rand, 101, 499);
  return retry(() => limits(shuffled(rand, [check(), check(), { base, limit, logical, address: limit + logical }, { base, limit, logical, address: base + logical }])), q => some(q.answer));
}

const CALC = [
  ['unv-1', 'scheduling', 'single', cpu({ algorithm: 'srtf', list: [[0, 15], [1, 5], [3, 6], [8, 2]], ask: 'turnaround', target: 'P3' }, ['10', '13', '12', '11']), rand => randomSrtf(rand, 'turnaround')],
  ['unv-2', 'scheduling', 'single', cpu({ algorithm: 'rr', quantum: 10, list: [[0, 25], [10, 10], [15, 20]], ask: 'completion', target: 'P3' }, ['55', '65', '60', '70']), rand => randomRr(rand, 'completion')],
  ['unv-3', 'scheduling', 'single', cpu({ algorithm: 'srtf', list: [[0, 12], [2, 8], [4, 4], [6, 6]], ask: 'averageTurnaround' }, ['10', '11', '12', '15']), rand => randomSrtf(rand, 'averageTurnaround')],
  ['unv-4', 'scheduling', 'single', cpu({ algorithm: 'rr', quantum: 10, list: [[0, 40], [5, 20], [10, 10]], ask: 'totalWaiting' }, ['65', '55', '75', '85']), rand => randomRr(rand, 'totalWaiting')],
  ['unv-56', 'scheduling', 'single', cpu({ algorithm: 'rr', quantum: 8, list: [[0, 20], [25, 10], [30, 15]], ask: 'order' }, ['P1, P1, P1, P2, P3, P3', 'P1, P1, P1, P3, P2', 'P1, P1, P2, P1, P3', 'P1, P1, P1, P2, P3, P2, P3']), rand => randomRr(rand, 'order')],
  ['unv-5', 'deadlocks', 'multi', bank({ total: 18, max: [10, 5, 8], held: [6, 2, 5], claims: [{ who: 2, units: 4 }, { order: [1, 2, 0] }, { order: [0, 1, 2] }, { who: 1, units: 3 }], wanted: 'wrong' }), randomBank],
  ['unv-6', 'deadlocks', 'multi', bank({ total: 20, max: [11, 7, 9], held: [6, 4, 6], claims: [{ order: [0, 2, 1] }, { who: 2, units: 3 }, { order: [1, 2, 0] }, { who: 1, units: 4 }], wanted: 'wrong' }), randomBank],
  ['unv-7', 'deadlocks', 'multi', bank({ total: 16, max: [9, 6, 7], held: [4, 3, 5], claims: [{ order: [1, 0, 2] }, { who: 2, units: 3 }, { who: 0, units: 5 }, { order: [2, 1, 0] }], wanted: 'wrong' }), randomBank],
  ['unv-57', 'deadlocks', 'multi', bank({ total: 15, max: [7, 6, 8], held: [3, 4, 5], claims: [{ order: [1, 0, 2] }, { who: 2, units: 3 }, { who: 0, units: 4 }, { order: [2, 1, 0] }], wanted: 'right' }), randomBank],
  ['unv-58', 'deadlocks', 'multi', bank({ total: 20, max: [12, 6, 9], held: [7, 3, 6], claims: [{ order: [0, 1, 2] }, { order: [1, 0, 2] }, { who: 1, units: 4 }, { who: 2, units: 2 }], wanted: 'right' }), randomBank],
  ['unv-8', 'main-memory', 'single', pageOffset({ kb: 1, logical: 2048 }, [[1, 1024], [2, 0], [1, 24], [0, 2048]]), randomPageOffset],
  ['unv-11', 'main-memory', 'single', pageOffset({ kb: 1, logical: 1023 }, [[1023, 0], [0, 1024], [1, 0], [0, 1023]]), randomPageOffset],
  ['unv-60', 'main-memory', 'single', pageOffset({ kb: 1, logical: 4099 }, [[3, 1027], [4, 3], [3, 3], [4, 99]]), randomPageOffset],
  ['unv-9', 'main-memory', 'multi', fragmentation({ part: 8, sizes: [3, 6, 8, 9], loss: 17, holes: [20, 10, 25, 15], busy: [30, 40, 35], free: 70, list: [15, 5, 30, 12, 18], need: 11, chosen: 12, big: 45 }), randomFragmentation],
  ['unv-10', 'main-memory', 'single', noTlb({ ms: 200 }, ['200 ms', '160 ms', '400 ms', '180 ms']), rand => noTlb({ ms: 50 * between(rand, 2, 10) })],
  ['unv-12', 'main-memory', 'single', frameColumn({ ram: 4, frame: 1 }), rand => frameColumn(randomMemory(rand))],
  ['unv-61', 'main-memory', 'single', tableSize({ ram: 4, frame: 1 }, ['24 MB', '16 MB', '4 MB', '8 MB']), rand => tableSize(randomMemory(rand))],
  ['unv-59', 'main-memory', 'multi', limits([{ base: 1200, limit: 300, logical: 250 }, { base: 13400, limit: 1200, logical: 246, address: 1446 }, { base: 4000, limit: 500, logical: 500 }, { base: 13400, limit: 1200, logical: 246, address: 13646 }]), randomLimits],
  ['unv-13', 'storage-system', 'single', cscan({ requests: [98, 183, 37, 122, 14, 124, 65, 67], head: 53 }, ['65, 67, 98, 122, 124, 183, 37, 14', '65, 67, 98, 122, 124, 183, 14, 37', '37, 14, 65, 67, 98, 122, 124, 183', '98, 122, 124, 183, 65, 67, 37, 14']), rand => cscan(randomDisk(rand, 7))],
  ['unv-14', 'virtual-memory', 'single', optimal({ refs: [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1], frames: 3, ask: 'count' }, ['11', '9', '8', '10']), rand => optimal({ refs: randomRefs(rand, 'optimal', 3), frames: 3, ask: 'count' })],
  ['unv-15', 'virtual-memory', 'single', optimal({ refs: [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5], frames: 4, ask: 'list' }, ['1, 2, 3, 4, 1, 2, 5', '1, 2, 3, 4, 5', '1, 2, 3, 4, 5, 3', '1, 2, 3, 4, 5, 4']), rand => optimal({ refs: randomFourFrames(rand), frames: 4, ask: 'list' })],
];

export const UNVERIFIED_CALC = CALC.map(([id, topic, kind, made]) => ({ id, topic, kind, unverified: true, ...made, explanation: made.steps.at(kind === 'multi' ? 0 : -1) }));
export const UNVERIFIED_VARIANTS = Object.fromEntries(CALC.map(([id, , , , random]) => [id, random]));
export const UNVERIFIED_TYPES = { 'unv-6': 'unv-5', 'unv-7': 'unv-5', 'unv-57': 'unv-5', 'unv-58': 'unv-5', 'unv-11': 'unv-8', 'unv-60': 'unv-8' };
