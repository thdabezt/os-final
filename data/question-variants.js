import {
  bi,
  explainDisk,
  explainPages,
  explainSchedule,
  explainTimes,
  formatNumber,
  scheduleCPU,
  seededRng,
  solveAmdahl,
  solveBanker,
  solveDiskScheduling,
  solvePageReplacement,
  solveRag,
  solveUnixPerm,
  totalLine,
} from '../solvers.js';
import {
  between,
  explainWaitFor,
  pick,
  randomBanker,
  randomDisk,
  randomOctal,
  randomProcesses,
  randomRag,
  randomRefs,
  randomWaitFor,
  retry,
  shuffled,
  worthScheduling,
} from './exercises.js';
import { UNVERIFIED_TYPES, UNVERIFIED_VARIANTS } from './unverified-calc.js';

const choices = (right, wrong) => ({ options: [right, ...[...new Set(wrong)].filter(w => w !== right).slice(0, 3)], answer: 0 });
const enough = q => q.options.length === 4;
const gantt = data => ({ kind: 'gantt', data });
const order = res => res.segments.map(s => s.id).join(', ');
const listed = processes => processes.map(p => `${p.id}(${p.arrival}, ${p.burst}${p.priority ? `, ${p.priority}` : ''})`).join(', ');
const PERMUTATIONS = ['P1, P2, P3, P4', 'P1, P2, P4, P3', 'P1, P3, P2, P4', 'P1, P3, P4, P2', 'P1, P4, P2, P3', 'P1, P4, P3, P2'];

const INFO = bi('với thông tin tiến trình (thời điểm đến AT, thời lượng CPU BT)', 'with these processes (arrival time AT, CPU burst BT)');
const orderPrompt = (vi, en, processes) => bi(`Giả sử hệ thống dùng thuật toán ${vi} ${INFO.vi}: ${listed(processes)}. Hãy cho biết thứ tự chạy các tiến trình?`, `A system uses ${en} ${INFO.en}: ${listed(processes)}. In what order do they run?`);

function spreadProcesses(rand) {
  const arrivals = shuffled(rand, [5, 10, 15, 20, 25, 30, 35, 40]).slice(0, 3);
  const bursts = shuffled(rand, [5, 8, 12, 15, 20, 25, 30, 40]).slice(0, 3);
  return [{ id: 'P1', arrival: 0, burst: between(rand, 15, 30) }, ...arrivals.map((arrival, i) => ({ id: `P${i + 2}`, arrival, burst: bursts[i] }))];
}

function fcfsOrder(rand) {
  const processes = retry(() => spreadProcesses(rand), p => order(scheduleCPU(p, { algorithm: 'fcfs' })).startsWith('P1') && order(scheduleCPU(p, { algorithm: 'fcfs' })) !== PERMUTATIONS[0] && !order(scheduleCPU(p, { algorithm: 'fcfs' })).includes('idle'));
  const res = scheduleCPU(processes, { algorithm: 'fcfs' });
  return { prompt: orderPrompt('FCFS', 'FCFS', processes), ...choices(order(res), shuffled(rand, PERMUTATIONS)), visual: gantt(res), steps: explainSchedule(res, 'fcfs') };
}

function sjfOrder(rand) {
  const run = (p, algorithm) => order(scheduleCPU(p, { algorithm }));
  const processes = retry(() => spreadProcesses(rand), p => !run(p, 'sjf').includes('idle') && run(p, 'sjf') !== run(p, 'fcfs') && run(p, 'sjf') !== PERMUTATIONS[0]);
  const res = scheduleCPU(processes, { algorithm: 'sjf' });
  return { prompt: orderPrompt('SJF (không ngắt)', 'non-preemptive SJF', processes), ...choices(order(res), [run(processes, 'fcfs'), ...shuffled(rand, PERMUTATIONS)]), visual: gantt(res), steps: explainSchedule(res, 'sjf') };
}

