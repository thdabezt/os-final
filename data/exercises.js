import {
  averageLine,
  bi,
  explainDisk,
  explainPages,
  explainSchedule,
  explainTimes,
  findRagCycle,
  formatNumber,
  scheduleCPU,
  schedulingRule,
  seededRng,
  solveAllocationFit,
  solveAmdahl,
  solveBanker,
  solveBankerRequest,
  solveBaseLimit,
  solveDiskScheduling,
  solveFatChain,
  solveMFT,
  solveMultiWorkingSet,
  solvePageReplacement,
  solvePagingBits,
  solvePagingTranslate,
  solveRag,
  solveSegmentation,
  solveTlbEat,
  solveUnixInode,
  solveUnixPerm,
  solveVmEat,
  solveWaitForGraph,
  solveWorkingSet,
  totalLine,
} from '../solvers.js';

const PROCESS = 'Tiến trình';
const tapes = { processIds: ['P0', 'P1', 'P2'], resourceIds: ['Băng từ'] };
const plus = list => list.join(' + ');
const sum = list => list.reduce((a, b) => a + b, 0);
const vn = x => Number(x.toFixed(6)).toLocaleString('vi-VN', { maximumFractionDigits: 6 });
const us = x => Number(x.toFixed(6)).toLocaleString('en-US', { maximumFractionDigits: 6 });
const comma = text => String(text).replace('.', ',');
const round2 = x => Number(x.toFixed(2));
const percent = x => Math.round(x * 100);
const power = n => `2${String(n).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}`;

const num = (key, label, answer, tol = 0.001) => ({ key, label, answer, type: 'number', tol });
const word = (key, label, answer, accepted = [answer], extra = {}) => ({ key, label, answer, accepted, type: 'text', ...extra });
const yesNo = (key, label, yes) => word(key, label, yes ? 'Co' : 'Khong', yes ? ['co', 'có', 'true', 'yes'] : ['khong', 'không', 'false', 'no']);

export const between = (rand, min, max) => min + rand(max - min + 1);
export const pick = (rand, list) => list[rand(list.length)];

export function shuffled(rand, list) {
  const rest = [...list];
  return list.map(() => rest.splice(rand(rest.length), 1)[0]);
}

export function retry(make, ok) {
  for (let i = 0; i < 5000; i++) {
    const value = make();
    if (ok(value)) return value;
  }
  throw new Error('no suitable numbers found');
}

export function randomProcesses(rand, count, { priority = false, first = 2 } = {}) {
  let arrival = 0;
  return Array.from({ length: count }, (_, i) => {
    if (i) arrival += between(rand, 1, 2);
    return { id: `P${i + 1}`, arrival, burst: between(rand, i ? 2 : first, 9), ...(priority ? { priority: between(rand, 1, 5) } : {}) };
  });
}

export function worthScheduling(processes, options) {
  const { segments } = scheduleCPU(processes, options);
  if (options.algorithm === 'fcfs') return true;
  if (options.algorithm === 'sjf' || options.algorithm === 'priority') return segments.some((s, i) => s.id !== processes[i].id);
  return segments.length > processes.length;
}

const ALGORITHMS = {
  fcfs: { title: bi('FCFS', 'FCFS'), name: bi('FCFS', 'FCFS') },
  sjf: { title: bi('SJF (không ngắt)', 'SJF (non-preemptive)'), name: bi('SJF không ngắt', 'non-preemptive SJF') },
  srtf: { title: bi('SRTF (có ngắt)', 'SRTF (preemptive)'), name: bi('SRTF', 'SRTF') },
  'priority-preemptive': { title: bi('Priority có ngắt', 'Preemptive Priority'), name: bi('Preemptive Priority', 'preemptive Priority') },
  priority: { title: bi('Priority không ngắt', 'Non-preemptive Priority'), name: bi('Non-preemptive Priority', 'non-preemptive Priority') },
  rr: { title: bi('Round Robin', 'Round Robin'), name: bi('Round Robin', 'Round Robin') },
};
const isPriority = algorithm => algorithm.startsWith('priority');

function tableProblem({ table, processes, algorithm, quantum }) {
  const res = scheduleCPU(processes, { algorithm, quantum });
  const { title, name } = ALGORITHMS[algorithm];
  const q = quantum ? ` (q = ${quantum})` : '';
  const rule = schedulingRule(algorithm);
  const n = processes.length;
  return {
    title: bi(`${table ? `Bảng ${table} · ` : ''}${title.vi}${q}`, `${table ? `Table ${table} · ` : ''}${title.en}${q}`),
    prompt: bi(
      `Cho bảng ${n} tiến trình dưới đây (bỏ qua context switch${isPriority(algorithm) ? '; số ưu tiên nhỏ hơn = ưu tiên cao hơn' : ''}). Lập lịch bằng ${name.vi}${quantum ? ` với quantum = ${quantum}` : ''}. ${rule.vi} Tính thời gian chờ trung bình (AWT), thời gian phản hồi trung bình (ART) và thời gian hoàn thành trung bình (ATAT) (làm tròn 3 chữ số thập phân).`,
      `Schedule the ${n} processes below with ${name.en}${quantum ? `, quantum = ${quantum}` : ''} (ignore context switches${isPriority(algorithm) ? '; a smaller priority number = higher priority' : ''}). ${rule.en} Find the average waiting time (AWT), average response time (ART) and average turnaround time (ATAT) (round to 3 decimals).`,
    ),
    table: {
      headers: [PROCESS, 'Arrival (AT)', 'Burst (BT)', 'Priority'],
      rows: processes.map(p => [p.id, p.arrival, p.burst, p.priority]),
    },
    fields: [
      num('awt', 'AWT trung bình', Number(res.averages.waiting.toFixed(3)), 0.01),
      num('art', 'ART trung bình', Number(res.averages.response.toFixed(3)), 0.01),
      num('atat', 'ATAT trung bình', Number(res.averages.turnaround.toFixed(3)), 0.01),
    ],
    visual: { kind: 'gantt', data: res },
    steps: [
      ...explainSchedule(res, algorithm),
      ...explainTimes(res),
      averageLine('AWT', res, 'waiting'),
      averageLine('ART', res, 'response'),
      averageLine('ATAT', res, 'turnaround'),
    ],
  };
}

const randomTable = algorithm => rand => {
  const quantum = algorithm === 'rr' ? between(rand, 4, 5) : undefined;
  const processes = retry(() => randomProcesses(rand, 8, { priority: true }), p => worthScheduling(p, { algorithm, quantum }));
  return { processes, algorithm, quantum };
};

const TABLES = {
  A: [[0, 7, 3], [1, 4, 2], [2, 8, 4], [4, 3, 1], [5, 6, 3], [8, 2, 2], [9, 5, 1], [12, 4, 4]],
  B: [[0, 8, 2], [1, 4, 1], [2, 9, 3], [3, 5, 2], [4, 2, 4], [5, 6, 1], [6, 3, 5], [7, 7, 2]],
};
const toProcesses = rows => rows.map(([arrival, burst, priority], i) => ({ id: `P${i + 1}`, arrival, burst, ...(priority === undefined ? {} : { priority }) }));
const tableType = (id, table, algorithm, quantum) => ({
  id,
  topic: 'scheduling',
  type: `sched-${algorithm}`,
  params: { table, processes: toProcesses(TABLES[table]), algorithm, quantum },
  make: tableProblem,
  random: randomTable(algorithm),
});

const CLUSTERS = {
  'priority-preemptive': {
    title: () => bi('Priority có ngắt', 'Preemptive Priority'),
    note: () => bi('Lập lịch ưu tiên có ngắt (số nhỏ = ưu tiên cao) cho 7 tiến trình P1..P7.', 'Schedule the 7 processes P1..P7 with preemptive Priority (smaller number = higher priority).'),
  },
  srtf: {
    title: () => bi('SRTF', 'SRTF'),
    note: () => bi('Lập lịch SRTF cho 7 tiến trình P1..P7.', 'Schedule the 7 processes P1..P7 with SRTF.'),
  },
  rr: {
    title: q => bi(`Round Robin q = ${q}`, `Round Robin q = ${q}`),
    note: q => bi(`Lập lịch Round Robin với quantum = ${q} cho 7 tiến trình P1..P7.`, `Schedule the 7 processes P1..P7 with Round Robin, quantum = ${q}.`),
  },
};

function clusterProblem({ processes, algorithm, quantum }) {
  const res = scheduleCPU(processes, { algorithm, quantum });
  const title = CLUSTERS[algorithm].title(quantum);
  const note = CLUSTERS[algorithm].note(quantum);
  const rule = schedulingRule(algorithm);
  const hasPriority = isPriority(algorithm);
  return {
    title: bi(`Cụm 3 câu · ${title.vi} (7 tiến trình)`, `3-part set · ${title.en} (7 processes)`),
    prompt: bi(
      `${note.vi} ${rule.vi} Lưu ý: câu 1 hỏi AWT trung bình, câu 2 hỏi TỔNG thời gian phản hồi (Total RT — không chia cho 7), câu 3 hỏi ATAT trung bình (làm tròn 2 chữ số thập phân).`,
      `${note.en} ${rule.en} Note: field 1 asks for the average WT, field 2 for the TOTAL response time (Total RT, do not divide by 7), field 3 for the average TAT (round to 2 decimals).`,
    ),
    table: {
      headers: [PROCESS, 'Arrival (AT)', 'Burst (BT)', ...(hasPriority ? ['Priority'] : [])],
      rows: processes.map(p => [p.id, p.arrival, p.burst, ...(hasPriority ? [p.priority] : [])]),
    },
    fields: [
      num('awt', '1. Thời gian chờ trung bình (Average WT)', round2(res.averages.waiting), 0.02),
      num('totRt', '2. TỔNG thời gian phản hồi (Total RT)', res.totals.response, 0.01),
      num('atat', '3. Thời gian quay vòng trung bình (Average TAT)', round2(res.averages.turnaround), 0.02),
    ],
    visual: { kind: 'gantt', data: res },
    steps: [
      ...explainSchedule(res, algorithm),
      ...explainTimes(res),
      averageLine('Average WT', res, 'waiting'),
      totalLine('Total RT', res, 'response'),
      averageLine('Average TAT', res, 'turnaround'),
    ],
  };
}

const clusterType = (id, algorithm, rows, quantum) => ({
  id,
  topic: 'scheduling',
  params: { processes: toProcesses(rows), algorithm, quantum },
  make: clusterProblem,
  random: rand => {
    const q = algorithm === 'rr' ? between(rand, 3, 4) : undefined;
    const processes = retry(() => randomProcesses(rand, 7, { priority: isPriority(algorithm) }), p => worthScheduling(p, { algorithm, quantum: q }));
    return { processes, algorithm, quantum: q };
  },
});

function singleProblem({ first, second }) {
  const a = scheduleCPU(first, { algorithm: 'sjf' });
  const b = scheduleCPU(second, { algorithm: 'priority' });
  const p4 = a.metrics[3];
  const listA = first.map(p => `${p.id}(${p.arrival},${p.burst})`).join(', ');
  const listB = second.map(p => `${p.id}(${p.arrival},${p.burst},${p.priority})`).join(', ');
  const order = a.segments.map(s => `${s.id}[${s.start}–${s.end}]`).join(' → ');
  const waits = b.segments.map(s => b.metrics.find(m => m.id === s.id).waiting);
  const waitOrder = b.segments.map((s, i) => `${s.id}[${s.start}–${s.end}] (WT=${waits[i]})`).join(' → ');
  return {
    title: 'Tính nhanh · TAT của một tiến trình và Tổng WT',
    prompt: bi(
      `Mỗi tiến trình ghi dạng P(thời điểm đến AT, thời lượng CPU BT, độ ưu tiên nếu có). Bằng nhau thì chọn tiến trình đến trước.\n• Câu 1 (SJF không ngắt): ${listA}. Tính thời gian hoàn thành (turnaround time) của riêng P4.\n• Câu 2 (Priority không ngắt, số nhỏ ưu tiên cao): ${listB}. Tính TỔNG thời gian chờ của tất cả 4 tiến trình.`,
      `Each process is written P(arrival time AT, CPU burst BT, priority if any). On a tie, pick the process that arrived first.\n• Part 1 (non-preemptive SJF): ${listA}. Find the turnaround time of P4 alone.\n• Part 2 (non-preemptive Priority, small number = high priority): ${listB}. Find the TOTAL waiting time of all 4 processes.`,
    ),
    fields: [
      num('tat4', 'Câu 1 · Turnaround time của P4', p4.turnaround, 0.01),
      num('totWt', 'Câu 2 · Tổng thời gian chờ (Total WT)', b.totals.waiting, 0.01),
    ],
    visual: [{ kind: 'gantt', data: a }, { kind: 'gantt', data: b }],
    steps: [
      ...explainSchedule(a, 'sjf').slice(0, -1),
      bi(`Câu 1 (SJF): ${order} ⇒ TAT(P4) = CT − AT = ${p4.completion} − ${p4.arrival} = ${p4.turnaround}.`, `Part 1 (SJF): ${order} ⇒ TAT(P4) = CT − AT = ${p4.completion} − ${p4.arrival} = ${p4.turnaround}.`),
      ...explainSchedule(b, 'priority').slice(0, -1),
      bi(`Câu 2 (Priority NP): ${waitOrder} ⇒ Tổng WT = ${plus(waits)} = ${b.totals.waiting}.`, `Part 2 (Priority NP): ${waitOrder} ⇒ Total WT = ${plus(waits)} = ${b.totals.waiting}.`),
    ],
  };
}

