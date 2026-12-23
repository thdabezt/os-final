import {
  bi,
  solveAmdahl,
  scheduleCPU,
  schedulingRule,
  explainSchedule,
  explainTimes,
  explainPages,
  explainDisk,
  averageLine,
  totalLine,
  solveBanker,
  solveBankerRequest,
  solveWaitForGraph,
  solveBaseLimit,
  solveAllocationFit,
  solveMFT,
  solvePagingBits,
  solvePagingTranslate,
  solveTlbEat,
  solveSegmentation,
  solveVmEat,
  solvePageReplacement,
  solveWorkingSet,
  solveMultiWorkingSet,
  solveUnixPerm,
  solveFatChain,
  solveUnixInode,
  solveDiskScheduling,
  formatNumber,
} from '../solvers.js';

const TABLE_A = [
  { id: 'P1', arrival: 0, burst: 7, priority: 3 },
  { id: 'P2', arrival: 1, burst: 4, priority: 2 },
  { id: 'P3', arrival: 2, burst: 8, priority: 4 },
  { id: 'P4', arrival: 4, burst: 3, priority: 1 },
  { id: 'P5', arrival: 5, burst: 6, priority: 3 },
  { id: 'P6', arrival: 8, burst: 2, priority: 2 },
  { id: 'P7', arrival: 9, burst: 5, priority: 1 },
  { id: 'P8', arrival: 12, burst: 4, priority: 4 },
];

const TABLE_B = [
  { id: 'P1', arrival: 0, burst: 8, priority: 2 },
  { id: 'P2', arrival: 1, burst: 4, priority: 1 },
  { id: 'P3', arrival: 2, burst: 9, priority: 3 },
  { id: 'P4', arrival: 3, burst: 5, priority: 2 },
  { id: 'P5', arrival: 4, burst: 2, priority: 4 },
  { id: 'P6', arrival: 5, burst: 6, priority: 1 },
  { id: 'P7', arrival: 6, burst: 3, priority: 5 },
  { id: 'P8', arrival: 7, burst: 7, priority: 2 },
];

function makeSchedExercise({ id, title, processes, options, note }) {
  const res = scheduleCPU(processes, options);
  return {
    id,
    topic: 'scheduling',
    title,
    prompt: bi(`${note.vi} ${schedulingRule(options.algorithm).vi} Tính thời gian chờ trung bình (AWT), thời gian phản hồi trung bình (ART) và thời gian hoàn thành trung bình (ATAT) (làm tròn 3 chữ số thập phân).`, `${note.en} ${schedulingRule(options.algorithm).en} Find the average waiting time (AWT), average response time (ART) and average turnaround time (ATAT) (round to 3 decimals).`),
    table: {
      headers: ['Tiến trình', 'Arrival (AT)', 'Burst (BT)', 'Priority'],
      rows: processes.map(p => [p.id, p.arrival, p.burst, p.priority]),
    },
    fields: [
      { key: 'awt', label: 'AWT trung bình', answer: Number(res.averages.waiting.toFixed(3)), type: 'number', tol: 0.01 },
      { key: 'art', label: 'ART trung bình', answer: Number(res.averages.response.toFixed(3)), type: 'number', tol: 0.01 },
      { key: 'atat', label: 'ATAT trung bình', answer: Number(res.averages.turnaround.toFixed(3)), type: 'number', tol: 0.01 },
    ],
    visual: { kind: 'gantt', data: res },
    steps: [
      ...explainSchedule(res, options.algorithm),
      ...explainTimes(res),
      averageLine('AWT', res, 'waiting'),
      averageLine('ART', res, 'response'),
      averageLine('ATAT', res, 'turnaround'),
    ],
  };
}

const CLUSTER_PRIP_7 = [
  { id: 'P1', arrival: 0, burst: 8, priority: 3 },
  { id: 'P2', arrival: 1, burst: 4, priority: 1 },
  { id: 'P3', arrival: 2, burst: 6, priority: 4 },
  { id: 'P4', arrival: 3, burst: 5, priority: 2 },
  { id: 'P5', arrival: 5, burst: 3, priority: 1 },
  { id: 'P6', arrival: 6, burst: 7, priority: 3 },
  { id: 'P7', arrival: 7, burst: 2, priority: 2 },
];

const CLUSTER_SRTF_7 = [
  { id: 'P1', arrival: 0, burst: 8 },
  { id: 'P2', arrival: 1, burst: 4 },
  { id: 'P3', arrival: 2, burst: 9 },
  { id: 'P4', arrival: 3, burst: 5 },
  { id: 'P5', arrival: 5, burst: 2 },
  { id: 'P6', arrival: 6, burst: 6 },
  { id: 'P7', arrival: 7, burst: 3 },
];

const CLUSTER_RR_7 = [
  { id: 'P1', arrival: 0, burst: 9 },
  { id: 'P2', arrival: 1, burst: 4 },
  { id: 'P3', arrival: 2, burst: 6 },
  { id: 'P4', arrival: 3, burst: 5 },
  { id: 'P5', arrival: 5, burst: 3 },
  { id: 'P6', arrival: 6, burst: 7 },
  { id: 'P7', arrival: 8, burst: 2 },
];

function makeCluster({ id, title, processes, options, note }) {
  const res = scheduleCPU(processes, options);
  const hasPri = processes.some(p => p.priority !== undefined);
  return {
    id,
    topic: 'scheduling',
    title,
    prompt: bi(`${note.vi} ${schedulingRule(options.algorithm).vi} Lưu ý: câu 1 hỏi AWT trung bình, câu 2 hỏi TỔNG thời gian phản hồi (Total RT — không chia cho ${processes.length}), câu 3 hỏi ATAT trung bình (làm tròn 2 chữ số thập phân).`, `${note.en} ${schedulingRule(options.algorithm).en} Note: field 1 asks for the average WT, field 2 for the TOTAL response time (Total RT, do not divide by ${processes.length}), field 3 for the average TAT (round to 2 decimals).`),
    table: {
      headers: hasPri ? ['Tiến trình', 'Arrival (AT)', 'Burst (BT)', 'Priority'] : ['Tiến trình', 'Arrival (AT)', 'Burst (BT)'],
      rows: processes.map(p => (hasPri ? [p.id, p.arrival, p.burst, p.priority] : [p.id, p.arrival, p.burst])),
    },
    fields: [
      { key: 'awt', label: '1. Thời gian chờ trung bình (Average WT)', answer: Number(res.averages.waiting.toFixed(2)), type: 'number', tol: 0.02 },
      { key: 'totRt', label: '2. TỔNG thời gian phản hồi (Total RT)', answer: res.totals.response, type: 'number', tol: 0.01 },
      { key: 'atat', label: '3. Thời gian quay vòng trung bình (Average TAT)', answer: Number(res.averages.turnaround.toFixed(2)), type: 'number', tol: 0.02 },
    ],
    visual: { kind: 'gantt', data: res },
    steps: [
      ...explainSchedule(res, options.algorithm),
      ...explainTimes(res),
      averageLine('Average WT', res, 'waiting'),
      totalLine('Total RT', res, 'response'),
      averageLine('Average TAT', res, 'turnaround'),
    ],
  };
}

const singleSjf = scheduleCPU([
  { id: 'P1', arrival: 0, burst: 7 },
  { id: 'P2', arrival: 2, burst: 4 },
  { id: 'P3', arrival: 4, burst: 1 },
  { id: 'P4', arrival: 5, burst: 5 },
], { algorithm: 'sjf' });
const singlePriority = scheduleCPU([
  { id: 'P1', arrival: 0, burst: 8, priority: 3 },
  { id: 'P2', arrival: 1, burst: 4, priority: 1 },
  { id: 'P3', arrival: 2, burst: 6, priority: 2 },
  { id: 'P4', arrival: 4, burst: 3, priority: 1 },
], { algorithm: 'priority' });

const amd1 = solveAmdahl({ serial: 0.25, cores: 2 });
const amd2 = solveAmdahl({ serial: 0.2, cores: Infinity });
const amd3 = solveAmdahl({ serial: 0.05, cores: 20 });
const amd100 = solveAmdahl({ serial: 0.2, cores: 100 });
const amdInf = solveAmdahl({ serial: 0.14, cores: Infinity });