function throughput(rand) {
  const total = pick(rand, [10, 16, 20, 25, 40]);
  const first = between(rand, 5, Math.min(14, total - 4));
  const rest = total - first;
  const [low, high] = retry(() => [between(rand, 1, rest - 1), between(rand, 1, rest - 1)], ([a, b]) => a < b);
  const bursts = [first, low, high - low, rest - high];
  const processes = [0, 2, 4, 5].map((arrival, i) => ({ id: `P${i + 1}`, arrival, burst: bursts[i] }));
  const res = scheduleCPU(processes, { algorithm: 'sjf' });
  const value = 4 / total;
  return {
    prompt: bi(`Giả sử hệ thống dùng SJF không cưỡng chế ${INFO.vi}: ${listed(processes)}. Thông lượng (throughput) của hệ thống là bao nhiêu?`, `A system uses non-preemptive SJF ${INFO.en}: ${listed(processes)}. What is the throughput of the system?`),
    ...choices(formatNumber(value), shuffled(rand, [value + 0.1, value + 0.2, value / 2, value * 2]).map(x => formatNumber(x))),
    visual: gantt(res),
    steps: [...explainSchedule(res, 'sjf'), bi(`Throughput = số tiến trình / tổng thời gian = 4 / ${total} = ${formatNumber(value)}.`, `Throughput = number of processes / total time = 4 / ${total} = ${formatNumber(value)}.`)],
  };
}

function srtfOrder(rand) {
  return retry(() => {
    const processes = randomProcesses(rand, 4, { first: 7 }).map((p, i) => ({ ...p, arrival: p.arrival + (i ? between(rand, 0, 1) : 0) }));
    const res = scheduleCPU(processes, { algorithm: 'srtf' });
    const right = res.segments.map(s => s.id);
    const swaps = right.slice(2).map((_, i) => {
      const list = [...right];
      [list[i + 1], list[i + 2]] = [list[i + 2], list[i + 1]];
      return list;
    }).filter(list => list.every((id, i) => id !== list[i - 1])).map(list => list.join(', '));
    return {
      prompt: bi(`Giả sử hệ thống dùng thuật toán SRTF ${INFO.vi}: ${listed(processes)}. Nếu thời gian còn lại bằng nhau thì chọn tiến trình đến trước. Chọn thứ tự các đoạn tiến trình được chạy?`, `A system uses SRTF ${INFO.en}: ${listed(processes)}. If the time left is equal, pick the process that arrived first. In what order do the segments run?`),
      ...choices(right.join(', '), [...shuffled(rand, swaps), order(scheduleCPU(processes, { algorithm: 'sjf' })), PERMUTATIONS[0]]),
      visual: gantt(res),
      steps: explainSchedule(res, 'srtf'),
    };
  }, q => enough(q) && q.visual.data.segments.length > 4);
}

function priorityWaiting(rand) {
  const processes = retry(() => randomProcesses(rand, 4, { first: 8, priority: true }), p => worthScheduling(p, { algorithm: 'priority-preemptive' }));
  const res = scheduleCPU(processes, { algorithm: 'priority-preemptive' });
  const total = res.totals.waiting;
  return {
    prompt: bi(`Giả sử hệ thống dùng lập lịch ưu tiên có ngắt (số nhỏ = ưu tiên cao, bằng ưu tiên thì không ngắt) với (thời điểm đến AT, thời lượng CPU BT, độ ưu tiên): ${listed(processes)}. Tổng thời gian chờ (Total waiting time) của tất cả tiến trình là bao nhiêu?`, `A system uses preemptive priority scheduling (small number = high priority, no preemption on equal priority) with (arrival time AT, CPU burst BT, priority): ${listed(processes)}. What is the total waiting time of all processes?`),
    ...choices(String(total), shuffled(rand, [-6, -3, 3, 6, 9]).filter(d => total + d > 0).map(d => String(total + d))),
    visual: gantt(res),
    steps: [...explainSchedule(res, 'priority-preemptive'), ...explainTimes(res), totalLine('Total WT', res, 'waiting')],
  };
}