const rounding = x => (Math.abs(x * 100 - Math.round(x * 100)) < 1e-9 ? bi('', '') : bi(' (làm tròn 2 chữ số thập phân)', ' (round to 2 decimals)'));

function speedupProblem({ serial, cores }) {
  const sol = solveAmdahl({ serial, cores });
  const s = percent(serial);
  const note = rounding(sol.speedup);
  return {
    title: bi(`Amdahl với ${s}% tuần tự trên ${cores} lõi`, `Amdahl with ${s}% serial on ${cores} cores`),
    prompt: bi(
      `Một chương trình có ${s}% thực hiện tuần tự và ${100 - s}% có thể thực hiện song song. Khi chạy trên ${cores} lõi, mức tăng tốc tối đa theo định luật Amdahl là bao nhiêu lần${note.vi}?`,
      `A program is ${s}% serial and ${100 - s}% can run in parallel. On ${cores} cores, what is the maximum speedup by Amdahl's law${note.en}?`,
    ),
    fields: [num('speedup', 'Speedup tối đa (lần)', round2(sol.speedup), 0.01)],
    visual: { kind: 'amdahl', data: sol },
    steps: sol.steps,
  };
}

function limitProblem({ serial }) {
  const sol = solveAmdahl({ serial, cores: Infinity });
  const s = percent(serial);
  const note = rounding(sol.speedup);
  return {
    title: 'Amdahl khi số lõi N → ∞',
    prompt: bi(
      `Một chương trình có ${s}% thành phần tuần tự. Nếu số lõi xử lý tăng đến vô hạn, mức tăng tốc tối đa có thể đạt được là bao nhiêu lần${note.vi}?`,
      `A program is ${s}% serial. If the number of cores grows without limit, what is the maximum speedup it can reach${note.en}?`,
    ),
    fields: [num('limit', 'Speedup tối đa (lần)', round2(sol.speedup), 0.01)],
    visual: { kind: 'amdahl', data: sol },
    steps: sol.steps,
  };
}

function boundProblem({ serial, cores }) {
  const sol = solveAmdahl({ serial, cores });
  const s = percent(serial);
  const bound = sol.speedup.toFixed(2);
  const limit = `1 / S = 1 / ${serial} = ${round2(sol.limit)}`;
  return {
    title: bi(`Cận trên Amdahl trên ${cores} lõi (${100 - s}% song song)`, `Amdahl bound on ${cores} cores (${100 - s}% parallel)`),
    prompt: bi(
      `Một chương trình có ${100 - s}% khối lượng công việc song song hóa được và ${s}% tuần tự, chạy trên ${cores} lõi. Tính cận trên lý thuyết theo định luật Amdahl (làm tròn 2 chữ số thập phân) và giới hạn khi N → ∞.`,
      `A program with ${100 - s}% parallel work and ${s}% serial work runs on ${cores} cores. Find the theoretical bound by Amdahl's law (round to 2 decimals) and the limit as N → ∞.`,
    ),
    fields: [
      num('bound', bi(`Cận trên Amdahl trên ${cores} lõi`, `Amdahl bound on ${cores} cores`), Number(bound), 0.02),
      num('limit', 'Giới hạn khi N → ∞', round2(sol.limit), 0.01),
    ],
    visual: { kind: 'amdahl', data: sol },
    steps: [
      ...sol.steps,
      bi(`Khi N → ∞: giới hạn = ${limit}.`, `As N → ∞: limit = ${limit}.`),
      bi(`Lưu ý: ${comma(bound)} là giới hạn lý tưởng, chưa tính overhead tạo luồng và đồng bộ. Tốc độ đo được trên máy thật phải nhỏ hơn số này.`, `Note: ${bound} is the ideal limit, without thread creation and synchronisation overhead. The speedup measured on a real machine must be lower.`),
    ],
  };
}

function twoSpeedupsProblem({ parallel, cores, other }) {
  const a = solveAmdahl({ serial: (100 - parallel) / 100, cores });
  const b = solveAmdahl({ serial: (100 - other) / 100, cores: Infinity });
  const f = x => x.toFixed(2);
  const lines = c => [
    `${c(f(a.parallel))} ⇒ S = ${c(f(a.serial))}, N = ${cores} ⇒ Speedup = 1 / (${c(f(a.serial))} + ${c(f(a.parallel))}/${cores}) = 1 / ${c(formatNumber(a.serial + a.parallel / cores, 4))} = ${formatNumber(a.speedup, 3)} ≈ ${c(f(a.speedup))}.`,
    `${c(f(b.parallel))} ⇒ S = ${c(f(b.serial))}, N → ∞ ⇒ Speedup = 1 / ${c(f(b.serial))} = ${formatNumber(b.speedup, 3)} ≈ ${c(f(b.speedup))}.`,
  ];
  const [vi1, vi2] = lines(comma);
  const [en1, en2] = lines(String);
  return {
    title: bi(`Amdahl ${cores} lõi (${parallel}% song song) và N → ∞ (${other}% song song)`, `Amdahl on ${cores} cores (${parallel}% parallel) and N → ∞ (${other}% parallel)`),
    prompt: bi(
      `Làm tròn 2 chữ số thập phân:\n• Câu 1: Một chương trình có ${parallel}% có thể song song hóa. Nếu chạy trên ${cores} lõi, tốc độ tăng tối đa là bao nhiêu?\n• Câu 2: Một chương trình có ${other}% song song hóa được. Nếu chạy trên rất nhiều lõi (N → ∞), mức tăng tốc tối đa bằng bao nhiêu lần?`,
      `Round to 2 decimals:\n• Part 1: ${parallel}% of a program can be parallelised. What is the maximum speedup on ${cores} cores?\n• Part 2: ${other}% of a program can be parallelised. What is the maximum speedup on very many cores (N → ∞)?`,
    ),
    fields: [
      num('q23', bi(`Câu 1 · Speedup trên ${cores} lõi`, `Part 1 · Speedup on ${cores} cores`), round2(a.speedup), 0.02),
      num('q24', 'Câu 2 · Speedup khi N → ∞', round2(b.speedup), 0.02),
    ],
    visual: { kind: 'amdahl', data: a },
    steps: [
      bi(`Câu 1: phần song song = ${vi1}`, `Part 1: parallel part = ${en1}`),
      bi(`Câu 2: phần song song = ${vi2}`, `Part 2: parallel part = ${en2}`),
    ],
  };
}

function oneResource({ total, allocation, max, request = 0 }) {
  const free = total - sum(allocation);
  const state = { allocation: allocation.map(a => [a]), max: max.map(m => [m]), available: [free], ...tapes };
  return {
    free,
    need: max.map((m, i) => m - allocation[i]),
    now: solveBanker(state),
    asked: solveBankerRequest({ ...state, processIndex: 2, request: [request] }),
  };
}

const tapeTable = ({ allocation, max }) => ({ headers: [PROCESS, 'Max', 'Allocation (t0)'], rows: allocation.map((a, i) => [`P${i}`, max[i], a]) });
const stateLine = ({ total, allocation }, { free, need }) => `Available = ${total} − (${plus(allocation)}) = ${free}; Need = (${need.join(', ')}).`;
const requestTitle = ({ total, request }) => bi(`Banker 1 loại tài nguyên · ${total} băng từ, P2 xin thêm ${request}`, `Banker with 1 resource type · ${total} tape drives, P2 asks for ${request} more`);

function requestProblem(params) {
  const { total, allocation, max, request } = params;
  const sol = oneResource(params);
  const line = stateLine(params, sol);
  return {
    title: requestTitle(params),
    prompt: bi(
      `Hệ thống có ${total} băng từ và 3 tiến trình P0, P1, P2 với Max = (${max.join(', ')}) và Allocation tại t0 = (${allocation.join(', ')}). Tính Available tại t0, kiểm tra t0 an toàn không, và nếu tại t1 P2 yêu cầu thêm ${request} băng từ thì Available mới là bao nhiêu và có cấp được không (Co / Khong)?`,
      `A system has ${total} tape drives and 3 processes P0, P1, P2 with Max = (${max.join(', ')}) and Allocation at t0 = (${allocation.join(', ')}). Find Available at t0, check whether t0 is safe, and if P2 asks for ${request} more tape drives at t1, find the new Available and whether the request can be granted (Yes / No).`,
    ),
    table: tapeTable(params),
    fields: [
      num('avail0', 'Available tại t0', sol.free),
      yesNo('safe0', 'Tại t0 an toàn? (Co / Khong)', sol.now.safe),
      num('avail1', bi(`Available giả định sau khi cấp +${request} cho P2`, `Assumed Available after giving +${request} to P2`), sol.free - request),
      yesNo('grant', 'Cấp được cho P2? (Co / Khong)', sol.asked.granted),
    ],
    visual: { kind: 'banker', data: sol.asked.safety },
    steps: [
      bi(`Tại t0: ${line}`, `At t0: ${line}`),
      ...sol.now.trace.map(t => bi(`[t0] ${t.text.vi}`, `[t0] ${t.text.en}`)),
      ...sol.asked.steps,
    ],
  };
}

function equalMaxProblem(params) {
  const { total, allocation, max, request } = params;
  const sol = oneResource(params);
  const line = stateLine(params, sol);
  const chain = done => sol.now.trace.map((t, i, all) => `${t.process} ${done}${i < all.length - 1 ? ` (Work=${t.workAfter[0]})` : ''}`).join(' → ');
  return {
    title: requestTitle(params),
    prompt: bi(
      `Hệ thống có ${total} băng từ và 3 tiến trình P0, P1, P2 đều có Max = ${max[0]}; Allocation tại t0 = (${allocation.join(', ')}). Kiểm tra t0 an toàn không (Co / Khong), và nếu tại t1 P2 yêu cầu thêm ${request} băng từ thì có cấp được không (Co / Khong)?`,
      `A system has ${total} tape drives and 3 processes P0, P1, P2, each with Max = ${max[0]}; Allocation at t0 = (${allocation.join(', ')}). Is t0 safe (Yes / No), and if P2 asks for ${request} more tape drives at t1, can the request be granted (Yes / No)?`,
    ),
    table: tapeTable(params),
    fields: [
      num('avail0', 'Available tại t0', sol.free),
      yesNo('safe0', 't0 có chuỗi an toàn? (Co / Khong)', sol.now.safe),
      yesNo('grant', bi(`Cấp +${request} cho P2 vẫn an toàn? (Co / Khong)`, `Still safe after giving +${request} to P2? (Yes / No)`), sol.asked.granted),
    ],
    visual: { kind: 'banker', data: sol.now },
    steps: [
      bi(`Tại t0: ${line} ${chain('xong')} ⇒ An toàn.`, `At t0: ${line} ${chain('finishes')} ⇒ safe.`),
      ...sol.asked.steps,
    ],
  };
}