const dl4 = solveBanker({ allocation: [[7], [3], [6]], max: [[12], [6], [9]], available: [4], processIds: ['P0', 'P1', 'P2'], resourceIds: ['Băng từ'] });
const dl5 = solveBankerRequest({ allocation: [[7], [3], [6]], max: [[12], [6], [9]], available: [4], processIndex: 2, request: [2], processIds: ['P0', 'P1', 'P2'], resourceIds: ['Băng từ'] });
const dl6 = solveBanker({ allocation: [[5], [2], [7]], max: [[10], [4], [9]], available: [1], processIds: ['P0', 'P1', 'P2'], resourceIds: ['Băng từ'] });
const dl7 = solveBanker({ allocation: [[2], [1], [0]], max: [[5], [5], [5]], available: [3], processIds: ['P0', 'P1', 'P2'], resourceIds: ['Băng từ'] });
const dl8 = solveBankerRequest({ allocation: [[2], [1], [0]], max: [[5], [5], [5]], available: [3], processIndex: 2, request: [3], processIds: ['P0', 'P1', 'P2'], resourceIds: ['Băng từ'] });
const dl9 = solveWaitForGraph({ holds: { P1: ['R1'], P2: ['R2'], P3: ['R3'], P4: ['R4'] }, requests: { P1: ['R2'], P2: ['R3'], P3: ['R1'], P4: ['R2'] } });
const dlBanker3 = solveBankerRequest({
  allocation: [[0, 1, 0], [2, 0, 0], [3, 0, 2], [2, 1, 1], [0, 0, 2]],
  max: [[7, 5, 3], [3, 2, 2], [9, 0, 2], [2, 2, 2], [4, 3, 3]],
  available: [3, 3, 2],
  processIndex: 1,
  request: [1, 0, 2],
  processIds: ['P0', 'P1', 'P2', 'P3', 'P4'],
  resourceIds: ['A', 'B', 'C'],
});

const mem2 = solveBaseLimit(4000, 1000, 650);
const mem3 = solveBaseLimit(12000, 5000, 6000);
const mem4 = solveAllocationFit([10, 18, 4, 20, 12], 12);
const mem5 = solveMFT(16, [11, 15, 18]);
const mem8 = solvePagingBits({ ramBytes: 512 * 1024 * 1024, pageBytes: 4096, logicalBits: 32 });
const mem9 = solvePagingTranslate({ pageSize: 1024, logicalAddress: 4099 });
const mem11 = solvePagingTranslate({ pageSize: 512, logicalAddress: 2 * 512 + 100, pageTable: [5, 2, 7, 10] });
const mem12 = solveTlbEat({ memAccess: 100, tlbLookup: 10, hitRatio: 0.9 });
const mem13 = solveTlbEat({ memAccess: 100, tlbLookup: 10, hitRatio: 0.7 });
const mem14 = solveTlbEat({ memAccess: 100, tlbLookup: 10, targetEat: 130 });
const mem16 = solveSegmentation([{ base: 1000, limit: 400 }, { base: 5000, limit: 800 }], 1, 300);
const mem17 = solveSegmentation([{ base: 400, limit: 500 }, { base: 1500, limit: 200 }, { base: 2200, limit: 300 }], 2, 100);

const vmEat = solveVmEat({
  memAccessNs: 100,
  faultOverheadNs: 2000,
  swapInNs: 4_000_000,
  swapOutNs: 6_000_000,
  restartOverheadNs: 3000,
  dirtyProb: 0.25,
  faultRate: 0.0002,
});
const vmFifoRefs = [2, 3, 4, 5, 2, 3, 6, 2, 3, 4, 5, 6];
const vmFifo3 = solvePageReplacement(vmFifoRefs, 3, 'fifo');
const vmFifo4 = solvePageReplacement(vmFifoRefs, 4, 'fifo');
const vmLru = solvePageReplacement([3, 1, 2, 3, 4, 1, 3, 5, 1, 2, 4, 3], 3, 'lru');
const vmOpt = solvePageReplacement([2, 1, 3, 2, 4, 1, 5, 2, 3, 4, 1, 5], 3, 'optimal');
const vmWs1 = solveWorkingSet([1, 2, 1, 3, 2, 4, 4, 2, 5, 4, 5, 6], 4, 3);
const vmWs2 = solveMultiWorkingSet([
  { id: 'P1', refs: [1, 2, 3, 4, 1, 5] },
  { id: 'P2', refs: [1, 2, 2, 3, 4, 3] },
  { id: 'P3', refs: [5, 6, 5, 6, 7, 5] },
  { id: 'P4', refs: [1, 1, 2, 2, 1, 2] },
], 5, 9);
const vmClock = solvePageReplacement([1, 2, 3, 4, 2, 5, 3, 2, 6, 5, 4, 2], 3, 'second-chance');

const fs761 = solveUnixPerm('761');
const fs755 = solveUnixPerm('rwxr-xr-x');
const fsFat = solveFatChain(217, { 217: 618, 618: 339, 339: 'EOF' });
const fsInode = solveUnixInode({ blockSize: 4096, pointerSize: 4, direct: 12, single: 1, double: 1, triple: 0 });

const diskReqA = [90, 10, 70, 130, 35, 160];
const stAFcfs = solveDiskScheduling({ requests: diskReqA, head: 50, algorithm: 'fcfs' });
const stAScan = solveDiskScheduling({ requests: diskReqA, head: 50, algorithm: 'scan', direction: 'down' });
const stAClook = solveDiskScheduling({ requests: diskReqA, head: 50, algorithm: 'c-look', direction: 'up', countWrap: true });

const diskReqB = [98, 183, 37, 122, 14, 124, 65, 67];
const stBFcfs = solveDiskScheduling({ requests: diskReqB, head: 53, algorithm: 'fcfs' });
const stBSstf = solveDiskScheduling({ requests: diskReqB, head: 53, algorithm: 'sstf' });
const stBScan = solveDiskScheduling({ requests: diskReqB, head: 53, algorithm: 'scan', direction: 'down' });
const stBCscan = solveDiskScheduling({ requests: diskReqB, head: 53, algorithm: 'c-scan', direction: 'up', countWrap: true });