function reasonableSpeedup(rand) {
  const serial = pick(rand, [2, 4, 5, 8, 10]);
  const cores = pick(rand, [10, 12, 16, 20, 24, 32]);
  const sol = solveAmdahl({ serial: serial / 100, cores });
  const bound = sol.speedup.toFixed(2);
  const above = (sol.speedup * 1.2).toFixed(2);
  const right = String(Math.floor(sol.speedup * 0.8));
  return {
    prompt: bi(`Một chương trình có ${100 - serial}% khối lượng công việc có thể song song hóa, ${serial}% còn lại phải thực hiện tuần tự. Nếu chương trình chạy song song trên ${cores} lõi, các kỹ thuật viên khác nhau đưa ra các con số khác nhau dựa trên kinh nghiệm và thử nghiệm, theo em con số nào là hợp lý?`, `${100 - serial}% of a program's work can be parallelised and the other ${serial}% must run serially. If the program runs in parallel on ${cores} cores, different engineers give different numbers based on experience and testing. Which number do you think is reasonable?`),
    ...choices(right, [above, bound, String(cores)]),
    visual: { kind: 'amdahl', data: sol },
    steps: [
      ...sol.steps,
      bi(`Đây là cận trên lý tưởng, nên ${above} và ${cores} vượt quá là không thể.`, `This is the ideal upper bound, so ${above} and ${cores} are above it and impossible.`),
      bi(`${bound} chỉ đạt được khi không tốn gì cho tạo luồng, đồng bộ và chờ bộ nhớ. Máy thật luôn tốn ⇒ chỉ ${right} là hợp lý.`, `${bound} needs zero cost for creating threads, synchronization and memory waits. A real machine always pays some ⇒ only ${right} is reasonable.`),
    ],
  };
}

const VERDICTS = [bi('Có thể', 'Possible'), bi('Chắc chắn xảy ra deadlock', 'Deadlock is certain'), bi('Không thể xảy ra deadlock', 'Deadlock cannot occur')];

function ragQuestion(rand, full) {
  const graph = randomRag(rand);
  const { instances, holds, requests } = graph;
  const sol = solveRag(graph);
  const unit = r => (instances[r] > 1 ? `1 ${r}` : r);
  const counts = Object.entries(instances);
  const holdings = (held, wants, nothing) => holds.map(([p, r]) => {
    const wanted = requests.filter(([q]) => q === p).map(([, x]) => unit(x));
    return `${p} ${held} ${unit(r)}, ${wanted.length ? `${wants} ${wanted.join(', ')}` : nothing}`;
  }).join('; ');
  return {
    prompt: bi(
      `${full ? 'Phân tích đầy đủ trạng thái cấp phát, tài nguyên' : 'Chỉ áp dụng quy tắc chu trình trong đồ thị cấp phát tài nguyên (RAG), tài nguyên'} không bị trưng dụng. ${counts.map(([r, n]) => `${r} có ${n} thể hiện`).join(', ')}. ${holdings('giữ', 'yêu cầu', 'không yêu cầu thêm gì')}. Có thể xảy ra deadlock không?`,
      `${full ? 'Analyse the full allocation state; resources' : 'Apply only the cycle rule of the resource allocation graph (RAG); resources'} cannot be preempted. ${counts.map(([r, n]) => `${r} has ${n} instance${n > 1 ? 's' : ''}`).join(', ')}. ${holdings('holds', 'requests', 'requests nothing more')}. Can a deadlock occur?`,
    ),
    options: VERDICTS,
    answer: full ? (sol.deadlocked.length ? 1 : 2) : { possible: 0, certain: 1, impossible: 2 }[sol.verdict],
    visual: { kind: 'rag', data: [graph] },
    steps: full ? [...sol.steps, ...sol.fullSteps] : sol.steps,
  };
}

function cycleMembers(rand) {
  const state = randomWaitFor(rand);
  const { sol, cycle, steps } = explainWaitFor(state);
  const names = ['P1', 'P2', 'P3', 'P4'];
  const text = (held, wants, nothing) => names.map(p => `${p} ${held} ${state.holds[p][0]} ${state.requests[p].length ? `${wants} ${state.requests[p][0]}` : nothing}`).join('; ');
  return {
    prompt: bi(`Với 4 tài nguyên đơn thể hiện R1..R4 — ${text('giữ', 'yêu cầu', 'không yêu cầu gì')}. Những tiến trình nào tham gia chu trình deadlock?`, `With 4 single-instance resources R1..R4: ${text('holds', 'and requests', 'and requests nothing')}. Which processes are in the deadlock cycle?`),
    options: [...names, bi('Không tiến trình nào', 'No process')],
    answer: cycle.length ? cycle.map(p => names.indexOf(p)) : [4],
    visual: { kind: 'wait-for', data: sol },
    steps,
  };
}