const randomRequest = equalMax => rand => {
  const granted = rand(2) === 1;
  return retry(() => {
    const allocation = [0, 1, 2].map(() => (equalMax ? between(rand, 0, 3) : between(rand, 2, 7)));
    const same = between(rand, 4, 8);
    const max = allocation.map(a => (equalMax ? same : a + between(rand, 2, 6)));
    return { total: sum(allocation) + between(rand, 2, 6), allocation, max, request: between(rand, 1, 4) };
  }, params => {
    const { free, need, now, asked } = oneResource(params);
    return now.safe && params.request <= Math.min(free, need[2]) && asked.granted === granted;
  });
};

function safetyProblem(params) {
  const { total, allocation, max } = params;
  const { free, need, now } = oneResource(params);
  const min = Math.min(...need);
  const stuck = now.unfinished.join(', ');
  const order = `<${now.sequence.join(', ')}>`;
  const verdict = now.safe
    ? bi(`Mọi tiến trình đều xong theo thứ tự ${order} ⇒ Trạng thái AN TOÀN.`, `Every process finishes in the order ${order} ⇒ the state is SAFE.`)
    : now.trace.length
      ? bi(`Còn lại ${stuck} có Need lớn hơn Work ⇒ Trạng thái KHÔNG an toàn.`, `Left over: ${stuck}, with Need above Work ⇒ the state is NOT safe.`)
      : bi(`Không có tiến trình nào thỏa Need ≤ Available (min Need = ${min} > ${free}) ⇒ Trạng thái KHÔNG an toàn.`, `No process has Need ≤ Available (min Need = ${min} > ${free}) ⇒ the state is NOT safe.`);
  return {
    title: bi(`Kiểm tra an toàn · ${total} băng từ`, `Safety check · ${total} tape drives`),
    prompt: bi(
      `Hệ thống có ${total} băng từ và 3 tiến trình P0, P1, P2 với Max = (${max.join(', ')}), Allocation = (${allocation.join(', ')}). Tính Available, Need nhỏ nhất và xác định trạng thái tại t0 có an toàn không (Co / Khong).`,
      `A system has ${total} tape drives and 3 processes P0, P1, P2 with Max = (${max.join(', ')}), Allocation = (${allocation.join(', ')}). Find Available, the smallest Need, and whether the state at t0 is safe (Yes / No).`,
    ),
    table: tapeTable(params),
    fields: [
      num('avail', 'Available tại t0', free),
      num('minNeed', 'Need nhỏ nhất trong 3 tiến trình', min),
      yesNo('safe', 'An toàn? (Co / Khong)', now.safe),
    ],
    visual: { kind: 'banker', data: now },
    steps: [
      `Available = ${total} − (${plus(allocation)}) = ${free}.`,
      `Need: ${need.map((n, i) => `P${i} = ${n}`).join(', ')}.`,
      ...now.trace.map(t => t.text),
      verdict,
    ],
  };
}

function randomSafety(rand) {
  const safe = rand(2) === 1;
  return retry(() => {
    const allocation = [0, 1, 2].map(() => between(rand, 1, 7));
    return { total: sum(allocation) + between(rand, 1, 4), allocation, max: allocation.map(a => a + between(rand, 1, 7)) };
  }, params => oneResource(params).now.safe === safe);
}

export function randomWaitFor(rand) {
  const ps = shuffled(rand, ['P1', 'P2', 'P3', 'P4']);
  const rs = shuffled(rand, ['R1', 'R2', 'R3', 'R4']);
  const held = Object.fromEntries(ps.map((p, i) => [p, rs[i]]));
  const size = pick(rand, [0, 2, 3, 3, 4]);
  const target = Object.fromEntries(ps.map((p, i) => [p, i < size ? ps[(i + 1) % size] : i ? ps[rand(i)] : null]));
  const names = [...ps].sort();
  return {
    holds: Object.fromEntries(names.map(p => [p, [held[p]]])),
    requests: Object.fromEntries(names.map(p => [p, target[p] ? [held[target[p]]] : []])),
  };
}

export function explainWaitFor({ holds, requests }) {
  const sol = solveWaitForGraph({ holds, requests });
  const pairs = map => Object.entries(map).flatMap(([p, list]) => list.map(r => [p, r]));
  const path = findRagCycle({ holds: pairs(holds), requests: pairs(requests) }).filter(node => node.startsWith('P'));
  const cycle = [...path].sort();
  const names = cycle.join(', ');
  const ring = [...path, path[0]].join(' → ');
  const outside = sol.processes.filter(p => !cycle.includes(p)).join(', ');
  const edges = (waits, holder) => sol.waitForEdges.map(e => `${e.from} ${waits} ${e.resource} (${holder(e.to)}) ⇒ ${e.from}→${e.to}`).join('; ');
  const closing = cycle.length
    ? [
      bi(`Chu trình khép kín duy nhất là ${ring} ⇒ có deadlock.`, `The only closed cycle is ${ring} ⇒ there is a deadlock.`),
      outside
        ? bi(`${outside} bị chặn nhưng không nằm trên chu trình ⇒ tập tham gia chu trình là ${names}.`, `Blocked but not on the cycle: ${outside} ⇒ the processes in the cycle are ${names}.`)
        : bi(`Mọi tiến trình đều nằm trên chu trình: ${names}.`, `Every process is on the cycle: ${names}.`),
    ]
    : [bi('Đi theo mũi tên không quay về được điểm đầu ⇒ không có chu trình, không có deadlock.', 'Following the arrows never leads back to the start ⇒ no cycle, no deadlock.')];
  return {
    sol,
    cycle,
    steps: [
      bi(`Dựng cạnh đồ thị chờ Wait-for Graph: ${edges('chờ', p => `${p} giữ`)}.`, `Build the wait-for graph edges: ${edges('waits for', p => `held by ${p}`)}.`),
      ...closing,
    ],
  };
}

function waitForProblem(params) {
  const { sol, cycle, steps } = explainWaitFor(params);
  const names = cycle.join(', ');
  const cycleLabel = 'Tiến trình trong chu trình deadlock';
  return {
    title: 'Wait-for Graph (4 tiến trình)',
    prompt: bi(
      'Hệ thống có 4 tiến trình P1..P4 và 4 tài nguyên đơn thể hiện R1..R4 với trạng thái như bảng dưới. Xác định có deadlock không (Co / Khong) và liệt kê đúng các tiến trình tham gia chu trình deadlock (cách nhau bằng dấu phẩy, vd P1, P2). Nếu không có deadlock, điền Khong vào cả hai ô.',
      'A system has 4 processes P1..P4 and 4 single-instance resources R1..R4 in the state below. Is there a deadlock (Yes / No), and which processes are in the deadlock cycle (separate them with commas, e.g. P1, P2)? If there is no deadlock, enter No in both fields.',
    ),
    table: {
      headers: [PROCESS, 'Đang giữ', 'Đang yêu cầu'],
      rows: sol.processes.map(p => [p, params.holds[p].join(', '), params.requests[p].join(', ') || '—']),
    },
    fields: [
      yesNo('has', 'Có deadlock? (Co / Khong)', sol.hasDeadlock),
      names ? word('cycle', cycleLabel, names, [names], { unorderedSet: true }) : yesNo('cycle', cycleLabel, false),
    ],
    visual: { kind: 'wait-for', data: sol },
    steps,
  };
}

const vector = v => `(${v.join(',')})`;
const spaced = v => `(${v.join(', ')})`;
const vectorField = (key, label, v) => word(key, label, v.join(','), [v.join(','), vector(v), v.join(' ')]);

function bankerProblem({ allocation, max, available, request }) {
  const processIds = allocation.map((_, i) => `P${i}`);
  const asked = solveBankerRequest({ allocation, max, available, processIndex: 1, request, processIds, resourceIds: ['A', 'B', 'C'] });
  const need = allocation.map((row, i) => row.map((a, j) => max[i][j] - a));
  return {
    title: 'Banker 3 loại tài nguyên (A, B, C)',
    prompt: bi(
      `Cho trạng thái hệ thống 5 tiến trình P0..P4 và 3 loại tài nguyên A, B, C với Available = ${spaced(available)}. Tính Need của P0 (dạng a,b,c), và khi P1 yêu cầu Request[1] = ${spaced(request)} thì Available giả định là bao nhiêu và có cấp được không?`,
      `A system has 5 processes P0..P4 and 3 resource types A, B, C with Available = ${spaced(available)}. Find the Need of P0 (as a,b,c), and when P1 makes Request[1] = ${spaced(request)}, find the assumed Available and whether it can be granted.`,
    ),
    table: {
      headers: [PROCESS, 'Allocation (A,B,C)', 'Max (A,B,C)'],
      rows: processIds.map((p, i) => [p, allocation[i].join(', '), max[i].join(', ')]),
    },
    fields: [
      vectorField('need0', bi('Need[P0] (dạng a,b,c)', 'Need[P0] (as a,b,c)'), need[0]),
      vectorField('availNew', bi(`Available sau khi cấp P1=${vector(request)}`, `Available after giving P1=${vector(request)}`), asked.newAvailable),
      yesNo('grant', 'Cấp được cho P1? (Co / Khong)', asked.granted),
    ],
    visual: { kind: 'banker', data: asked.safety },
    steps: [
      `Need = Max − Allocation: ${processIds.map((p, i) => `${p}=${vector(need[i])}`).join(', ')}.`,
      ...asked.steps,
      ...asked.safety.trace.map(t => t.text),
    ],
  };
}

export function randomBanker(rand) {
  const row = (min, max) => [0, 1, 2].map(() => between(rand, min, max));
  const allocation = Array.from({ length: 5 }, () => row(0, 3));
  return { allocation, max: allocation.map(a => a.map(x => x + between(rand, 0, 5))), available: row(1, 4) };
}

function randomBankerRequest(rand) {
  const granted = rand(2) === 1;
  return retry(() => {
    const state = randomBanker(rand);
    const request = state.available.map((a, j) => rand(Math.min(a, state.max[1][j] - state.allocation[1][j]) + 1));
    return { ...state, request };
  }, state => state.request.some(Boolean)
    && state.max.every((m, i) => m.some((x, j) => x > state.allocation[i][j]))
    && solveBanker(state).safe
    && solveBankerRequest({ ...state, processIndex: 1 }).granted === granted);
}

export function randomRag(rand) {
  const size = 2 + rand(2);
  const kind = pick(rand, ['single', 'free', 'held', 'waiting', 'open']);
  const outsider = kind === 'held' || kind === 'waiting';
  const names = (letter, count) => shuffled(rand, Array.from({ length: count }, (_, i) => `${letter}${i + 1}`));
  const ps = names('P', size + (outsider ? 1 : 0));
  const rs = names('R', size);
  const spots = size === 2 ? [[40, 100], [130, 40], [220, 100], [130, 160]] : [[80, 40], [180, 40], [225, 100], [180, 160], [80, 160], [35, 100]];
  const at = Object.fromEntries(rs.flatMap((r, i) => [[ps[i], spots[2 * i]], [r, spots[2 * i + 1]]]));
  const holds = rs.map((r, i) => [ps[(i + 1) % size], r]);
  const requests = rs.map((r, i) => [ps[i], r]);
  if (kind === 'open') requests.splice(rand(size), 1);
  if (outsider) {
    at[ps[size]] = [130, 100];
    holds.push([ps[size], rs[0]]);
    if (kind === 'waiting') requests.push([ps[size], rs[1]]);
  }
  const instances = Object.fromEntries([...rs].sort().map(r => [r, r === rs[0] && (outsider || kind === 'free') ? 2 : 1]));
  return { instances, holds: holds.sort(), requests: requests.sort(), at };
}