export const EXERCISES = [
  makeSchedExercise({
    id: 'ex-sched-q8-fcfs',
    title: 'Bảng A · FCFS',
    processes: TABLE_A,
    options: { algorithm: 'fcfs' },
    note: bi('Cho bảng 8 tiến trình dưới đây (bỏ qua context switch). Lập lịch bằng FCFS.', 'Schedule the 8 processes below with FCFS (ignore context switches).'),
  }),
  makeSchedExercise({
    id: 'ex-sched-q8-sjf',
    title: 'Bảng A · SJF (không ngắt)',
    processes: TABLE_A,
    options: { algorithm: 'sjf' },
    note: bi('Cho bảng 8 tiến trình dưới đây (bỏ qua context switch). Lập lịch bằng SJF không ngắt.', 'Schedule the 8 processes below with non-preemptive SJF (ignore context switches).'),
  }),
  makeSchedExercise({
    id: 'ex-sched-q8-srtf',
    title: 'Bảng A · SRTF (có ngắt)',
    processes: TABLE_A,
    options: { algorithm: 'srtf' },
    note: bi('Cho bảng 8 tiến trình dưới đây (bỏ qua context switch). Lập lịch bằng SRTF.', 'Schedule the 8 processes below with SRTF (ignore context switches).'),
  }),
  makeSchedExercise({
    id: 'ex-sched-q8-pri-p',
    title: 'Bảng A · Priority có ngắt',
    processes: TABLE_A,
    options: { algorithm: 'priority-preemptive', priorityOrder: 'lower' },
    note: bi('Cho bảng 8 tiến trình dưới đây (bỏ qua context switch; số ưu tiên nhỏ hơn = ưu tiên cao hơn). Lập lịch bằng Preemptive Priority.', 'Schedule the 8 processes below with preemptive Priority (ignore context switches; a smaller priority number = higher priority).'),
  }),
  makeSchedExercise({
    id: 'ex-sched-q8-pri-np',
    title: 'Bảng A · Priority không ngắt',
    processes: TABLE_A,
    options: { algorithm: 'priority', priorityOrder: 'lower' },
    note: bi('Cho bảng 8 tiến trình dưới đây (bỏ qua context switch; số ưu tiên nhỏ hơn = ưu tiên cao hơn). Lập lịch bằng Non-preemptive Priority.', 'Schedule the 8 processes below with non-preemptive Priority (ignore context switches; a smaller priority number = higher priority).'),
  }),
  makeSchedExercise({
    id: 'ex-sched-q8-rr',
    title: 'Bảng A · Round Robin (q = 4)',
    processes: TABLE_A,
    options: { algorithm: 'rr', quantum: 4, rrBoundary: 'requeue-first' },
    note: bi('Cho bảng 8 tiến trình dưới đây (bỏ qua context switch). Lập lịch bằng Round Robin với quantum = 4.', 'Schedule the 8 processes below with Round Robin, quantum = 4 (ignore context switches).'),
  }),
  makeSchedExercise({
    id: 'ex-sched-pdf-fcfs',
    title: 'Bảng B · FCFS',
    processes: TABLE_B,
    options: { algorithm: 'fcfs' },
    note: bi('Cho bảng 8 tiến trình dưới đây (bỏ qua context switch). Lập lịch bằng FCFS.', 'Schedule the 8 processes below with FCFS (ignore context switches).'),
  }),
  makeSchedExercise({
    id: 'ex-sched-pdf-sjf',
    title: 'Bảng B · SJF (không ngắt)',
    processes: TABLE_B,
    options: { algorithm: 'sjf' },
    note: bi('Cho bảng 8 tiến trình dưới đây (bỏ qua context switch). Lập lịch bằng SJF không ngắt.', 'Schedule the 8 processes below with non-preemptive SJF (ignore context switches).'),
  }),
  makeSchedExercise({
    id: 'ex-sched-pdf-pri-np',
    title: 'Bảng B · Priority không ngắt',
    processes: TABLE_B,
    options: { algorithm: 'priority', priorityOrder: 'lower' },
    note: bi('Cho bảng 8 tiến trình dưới đây (bỏ qua context switch; số ưu tiên nhỏ hơn = ưu tiên cao hơn). Lập lịch bằng Non-preemptive Priority.', 'Schedule the 8 processes below with non-preemptive Priority (ignore context switches; a smaller priority number = higher priority).'),
  }),
  makeSchedExercise({
    id: 'ex-sched-pdf-rr-q5',
    title: 'Bảng B · Round Robin (q = 5)',
    processes: TABLE_B,
    options: { algorithm: 'rr', quantum: 5, rrBoundary: 'requeue-first' },
    note: bi('Cho bảng 8 tiến trình dưới đây (bỏ qua context switch). Lập lịch bằng Round Robin với quantum = 5.', 'Schedule the 8 processes below with Round Robin, quantum = 5 (ignore context switches).'),
  }),
  makeSchedExercise({
    id: 'ex-sched-pdf-srtf',
    title: 'Bảng B · SRTF (có ngắt)',
    processes: TABLE_B,
    options: { algorithm: 'srtf' },
    note: bi('Cho bảng 8 tiến trình dưới đây (bỏ qua context switch). Lập lịch bằng SRTF.', 'Schedule the 8 processes below with SRTF (ignore context switches).'),
  }),
  makeCluster({
    id: 'ex-sched-paper-prip',
    title: 'Cụm 3 câu · Priority có ngắt (7 tiến trình)',
    processes: CLUSTER_PRIP_7,
    options: { algorithm: 'priority-preemptive', priorityOrder: 'lower' },
    note: bi('Lập lịch ưu tiên có ngắt (số nhỏ = ưu tiên cao) cho 7 tiến trình P1..P7.', 'Schedule the 7 processes P1..P7 with preemptive Priority (smaller number = higher priority).'),
  }),
  makeCluster({
    id: 'ex-sched-paper-srtf',
    title: 'Cụm 3 câu · SRTF (7 tiến trình)',
    processes: CLUSTER_SRTF_7,
    options: { algorithm: 'srtf' },
    note: bi('Lập lịch SRTF cho 7 tiến trình P1..P7.', 'Schedule the 7 processes P1..P7 with SRTF.'),
  }),
  makeCluster({
    id: 'ex-sched-paper-rr',
    title: 'Cụm 3 câu · Round Robin q = 3 (7 tiến trình)',
    processes: CLUSTER_RR_7,
    options: { algorithm: 'rr', quantum: 3, rrBoundary: 'requeue-first' },
    note: bi('Lập lịch Round Robin với quantum = 3 cho 7 tiến trình P1..P7.', 'Schedule the 7 processes P1..P7 with Round Robin, quantum = 3.'),
  }),
  {
    id: 'ex-sched-paper-single',
    topic: 'scheduling',
    title: 'Tính nhanh · TAT của một tiến trình và Tổng WT',
    prompt: 'Mỗi tiến trình ghi dạng P(thời điểm đến AT, thời lượng CPU BT, độ ưu tiên nếu có). Bằng nhau thì chọn tiến trình đến trước.\n• Câu 1 (SJF không ngắt): P1(0,7), P2(2,4), P3(4,1), P4(5,5). Tính thời gian hoàn thành (turnaround time) của riêng P4.\n• Câu 2 (Priority không ngắt, số nhỏ ưu tiên cao): P1(0,8,3), P2(1,4,1), P3(2,6,2), P4(4,3,1). Tính TỔNG thời gian chờ của tất cả 4 tiến trình.',
    fields: [
      { key: 'tat4', label: 'Câu 1 · Turnaround time của P4', answer: 12, type: 'number', tol: 0.01 },
      { key: 'totWt', label: 'Câu 2 · Tổng thời gian chờ (Total WT)', answer: 28, type: 'number', tol: 0.01 },
    ],
    visual: [{ kind: 'gantt', data: singleSjf }, { kind: 'gantt', data: singlePriority }],
    steps: [
      ...explainSchedule(singleSjf, 'sjf').slice(0, -1),
      'Câu 1 (SJF): P1[0–7] → P3[7–8] → P2[8–12] → P4[12–17] ⇒ TAT(P4) = CT − AT = 17 − 5 = 12.',
      ...explainSchedule(singlePriority, 'priority').slice(0, -1),
      'Câu 2 (Priority NP): P1[0–8] (WT=0) → P2[8–12] (WT=7) → P4[12–15] (WT=8) → P3[15–21] (WT=13) ⇒ Tổng WT = 0 + 7 + 8 + 13 = 28.',
    ],
  },

  {
    id: 'ex-th-q6-7',
    topic: 'threads',
    title: 'Amdahl với 25% tuần tự trên 2 lõi',
    prompt: 'Một chương trình có 25% thực hiện tuần tự và 75% có thể thực hiện song song. Khi chạy trên 2 lõi, mức tăng tốc tối đa theo định luật Amdahl là bao nhiêu lần?',
    fields: [{ key: 'speedup', label: 'Speedup tối đa (lần)', answer: Number(amd1.speedup.toFixed(2)), type: 'number', tol: 0.01 }],
    visual: { kind: 'amdahl', data: amd1 },
    steps: amd1.steps,
  },
  {
    id: 'ex-th-q6-8',
    topic: 'threads',
    title: 'Amdahl khi số lõi N → ∞',
    prompt: 'Một chương trình có 20% thành phần tuần tự. Nếu số lõi xử lý tăng đến vô hạn, mức tăng tốc tối đa có thể đạt được là bao nhiêu lần?',
    fields: [{ key: 'limit', label: 'Speedup tối đa (lần)', answer: Number(amd2.speedup.toFixed(2)), type: 'number', tol: 0.01 }],
    visual: { kind: 'amdahl', data: amd2 },
    steps: amd2.steps,
  },
  {
    id: 'ex-th-q6-9',
    topic: 'threads',
    title: 'Cận trên Amdahl trên 20 lõi (95% song song)',
    prompt: 'Một chương trình có 95% khối lượng công việc song song hóa được và 5% tuần tự, chạy trên 20 lõi. Tính cận trên lý thuyết theo định luật Amdahl (làm tròn 2 chữ số thập phân) và giới hạn khi N → ∞.',
    fields: [
      { key: 'bound', label: 'Cận trên Amdahl trên 20 lõi', answer: Number(amd3.speedup.toFixed(2)), type: 'number', tol: 0.02 },
      { key: 'limit', label: 'Giới hạn khi N → ∞', answer: 20, type: 'number', tol: 0.01 },
    ],
    visual: { kind: 'amdahl', data: amd3 },
    steps: [
      ...amd3.steps,
      'Lưu ý: 10,26 là giới hạn lý tưởng, chưa tính overhead tạo luồng và đồng bộ. Tốc độ đo được trên máy thật phải nhỏ hơn số này.',
    ],
  },
  {
    id: 'ex-th-paper-23-24',
    topic: 'threads',
    title: 'Amdahl 100 lõi (80% song song) và N → ∞ (86% song song)',
    prompt: 'Làm tròn 2 chữ số thập phân:\n• Câu 1: Một chương trình có 80% có thể song song hóa. Nếu chạy trên 100 lõi, tốc độ tăng tối đa là bao nhiêu?\n• Câu 2: Một chương trình có 86% song song hóa được. Nếu chạy trên rất nhiều lõi (N → ∞), mức tăng tốc tối đa bằng bao nhiêu lần?',
    fields: [
      { key: 'q23', label: 'Câu 1 · Speedup trên 100 lõi', answer: Number(amd100.speedup.toFixed(2)), type: 'number', tol: 0.02 },
      { key: 'q24', label: 'Câu 2 · Speedup khi N → ∞', answer: Number(amdInf.speedup.toFixed(2)), type: 'number', tol: 0.02 },
    ],
    visual: { kind: 'amdahl', data: amd100 },
    steps: [
      `Câu 1: phần song song = 0,80 ⇒ S = 0,20, N = 100 ⇒ Speedup = 1 / (0,20 + 0,80/100) = 1 / 0,208 = ${formatNumber(amd100.speedup, 3)} ≈ 4,81.`,
      `Câu 2: phần song song = 0,86 ⇒ S = 0,14, N → ∞ ⇒ Speedup = 1 / 0,14 = ${formatNumber(amdInf.speedup, 3)} ≈ 7,14.`,
    ],
  },

  {
    id: 'ex-dl-4-5',
    topic: 'deadlocks',
    title: 'Banker 1 loại tài nguyên · 20 băng từ, P2 xin thêm 2',
    prompt: 'Hệ thống có 20 băng từ và 3 tiến trình P0, P1, P2 với Max = (12, 6, 9) và Allocation tại t0 = (7, 3, 6). Tính Available tại t0, kiểm tra t0 an toàn không, và nếu tại t1 P2 yêu cầu thêm 2 băng từ thì Available mới là bao nhiêu và có cấp được không (Co / Khong)?',
    table: {
      headers: ['Tiến trình', 'Max', 'Allocation (t0)'],
      rows: [['P0', 12, 7], ['P1', 6, 3], ['P2', 9, 6]],
    },
    fields: [
      { key: 'avail0', label: 'Available tại t0', answer: 4, type: 'number', tol: 0.001 },
      { key: 'safe0', label: 'Tại t0 an toàn? (Co / Khong)', answer: 'Co', accepted: ['co', 'có', 'true', 'yes'], type: 'text' },
      { key: 'avail1', label: 'Available giả định sau khi cấp +2 cho P2', answer: 2, type: 'number', tol: 0.001 },
      { key: 'grant', label: 'Cấp được cho P2? (Co / Khong)', answer: 'Co', accepted: ['co', 'có', 'true', 'yes'], type: 'text' },
    ],
    visual: { kind: 'banker', data: dl5.safety },
    steps: [
      'Tại t0: Available = 20 − (7 + 3 + 6) = 4; Need = (5, 3, 3).',
      ...dl4.trace.map(t => bi(`[t0] ${t.text.vi}`, `[t0] ${t.text.en}`)),
      ...dl5.steps,
    ],
  },
  {
    id: 'ex-dl-6',
    topic: 'deadlocks',
    title: 'Kiểm tra an toàn · 15 băng từ',
    prompt: 'Hệ thống có 15 băng từ và 3 tiến trình P0, P1, P2 với Max = (10, 4, 9), Allocation = (5, 2, 7). Tính Available, Need nhỏ nhất và xác định trạng thái tại t0 có an toàn không (Co / Khong).',
    table: {
      headers: ['Tiến trình', 'Max', 'Allocation (t0)'],
      rows: [['P0', 10, 5], ['P1', 4, 2], ['P2', 9, 7]],
    },
    fields: [
      { key: 'avail', label: 'Available tại t0', answer: 1, type: 'number', tol: 0.001 },
      { key: 'minNeed', label: 'Need nhỏ nhất trong 3 tiến trình', answer: 2, type: 'number', tol: 0.001 },
      { key: 'safe', label: 'An toàn? (Co / Khong)', answer: 'Khong', accepted: ['khong', 'không', 'false', 'no'], type: 'text' },
    ],
    visual: { kind: 'banker', data: dl6 },
    steps: [
      'Available = 15 − (5 + 2 + 7) = 1.',
      'Need: P0 = 5, P1 = 2, P2 = 2.',
      'Không có tiến trình nào thỏa Need ≤ Available (min Need = 2 > 1) ⇒ Trạng thái KHÔNG an toàn.',
    ],
  },
  {
    id: 'ex-dl-7-8',
    topic: 'deadlocks',
    title: 'Banker 1 loại tài nguyên · 6 băng từ, P2 xin thêm 3',
    prompt: 'Hệ thống có 6 băng từ và 3 tiến trình P0, P1, P2 đều có Max = 5; Allocation tại t0 = (2, 1, 0). Kiểm tra t0 an toàn không (Co / Khong), và nếu tại t1 P2 yêu cầu thêm 3 băng từ thì có cấp được không (Co / Khong)?',
    table: {
      headers: ['Tiến trình', 'Max', 'Allocation (t0)'],
      rows: [['P0', 5, 2], ['P1', 5, 1], ['P2', 5, 0]],
    },
    fields: [
      { key: 'avail0', label: 'Available tại t0', answer: 3, type: 'number', tol: 0.001 },
      { key: 'safe0', label: 't0 có chuỗi an toàn? (Co / Khong)', answer: 'Co', accepted: ['co', 'có', 'true', 'yes'], type: 'text' },
      { key: 'grant', label: 'Cấp +3 cho P2 vẫn an toàn? (Co / Khong)', answer: 'Khong', accepted: ['khong', 'không', 'false', 'no'], type: 'text' },
    ],
    visual: { kind: 'banker', data: dl7 },
    steps: [
      'Tại t0: Available = 6 − (2 + 1 + 0) = 3; Need = (3, 4, 5). P0 xong (Work=5) → P1 xong (Work=6) → P2 xong ⇒ An toàn.',
      ...dl8.steps,
    ],
  },
  {
    id: 'ex-dl-9-10',
    topic: 'deadlocks',
    title: 'Wait-for Graph (4 tiến trình)',
    prompt: 'Hệ thống có 4 tiến trình P1..P4 và 4 tài nguyên đơn thể hiện R1..R4 với trạng thái như bảng dưới. Xác định có deadlock không (Co / Khong) và liệt kê đúng các tiến trình tham gia chu trình deadlock (cách nhau bằng dấu phẩy, vd P1, P2).',
    table: {
      headers: ['Tiến trình', 'Đang giữ', 'Đang yêu cầu'],
      rows: [['P1', 'R1', 'R2'], ['P2', 'R2', 'R3'], ['P3', 'R3', 'R1'], ['P4', 'R4', 'R2']],
    },
    fields: [
      { key: 'has', label: 'Có deadlock? (Co / Khong)', answer: 'Co', accepted: ['co', 'có', 'true', 'yes'], type: 'text' },
      { key: 'cycle', label: 'Tiến trình trong chu trình deadlock', answer: 'P1, P2, P3', accepted: ['P1, P2, P3'], unorderedSet: true, type: 'text' },
    ],
    visual: { kind: 'wait-for', data: dl9 },
    steps: [
      'Dựng cạnh đồ thị chờ Wait-for Graph: P1 chờ R2 (P2 giữ) ⇒ P1→P2; P2→P3; P3→P1; P4→P2.',
      'Chu trình khép kín duy nhất là P1 → P2 → P3 → P1.',
      'P4 chỉ trỏ vào P2 và không nằm trên chu trình ⇒ tập tham gia chu trình là P1, P2, P3.',
    ],
  },
  {
    id: 'ex-dl-slide-banker',
    topic: 'deadlocks',
    title: 'Banker 3 loại tài nguyên (A, B, C)',
    prompt: 'Cho trạng thái hệ thống 5 tiến trình P0..P4 và 3 loại tài nguyên A, B, C với Available = (3, 3, 2). Tính Need của P0 (dạng a,b,c), và khi P1 yêu cầu Request[1] = (1, 0, 2) thì Available giả định là bao nhiêu và có cấp được không?',
    table: {
      headers: ['Tiến trình', 'Allocation (A,B,C)', 'Max (A,B,C)'],
      rows: [
        ['P0', '0, 1, 0', '7, 5, 3'],
        ['P1', '2, 0, 0', '3, 2, 2'],
        ['P2', '3, 0, 2', '9, 0, 2'],
        ['P3', '2, 1, 1', '2, 2, 2'],
        ['P4', '0, 0, 2', '4, 3, 3'],
      ],
    },
    fields: [
      { key: 'need0', label: 'Need[P0] (vd 7,4,3)', answer: '7,4,3', accepted: ['7,4,3', '(7,4,3)', '7 4 3'], type: 'text' },
      { key: 'availNew', label: 'Available sau khi cấp P1=(1,0,2)', answer: '2,3,0', accepted: ['2,3,0', '(2,3,0)', '2 3 0'], type: 'text' },
      { key: 'grant', label: 'Cấp được cho P1? (Co / Khong)', answer: 'Co', accepted: ['co', 'có', 'true', 'yes'], type: 'text' },
    ],
    visual: { kind: 'banker', data: dlBanker3.safety },
    steps: [
      'Need = Max − Allocation: P0=(7,4,3), P1=(1,2,2), P2=(6,0,0), P3=(0,1,1), P4=(4,3,1).',
      ...dlBanker3.steps,
      ...dlBanker3.safety.trace.map(t => t.text),
    ],
  },

  {
    id: 'ex-mem-2-3',
    topic: 'main-memory',
    title: 'Base / Limit chuyển đổi địa chỉ',
    prompt: 'Tính địa chỉ vật lý (điền -1 nếu địa chỉ logic không hợp lệ):\n• Tiến trình P2: Base = 4000, Limit = 1000, địa chỉ logic = 650.\n• Tiến trình P3: Base = 12000, Limit = 5000, địa chỉ logic = 6000.',
    fields: [
      { key: 'p2', label: 'Địa chỉ vật lý của P2', answer: mem2.physical, type: 'number', tol: 0.001 },
      { key: 'p3', label: 'Địa chỉ vật lý của P3', answer: mem3.physical, type: 'number', tol: 0.001 },
    ],
    steps: [
      `P2: 0 ≤ 650 < 1000 hợp lệ ⇒ 4000 + 650 = ${mem2.physical}.`,
      `P3: 6000 ≥ 5000 (Limit) không hợp lệ ⇒ trap lỗi địa chỉ (${mem3.physical}).`,
    ],
  },
  {
    id: 'ex-mem-4',
    topic: 'main-memory',
    title: 'First-fit, Best-fit, Worst-fit',
    prompt: 'Danh sách vùng nhớ rỗi (holes) theo thứ tự: 10 KB, 18 KB, 4 KB, 20 KB, 12 KB. Cần cấp phát tiến trình 12 KB. Điền kích thước hole (theo KB) được chọn theo từng chiến lược.',
    fields: [
      { key: 'first', label: 'First-fit (KB)', answer: mem4.firstFit.size, type: 'number', tol: 0.001 },
      { key: 'best', label: 'Best-fit (KB)', answer: mem4.bestFit.size, type: 'number', tol: 0.001 },
      { key: 'worst', label: 'Worst-fit (KB)', answer: mem4.worstFit.size, type: 'number', tol: 0.001 },
    ],
    steps: [
      'Các hole đủ chứa 12 KB là 18 KB, 20 KB, 12 KB.',
      'First-fit chọn hole đủ lớn đầu tiên gặp: 18 KB.',
      'Best-fit chọn hole đủ lớn nhỏ nhất: 12 KB (dư 0 KB).',
      'Worst-fit chọn hole lớn nhất: 20 KB.',
    ],
  },
  {
    id: 'ex-mem-5',
    topic: 'main-memory',
    title: 'Phân mảnh trong MFT',
    prompt: 'Hệ điều hành dùng cấp phát phân vùng cố định MFT với mỗi partition = 16 KB. Các tiến trình đến gồm: P1 = 11 KB, P2 = 15 KB, P3 = 18 KB. Tính tổng phân mảnh trong (internal fragmentation) theo KB.',
    fields: [{ key: 'frag', label: 'Tổng phân mảnh trong (KB)', answer: mem5.totalInternalFrag, type: 'number', tol: 0.001 }],
    steps: [
      'P1 (11 KB ≤ 16 KB): cấp được, dư 16 − 11 = 5 KB.',
      'P2 (15 KB ≤ 16 KB): cấp được, dư 16 − 15 = 1 KB.',
      'P3 (18 KB > 16 KB): vượt kích thước partition nên KHÔNG cấp phát được (không tính phân mảnh trong).',
      'Tổng phân mảnh trong = 5 + 1 = 6 KB.',
    ],
  },
  {
    id: 'ex-mem-6-7',
    topic: 'main-memory',
    title: 'MVT tổng bộ nhớ trống và compaction',
    prompt: 'HĐH dùng MVT có bố cục: Hole A (20 KB), P1 (30 KB), Hole B (10 KB), P2 (40 KB), Hole C (25 KB), P3 (35 KB), Hole D (15 KB). Tính tổng bộ nhớ trống (KB) và cho biết P4 (50 KB) có cấp được không nếu không làm compaction (Co / Khong).',
    fields: [
      { key: 'free', label: 'Tổng bộ nhớ trống (KB)', answer: 70, type: 'number', tol: 0.001 },
      { key: 'canFit', label: 'Cấp được P4 = 50 KB không compaction? (Co / Khong)', answer: 'Khong', accepted: ['khong', 'không', 'false', 'no'], type: 'text' },
    ],
    steps: [
      'Tổng bộ nhớ trống = 20 + 10 + 25 + 15 = 70 KB.',
      'Hole liên tục lớn nhất chỉ là Hole C = 25 KB < 50 KB ⇒ không cấp được nếu không compaction (phân mảnh ngoài).',
    ],
  },
  {
    id: 'ex-mem-8',
    topic: 'main-memory',
    title: 'Số bit Offset, Frame và Page',
    prompt: 'Hệ thống có RAM = 512 MB, kích thước trang Page size = 4 KB, địa chỉ logic = 32 bit. Tìm số bit dùng cho Offset, Frame number và Page number.',
    fields: [
      { key: 'offset', label: 'Số bit Offset (d)', answer: mem8.offsetBits, type: 'number', tol: 0.001 },
      { key: 'frame', label: 'Số bit Frame number (f)', answer: mem8.frameBits, type: 'number', tol: 0.001 },
      { key: 'page', label: 'Số bit Page number (p)', answer: mem8.pageBits, type: 'number', tol: 0.001 },
    ],
    steps: [
      'Page size = 4 KB = 2¹² bytes ⇒ Offset cần 12 bit.',
      'RAM = 512 MB = 2²⁹ bytes ⇒ số frame = 2²⁹ / 2¹² = 2¹⁷ ⇒ Frame number cần 17 bit.',
      'Địa chỉ logic = 32 bit ⇒ Page number = 32 − 12 = 20 bit.',
    ],
  },
  {
    id: 'ex-mem-9-10',
    topic: 'main-memory',
    title: 'Tách Page number và Offset',
    prompt: 'Hệ thống phân trang có Page size = 1 KB (1024 bytes). Với địa chỉ logic thập phân = 4099, hãy tìm Page number và Offset.',
    fields: [
      { key: 'page', label: 'Page number (p)', answer: mem9.page, type: 'number', tol: 0.001 },
      { key: 'offset', label: 'Offset (d)', answer: mem9.offset, type: 'number', tol: 0.001 },
    ],
    steps: [
      '1 KB = 1024 bytes.',
      'Page number = ⌊4099 / 1024⌋ = 4.',
      'Offset = 4099 mod 1024 = 4099 − 4096 = 3.',
    ],
  },
  {
    id: 'ex-mem-11',
    topic: 'main-memory',
    title: 'Tra bảng trang tính địa chỉ vật lý',
    prompt: 'Hệ thống có Page size = 512 bytes và bảng trang như bảng dưới. Cho địa chỉ logic (page = 2, offset = 100), tính địa chỉ vật lý.',
    table: {
      headers: ['Page', 'Frame'],
      rows: [[0, 5], [1, 2], [2, 7], [3, 10]],
    },
    fields: [{ key: 'phys', label: 'Địa chỉ vật lý', answer: mem11.physical, type: 'number', tol: 0.001 }],
    steps: [
      'Tra bảng trang: page 2 ánh xạ tới frame 7.',
      'Địa chỉ vật lý = frame × page_size + offset = 7 × 512 + 100 = 3584 + 100 = 3684.',
    ],
  },
  {
    id: 'ex-mem-12-14',
    topic: 'main-memory',
    title: 'TLB EAT và ngưỡng Hit Ratio',
    prompt: 'Cho thời gian truy cập bộ nhớ n = 100 ns, thời gian tìm trong TLB ε = 10 ns, bảng trang nằm trong bộ nhớ chính.\n• a) Tính EAT (ns) khi hit ratio α = 90%.\n• b) Tính EAT (ns) khi hit ratio α = 70%.\n• c) Tìm giá trị biên hit ratio α (dạng thập phân, vd 0.8) để EAT < 130 ns.',
    fields: [
      { key: 'eat90', label: 'EAT khi α = 90% (ns)', answer: mem12.eat, type: 'number', tol: 0.01 },
      { key: 'eat70', label: 'EAT khi α = 70% (ns)', answer: mem13.eat, type: 'number', tol: 0.01 },
      { key: 'alpha', label: 'Ngưỡng hit ratio α (EAT < 130 ns)', answer: Number(mem14.requiredHitRatio.toFixed(2)), type: 'number', tol: 0.01 },
    ],
    steps: [
      'TLB hit: tra TLB rồi đọc dữ liệu, tốn n + ε = 110 ns. TLB miss: tra TLB, đọc bảng trang trong RAM rồi đọc dữ liệu, tốn 2n + ε = 210 ns.',
      'Công thức: EAT = α(n + ε) + (1 − α)(2n + ε) = 2n + ε − αn = 210 − 100α.',
      'α = 0,9 ⇒ EAT = 210 − 90 = 120 ns.',
      'α = 0,7 ⇒ EAT = 210 − 70 = 140 ns.',
      'EAT < 130 ⇔ 210 − 100α < 130 ⇔ 100α > 80 ⇔ α > 0,8.',
    ],
  },
  {
    id: 'ex-mem-15-17',
    topic: 'main-memory',
    title: 'Chuyển địa chỉ Phân đoạn',
    prompt: 'Tính địa chỉ vật lý (điền -1 nếu vi phạm limit):\n• Câu a: Segment 0 (base=2000, limit=600), logic (0, 700).\n• Câu b: Seg 0 (base=1000, limit=400), Seg 1 (base=5000, limit=800), logic (1, 300).\n• Câu c: Seg 0 (base=400, limit=500), Seg 1 (base=1500, limit=200), Seg 2 (base=2200, limit=300), logic (2, 100).',
    fields: [
      { key: 'b15', label: 'Câu a (điền -1 nếu không hợp lệ)', answer: -1, type: 'number', tol: 0.001 },
      { key: 'b16', label: 'Câu b (địa chỉ vật lý)', answer: mem16.physical, type: 'number', tol: 0.001 },
      { key: 'b17', label: 'Câu c (địa chỉ vật lý)', answer: mem17.physical, type: 'number', tol: 0.001 },
    ],
    steps: [
      'Câu a: offset 700 ≥ limit 600 ⇒ KHÔNG hợp lệ (-1).',
      'Câu b: offset 300 < limit 800 ⇒ hợp lệ ⇒ 5000 + 300 = 5300.',
      'Câu c: offset 100 < limit 300 ⇒ hợp lệ ⇒ 2200 + 100 = 2300.',
    ],
  },

  {
    id: 'ex-vm-q1-2',
    topic: 'virtual-memory',
    title: 'Demand Paging EAT (Modify bit)',
    prompt: 'Hệ thống demand paging có: truy cập RAM = 100 ns, page fault overhead = 2 µs, swap page in = 4 ms, swap page out = 6 ms, restart overhead = 3 µs, xác suất trang bị ghi sửa (cần swap out) = 25%, tỉ lệ page fault p = 0,0002. Tính thời gian xử lý trung bình 1 page fault (ns) và EAT (ns, làm tròn 2 chữ số thập phân).',
    fields: [
      { key: 'tfault', label: 'Thời gian xử lý 1 page fault (ns)', answer: vmEat.tAvgFault, type: 'number', tol: 1 },
      { key: 'eat', label: 'EAT (ns)', answer: Number(vmEat.eat.toFixed(2)), type: 'number', tol: 0.02 },
    ],
    steps: [
      'Đổi đơn vị sang ns: overhead = 2.000 ns; swap in = 4.000.000 ns; swap out = 6.000.000 ns; restart = 3.000 ns.',
      'Không cần swap out: T1 = 2.000 + 4.000.000 + 3.000 = 4.005.000 ns.',
      'Cần swap out: T2 = 4.005.000 + 6.000.000 = 10.005.000 ns.',
      'Trung bình T_fault = 0,75 × 4.005.000 + 0,25 × 10.005.000 = 5.505.000 ns.',
      'EAT = (1 − 0,0002) × 100 + 0,0002 × 5.505.000 = 99,98 + 1.101 = 1.200,98 ns.',
    ],
  },
  {
    id: 'ex-vm-q3-4',
    topic: 'virtual-memory',
    title: 'FIFO và Nghịch lý Belady',
    prompt: 'Cho chuỗi tham chiếu trang: 2, 3, 4, 5, 2, 3, 6, 2, 3, 4, 5, 6. Sử dụng thuật toán FIFO, tính số page fault khi cấp 3 frame và khi cấp 4 frame.',
    fields: [
      { key: 'f3', label: 'Số page fault (3 frame)', answer: vmFifo3.faults, type: 'number', tol: 0.001 },
      { key: 'f4', label: 'Số page fault (4 frame)', answer: vmFifo4.faults, type: 'number', tol: 0.001 },
    ],
    visual: [
      { kind: 'page-replacement', data: { algorithm: 'fifo', frameCount: 3, refs: vmFifoRefs, ...vmFifo3 } },
      { kind: 'page-replacement', data: { algorithm: 'fifo', frameCount: 4, refs: vmFifoRefs, ...vmFifo4 } },
    ],
    steps: [
      ...explainPages(vmFifoRefs, 'fifo', vmFifo3).slice(0, -1),
      `Với 3 frame (FIFO): ${vmFifo3.faults} page fault, ${vmFifo3.hits} page hit.`,
      ...explainPages(vmFifoRefs, 'fifo', vmFifo4).slice(1, -1),
      `Với 4 frame (FIFO): ${vmFifo4.faults} page fault, ${vmFifo4.hits} page hit — tăng thêm frame nhưng số lỗi trang lại tăng từ 9 lên 10 (nghịch lý Belady).`,
    ],
  },
  {
    id: 'ex-vm-q5',
    topic: 'virtual-memory',
    title: 'Thay thế trang LRU (3 frame)',
    prompt: 'Một tiến trình được cấp phát 3 frame và có chuỗi tham chiếu trang: 3, 1, 2, 3, 4, 1, 3, 5, 1, 2, 4, 3. Sử dụng thuật toán LRU, tính số page fault.',
    fields: [{ key: 'faults', label: 'Số page fault (LRU)', answer: vmLru.faults, type: 'number', tol: 0.001 }],
    visual: { kind: 'page-replacement', data: { algorithm: 'lru', frameCount: 3, refs: [3, 1, 2, 3, 4, 1, 3, 5, 1, 2, 4, 3], ...vmLru } },
    steps: explainPages([3, 1, 2, 3, 4, 1, 3, 5, 1, 2, 4, 3], 'lru', vmLru),
  },
  {
    id: 'ex-vm-q6',
    topic: 'virtual-memory',
    title: 'Thay thế trang Optimal (tỉ lệ % fault)',
    prompt: 'Cho chuỗi tham chiếu 12 trang: 2, 1, 3, 2, 4, 1, 5, 2, 3, 4, 1, 5 với 3 frame. Dùng thuật toán Optimal (nếu nhiều trang đều không dùng lại nữa thì thay trang ở frame chỉ số nhỏ nhất). Tính số page fault và tỉ lệ page fault (%).',
    fields: [
      { key: 'faults', label: 'Số page fault', answer: vmOpt.faults, type: 'number', tol: 0.001 },
      { key: 'pct', label: 'Tỉ lệ page fault (%, làm tròn 2 chữ số)', answer: Number(vmOpt.faultRatePct.toFixed(2)), type: 'number', tol: 0.02 },
    ],
    visual: { kind: 'page-replacement', data: { algorithm: 'optimal', frameCount: 3, refs: [2, 1, 3, 2, 4, 1, 5, 2, 3, 4, 1, 5], ...vmOpt } },
    steps: explainPages([2, 1, 3, 2, 4, 1, 5, 2, 3, 4, 1, 5], 'optimal', vmOpt),
  },
  {
    id: 'ex-vm-q7-8',
    topic: 'virtual-memory',
    title: 'Working-Set một tiến trình (Δ = 4)',
    prompt: 'Cho chuỗi tham chiếu trang: 1, 2, 1, 3, 2, 4, 4, 2, 5, 4, 5, 6 với kích thước cửa sổ Δ = 4. Xác định WSS lớn nhất và thời điểm t (đếm từ 1) mà nếu chỉ cấp 3 frame thì không đáp ứng đủ working-set.',
    fields: [
      { key: 'maxWss', label: 'WSS lớn nhất', answer: vmWs1.maxWss, type: 'number', tol: 0.001 },
      { key: 'time', label: 'Thời điểm t không đủ 3 frame', answer: vmWs1.exceedTimes[0], type: 'number', tol: 0.001 },
    ],
    visual: { kind: 'working-set', data: { delta: 4, allocated: 3, ...vmWs1 } },
    steps: [
      'Working set tại t là các trang khác nhau trong 4 tham chiếu cuối tính tới t; WSS là số trang đó.',
      'Xét từng cửa sổ 4 phần tử kết thúc tại t = 1..12.',
      'Tại t = 6, cửa sổ là [1, 3, 2, 4] gồm 4 trang phân biệt ⇒ WSS(6) = 4 > 3 (mọi thời điểm khác WSS ≤ 3).',
    ],
  },
  {
    id: 'ex-vm-q9-10',
    topic: 'virtual-memory',
    title: 'Working-Set nhiều tiến trình (Δ = 5, m = 9)',
    prompt: 'Hệ thống có 9 frame khả dụng (Δ = 5, không chia sẻ trang) và 4 tiến trình với 6 tham chiếu gần nhất như bảng. Tính WSS của P1, tổng nhu cầu D = Σ WSSi, và tiến trình cần tạm dừng để số tiến trình bị tạm dừng là ít nhất.',
    table: {
      headers: ['Tiến trình', '6 tham chiếu gần nhất'],
      rows: [
        ['P1', '1, 2, 3, 4, 1, 5'],
        ['P2', '1, 2, 2, 3, 4, 3'],
        ['P3', '5, 6, 5, 6, 7, 5'],
        ['P4', '1, 1, 2, 2, 1, 2'],
      ],
    },
    fields: [
      { key: 'wss1', label: 'WSS(P1)', answer: 5, type: 'number', tol: 0.001 },
      { key: 'totalD', label: 'Tổng D = Σ WSSi', answer: vmWs2.totalD, type: 'number', tol: 0.001 },
      { key: 'suspend', label: 'Tiến trình cần tạm dừng (vd P1)', answer: 'P1', accepted: ['P1'], type: 'text' },
    ],
    steps: [
      'Lấy 5 tham chiếu cuối của mỗi tiến trình:',
      'P1: [2,3,4,1,5] ⇒ WSS1 = 5; P2: [2,2,3,4,3] ⇒ WSS2 = 3; P3: [6,5,6,7,5] ⇒ WSS3 = 3; P4: [1,2,2,1,2] ⇒ WSS4 = 2.',
      'Tổng D = 5 + 3 + 3 + 2 = 13 > 9 (thiếu 4 frame). Muốn tạm dừng đúng 1 tiến trình phải chọn tiến trình có WSS ≥ 4 ⇒ chỉ có P1 (còn 13 − 5 = 8 ≤ 9).',
    ],
  },
  {
    id: 'ex-vm-q17-clock',
    topic: 'virtual-memory',
    title: 'Second-Chance (Clock, 3 frame)',
    prompt: 'Tiến trình được cấp 3 frame, chuỗi tham chiếu: 1, 2, 3, 4, 2, 5, 3, 2, 6, 5, 4, 2. Quy ước: con trỏ khởi đầu tại frame 1, bit R ban đầu = 0, tham chiếu (kể cả mới nạp) đặt R = 1, nạp/thay xong nhích con trỏ vòng tròn, page hit con trỏ không di chuyển. Tính 4 chỉ số sau.',
    fields: [
      { key: 'faults', label: 'Số page fault', answer: vmClock.faults, type: 'number', tol: 0.001 },
      { key: 'hits', label: 'Số page hit', answer: vmClock.hits, type: 'number', tol: 0.001 },
      { key: 'repl', label: 'Số lần thay thế thực sự', answer: vmClock.replacements, type: 'number', tol: 0.001 },
      { key: 'rate', label: 'Tỉ lệ % page fault (xx.yy)', answer: Number(vmClock.faultRatePct.toFixed(2)), type: 'number', tol: 0.02 },
    ],
    visual: { kind: 'page-replacement', data: { algorithm: 'second-chance', frameCount: 3, refs: [1, 2, 3, 4, 2, 5, 3, 2, 6, 5, 4, 2], ...vmClock } },
    steps: explainPages([1, 2, 3, 4, 2, 5, 3, 2, 6, 5, 4, 2], 'second-chance', vmClock),
  },

  {
    id: 'ex-fs-761',
    topic: 'file-system',
    title: 'Giải mã quyền Unix/Linux 761',
    prompt: 'Một tệp trên Unix/Linux có owner access = 7, group access = 6, public access = 1. Viết chuỗi ký tự quyền 9 ký tự (dạng rwx...) và chuỗi 9 bit nhị phân tương ứng.',
    fields: [
      { key: 'sym', label: 'Chuỗi ký tự quyền (9 ký tự)', answer: fs761.symbolic, accepted: [fs761.symbolic], type: 'text' },
      { key: 'bin', label: 'Nhị phân 9 bit (3 nhóm)', answer: fs761.binary, accepted: [fs761.binary, '111110001'], type: 'text' },
    ],
    visual: { kind: 'unix-perm', data: fs761 },
    steps: fs761.roles.map(r => bi(`${r.role.vi}: ${r.octal} = ${r.binary}₂ ⇒ ${r.symbolic}.`, `${r.role.en}: ${r.octal} = ${r.binary}₂ ⇒ ${r.symbolic}.`)),
  },
  {
    id: 'ex-fs-reverse',
    topic: 'file-system',
    title: 'Quy đổi chuỗi quyền rwxr-xr-x và rw-r----- sang mã chmod',
    prompt: 'Cho 2 tệp trên Linux có quyền hiển thị bởi ls -l lần lượt là -rwxr-xr-x và -rw-r-----. Xác định mã bát phân 3 chữ số (chmod) của từng tệp.',
    fields: [
      { key: 'f1', label: 'Mã bát phân của rwxr-xr-x', answer: fs755.octal, accepted: ['755'], type: 'text' },
      { key: 'f2', label: 'Mã bát phân của rw-r-----', answer: '640', accepted: ['640'], type: 'text' },
    ],
    visual: { kind: 'unix-perm', data: fs755 },
    steps: [
      'rwxr-xr-x: rwx = 4+2+1 = 7; r-x = 4+0+1 = 5; r-x = 5 ⇒ 755.',
      'rw-r-----: rw- = 4+2+0 = 6; r-- = 4; --- = 0 ⇒ 640.',
    ],
  },
  {
    id: 'ex-fs-fat',
    topic: 'file-system',
    title: 'Tra chuỗi khối dữ liệu trong bảng FAT',
    prompt: 'Trong bảng cấp phát tệp FAT, tệp test có start block = 217, với các mục FAT[217] = 618, FAT[618] = 339, FAT[339] = EOF. Nếu mỗi khối đĩa có kích thước 4 KB, tệp test chiếm bao nhiêu khối và dung lượng cấp phát là bao nhiêu KB?',
    fields: [
      { key: 'blocks', label: 'Số khối đĩa chiếm dụng', answer: fsFat.blockCount, type: 'number', tol: 0.001 },
      { key: 'kb', label: 'Dung lượng cấp phát (KB)', answer: fsFat.blockCount * 4, type: 'number', tol: 0.001 },
    ],
    steps: [
      `Lần theo con trỏ FAT từ khối đầu 217: ${fsFat.chain.join(' → ')} → EOF.`,
      `Tổng số khối = ${fsFat.blockCount} khối ⇒ dung lượng cấp phát = ${fsFat.blockCount} × 4 KB = ${fsFat.blockCount * 4} KB.`,
    ],
  },
  {
    id: 'ex-fs-inode',
    topic: 'file-system',
    title: 'UNIX Inode (4 KB/block, con trỏ 4 byte)',
    prompt: 'Xét sơ đồ UNIX Inode với kích thước khối = 4 KB (4096 bytes), kích thước con trỏ khối = 4 bytes. Inode gồm 12 con trỏ trực tiếp (direct), 1 con trỏ gián tiếp cấp 1 (single indirect) và 1 con trỏ gián tiếp cấp 2 (double indirect) (chưa tính cấp 3). Tính số con trỏ trong 1 khối chỉ số và tổng số khối dữ liệu tối đa.',
    fields: [
      { key: 'ptrs', label: 'Số con trỏ / 1 khối chỉ số', answer: fsInode.ptrsPerBlock, type: 'number', tol: 0.001 },
      { key: 'totalBlocks', label: 'Tổng số khối dữ liệu tối đa', answer: fsInode.totalBlocks, type: 'number', tol: 0.001 },
    ],
    steps: [
      `k = 4096 / 4 = ${fsInode.ptrsPerBlock} con trỏ/khối.`,
      `Direct = 12 khối; Single indirect = 1024 khối; Double indirect = 1024² = 1.048.576 khối.`,
      `Tổng số khối = 12 + 1024 + 1.048.576 = ${fsInode.totalBlocks} khối (≈ ${(fsInode.maxBytes / (1024 ** 3)).toFixed(2)} GB).`,
    ],
  },

  {
    id: 'ex-st-q18-fcfs',
    topic: 'storage-system',
    title: 'Lập lịch đĩa FCFS (head = 50)',
    prompt: 'Đĩa có 200 cylinder (0–199). Đầu đọc ở cylinder 50. Hàng đợi yêu cầu theo thứ tự đến: 90, 10, 70, 130, 35, 160. Dùng FCFS, tính tổng quãng đường di chuyển của đầu đọc (cylinder).',
    fields: [{ key: 'move', label: 'Tổng quãng đường (cylinder)', answer: stAFcfs.totalMovement, type: 'number', tol: 0.001 }],
    visual: { kind: 'disk', data: { ...stAFcfs, algorithm: 'FCFS' } },
    steps: explainDisk(stAFcfs, 'fcfs'),
  },
  {
    id: 'ex-st-q18-scan',
    topic: 'storage-system',
    title: 'Lập lịch đĩa SCAN chiều giảm (head = 50)',
    prompt: 'Đĩa có 200 cylinder (0–199). Đầu đọc ở cylinder 50 và đang di chuyển theo chiều giảm. Hàng đợi yêu cầu: 90, 10, 70, 130, 35, 160. Dùng SCAN (đi hết tới biên đĩa rồi mới đổi chiều), tính tổng quãng đường di chuyển của đầu đọc.',
    fields: [{ key: 'move', label: 'Tổng quãng đường (cylinder)', answer: stAScan.totalMovement, type: 'number', tol: 0.001 }],
    visual: { kind: 'disk', data: { ...stAScan, algorithm: 'SCAN (giảm)' } },
    steps: [
      `SCAN quét chiều giảm chạm biên 0 rồi đổi chiều tăng: ${stAScan.order.join(' → ')}.`,
      `Quãng đường = (50 − 0) + (160 − 0) = 50 + 160 = ${stAScan.totalMovement} cylinder.`,
    ],
  },
  {
    id: 'ex-st-q18-clook',
    topic: 'storage-system',
    title: 'Lập lịch đĩa C-LOOK chiều tăng (head = 50)',
    prompt: 'Đĩa có 200 cylinder (0–199). Đầu đọc ở cylinder 50 và đang di chuyển theo chiều tăng. Hàng đợi: 90, 10, 70, 130, 35, 160. Dùng C-LOOK, tính tổng quãng đường di chuyển của đầu đọc (bao gồm cả đoạn di chuyển vòng).',
    fields: [{ key: 'move', label: 'Tổng quãng đường (cylinder)', answer: stAClook.totalMovement, type: 'number', tol: 0.001 }],
    visual: { kind: 'disk', data: { ...stAClook, algorithm: 'C-LOOK (tăng)' } },
    steps: [
      `C-LOOK phục vụ theo chiều tăng tới yêu cầu lớn nhất (160), nhảy vòng về yêu cầu nhỏ nhất (10) rồi quét tăng tiếp: ${stAClook.order.join(' → ')}.`,
      `Tổng (gồm vòng về) = (160 − 50) + (160 − 10) + (35 − 10) = 110 + 150 + 25 = ${stAClook.totalMovement} cylinder.`,
    ],
  },
  {
    id: 'ex-st-slide-set',
    topic: 'storage-system',
    title: 'Lập lịch đĩa FCFS, SSTF, SCAN & C-SCAN (head = 53)',
    prompt: 'Đĩa 200 cylinder (0–199), đầu đọc tại 53, hàng đợi: 98, 183, 37, 122, 14, 124, 65, 67. Tính tổng quãng đường cho FCFS, SSTF, SCAN (chiều giảm chạm 0) và C-SCAN (chiều tăng, tính cả đoạn vòng 199→0).',
    fields: [
      { key: 'fcfs', label: 'FCFS (cylinder)', answer: stBFcfs.totalMovement, type: 'number', tol: 0.001 },
      { key: 'sstf', label: 'SSTF (cylinder)', answer: stBSstf.totalMovement, type: 'number', tol: 0.001 },
      { key: 'scan', label: 'SCAN chiều giảm (cylinder)', answer: stBScan.totalMovement, type: 'number', tol: 0.001 },
      { key: 'cscan', label: 'C-SCAN chiều tăng gồm vòng về', answer: stBCscan.totalMovement, type: 'number', tol: 0.001 },
    ],
    visual: [
      { kind: 'disk', data: { ...stBFcfs, algorithm: 'FCFS' } },
      { kind: 'disk', data: { ...stBSstf, algorithm: 'SSTF' } },
      { kind: 'disk', data: { ...stBScan, algorithm: 'SCAN (giảm)' } },
      { kind: 'disk', data: { ...stBCscan, algorithm: 'C-SCAN (tăng)' } },
    ],
    steps: [
      ...explainDisk(stBFcfs, 'fcfs'),
      ...explainDisk(stBSstf, 'sstf'),
      `SCAN (giảm, chạm 0): ${stBScan.order.join(' → ')} = 53 + 183 = ${stBScan.totalMovement} (nếu không chạm 0 là LOOK = 208).`,
      `C-SCAN (tăng, 53→199→0→37): (199−53) + 199 + 37 = ${stBCscan.totalMovement} (nếu bỏ đoạn vòng về 199→0 là ${stBCscan.totalWithoutWrap}).`,
    ],
  },
];