const TYPES3 = ['A', 'B', 'C'];
const spaced = v => `(${v.join(', ')})`;

function refusedRequest(rand) {
  const available = TYPES3.map(() => between(rand, 1, 4));
  const short = rand(3);
  const request = available.map((a, j) => (j === short ? a + between(rand, 1, 2) : rand(a + 1)));
  const i = rand(5);
  const other = TYPES3[(short + between(rand, 1, 2)) % 3];
  const because = type => bi(`Vì Request[${i}] > Available (thiếu tài nguyên ${type} rỗi)`, `Because Request[${i}] > Available (not enough free ${type})`);
  return {
    prompt: bi(`Hệ thống dùng thuật toán Banker với 3 loại tài nguyên (A, B, C), hiện còn Available = ${spaced(available)}. Vì sao yêu cầu Request[${i}] = ${spaced(request)} của tiến trình P${i} không thể được cấp ngay?`, `A system uses the Banker's algorithm with 3 resource types (A, B, C) and now has Available = ${spaced(available)}. Why can Request[${i}] = ${spaced(request)} from process P${i} not be granted immediately?`),
    options: [because(TYPES3[short]), because(other), bi(`Vì P${i} đã kết thúc`, `Because P${i} has already finished`), bi('Vì vi phạm điều kiện Mutual exclusion', 'Because it violates Mutual exclusion')],
    answer: 0,
    steps: [
      bi('Banker chỉ cấp khi Request ≤ Need và Request ≤ Available, so từng loại tài nguyên một.', 'Banker grants only when Request ≤ Need and Request ≤ Available, compared one resource type at a time.'),
      ...TYPES3.map((type, j) => (request[j] > available[j]
        ? bi(`Loại ${type}: xin ${request[j]}, còn ${available[j]} ⇒ thiếu.`, `Type ${type}: wants ${request[j]}, ${available[j]} free ⇒ not enough.`)
        : bi(`Loại ${type}: xin ${request[j]}, còn ${available[j]} ⇒ đủ.`, `Type ${type}: wants ${request[j]}, ${available[j]} free ⇒ enough.`))),
      bi(`Chỉ cần 1 loại thiếu là chưa cấp được ⇒ P${i} phải chờ.`, `One type falling short is enough to refuse ⇒ P${i} must wait.`),
    ],
  };
}

function tryOrder(sequence, need, allocation, available) {
  const work = [...available];
  const done = [];
  for (const i of sequence) {
    const short = need[i].findIndex((n, j) => n > work[j]);
    if (short !== -1) return { safe: false, stuck: i, short, work, done };
    allocation[i].forEach((a, j) => { work[j] += a; });
    done.push(`P${i}: Need ${spaced(need[i])}, Work = ${spaced(work)}`);
  }
  return { safe: true, work, done };
}

function safeOrder(rand) {
  const { allocation, max, available } = retry(() => randomBanker(rand), state => solveBanker(state).safe);
  const need = allocation.map((row, i) => row.map((a, j) => max[i][j] - a));
  const check = sequence => tryOrder(sequence, need, allocation, available);
  const draw = () => shuffled(rand, [0, 1, 2, 3, 4]);
  const known = solveBanker({ allocation, max, available }).sequence.map(p => Number(p.slice(1)));
  const right = Array.from({ length: 200 }, draw).find(s => check(s).safe) ?? known;
  const wrong = [];
  for (let i = 0; i < 500 && wrong.length < 3; i++) {
    const sequence = draw();
    if (!check(sequence).safe && !wrong.some(w => String(w) === String(sequence))) wrong.push(sequence);
  }
  if (wrong.length < 3) return safeOrder(rand);
  const name = sequence => `<${sequence.map(i => `P${i}`).join(', ')}>`;
  const table = rows => rows.map((row, i) => `P${i}(${row.join(',')})`).join(', ');
  return {
    prompt: bi(`Hệ thống 3 loại tài nguyên (A, B, C) có Available = ${spaced(available)}; Allocation: ${table(allocation)}; Need: ${table(need)}. Chuỗi nào sau đây là một thứ tự an toàn hợp lệ?`, `A system with 3 resource types (A, B, C) has Available = ${spaced(available)}; Allocation: ${table(allocation)}; Need: ${table(need)}. Which of these is a valid safe order?`),
    options: [name(right), ...wrong.map(name)],
    answer: 0,
    steps: [
      bi(`Thử từng chuỗi, bắt đầu với Work = ${spaced(available)}. Tiến trình kế tiếp phải có Need ≤ Work ở cả 3 loại; xong thì Work cộng thêm Allocation của nó.`, `Try each sequence, starting with Work = ${spaced(available)}. The next process needs Need ≤ Work in all 3 types; when it finishes, add its Allocation to Work.`),
      ...wrong.map(sequence => {
        const { stuck, short, work } = check(sequence);
        const type = TYPES3[short];
        return bi(`${name(sequence)}: tới P${stuck} thì loại ${type} cần ${need[stuck][short]}, Work chỉ có ${work[short]} ⇒ loại.`, `${name(sequence)}: at P${stuck}, type ${type} needs ${need[stuck][short]} but Work has only ${work[short]} ⇒ out.`);
      }),
      bi(`${name(right)}: ${check(right).done.join('. ')} ⇒ chuỗi an toàn.`, `${name(right)}: ${check(right).done.join('. ')} ⇒ a safe sequence.`),
    ],
  };
}