function ragProblem(graph) {
  const { instances, holds, requests } = graph;
  const sol = solveRag(graph);
  const processes = [...new Set(holds.map(([p]) => p))].sort();
  const types = Object.keys(instances).length;
  const listFor = (pairs, p) => pairs.filter(([q]) => q === p).map(([, r]) => r).join(', ') || '—';
  const counts = has => Object.entries(instances).map(([r, n]) => `${r} ${has} ${n}`).join(', ');
  const [rule, accepted] = {
    certain: ['Chac chan', ['chac chan', 'chắc chắn', 'certain']],
    possible: ['Co the', ['co the', 'có thể', 'possible']],
    impossible: ['Khong the', ['khong the', 'không thể', 'impossible']],
  }[sol.verdict];
  return {
    title: bi(`Vẽ đồ thị RAG · ${processes.length} tiến trình, ${types} loại tài nguyên`, `Draw the RAG · ${processes.length} processes, ${types} resource types`),
    prompt: bi(
      `Vẽ đồ thị cấp phát tài nguyên (RAG) ra giấy cho bảng dưới đây rồi trả lời. Tài nguyên không bị trưng dụng. Số thể hiện: ${counts('có')}. Mỗi lần giữ hoặc yêu cầu là 1 thể hiện.`,
      `Draw the resource allocation graph (RAG) on paper for the table below, then answer. Resources cannot be preempted. Instances: ${counts('has')}. Every hold or request is for 1 instance.`,
    ),
    table: { headers: [PROCESS, 'Đang giữ', 'Đang yêu cầu'], rows: processes.map(p => [p, listFor(holds, p), listFor(requests, p)]) },
    fields: [
      yesNo('cycle', bi('Đồ thị có chu trình? (Co / Khong)', 'Is there a cycle? (Yes / No)'), sol.cycle.length > 0),
      word('rule', bi('Chỉ theo quy tắc chu trình, deadlock: Chac chan / Co the / Khong the?', 'By the cycle rule alone, deadlock is: Certain / Possible / Impossible?'), rule, accepted),
      yesNo('full', bi('Xét đầy đủ trạng thái, có deadlock? (Co / Khong)', 'Looking at the full state, is there a deadlock? (Yes / No)'), sol.deadlocked.length > 0),
    ],
    visual: { kind: 'rag', data: [graph] },
    steps: [...sol.steps, ...sol.fullSteps],
  };
}

function baseLimitProblem({ parts }) {
  const rows = parts.map(([base, limit, logical], i) => ({ name: `P${i + 2}`, base, limit, logical, ...solveBaseLimit(base, limit, logical) }));
  return {
    title: 'Base / Limit chuyển đổi địa chỉ',
    prompt: bi(
      `Tính địa chỉ vật lý (điền -1 nếu địa chỉ logic không hợp lệ):${rows.map(r => `\n• Tiến trình ${r.name}: Base = ${r.base}, Limit = ${r.limit}, địa chỉ logic = ${r.logical}.`).join('')}`,
      `Find the physical address (enter -1 if the logical address is not valid):${rows.map(r => `\n• Process ${r.name}: Base = ${r.base}, Limit = ${r.limit}, logical address = ${r.logical}.`).join('')}`,
    ),
    fields: rows.map(r => num(r.name.toLowerCase(), bi(`Địa chỉ vật lý của ${r.name}`, `Physical address for ${r.name}`), r.physical)),
    steps: rows.map(r => (r.valid
      ? bi(`${r.name}: 0 ≤ ${r.logical} < ${r.limit} hợp lệ ⇒ ${r.base} + ${r.logical} = ${r.physical}.`, `${r.name}: 0 ≤ ${r.logical} < ${r.limit} is valid ⇒ ${r.base} + ${r.logical} = ${r.physical}.`)
      : bi(`${r.name}: ${r.logical} ≥ ${r.limit} (Limit) không hợp lệ ⇒ trap lỗi địa chỉ (-1).`, `${r.name}: ${r.logical} ≥ ${r.limit} (Limit) is not valid ⇒ addressing-error trap (-1).`))),
  };
}

const offsetFor = (rand, limit, valid) => (valid ? 10 * between(rand, 1, limit / 10 - 1) : limit + 50 * rand(5));
const mixedValidity = (rand, count) => retry(() => Array.from({ length: count }, () => rand(3) > 0), list => list.includes(true) && (count < 3 || list.includes(false)));

function fitProblem({ holes, size }) {
  const { firstFit, bestFit, worstFit } = solveAllocationFit(holes, size);
  const list = holes.map(h => `${h} KB`).join(', ');
  const fits = holes.filter(h => h >= size).map(h => `${h} KB`).join(', ');
  return {
    title: 'First-fit, Best-fit, Worst-fit',
    prompt: bi(
      `Danh sách vùng nhớ rỗi (holes) theo thứ tự: ${list}. Cần cấp phát tiến trình ${size} KB. Điền kích thước hole (theo KB) được chọn theo từng chiến lược.`,
      `Free memory holes, in order: ${list}. A process needs ${size} KB. Enter the size (in KB) of the hole chosen by each strategy.`,
    ),
    fields: [
      num('first', 'First-fit (KB)', firstFit.size),
      num('best', 'Best-fit (KB)', bestFit.size),
      num('worst', 'Worst-fit (KB)', worstFit.size),
    ],
    steps: [
      bi(`Các hole đủ chứa ${size} KB là ${fits}.`, `Holes that fit ${size} KB: ${fits}.`),
      bi(`First-fit chọn hole đủ lớn đầu tiên gặp: ${firstFit.size} KB.`, `First-fit takes the first hole that is large enough: ${firstFit.size} KB.`),
      bi(`Best-fit chọn hole đủ lớn nhỏ nhất: ${bestFit.size} KB (dư ${bestFit.size - size} KB).`, `Best-fit takes the smallest hole that is large enough: ${bestFit.size} KB (${bestFit.size - size} KB left).`),
      bi(`Worst-fit chọn hole lớn nhất: ${worstFit.size} KB.`, `Worst-fit takes the largest hole: ${worstFit.size} KB.`),
    ],
  };
}

function mftProblem({ partition, sizes }) {
  const sol = solveMFT(partition, sizes);
  const list = sizes.map((s, i) => `P${i + 1} = ${s} KB`).join(', ');
  const total = `${plus(sol.allocated.map(a => a.waste))} = ${sol.totalInternalFrag} KB`;
  return {
    title: 'Phân mảnh trong MFT',
    prompt: bi(
      `Hệ điều hành dùng cấp phát phân vùng cố định MFT với mỗi partition = ${partition} KB. Các tiến trình đến gồm: ${list}. Tính tổng phân mảnh trong (internal fragmentation) theo KB.`,
      `An operating system uses fixed partitions (MFT) of ${partition} KB each. The arriving processes are ${list}. Find the total internal fragmentation in KB.`,
    ),
    fields: [num('frag', 'Tổng phân mảnh trong (KB)', sol.totalInternalFrag)],
    steps: [
      ...sizes.map((s, i) => (s <= partition
        ? bi(`P${i + 1} (${s} KB ≤ ${partition} KB): cấp được, dư ${partition} − ${s} = ${partition - s} KB.`, `P${i + 1} (${s} KB ≤ ${partition} KB): fits, leaving ${partition} − ${s} = ${partition - s} KB.`)
        : bi(`P${i + 1} (${s} KB > ${partition} KB): vượt kích thước partition nên KHÔNG cấp phát được (không tính phân mảnh trong).`, `P${i + 1} (${s} KB > ${partition} KB): larger than the partition, so it CANNOT be allocated (no internal fragmentation counted).`))),
      bi(`Tổng phân mảnh trong = ${total}.`, `Total internal fragmentation = ${total}.`),
    ],
  };
}

function mvtProblem({ holes, used, size }) {
  const names = ['A', 'B', 'C', 'D'];
  const free = sum(holes);
  const largest = Math.max(...holes);
  const hole = `Hole ${names[holes.indexOf(largest)]} = ${largest} KB`;
  const layout = holes.flatMap((h, i) => [`Hole ${names[i]} (${h} KB)`, ...(i < used.length ? [`P${i + 1} (${used[i]} KB)`] : [])]).join(', ');
  return {
    title: 'MVT tổng bộ nhớ trống và compaction',
    prompt: bi(
      `HĐH dùng MVT có bố cục: ${layout}. Tính tổng bộ nhớ trống (KB) và cho biết P4 (${size} KB) có cấp được không nếu không làm compaction (Co / Khong).`,
      `An OS using MVT has this layout: ${layout}. Find the total free memory (KB) and whether P4 (${size} KB) can be loaded without compaction (Yes / No).`,
    ),
    fields: [
      num('free', 'Tổng bộ nhớ trống (KB)', free),
      yesNo('canFit', bi(`Cấp được P4 = ${size} KB không compaction? (Co / Khong)`, `Can P4 = ${size} KB be loaded without compaction? (Yes / No)`), largest >= size),
    ],
    steps: [
      bi(`Tổng bộ nhớ trống = ${plus(holes)} = ${free} KB.`, `Total free memory = ${plus(holes)} = ${free} KB.`),
      largest >= size
        ? bi(`Hole liên tục lớn nhất là ${hole} ≥ ${size} KB ⇒ cấp được ngay, không cần compaction.`, `The largest contiguous hole is ${hole} ≥ ${size} KB ⇒ it fits right away, no compaction needed.`)
        : bi(`Hole liên tục lớn nhất chỉ là ${hole} < ${size} KB ⇒ không cấp được nếu không compaction (phân mảnh ngoài).`, `The largest contiguous hole is only ${hole} < ${size} KB ⇒ it does not fit without compaction (external fragmentation).`),
    ],
  };
}

function bitsProblem({ ramMb, pageKb, bits }) {
  const { offsetBits: d, frameBits: f, pageBits: p } = solvePagingBits({ ramBytes: ramMb * 1024 ** 2, pageBytes: pageKb * 1024, logicalBits: bits });
  const ram = ramMb >= 1024 ? `${ramMb / 1024} GB` : `${ramMb} MB`;
  return {
    title: 'Số bit Offset, Frame và Page',
    prompt: bi(
      `Hệ thống có RAM = ${ram}, kích thước trang Page size = ${pageKb} KB, địa chỉ logic = ${bits} bit. Tìm số bit dùng cho Offset, Frame number và Page number.`,
      `A system has RAM = ${ram}, page size = ${pageKb} KB and ${bits}-bit logical addresses. Find the number of bits for the offset, the frame number and the page number.`,
    ),
    fields: [
      num('offset', 'Số bit Offset (d)', d),
      num('frame', 'Số bit Frame number (f)', f),
      num('page', 'Số bit Page number (p)', p),
    ],
    steps: [
      bi(`Page size = ${pageKb} KB = ${power(d)} bytes ⇒ Offset cần ${d} bit.`, `Page size = ${pageKb} KB = ${power(d)} bytes ⇒ the offset needs ${d} bits.`),
      bi(`RAM = ${ram} = ${power(d + f)} bytes ⇒ số frame = ${power(d + f)} / ${power(d)} = ${power(f)} ⇒ Frame number cần ${f} bit.`, `RAM = ${ram} = ${power(d + f)} bytes ⇒ frames = ${power(d + f)} / ${power(d)} = ${power(f)} ⇒ the frame number needs ${f} bits.`),
      bi(`Địa chỉ logic = ${bits} bit ⇒ Page number = ${bits} − ${d} = ${p} bit.`, `Logical address = ${bits} bits ⇒ page number = ${bits} − ${d} = ${p} bits.`),
    ],
  };
}

function splitProblem({ pageKb, logical }) {
  const size = pageKb * 1024;
  const { page, offset } = solvePagingTranslate({ pageSize: size, logicalAddress: logical });
  return {
    title: 'Tách Page number và Offset',
    prompt: bi(
      `Hệ thống phân trang có Page size = ${pageKb} KB (${size} bytes). Với địa chỉ logic thập phân = ${logical}, hãy tìm Page number và Offset.`,
      `A paging system has page size = ${pageKb} KB (${size} bytes). For the decimal logical address ${logical}, find the page number and the offset.`,
    ),
    fields: [num('page', 'Page number (p)', page), num('offset', 'Offset (d)', offset)],
    steps: [
      `${pageKb} KB = ${size} bytes.`,
      `Page number = ⌊${logical} / ${size}⌋ = ${page}.`,
      `Offset = ${logical} mod ${size} = ${logical} − ${page * size} = ${offset}.`,
    ],
  };
}

function lookupProblem({ pageSize, table, page, offset }) {
  const frame = table[page];
  const physical = frame * pageSize + offset;
  const line = `${frame} × ${pageSize} + ${offset} = ${frame * pageSize} + ${offset} = ${physical}`;
  return {
    title: 'Tra bảng trang tính địa chỉ vật lý',
    prompt: bi(
      `Hệ thống có Page size = ${pageSize} bytes và bảng trang như bảng dưới. Cho địa chỉ logic (page = ${page}, offset = ${offset}), tính địa chỉ vật lý.`,
      `A system has page size = ${pageSize} bytes and the page table below. For logical address (page = ${page}, offset = ${offset}), find the physical address.`,
    ),
    table: { headers: ['Page', 'Frame'], rows: table.map((f, i) => [i, f]) },
    fields: [num('phys', 'Địa chỉ vật lý', physical)],
    steps: [
      bi(`Tra bảng trang: page ${page} ánh xạ tới frame ${frame}.`, `Page table: page ${page} maps to frame ${frame}.`),
      bi(`Địa chỉ vật lý = frame × page_size + offset = ${line}.`, `Physical address = frame × page_size + offset = ${line}.`),
    ],
  };
}

function tlbProblem({ n, e, high, low, threshold }) {
  const eat = alpha => round2(solveTlbEat({ memAccess: n, tlbLookup: e, hitRatio: alpha / 100 }).eat);
  const miss = 2 * n + e;
  const target = round2(miss - (n * threshold) / 100);
  const ratio = alpha => formatNumber(alpha / 100, 2);
  const line = (alpha, c) => `α = ${c(ratio(alpha))} ⇒ EAT = ${miss} − ${round2((n * alpha) / 100)} = ${eat(alpha)} ns.`;
  const solve = c => `EAT < ${target} ⇔ ${miss} − ${n}α < ${target} ⇔ ${n}α > ${round2(miss - target)} ⇔ α > ${c(ratio(threshold))}.`;
  return {
    title: 'TLB EAT và ngưỡng Hit Ratio',
    prompt: bi(
      `Cho thời gian truy cập bộ nhớ n = ${n} ns, thời gian tìm trong TLB ε = ${e} ns, bảng trang nằm trong bộ nhớ chính.\n• a) Tính EAT (ns) khi hit ratio α = ${high}%.\n• b) Tính EAT (ns) khi hit ratio α = ${low}%.\n• c) Tìm giá trị biên hit ratio α (dạng thập phân, không phải %) để EAT < ${target} ns.`,
      `Memory access time n = ${n} ns, TLB lookup time ε = ${e} ns, and the page table is in main memory.\n• a) Find EAT (ns) when the hit ratio α = ${high}%.\n• b) Find EAT (ns) when the hit ratio α = ${low}%.\n• c) Find the threshold hit ratio α (as a decimal, not a %) for EAT < ${target} ns.`,
    ),
    fields: [
      num('eat90', bi(`EAT khi α = ${high}% (ns)`, `EAT when α = ${high}% (ns)`), eat(high), 0.01),
      num('eat70', bi(`EAT khi α = ${low}% (ns)`, `EAT when α = ${low}% (ns)`), eat(low), 0.01),
      num('alpha', bi(`Ngưỡng hit ratio α (EAT < ${target} ns)`, `Threshold hit ratio α (EAT < ${target} ns)`), threshold / 100, 0.01),
    ],
    steps: [
      bi(`TLB hit: tra TLB rồi đọc dữ liệu, tốn n + ε = ${n + e} ns. TLB miss: tra TLB, đọc bảng trang trong RAM rồi đọc dữ liệu, tốn 2n + ε = ${miss} ns.`, `TLB hit: look up the TLB, then read the data: n + ε = ${n + e} ns. TLB miss: look up the TLB, read the page table in RAM, then read the data: 2n + ε = ${miss} ns.`),
      bi(`Công thức: EAT = α(n + ε) + (1 − α)(2n + ε) = 2n + ε − αn = ${miss} − ${n}α.`, `Formula: EAT = α(n + ε) + (1 − α)(2n + ε) = 2n + ε − αn = ${miss} − ${n}α.`),
      bi(line(high, comma), line(high, String)),
      bi(line(low, comma), line(low, String)),
      bi(solve(comma), solve(String)),
    ],
  };
}

function segmentProblem({ parts }) {
  const rows = parts.map(({ table, segment, offset }, i) => {
    const [base, limit] = table[segment];
    const segs = table.map(([b, l], s) => `${table.length === 1 ? 'Segment' : 'Seg'} ${s} (base=${b}, limit=${l})`).join(', ');
    return { letter: 'abc'[i], key: `b${15 + i}`, segs, segment, offset, base, limit, ...solveSegmentation(table.map(([b, l]) => ({ base: b, limit: l })), segment, offset) };
  });
  return {
    title: 'Chuyển địa chỉ Phân đoạn',
    prompt: bi(
      `Tính địa chỉ vật lý (điền -1 nếu vi phạm limit):${rows.map(r => `\n• Câu ${r.letter}: ${r.segs}, logic (${r.segment}, ${r.offset}).`).join('')}`,
      `Find the physical address (enter -1 if it breaks the limit):${rows.map(r => `\n• Part ${r.letter}: ${r.segs}, logical (${r.segment}, ${r.offset}).`).join('')}`,
    ),
    fields: rows.map(r => num(r.key, bi(`Câu ${r.letter} (địa chỉ vật lý hoặc -1)`, `Part ${r.letter} (physical address or -1)`), r.physical)),
    steps: rows.map(r => (r.valid
      ? bi(`Câu ${r.letter}: offset ${r.offset} < limit ${r.limit} ⇒ hợp lệ ⇒ ${r.base} + ${r.offset} = ${r.physical}.`, `Part ${r.letter}: offset ${r.offset} < limit ${r.limit} ⇒ valid ⇒ ${r.base} + ${r.offset} = ${r.physical}.`)
      : bi(`Câu ${r.letter}: offset ${r.offset} ≥ limit ${r.limit} ⇒ KHÔNG hợp lệ (-1).`, `Part ${r.letter}: offset ${r.offset} ≥ limit ${r.limit} ⇒ NOT valid (-1).`))),
  };
}

function randomSegments(rand) {
  return {
    parts: mixedValidity(rand, 3).map((valid, i) => {
      const bases = shuffled(rand, [400, 1000, 1700, 2400, 3100, 5000, 6400]).slice(0, i + 1).sort((a, b) => a - b);
      const table = bases.map(base => [base, 100 * between(rand, 2, 6)]);
      return { table, segment: i, offset: offsetFor(rand, table[i][1], valid) };
    }),
  };
}

function demandProblem({ ram, overhead, swapIn, swapOut, restart, dirty, rate }) {
  const sol = solveVmEat({ memAccessNs: ram, faultOverheadNs: overhead * 1e3, swapInNs: swapIn * 1e6, swapOutNs: swapOut * 1e6, restartOverheadNs: restart * 1e3, dirtyProb: dirty, faultRate: rate });
  const work = f => [
    `overhead = ${f(overhead * 1e3)} ns; swap in = ${f(swapIn * 1e6)} ns; swap out = ${f(swapOut * 1e6)} ns; restart = ${f(restart * 1e3)} ns.`,
    `T1 = ${f(overhead * 1e3)} + ${f(swapIn * 1e6)} + ${f(restart * 1e3)} = ${f(sol.tClean)} ns.`,
    `T2 = ${f(sol.tClean)} + ${f(swapOut * 1e6)} = ${f(sol.tDirty)} ns.`,
    `T_fault = ${f(1 - dirty)} × ${f(sol.tClean)} + ${f(dirty)} × ${f(sol.tDirty)} = ${f(sol.tAvgFault)} ns.`,
    `EAT = (1 − ${f(rate)}) × ${ram} + ${f(rate)} × ${f(sol.tAvgFault)} = ${f((1 - rate) * ram)} + ${f(rate * sol.tAvgFault)} = ${f(sol.eat)} ns.`,
  ];
  const [v, e] = [work(vn), work(us)];
  return {
    title: 'Demand Paging EAT (Modify bit)',
    prompt: bi(
      `Hệ thống demand paging có: truy cập RAM = ${ram} ns, page fault overhead = ${overhead} µs, swap page in = ${swapIn} ms, swap page out = ${swapOut} ms, restart overhead = ${restart} µs, xác suất trang bị ghi sửa (cần swap out) = ${percent(dirty)}%, tỉ lệ page fault p = ${vn(rate)}. Tính thời gian xử lý trung bình 1 page fault (ns) và EAT (ns, làm tròn 2 chữ số thập phân).`,
      `A demand paging system has: RAM access = ${ram} ns, page fault overhead = ${overhead} µs, swap page in = ${swapIn} ms, swap page out = ${swapOut} ms, restart overhead = ${restart} µs, probability that the page was modified (needs swap out) = ${percent(dirty)}%, page fault rate p = ${us(rate)}. Find the average time to handle 1 page fault (ns) and EAT (ns, round to 2 decimals).`,
    ),
    fields: [
      num('tfault', 'Thời gian xử lý 1 page fault (ns)', Math.round(sol.tAvgFault), 1),
      num('eat', 'EAT (ns)', round2(sol.eat), 0.02),
    ],
    steps: [
      bi(`Đổi đơn vị sang ns: ${v[0]}`, `Convert to ns: ${e[0]}`),
      bi(`Không cần swap out: ${v[1]}`, `Without swap out: ${e[1]}`),
      bi(`Cần swap out: ${v[2]}`, `With swap out: ${e[2]}`),
      bi(`Trung bình ${v[3]}`, `Average ${e[3]}`),
      bi(v[4], e[4]),
    ],
  };
}

const pagesVisual = (algorithm, frameCount, refs, sol) => ({ kind: 'page-replacement', data: { algorithm, frameCount, refs, ...sol } });
const noRepeat = refs => refs.every((p, i) => p !== refs[i - 1]);

export function randomRefs(rand, algorithm, frames) {
  return retry(() => Array.from({ length: 12 }, () => between(rand, 1, 6)), refs => {
    const sol = solvePageReplacement(refs, frames, algorithm);
    return noRepeat(refs) && sol.hits >= 2 && sol.replacements >= 3;
  });
}

function beladyProblem({ refs }) {
  const [three, four] = [3, 4].map(frames => solvePageReplacement(refs, frames, 'fifo'));
  const list = refs.join(', ');
  const change = four.faults > three.faults
    ? bi(` — tăng thêm frame nhưng số lỗi trang lại tăng từ ${three.faults} lên ${four.faults} (nghịch lý Belady).`, `. More frames, yet the faults rise from ${three.faults} to ${four.faults} (Belady's anomaly).`)
    : four.faults === three.faults
      ? bi(' — thêm frame mà số lỗi trang không đổi.', '. One more frame does not change the number of faults.')
      : bi(` — thêm frame thì số lỗi trang giảm từ ${three.faults} xuống ${four.faults}, chuỗi này không có nghịch lý Belady.`, `. One more frame lowers the faults from ${three.faults} to ${four.faults}, so this string has no Belady's anomaly.`);
  return {
    title: 'FIFO và Nghịch lý Belady',
    prompt: bi(
      `Cho chuỗi tham chiếu trang: ${list}. Sử dụng thuật toán FIFO, tính số page fault khi cấp 3 frame và khi cấp 4 frame.`,
      `Reference string: ${list}. With FIFO, count the page faults with 3 frames and with 4 frames.`,
    ),
    fields: [num('f3', 'Số page fault (3 frame)', three.faults), num('f4', 'Số page fault (4 frame)', four.faults)],
    visual: [pagesVisual('fifo', 3, refs, three), pagesVisual('fifo', 4, refs, four)],
    steps: [
      ...explainPages(refs, 'fifo', three).slice(0, -1),
      bi(`Với 3 frame (FIFO): ${three.faults} page fault, ${three.hits} page hit.`, `With 3 frames (FIFO): ${three.faults} page faults, ${three.hits} page hits.`),
      ...explainPages(refs, 'fifo', four).slice(1, -1),
      bi(`Với 4 frame (FIFO): ${four.faults} page fault, ${four.hits} page hit${change.vi}`, `With 4 frames (FIFO): ${four.faults} page faults, ${four.hits} page hits${change.en}`),
    ],
  };
}