function limitAddresses(rand) {
  const limit = 100 * between(rand, 5, 50);
  const middle = 10 * between(rand, 5, limit / 10 - 5);
  const above = limit + 100 * between(rand, 2, 12);
  return {
    prompt: bi(`Tiến trình P1 có thanh ghi Limit = ${limit}. Những địa chỉ logic nào có thể hợp lệ?`, `Process P1 has Limit register = ${limit}. Which logical addresses can be valid?`),
    options: ['-1', '0', middle, limit - 1, limit, above].map(String),
    answer: [1, 2, 3],
    steps: [
      bi(`Limit là số địa chỉ tiến trình được phép dùng. Địa chỉ logic đếm từ 0, nên địa chỉ lớn nhất là Limit − 1 = ${limit} − 1 = ${limit - 1}.`, `Limit is how many addresses the process may use. Logical addresses count from 0, so the largest one is Limit − 1 = ${limit} − 1 = ${limit - 1}.`),
      bi(`Điều kiện cho từng giá trị: 0 ≤ địa chỉ < ${limit}.`, `Condition for each value: 0 ≤ address < ${limit}.`),
      bi(`0, ${middle} và ${limit - 1} nằm trong khoảng 0 đến ${limit - 1} ⇒ hợp lệ.`, `0, ${middle} and ${limit - 1} are between 0 and ${limit - 1} ⇒ valid.`),
      bi('-1 nhỏ hơn 0 ⇒ không hợp lệ.', '-1 is below 0 ⇒ not valid.'),
      bi(`${limit} bằng Limit ⇒ không hợp lệ. Đây là bẫy: điều kiện là <, không phải ≤.`, `${limit} equals Limit ⇒ not valid. This is the trap: the condition is <, not ≤.`),
      bi(`${above} lớn hơn Limit ⇒ không hợp lệ, phần cứng báo lỗi địa chỉ (trap).`, `${above} is above Limit ⇒ not valid, the hardware raises an addressing error (trap).`),
    ],
  };
}

function twoLevelBits(rand) {
  const kb = pick(rand, [1, 4, 16, 64]);
  const d = 10 + Math.log2(kb);
  const p = (32 - d) / 2;
  const split = offset => `${(32 - offset) / 2} bit p1 · ${(32 - offset) / 2} bit p2 · ${offset} bit d`;
  const exact = `2${String(d).replace(/\d/g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c])}`;
  return {
    prompt: bi(`Hệ thống 32-bit dùng bảng trang 2 cấp có số bit bằng nhau, kích thước trang ${kb} KB (${exact} byte). Địa chỉ logic gồm p1 (bảng trang ngoài), p2 (bảng trang trong) và offset d được tách như thế nào?`, `A 32-bit system uses a 2-level page table with equal numbers of bits and a page size of ${kb} KB (${exact} bytes). How is a logical address split into p1 (outer page table), p2 (inner page table) and offset d?`),
    ...choices(split(d), shuffled(rand, [8, 10, 12, 14, 16, 20]).map(split)),
    steps: [
      bi(`Offset chọn 1 byte trong trang: ${kb} KB = ${kb * 1024} = ${exact} byte ⇒ d có ${d} bit.`, `The offset picks 1 byte in the page: ${kb} KB = ${kb * 1024} = ${exact} bytes ⇒ d has ${d} bits.`),
      bi(`Số hiệu trang dùng phần còn lại: 32 − ${d} = ${32 - d} bit.`, `The page number uses the rest: 32 − ${d} = ${32 - d} bits.`),
      bi(`Hai cấp có số bit bằng nhau: ${32 - d} / 2 = ${p} bit cho p1 và ${p} bit cho p2.`, `The two levels have equal sizes: ${32 - d} / 2 = ${p} bits for p1 and ${p} bits for p2.`),
      bi(`Kiểm tra lại: ${p} + ${p} + ${d} = 32 bit.`, `Check: ${p} + ${p} + ${d} = 32 bits.`),
    ],
  };
}

function pageLookup(rand) {
  const kb = pick(rand, [1, 2, 4]);
  const size = kb * 1024;
  const page = between(rand, 1, 3);
  const table = retry(() => shuffled(rand, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4), t => t[page] !== page);
  const d = between(rand, 1, size - 1);
  const logical = page * size + d;
  const at = frame => String(frame * size + d);
  const entries = table.map((f, i) => `Page ${i}→Frame ${f}`).join(', ');
  return {
    prompt: bi(`Hệ thống phân trang có Page size = ${kb} KB (${size} bytes) và bảng trang: ${entries}. Địa chỉ logic thập phân ${logical} tương ứng với địa chỉ vật lý nào?`, `A paging system has page size = ${kb} KB (${size} bytes) and this page table: ${entries}. Which physical address does decimal logical address ${logical} map to?`),
    ...choices(at(table[page]), shuffled(rand, [String(logical), ...table.map(at)])),
    steps: [
      bi(`Số hiệu trang p = ⌊${logical} / ${size}⌋ = ${page}, vì ${page} × ${size} = ${page * size} ≤ ${logical}.`, `Page number p = ⌊${logical} / ${size}⌋ = ${page}, because ${page} × ${size} = ${page * size} ≤ ${logical}.`),
      `Offset d = ${logical} − ${page * size} = ${d}.`,
      bi(`Tra bảng trang: Page ${page} → Frame ${table[page]}.`, `Page table: Page ${page} → Frame ${table[page]}.`),
      bi(`Địa chỉ vật lý = frame × page size + d = ${table[page]} × ${size} + ${d} = ${at(table[page])}.`, `Physical address = frame × page size + d = ${table[page]} × ${size} + ${d} = ${at(table[page])}.`),
    ],
  };
}

function fifoFaults(rand) {
  const refs = randomRefs(rand, 'fifo', 3);
  const sol = solvePageReplacement(refs, 3, 'fifo');
  const first = sol.faults - between(rand, 0, 3);
  return {
    prompt: bi(`Cho chuỗi tham chiếu 12 trang: ${refs.join(', ')} với 3 frame ban đầu rỗng. Sử dụng thuật toán FIFO, số page fault là bao nhiêu?`, `Given the 12-page reference string ${refs.join(', ')} with 3 frames, empty at first. How many page faults does FIFO have?`),
    ...choices(String(sol.faults), [0, 1, 2, 3].map(i => String(first + i))),
    visual: { kind: 'page-replacement', data: { algorithm: 'fifo', frameCount: 3, refs, ...sol } },
    steps: explainPages(refs, 'fifo', sol),
  };
}

const digitSum = d => `${d & 4} + ${d & 2} + ${d & 1}`;