function randomBelady(rand) {
  if (rand(2)) return { refs: randomRefs(rand, 'fifo', 3) };
  const faults = (refs, frames) => solvePageReplacement(refs, frames, 'fifo').faults;
  const base = retry(() => [0, 1, 2, 3, 0, 1, 4, 0, 1, 2, 3, 4].map(i => (rand(6) ? i : rand(5))), refs => noRepeat(refs) && faults(refs, 4) > faults(refs, 3));
  const pages = shuffled(rand, [1, 2, 3, 4, 5, 6]);
  return { refs: base.map(i => pages[i]) };
}

function lruProblem({ refs, frames }) {
  const sol = solvePageReplacement(refs, frames, 'lru');
  return {
    title: bi(`Thay thế trang LRU (${frames} frame)`, `LRU page replacement (${frames} frames)`),
    prompt: bi(
      `Một tiến trình được cấp phát ${frames} frame và có chuỗi tham chiếu trang: ${refs.join(', ')}. Sử dụng thuật toán LRU, tính số page fault.`,
      `A process has ${frames} frames and the reference string ${refs.join(', ')}. With LRU, count the page faults.`,
    ),
    fields: [num('faults', 'Số page fault (LRU)', sol.faults)],
    visual: pagesVisual('lru', frames, refs, sol),
    steps: explainPages(refs, 'lru', sol),
  };
}

function optimalProblem({ refs, frames }) {
  const sol = solvePageReplacement(refs, frames, 'optimal');
  return {
    title: 'Thay thế trang Optimal (tỉ lệ % fault)',
    prompt: bi(
      `Cho chuỗi tham chiếu 12 trang: ${refs.join(', ')} với ${frames} frame. Dùng thuật toán Optimal (nếu nhiều trang đều không dùng lại nữa thì thay trang ở frame chỉ số nhỏ nhất). Tính số page fault và tỉ lệ page fault (%).`,
      `Given the 12-page reference string ${refs.join(', ')} with ${frames} frames. Use Optimal (if several pages are never used again, replace the one in the lowest-numbered frame). Find the page faults and the page fault rate (%).`,
    ),
    fields: [num('faults', 'Số page fault', sol.faults), num('pct', 'Tỉ lệ page fault (%, làm tròn 2 chữ số)', round2(sol.faultRatePct), 0.02)],
    visual: pagesVisual('optimal', frames, refs, sol),
    steps: explainPages(refs, 'optimal', sol),
  };
}

function clockProblem({ refs, frames }) {
  const sol = solvePageReplacement(refs, frames, 'second-chance');
  return {
    title: bi(`Second-Chance (Clock, ${frames} frame)`, `Second-Chance (Clock, ${frames} frames)`),
    prompt: bi(
      `Tiến trình được cấp ${frames} frame, chuỗi tham chiếu: ${refs.join(', ')}. Quy ước: con trỏ khởi đầu tại frame 1, bit R ban đầu = 0, tham chiếu (kể cả mới nạp) đặt R = 1, nạp/thay xong nhích con trỏ vòng tròn, page hit con trỏ không di chuyển. Tính 4 chỉ số sau.`,
      `A process has ${frames} frames and the reference string ${refs.join(', ')}. Rules: the pointer starts at frame 1, R bits start at 0, a reference (including a new load) sets R = 1, the pointer moves round after each load/replacement, and a page hit does not move it. Find the 4 values below.`,
    ),
    fields: [
      num('faults', 'Số page fault', sol.faults),
      num('hits', 'Số page hit', sol.hits),
      num('repl', 'Số lần thay thế thực sự', sol.replacements),
      num('rate', 'Tỉ lệ % page fault (xx.yy)', round2(sol.faultRatePct), 0.02),
    ],
    visual: pagesVisual('second-chance', frames, refs, sol),
    steps: explainPages(refs, 'second-chance', sol),
  };
}

const pageType = (id, algorithm, make, refs) => ({
  id,
  topic: 'virtual-memory',
  params: { refs, frames: 3 },
  make,
  random: rand => {
    const frames = between(rand, 3, 4);
    return { refs: randomRefs(rand, algorithm, frames), frames };
  },
});

function workingSetProblem({ refs, delta, frames }) {
  const sol = solveWorkingSet(refs, delta, frames);
  const { t, slice, wss } = sol.windows[sol.exceedTimes[0] - 1];
  return {
    title: bi(`Working-Set một tiến trình (Δ = ${delta})`, `Working-Set for one process (Δ = ${delta})`),
    prompt: bi(
      `Cho chuỗi tham chiếu trang: ${refs.join(', ')} với kích thước cửa sổ Δ = ${delta}. Xác định WSS lớn nhất và thời điểm t (đếm từ 1) mà nếu chỉ cấp ${frames} frame thì không đáp ứng đủ working-set.`,
      `Reference string: ${refs.join(', ')} with window size Δ = ${delta}. Find the largest WSS and the time t (counting from 1) when ${frames} frames are not enough for the working set.`,
    ),
    fields: [num('maxWss', 'WSS lớn nhất', sol.maxWss), num('time', bi(`Thời điểm t không đủ ${frames} frame`, `Time t when ${frames} frames are not enough`), t)],
    visual: { kind: 'working-set', data: { delta, allocated: frames, ...sol } },
    steps: [
      bi(`Working set tại t là các trang khác nhau trong ${delta} tham chiếu cuối tính tới t; WSS là số trang đó.`, `The working set at t is the set of different pages in the last ${delta} references up to t; WSS is how many there are.`),
      bi(`Xét từng cửa sổ ${delta} phần tử kết thúc tại t = 1..${refs.length}.`, `Look at each window of ${delta} references ending at t = 1..${refs.length}.`),
      bi(`Tại t = ${t}, cửa sổ là [${slice.join(', ')}] gồm ${wss} trang phân biệt ⇒ WSS(${t}) = ${wss} > ${frames} (mọi thời điểm khác WSS ≤ ${frames}).`, `At t = ${t}, the window is [${slice.join(', ')}] with ${wss} distinct pages ⇒ WSS(${t}) = ${wss} > ${frames} (at every other time WSS ≤ ${frames}).`),
    ],
  };
}

function randomWorkingSet(rand) {
  const delta = between(rand, 4, 5);
  const frames = delta - 1;
  return { delta, frames, refs: retry(() => Array.from({ length: 12 }, () => between(rand, 1, 6)), refs => solveWorkingSet(refs, delta, frames).exceedTimes.length === 1) };
}

const withIds = refs => refs.map((list, i) => ({ id: `P${i + 1}`, refs: list }));

function suspendProblem({ refs, frames }) {
  const processes = withIds(refs);
  const { perProcess, totalD, excess, singleSuspendCandidates: [victim] } = solveMultiWorkingSet(processes, 5, frames);
  const wss = perProcess.map(p => p.wss);
  const freed = perProcess.find(p => p.id === victim).wss;
  const rest = `${totalD} − ${freed} = ${totalD - freed} ≤ ${frames}`;
  return {
    title: bi(`Working-Set nhiều tiến trình (Δ = 5, m = ${frames})`, `Working-Set for several processes (Δ = 5, m = ${frames})`),
    prompt: bi(
      `Hệ thống có ${frames} frame khả dụng (Δ = 5, không chia sẻ trang) và 4 tiến trình với 6 tham chiếu gần nhất như bảng. Tính WSS của P1, tổng nhu cầu D = Σ WSSi, và tiến trình cần tạm dừng để số tiến trình bị tạm dừng là ít nhất.`,
      `A system has ${frames} available frames (Δ = 5, no page sharing) and 4 processes whose 6 latest references are shown below. Find the WSS of P1, the total demand D = Σ WSSi, and the process to suspend so that as few processes as possible are suspended.`,
    ),
    table: { headers: [PROCESS, '6 tham chiếu gần nhất'], rows: processes.map(p => [p.id, p.refs.join(', ')]) },
    fields: [
      num('wss1', 'WSS(P1)', wss[0]),
      num('totalD', 'Tổng D = Σ WSSi', totalD),
      word('suspend', bi('Tiến trình cần tạm dừng (ghi tên)', 'Process to suspend (its name)'), victim),
    ],
    steps: [
      'Lấy 5 tham chiếu cuối của mỗi tiến trình:',
      `${perProcess.map((p, i) => `${p.id}: [${p.tail.join(',')}] ⇒ WSS${i + 1} = ${p.wss}`).join('; ')}.`,
      bi(`Tổng D = ${plus(wss)} = ${totalD} > ${frames} (thiếu ${excess} frame). Muốn tạm dừng đúng 1 tiến trình phải chọn tiến trình có WSS ≥ ${excess} ⇒ chỉ có ${victim} (còn ${rest}).`, `Total D = ${plus(wss)} = ${totalD} > ${frames} (${excess} frames short). To suspend just 1 process, it must have WSS ≥ ${excess} ⇒ only ${victim} (leaving ${rest}).`),
    ],
  };
}

function randomSuspend(rand) {
  return retry(() => ({
    refs: Array.from({ length: 4 }, () => {
      const low = between(rand, 1, 4);
      const spread = between(rand, 2, 5);
      return Array.from({ length: 6 }, () => between(rand, low, low + spread - 1));
    }),
    frames: between(rand, 7, 12),
  }), ({ refs, frames }) => solveMultiWorkingSet(withIds(refs), 5, frames).singleSuspendCandidates.length === 1);
}

const bitSum = d => `${d & 4}+${d & 2}+${d & 1}`;

function decodeProblem({ octal }) {
  const sol = solveUnixPerm(octal);
  const [owner, group, others] = octal;
  return {
    title: bi(`Giải mã quyền Unix/Linux ${octal}`, `Decoding Unix/Linux permission ${octal}`),
    prompt: bi(
      `Một tệp trên Unix/Linux có owner access = ${owner}, group access = ${group}, public access = ${others}. Viết chuỗi ký tự quyền 9 ký tự (dạng rwx...) và chuỗi 9 bit nhị phân tương ứng.`,
      `A Unix/Linux file has owner access = ${owner}, group access = ${group}, public access = ${others}. Write the 9-character permission string (like rwx...) and the matching 9-bit binary string.`,
    ),
    fields: [
      word('sym', 'Chuỗi ký tự quyền (9 ký tự)', sol.symbolic),
      word('bin', 'Nhị phân 9 bit (3 nhóm)', sol.binary, [sol.binary, sol.binary.replaceAll(' ', '')]),
    ],
    visual: { kind: 'unix-perm', data: sol },
    steps: [
      bi('Mỗi chữ số là tổng của r = 4, w = 2, x = 1, viết thành 3 bit theo thứ tự r, w, x.', 'Each digit is a sum of r = 4, w = 2, x = 1, written as 3 bits in the order r, w, x.'),
      ...sol.roles.map(r => bi(`${r.role.vi}: ${r.octal} = ${bitSum(r.octal)} = ${r.binary}₂ ⇒ ${r.symbolic}.`, `${r.role.en}: ${r.octal} = ${bitSum(r.octal)} = ${r.binary}₂ ⇒ ${r.symbolic}.`)),
    ],
  };
}

function encodeProblem({ files }) {
  const [a, b] = files.map(octal => solveUnixPerm(octal));
  const line = sol => `${sol.symbolic}: ${sol.roles.map(r => `${r.symbolic} = ${bitSum(r.octal)} = ${r.octal}`).join('; ')} ⇒ ${sol.octal}.`;
  return {
    title: bi(`Quy đổi chuỗi quyền ${a.symbolic} và ${b.symbolic} sang mã chmod`, `Converting ${a.symbolic} and ${b.symbolic} to chmod codes`),
    prompt: bi(
      `Cho 2 tệp trên Linux có quyền hiển thị bởi ls -l lần lượt là -${a.symbolic} và -${b.symbolic}. Xác định mã bát phân 3 chữ số (chmod) của từng tệp.`,
      `2 files on Linux are shown by ls -l as -${a.symbolic} and -${b.symbolic}. Find the 3-digit octal code (chmod) of each file.`,
    ),
    fields: [
      word('f1', bi(`Mã bát phân của ${a.symbolic}`, `Octal code of ${a.symbolic}`), a.octal),
      word('f2', bi(`Mã bát phân của ${b.symbolic}`, `Octal code of ${b.symbolic}`), b.octal),
    ],
    visual: [{ kind: 'unix-perm', data: a }, { kind: 'unix-perm', data: b }],
    steps: [line(a), line(b)],
  };
}