function permissionBits(rand) {
  const octal = randomOctal(rand);
  const sol = solveUnixPerm(octal);
  const text = code => { const s = solveUnixPerm(code); return `${s.binary} (${s.symbolic})`; };
  const [owner, group, others] = octal;
  const wrong = [`${group}${owner}${others}`, `${others}${group}${owner}`, ...Array.from({ length: 6 }, () => `${owner}${rand(8)}${others}`)];
  return {
    prompt: bi(`Quyền truy cập tệp Unix/Linux chia theo 3 lớp người dùng: owner, group, public. Một tệp có owner = ${owner}, group = ${group}, public = ${others}. Biểu diễn nhị phân (RWX) và ký tự tương ứng là gì?`, `Unix/Linux file permissions are split into 3 user classes: owner, group, public. A file has owner = ${owner}, group = ${group}, public = ${others}. What are the binary (RWX) and letter forms?`),
    ...choices(text(octal), wrong.map(text)),
    visual: { kind: 'unix-perm', data: sol },
    steps: [
      bi('Mỗi chữ số là tổng của r = 4, w = 2, x = 1. Viết ra 3 bit theo thứ tự r, w, x.', 'Each digit is a sum of r = 4, w = 2, x = 1. Write it as 3 bits in the order r, w, x.'),
      ...['Owner', 'Group', 'Public'].map((role, i) => `${role} ${octal[i]} = ${digitSum(Number(octal[i]))} = ${sol.roles[i].binary} ⇒ ${sol.roles[i].symbolic}.`),
    ],
  };
}

const RIGHTS = {
  0: bi('không có quyền nào (---)', 'no permission (---)'),
  1: bi('chỉ thực thi (--x)', 'execute only (--x)'),
  3: bi('ghi/thực thi (-wx)', 'write/execute (-wx)'),
  4: bi('chỉ đọc (r--)', 'read only (r--)'),
  5: bi('đọc/thực thi (r-x)', 'read/execute (r-x)'),
  6: bi('đọc/ghi (rw-)', 'read/write (rw-)'),
  7: bi('đọc/ghi/thực thi (rwx)', 'read/write/execute (rwx)'),
};

function chmodCode(rand) {
  const octal = randomOctal(rand);
  const [a, b, c] = [...octal].map(d => RIGHTS[d]);
  const sol = solveUnixPerm(octal);
  const change = i => [...octal].map((d, k) => (k === i ? pick(rand, Object.keys(RIGHTS).filter(x => x !== d)) : d)).join('');
  const line = i => `${sol.roles[i].symbolic} = ${digitSum(Number(octal[i]))} = ${octal[i]}`;
  return {
    prompt: bi(`Lệnh chmod nào thiết lập quyền cho chủ tệp: ${a.vi}; nhóm: ${b.vi}; người dùng khác: ${c.vi}?`, `Which chmod command sets these permissions? Owner: ${a.en}; group: ${b.en}; others: ${c.en}.`),
    ...choices(`chmod ${octal}`, [change(0), change(1), change(2), change(1), change(2)].map(x => `chmod ${x}`)),
    visual: { kind: 'unix-perm', data: sol },
    steps: [
      bi('Mỗi nhóm cộng r = 4, w = 2, x = 1; quyền không có thì tính 0.', 'For each group add r = 4, w = 2, x = 1; a missing permission counts 0.'),
      bi(`Chủ tệp ${line(0)}.`, `Owner ${line(0)}.`),
      bi(`Nhóm ${line(1)}.`, `Group ${line(1)}.`),
      bi(`Người dùng khác ${line(2)} ⇒ chmod ${octal}.`, `Others ${line(2)} ⇒ chmod ${octal}.`),
    ],
  };
}

function scanOrder(rand) {
  const { requests, head, direction } = randomDisk(rand);
  const run = (algorithm, way) => solveDiskScheduling({ requests, head, algorithm, direction: way });
  const opposite = direction === 'down' ? 'up' : 'down';
  const sol = run('scan', direction);
  const path = s => s.order.join(' → ');
  const way = direction === 'down' ? bi('GIẢM', 'DOWN') : bi('TĂNG', 'UP');
  const edge = direction === 'down' ? 0 : 199;
  const turn = sol.order.indexOf(edge) + 1;
  const reversed = [...sol.order.slice(0, turn), ...sol.order.slice(turn).reverse()].join(' → ');
  return {
    prompt: bi(`Đĩa có 200 cylinder (0–199), đầu đọc đang ở ${head} và di chuyển theo chiều ${way.vi}. Hàng đợi yêu cầu: ${requests.join(', ')}. Thứ tự di chuyển của đầu đọc theo thuật toán SCAN (gồm điểm biên) là gì?`, `A disk has 200 cylinders (0–199), and the head is at ${head} moving ${way.en}. Request queue: ${requests.join(', ')}. In what order does the head move with SCAN (edge points included)?`),
    ...choices(path(sol), [path(run('look', direction)), path(run('scan', opposite)), reversed]),
    visual: { kind: 'disk', data: { ...sol, algorithm: direction === 'down' ? bi('SCAN (giảm)', 'SCAN (down)') : bi('SCAN (tăng)', 'SCAN (up)') } },
    steps: explainDisk(sol, 'scan'),
  };
}

function lostUpdate(rand) {
  const start = between(rand, 3, 20);
  const [up, down] = [start + 1, start - 1];
  const last = pick(rand, ['P', 'Q']);
  const [first, firstValue, lastValue] = last === 'Q' ? ['P', up, down] : ['Q', down, up];
  return {
    prompt: bi(`Hai tiến trình cùng thao tác trên biến \`counter\`, ban đầu \`counter = ${start}\`. P thực hiện \`counter++\`, Q thực hiện \`counter--\`. Cả hai đều đọc giá trị ${start} trước khi ghi; ${first} ghi ${firstValue} rồi ${last} ghi ${lastValue}. Giá trị \`counter\` cuối cùng là bao nhiêu?`, `Two processes work on the variable \`counter\`, initially \`counter = ${start}\`. P executes \`counter++\`, Q executes \`counter--\`. Both read the value ${start} before writing; ${first} writes ${firstValue}, then ${last} writes ${lastValue}. What is the final value of \`counter\`?`),
    ...choices(String(lastValue), [start, firstValue, start * 2].map(String)),
    steps: [
      bi('counter++ và counter-- đều gồm 3 bước: đọc, tính, ghi.', 'counter++ and counter-- each take 3 steps: read, compute, write.'),
      bi(`P đọc ${start} và tính ${start} + 1 = ${up}. Q cũng đọc ${start} và tính ${start} − 1 = ${down}. Chưa ai ghi.`, `P reads ${start} and computes ${start} + 1 = ${up}. Q also reads ${start} and computes ${start} − 1 = ${down}. Nobody has written yet.`),
      bi(`${first} ghi trước ⇒ counter = ${firstValue}.`, `${first} writes first ⇒ counter = ${firstValue}.`),
      bi(`${last} ghi sau ⇒ counter = ${lastValue}, đè mất kết quả của ${first}.`, `${last} writes last ⇒ counter = ${lastValue}, overwriting the result of ${first}.`),
      bi(`Nếu chạy lần lượt thì kết quả đúng là ${start}. Sai lệch này gọi là race condition.`, `Run one after the other, the right result is ${start}. This error is called a race condition.`),
    ],
  };
}

const VARIANTS = {
  'sched-paper-09': fcfsOrder,
  'sched-paper-11': sjfOrder,
  'sched-paper-13': throughput,
  'sched-paper-15': srtfOrder,
  'sched-paper-18': priorityWaiting,
  'th-q6-9': reasonableSpeedup,
  'dl-q12-1': rand => ragQuestion(rand, false),
  'dl-q12-2': rand => ragQuestion(rand, false),
  'dl-q12-3': rand => ragQuestion(rand, true),
  'dl-q12-10': cycleMembers,
  'dl-09': refusedRequest,
  'dl-paper-calc': safeOrder,
  'mem-q14-1': limitAddresses,
  'mem-08': twoLevelBits,
  'mem-paper-calc': pageLookup,
  'vm-paper-calc': fifoFaults,
  'fs-01': permissionBits,
  'fs-paper-calc': chmodCode,
  'st-paper-calc': scanOrder,
  'sync-q11-1': lostUpdate,
  ...UNVERIFIED_VARIANTS,
};

const SAME_TYPE = { 'dl-q12-2': 'dl-q12-1', ...UNVERIFIED_TYPES };

export function questionType(id) {
  return VARIANTS[id] && (SAME_TYPE[id] ?? id);
}

export function newQuestion({ id, topic, kind, fixedOrder, unverified }, seed) {
  const make = () => VARIANTS[id](rand);
  const rand = seededRng(`${id}:${seed}`);
  return { id, topic, kind, fixedOrder, unverified, ...retry(make, q => q.options.length >= 3 && (kind === 'multi' || q.options === VERDICTS || enough(q))), origin: 'generated' };
}