export const randomOctal = rand => `${pick(rand, [7, 7, 6, 5])}${pick(rand, [7, 6, 5, 4, 3, 1])}${pick(rand, [0, 1, 4, 5, 6])}`;

function fatProblem({ blocks, kb }) {
  const fat = Object.fromEntries(blocks.map((b, i) => [b, blocks[i + 1] ?? 'EOF']));
  const { chain, blockCount } = solveFatChain(blocks[0], fat);
  const entries = blocks.map(b => `FAT[${b}] = ${fat[b]}`).join(', ');
  return {
    title: 'Tra chuỗi khối dữ liệu trong bảng FAT',
    prompt: bi(
      `Trong bảng cấp phát tệp FAT, tệp test có start block = ${blocks[0]}, với các mục ${entries}. Nếu mỗi khối đĩa có kích thước ${kb} KB, tệp test chiếm bao nhiêu khối và dung lượng cấp phát là bao nhiêu KB?`,
      `In a FAT, file test has start block = ${blocks[0]}, with entries ${entries}. If each disk block is ${kb} KB, how many blocks does file test use and how many KB are allocated?`,
    ),
    fields: [num('blocks', 'Số khối đĩa chiếm dụng', blockCount), num('kb', 'Dung lượng cấp phát (KB)', blockCount * kb)],
    steps: [
      bi(`Lần theo con trỏ FAT từ khối đầu ${blocks[0]}: ${chain.join(' → ')} → EOF.`, `Follow the FAT pointers from the first block ${blocks[0]}: ${chain.join(' → ')} → EOF.`),
      bi(`Tổng số khối = ${blockCount} khối ⇒ dung lượng cấp phát = ${blockCount} × ${kb} KB = ${blockCount * kb} KB.`, `Total blocks = ${blockCount} blocks ⇒ allocated space = ${blockCount} × ${kb} KB = ${blockCount * kb} KB.`),
    ],
  };
}

function randomFat(rand) {
  const count = between(rand, 3, 6);
  const blocks = retry(() => Array.from({ length: count }, () => between(rand, 100, 899)), list => new Set(list).size === count);
  return { blocks, kb: pick(rand, [1, 2, 4, 8]) };
}

function inodeProblem({ kb, pointer, direct }) {
  const bytes = kb * 1024;
  const { ptrsPerBlock: k, doubleBlocks, totalBlocks, maxBytes } = solveUnixInode({ blockSize: bytes, pointerSize: pointer, direct, triple: 0 });
  const size = (maxBytes / 1024 ** 3).toFixed(2);
  return {
    title: bi(`UNIX Inode (${kb} KB/block, con trỏ ${pointer} byte)`, `UNIX inode (${kb} KB/block, ${pointer}-byte pointers)`),
    prompt: bi(
      `Xét sơ đồ UNIX Inode với kích thước khối = ${kb} KB (${bytes} bytes), kích thước con trỏ khối = ${pointer} bytes. Inode gồm ${direct} con trỏ trực tiếp (direct), 1 con trỏ gián tiếp cấp 1 (single indirect) và 1 con trỏ gián tiếp cấp 2 (double indirect) (chưa tính cấp 3). Tính số con trỏ trong 1 khối chỉ số và tổng số khối dữ liệu tối đa.`,
      `A UNIX inode has block size = ${kb} KB (${bytes} bytes) and block pointer size = ${pointer} bytes. It holds ${direct} direct pointers, 1 level-1 indirect pointer (single indirect) and 1 level-2 indirect pointer (double indirect) (ignore level 3). Find the number of pointers in 1 index block and the maximum number of data blocks.`,
    ),
    fields: [num('ptrs', 'Số con trỏ / 1 khối chỉ số', k), num('totalBlocks', 'Tổng số khối dữ liệu tối đa', totalBlocks)],
    steps: [
      bi(`k = ${bytes} / ${pointer} = ${k} con trỏ/khối.`, `k = ${bytes} / ${pointer} = ${k} pointers/block.`),
      bi(`Direct = ${direct} khối; Single indirect = ${k} khối; Double indirect = ${k}² = ${vn(doubleBlocks)} khối.`, `Direct = ${direct} blocks; Single indirect = ${k} blocks; Double indirect = ${k}² = ${us(doubleBlocks)} blocks.`),
      bi(`Tổng số khối = ${direct} + ${k} + ${vn(doubleBlocks)} = ${totalBlocks} khối (≈ ${size} GB).`, `Total blocks = ${direct} + ${k} + ${us(doubleBlocks)} = ${totalBlocks} blocks (≈ ${size} GB).`),
    ],
  };
}

const WAYS = { down: bi('giảm', 'down'), up: bi('tăng', 'up') };
const diskVisual = (sol, name, way) => ({ kind: 'disk', data: { ...sol, algorithm: way ? bi(`${name} (${way.vi})`, `${name} (${way.en})`) : name } });
const DISK_NOTES = {
  fcfs: { rule: bi('', ''), total: bi(' (cylinder)', ' (cylinders)') },
  scan: { rule: bi(' (đi hết tới biên đĩa rồi mới đổi chiều)', ' (go right to the edge before turning)'), total: bi('', '') },
  look: { rule: bi(' (đổi chiều ngay ở yêu cầu cuối cùng)', ' (turn back at the last request)'), total: bi('', '') },
  'c-look': { rule: bi('', ''), total: bi(' (bao gồm cả đoạn di chuyển vòng)', ' (count the wrap-around move too)') },
};

function diskProblem({ algorithm, requests, head, direction }) {
  const sol = solveDiskScheduling({ requests, head, algorithm, direction });
  const name = algorithm.toUpperCase();
  const queue = requests.join(', ');
  const way = algorithm === 'fcfs' ? null : WAYS[direction];
  const { rule, total } = DISK_NOTES[algorithm];
  return {
    title: bi(`Lập lịch đĩa ${name}${way ? ` chiều ${way.vi}` : ''} (head = ${head})`, `${name} disk scheduling${way ? `, moving ${way.en}` : ''} (head = ${head})`),
    prompt: bi(
      `Đĩa có 200 cylinder (0–199). Đầu đọc ở cylinder ${head}${way ? ` và đang di chuyển theo chiều ${way.vi}` : ''}. Hàng đợi yêu cầu${way ? '' : ' theo thứ tự đến'}: ${queue}. Dùng ${name}${rule.vi}, tính tổng quãng đường di chuyển của đầu đọc${total.vi}.`,
      `A disk has 200 cylinders (0–199). The head is at cylinder ${head}${way ? ` and moving ${way.en}` : ''}. Request queue${way ? '' : ' in arrival order'}: ${queue}. With ${name}${rule.en}, find the total head movement${total.en}.`,
    ),
    fields: [num('move', 'Tổng quãng đường (cylinder)', sol.totalMovement)],
    visual: diskVisual(sol, name, way),
    steps: explainDisk(sol, algorithm),
  };
}

export function randomDisk(rand, count = 6) {
  const head = between(rand, 40, 150);
  const below = between(rand, 2, count - 2);
  const side = (n, min, max) => retry(() => Array.from({ length: n }, () => between(rand, min, max)), list => new Set(list).size === n);
  return { head, requests: shuffled(rand, [...side(below, 5, head - 3), ...side(count - below, head + 3, 195)]), direction: pick(rand, ['down', 'up']) };
}

const diskType = (id, algorithm, direction) => ({
  id,
  topic: 'storage-system',
  params: { algorithm, requests: [90, 10, 70, 130, 35, 160], head: 50, direction },
  make: diskProblem,
  random: rand => ({ algorithm, ...randomDisk(rand) }),
});

function diskSetProblem({ requests, head }) {
  const run = (algorithm, direction) => solveDiskScheduling({ requests, head, algorithm, direction });
  const [fcfs, sstf, scan, look, cscan] = [run('fcfs'), run('sstf'), run('scan', 'down'), run('look', 'down'), run('c-scan', 'up')];
  const scanSum = `${scan.order.join(' → ')} = ${head} + ${Math.max(...requests)} = ${scan.totalMovement}`;
  const last = cscan.order.at(-1);
  const cscanSum = `${head}→199→0→${last}): (199−${head}) + 199 + ${last} = ${cscan.totalMovement}`;
  return {
    title: bi(`Lập lịch đĩa FCFS, SSTF, SCAN & C-SCAN (head = ${head})`, `FCFS, SSTF, SCAN & C-SCAN disk scheduling (head = ${head})`),
    prompt: bi(
      `Đĩa 200 cylinder (0–199), đầu đọc tại ${head}, hàng đợi: ${requests.join(', ')}. Tính tổng quãng đường cho FCFS, SSTF, SCAN (chiều giảm chạm 0) và C-SCAN (chiều tăng, tính cả đoạn vòng 199→0).`,
      `A disk has 200 cylinders (0–199), head at ${head}, queue: ${requests.join(', ')}. Find the total movement for FCFS, SSTF, SCAN (moving down, touching 0) and C-SCAN (moving up, counting the wrap 199→0).`,
    ),
    fields: [
      num('fcfs', 'FCFS (cylinder)', fcfs.totalMovement),
      num('sstf', 'SSTF (cylinder)', sstf.totalMovement),
      num('scan', 'SCAN chiều giảm (cylinder)', scan.totalMovement),
      num('cscan', 'C-SCAN chiều tăng gồm vòng về', cscan.totalMovement),
    ],
    visual: [diskVisual(fcfs, 'FCFS'), diskVisual(sstf, 'SSTF'), diskVisual(scan, 'SCAN', WAYS.down), diskVisual(cscan, 'C-SCAN', WAYS.up)],
    steps: [
      ...explainDisk(fcfs, 'fcfs'),
      ...explainDisk(sstf, 'sstf'),
      bi(`SCAN (giảm, chạm 0): ${scanSum} (nếu không chạm 0 là LOOK = ${look.totalMovement}).`, `SCAN (down, touches 0): ${scanSum} (without touching 0 it is LOOK = ${look.totalMovement}).`),
      bi(`C-SCAN (tăng, ${cscanSum} (nếu bỏ đoạn vòng về 199→0 là ${cscan.totalWithoutWrap}).`, `C-SCAN (up, ${cscanSum} (without the wrap 199→0 it is ${cscan.totalWithoutWrap}).`),
    ],
  };
}

function hasNearestTie(requests, head) {
  const left = [...requests];
  let at = head;
  while (left.length) {
    const gaps = left.map(r => Math.abs(r - at));
    const nearest = Math.min(...gaps);
    if (gaps.filter(g => g === nearest).length > 1) return true;
    [at] = left.splice(gaps.indexOf(nearest), 1);
  }
  return false;
}

const TYPES = [
  tableType('ex-sched-q8-fcfs', 'A', 'fcfs'),
  tableType('ex-sched-q8-sjf', 'A', 'sjf'),
  tableType('ex-sched-q8-srtf', 'A', 'srtf'),
  tableType('ex-sched-q8-pri-p', 'A', 'priority-preemptive'),
  tableType('ex-sched-q8-pri-np', 'A', 'priority'),
  tableType('ex-sched-q8-rr', 'A', 'rr', 4),
  tableType('ex-sched-pdf-fcfs', 'B', 'fcfs'),
  tableType('ex-sched-pdf-sjf', 'B', 'sjf'),
  tableType('ex-sched-pdf-pri-np', 'B', 'priority'),
  tableType('ex-sched-pdf-rr-q5', 'B', 'rr', 5),
  tableType('ex-sched-pdf-srtf', 'B', 'srtf'),
  clusterType('ex-sched-paper-prip', 'priority-preemptive', [[0, 8, 3], [1, 4, 1], [2, 6, 4], [3, 5, 2], [5, 3, 1], [6, 7, 3], [7, 2, 2]]),
  clusterType('ex-sched-paper-srtf', 'srtf', [[0, 8], [1, 4], [2, 9], [3, 5], [5, 2], [6, 6], [7, 3]]),
  clusterType('ex-sched-paper-rr', 'rr', [[0, 9], [1, 4], [2, 6], [3, 5], [5, 3], [6, 7], [8, 2]], 3),
  {
    id: 'ex-sched-paper-single',
    topic: 'scheduling',
    params: { first: toProcesses([[0, 7], [2, 4], [4, 1], [5, 5]]), second: toProcesses([[0, 8, 3], [1, 4, 1], [2, 6, 2], [4, 3, 1]]) },
    make: singleProblem,
    random: rand => ({
      first: retry(() => randomProcesses(rand, 4, { first: 6 }), p => worthScheduling(p, { algorithm: 'sjf' })),
      second: retry(() => randomProcesses(rand, 4, { first: 6, priority: true }), p => worthScheduling(p, { algorithm: 'priority' })),
    }),
  },

  {
    id: 'ex-th-q6-7',
    topic: 'threads',
    params: { serial: 0.25, cores: 2 },
    make: speedupProblem,
    random: rand => ({ serial: between(rand, 1, 10) / 20, cores: pick(rand, [2, 3, 4, 5, 6, 8, 10, 12, 16]) }),
  },
  {
    id: 'ex-th-q6-8',
    topic: 'threads',
    params: { serial: 0.2 },
    make: limitProblem,
    random: rand => ({ serial: between(rand, 2, 50) / 100 }),
  },
  {
    id: 'ex-th-q6-9',
    topic: 'threads',
    params: { serial: 0.05, cores: 20 },
    make: boundProblem,
    random: rand => ({ serial: pick(rand, [0.02, 0.04, 0.05, 0.08, 0.1, 0.16, 0.2, 0.25]), cores: pick(rand, [8, 10, 12, 16, 20, 24, 32, 40]) }),
  },
  {
    id: 'ex-th-paper-23-24',
    topic: 'threads',
    params: { parallel: 80, cores: 100, other: 86 },
    make: twoSpeedupsProblem,
    random: rand => ({ parallel: 5 * between(rand, 10, 19), cores: pick(rand, [10, 20, 50, 100, 200]), other: between(rand, 55, 98) }),
  },

  {
    id: 'ex-dl-4-5',
    topic: 'deadlocks',
    type: 'banker-request',
    params: { total: 20, allocation: [7, 3, 6], max: [12, 6, 9], request: 2 },
    make: requestProblem,
    random: randomRequest(false),
  },
  {
    id: 'ex-dl-6',
    topic: 'deadlocks',
    params: { total: 15, allocation: [5, 2, 7], max: [10, 4, 9] },
    make: safetyProblem,
    random: randomSafety,
  },
  {
    id: 'ex-dl-7-8',
    topic: 'deadlocks',
    type: 'banker-request',
    params: { total: 6, allocation: [2, 1, 0], max: [5, 5, 5], request: 3 },
    make: equalMaxProblem,
    random: randomRequest(true),
  },
  {
    id: 'ex-dl-9-10',
    topic: 'deadlocks',
    params: { holds: { P1: ['R1'], P2: ['R2'], P3: ['R3'], P4: ['R4'] }, requests: { P1: ['R2'], P2: ['R3'], P3: ['R1'], P4: ['R2'] } },
    make: waitForProblem,
    random: randomWaitFor,
  },
  {
    id: 'ex-dl-slide-banker',
    topic: 'deadlocks',
    params: {
      allocation: [[0, 1, 0], [2, 0, 0], [3, 0, 2], [2, 1, 1], [0, 0, 2]],
      max: [[7, 5, 3], [3, 2, 2], [9, 0, 2], [2, 2, 2], [4, 3, 3]],
      available: [3, 3, 2],
      request: [1, 0, 2],
    },
    make: bankerProblem,
    random: randomBankerRequest,
  },
  {
    id: 'ex-dl-rag',
    topic: 'deadlocks',
    params: {
      instances: { R1: 1, R2: 2, R3: 1 },
      holds: [['P1', 'R3'], ['P2', 'R2'], ['P3', 'R2'], ['P4', 'R1']],
      requests: [['P1', 'R2'], ['P2', 'R1'], ['P3', 'R1'], ['P4', 'R3']],
      at: { P1: [80, 40], R2: [180, 40], P2: [225, 100], R1: [180, 160], P4: [80, 160], R3: [35, 100], P3: [130, 100] },
    },
    make: ragProblem,
    random: randomRag,
  },

  {
    id: 'ex-mem-2-3',
    topic: 'main-memory',
    params: { parts: [[4000, 1000, 650], [12000, 5000, 6000]] },
    make: baseLimitProblem,
    random: rand => ({
      parts: mixedValidity(rand, 2).map(valid => {
        const limit = 500 * between(rand, 1, 12);
        return [1000 * between(rand, 1, 20), limit, offsetFor(rand, limit, valid)];
      }),
    }),
  },
  {
    id: 'ex-mem-4',
    topic: 'main-memory',
    params: { holes: [10, 18, 4, 20, 12], size: 12 },
    make: fitProblem,
    random: rand => retry(() => ({ holes: Array.from({ length: 5 }, () => between(rand, 4, 40)), size: between(rand, 8, 24) }), ({ holes, size }) => {
      const { firstFit, bestFit, worstFit } = solveAllocationFit(holes, size);
      return new Set(holes).size === 5 && holes.filter(h => h >= size).length >= 3 && firstFit.size !== bestFit.size && firstFit.size !== worstFit.size;
    }),
  },
  {
    id: 'ex-mem-5',
    topic: 'main-memory',
    params: { partition: 16, sizes: [11, 15, 18] },
    make: mftProblem,
    random: rand => {
      const partition = pick(rand, [8, 12, 16, 20, 24, 32]);
      const size = () => between(rand, Math.ceil(partition / 3), Math.ceil(partition * 1.4));
      return { partition, sizes: retry(() => [size(), size(), size()], sizes => sizes.filter(s => s < partition).length >= 2 && new Set(sizes).size === 3) };
    },
  },
  {
    id: 'ex-mem-6-7',
    topic: 'main-memory',
    params: { holes: [20, 10, 25, 15], used: [30, 40, 35], size: 50 },
    make: mvtProblem,
    random: rand => {
      const fits = rand(2) === 1;
      const five = (min, max) => 5 * between(rand, min, max);
      return retry(() => ({ holes: [0, 1, 2, 3].map(() => five(1, 9)), used: [0, 1, 2].map(() => five(4, 12)), size: five(4, 14) }), ({ holes, size }) => new Set(holes).size === 4 && sum(holes) >= size && (Math.max(...holes) >= size) === fits);
    },
  },
  {
    id: 'ex-mem-8',
    topic: 'main-memory',
    params: { ramMb: 512, pageKb: 4, bits: 32 },
    make: bitsProblem,
    random: rand => ({ ramMb: 2 ** between(rand, 6, 13), pageKb: 2 ** between(rand, 0, 4), bits: pick(rand, [32, 36, 40, 48]) }),
  },
  {
    id: 'ex-mem-9-10',
    topic: 'main-memory',
    params: { pageKb: 1, logical: 4099 },
    make: splitProblem,
    random: rand => {
      const pageKb = pick(rand, [1, 2, 4]);
      return { pageKb, logical: between(rand, 1, 9) * pageKb * 1024 + between(rand, 1, pageKb * 1024 - 1) };
    },
  },
  {
    id: 'ex-mem-11',
    topic: 'main-memory',
    params: { pageSize: 512, table: [5, 2, 7, 10], page: 2, offset: 100 },
    make: lookupProblem,
    random: rand => {
      const pageSize = pick(rand, [256, 512, 1024, 2048]);
      return { pageSize, table: shuffled(rand, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]).slice(0, 4), page: rand(4), offset: between(rand, 1, pageSize - 1) };
    },
  },
  {
    id: 'ex-mem-12-14',
    topic: 'main-memory',
    params: { n: 100, e: 10, high: 90, low: 70, threshold: 80 },
    make: tlbProblem,
    random: rand => ({ n: pick(rand, [80, 100, 120, 140, 160, 200]), e: pick(rand, [5, 10, 15, 20]), high: pick(rand, [85, 90, 95]), low: pick(rand, [50, 60, 70]), threshold: pick(rand, [55, 65, 75, 80]) }),
  },
  {
    id: 'ex-mem-15-17',
    topic: 'main-memory',
    params: {
      parts: [
        { table: [[2000, 600]], segment: 0, offset: 700 },
        { table: [[1000, 400], [5000, 800]], segment: 1, offset: 300 },
        { table: [[400, 500], [1500, 200], [2200, 300]], segment: 2, offset: 100 },
      ],
    },
    make: segmentProblem,
    random: randomSegments,
  },

  {
    id: 'ex-vm-q1-2',
    topic: 'virtual-memory',
    params: { ram: 100, overhead: 2, swapIn: 4, swapOut: 6, restart: 3, dirty: 0.25, rate: 0.0002 },
    make: demandProblem,
    random: rand => ({ ram: pick(rand, [50, 100, 200]), overhead: between(rand, 1, 5), swapIn: between(rand, 2, 8), swapOut: between(rand, 2, 8), restart: between(rand, 1, 5), dirty: pick(rand, [0.2, 0.25, 0.3, 0.4, 0.5]), rate: between(rand, 1, 5) / 10000 }),
  },
  { id: 'ex-vm-q3-4', topic: 'virtual-memory', params: { refs: [2, 3, 4, 5, 2, 3, 6, 2, 3, 4, 5, 6] }, make: beladyProblem, random: randomBelady },
  pageType('ex-vm-q5', 'lru', lruProblem, [3, 1, 2, 3, 4, 1, 3, 5, 1, 2, 4, 3]),
  pageType('ex-vm-q6', 'optimal', optimalProblem, [2, 1, 3, 2, 4, 1, 5, 2, 3, 4, 1, 5]),
  { id: 'ex-vm-q7-8', topic: 'virtual-memory', params: { refs: [1, 2, 1, 3, 2, 4, 4, 2, 5, 4, 5, 6], delta: 4, frames: 3 }, make: workingSetProblem, random: randomWorkingSet },
  {
    id: 'ex-vm-q9-10',
    topic: 'virtual-memory',
    params: { refs: [[1, 2, 3, 4, 1, 5], [1, 2, 2, 3, 4, 3], [5, 6, 5, 6, 7, 5], [1, 1, 2, 2, 1, 2]], frames: 9 },
    make: suspendProblem,
    random: randomSuspend,
  },
  pageType('ex-vm-q17-clock', 'second-chance', clockProblem, [1, 2, 3, 4, 2, 5, 3, 2, 6, 5, 4, 2]),

  { id: 'ex-fs-761', topic: 'file-system', params: { octal: '761' }, make: decodeProblem, random: rand => ({ octal: randomOctal(rand) }) },
  {
    id: 'ex-fs-reverse',
    topic: 'file-system',
    params: { files: ['755', '640'] },
    make: encodeProblem,
    random: rand => ({ files: retry(() => [randomOctal(rand), randomOctal(rand)], ([a, b]) => a !== b) }),
  },
  { id: 'ex-fs-fat', topic: 'file-system', params: { blocks: [217, 618, 339], kb: 4 }, make: fatProblem, random: randomFat },
  {
    id: 'ex-fs-inode',
    topic: 'file-system',
    params: { kb: 4, pointer: 4, direct: 12 },
    make: inodeProblem,
    random: rand => ({ kb: pick(rand, [1, 2, 4, 8]), pointer: pick(rand, [4, 8]), direct: between(rand, 8, 14) }),
  },

  diskType('ex-st-q18-fcfs', 'fcfs'),
  diskType('ex-st-q18-scan', 'scan', 'down'),
  diskType('ex-st-look', 'look', 'up'),
  diskType('ex-st-q18-clook', 'c-look', 'up'),
  {
    id: 'ex-st-slide-set',
    topic: 'storage-system',
    params: { requests: [98, 183, 37, 122, 14, 124, 65, 67], head: 53 },
    make: diskSetProblem,
    random: rand => retry(() => randomDisk(rand, 8), ({ requests, head }) => !hasNearestTie(requests, head)),
  },
];

const build = ({ id, topic, type = id, make }, params) => ({ id, topic, type, ...make(params) });

export const EXERCISES = TYPES.map(t => build(t, t.params));

export function newNumbers(id, seed) {
  const t = TYPES.find(x => x.id === id);
  return { ...build(t, t.random(seededRng(`${id}:${seed}`))), origin: 'generated' };
}
