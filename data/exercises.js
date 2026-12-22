import {
  solveAmdahl,
  scheduleCPU,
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

const QUIZ8_PROCESSES = [
  { id: 'P1', arrival: 0, burst: 7, priority: 3 },
  { id: 'P2', arrival: 1, burst: 4, priority: 2 },
  { id: 'P3', arrival: 2, burst: 8, priority: 4 },
  { id: 'P4', arrival: 4, burst: 3, priority: 1 },
  { id: 'P5', arrival: 5, burst: 6, priority: 3 },
  { id: 'P6', arrival: 8, burst: 2, priority: 2 },
  { id: 'P7', arrival: 9, burst: 5, priority: 1 },
  { id: 'P8', arrival: 12, burst: 4, priority: 4 },
];

const SLIDE45_PROCESSES = [
  { id: 'P1', arrival: 0, burst: 8, priority: 2 },
  { id: 'P2', arrival: 1, burst: 4, priority: 1 },
  { id: 'P3', arrival: 2, burst: 9, priority: 3 },
  { id: 'P4', arrival: 3, burst: 5, priority: 2 },
  { id: 'P5', arrival: 4, burst: 2, priority: 4 },
  { id: 'P6', arrival: 5, burst: 6, priority: 1 },
  { id: 'P7', arrival: 6, burst: 3, priority: 5 },
  { id: 'P8', arrival: 7, burst: 7, priority: 2 },
];

function makeSchedExercise({ id, origin, title, processes, options, source, note }) {
  const res = scheduleCPU(processes, options);
  return {
    id,
    topic: 'scheduling',
    origin,
    title,
    prompt: `${note} Tính thời gian chờ trung bình (AWT), thời gian phản hồi trung bình (ART) và thời gian hoàn thành trung bình (ATAT) (làm tròn 3 chữ số thập phân).`,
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
      `Trình tự Gantt: ${res.segments.map(s => `${s.id} [${s.start}–${s.end}]`).join(' → ')}.`,
      ...res.metrics.map(m => `${m.id}: CT=${m.completion}, TAT=${m.turnaround}, WT=${m.waiting}, RT=${m.response}.`),
      `AWT = ${formatNumber(res.averages.waiting, 3)} | ART = ${formatNumber(res.averages.response, 3)} | ATAT = ${formatNumber(res.averages.turnaround, 3)}.`,
    ],
    source,
  };
}

const PAPER_PRIP_7 = [
  { id: 'P1', arrival: 0, burst: 8, priority: 3 },
  { id: 'P2', arrival: 1, burst: 4, priority: 1 },
  { id: 'P3', arrival: 2, burst: 6, priority: 4 },
  { id: 'P4', arrival: 3, burst: 5, priority: 2 },
  { id: 'P5', arrival: 5, burst: 3, priority: 1 },
  { id: 'P6', arrival: 6, burst: 7, priority: 3 },
  { id: 'P7', arrival: 7, burst: 2, priority: 2 },
];

const PAPER_SRTF_7 = [
  { id: 'P1', arrival: 0, burst: 8 },
  { id: 'P2', arrival: 1, burst: 4 },
  { id: 'P3', arrival: 2, burst: 9 },
  { id: 'P4', arrival: 3, burst: 5 },
  { id: 'P5', arrival: 5, burst: 2 },
  { id: 'P6', arrival: 6, burst: 6 },
  { id: 'P7', arrival: 7, burst: 3 },
];

const PAPER_RR_7 = [
  { id: 'P1', arrival: 0, burst: 9 },
  { id: 'P2', arrival: 1, burst: 4 },
  { id: 'P3', arrival: 2, burst: 6 },
  { id: 'P4', arrival: 3, burst: 5 },
  { id: 'P5', arrival: 5, burst: 3 },
  { id: 'P6', arrival: 6, burst: 7 },
  { id: 'P7', arrival: 8, burst: 2 },
];

function makePaperCluster({ id, title, processes, options, source, note }) {
  const res = scheduleCPU(processes, options);
  const hasPri = processes.some(p => p.priority !== undefined);
  return {
    id,
    topic: 'scheduling',
    origin: 'paper',
    title,
    prompt: `${note} Lưu ý đúng form đề giấy: câu 1 hỏi AWT trung bình, câu 2 hỏi TỔNG thời gian phản hồi (Total RT — không chia cho ${processes.length}), câu 3 hỏi ATAT trung bình (làm tròn 2 chữ số thập phân).`,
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
      `Trình tự Gantt: ${res.segments.map(s => `${s.id} [${s.start}–${s.end}]`).join(' → ')}.`,
      ...res.metrics.map(m => `${m.id}: CT=${m.completion}, TAT=${m.turnaround}, WT=${m.waiting}, RT=${m.response}.`),
      `Average WT = ${res.totals.waiting}/${processes.length} = ${formatNumber(res.averages.waiting, 3)} | Total RT = ${res.totals.response} | Average TAT = ${res.totals.turnaround}/${processes.length} = ${formatNumber(res.averages.turnaround, 3)}.`,
    ],
    source,
  };
}

const amd1 = solveAmdahl({ serial: 0.25, cores: 2 });
const amd2 = solveAmdahl({ serial: 0.2, cores: Infinity });
const amd3 = solveAmdahl({ serial: 0.05, cores: 20 });
const amdPaper100 = solveAmdahl({ serial: 0.2, cores: 100 });
const amdPaperInf = solveAmdahl({ serial: 0.14, cores: Infinity });

const dl4 = solveBanker({ allocation: [[7], [3], [6]], max: [[12], [6], [9]], available: [4], processIds: ['P0', 'P1', 'P2'], resourceIds: ['Băng từ'] });
const dl5 = solveBankerRequest({ allocation: [[7], [3], [6]], max: [[12], [6], [9]], available: [4], processIndex: 2, request: [2], processIds: ['P0', 'P1', 'P2'], resourceIds: ['Băng từ'] });
const dl6 = solveBanker({ allocation: [[5], [2], [7]], max: [[10], [4], [9]], available: [1], processIds: ['P0', 'P1', 'P2'], resourceIds: ['Băng từ'] });
const dl7 = solveBanker({ allocation: [[2], [1], [0]], max: [[5], [5], [5]], available: [3], processIds: ['P0', 'P1', 'P2'], resourceIds: ['Băng từ'] });
const dl8 = solveBankerRequest({ allocation: [[2], [1], [0]], max: [[5], [5], [5]], available: [3], processIndex: 2, request: [3], processIds: ['P0', 'P1', 'P2'], resourceIds: ['Băng từ'] });
const dl9 = solveWaitForGraph({ holds: { P1: ['R1'], P2: ['R2'], P3: ['R3'], P4: ['R4'] }, requests: { P1: ['R2'], P2: ['R3'], P3: ['R1'], P4: ['R2'] } });
const dlSlide = solveBankerRequest({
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
const vmFifo3 = solvePageReplacement([2, 3, 4, 5, 2, 3, 6, 2, 3, 4, 5, 6], 3, 'fifo');
const vmFifo4 = solvePageReplacement([2, 3, 4, 5, 2, 3, 6, 2, 3, 4, 5, 6], 4, 'fifo');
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

const q18Req = [90, 10, 70, 130, 35, 160];
const stQ18Fcfs = solveDiskScheduling({ requests: q18Req, head: 50, algorithm: 'fcfs' });
const stQ18Scan = solveDiskScheduling({ requests: q18Req, head: 50, algorithm: 'scan', direction: 'down' });
const stQ18Clook = solveDiskScheduling({ requests: q18Req, head: 50, algorithm: 'c-look', direction: 'up', countWrap: true });

const slideDiskReq = [98, 183, 37, 122, 14, 124, 65, 67];
const stSlideFcfs = solveDiskScheduling({ requests: slideDiskReq, head: 53, algorithm: 'fcfs' });
const stSlideSstf = solveDiskScheduling({ requests: slideDiskReq, head: 53, algorithm: 'sstf' });
const stSlideScan = solveDiskScheduling({ requests: slideDiskReq, head: 53, algorithm: 'scan', direction: 'down' });
const stSlideCscan = solveDiskScheduling({ requests: slideDiskReq, head: 53, algorithm: 'c-scan', direction: 'up', countWrap: true });

export const EXERCISES = [
  makeSchedExercise({
    id: 'ex-sched-q8-fcfs',
    origin: 'quiz',
    title: 'Quiz 8 · Bộ 8 tiến trình — FCFS',
    processes: QUIZ8_PROCESSES,
    options: { algorithm: 'fcfs' },
    note: 'Cho bảng 8 tiến trình của Quiz 8 (bỏ qua context switch). Lập lịch bằng FCFS.',
    source: { label: 'Quiz 8 · CPU Scheduling (Ôn tập)', page: 1 },
  }),
  makeSchedExercise({
    id: 'ex-sched-q8-sjf',
    origin: 'quiz',
    title: 'Quiz 8 · Bộ 8 tiến trình — SJF (không ngắt)',
    processes: QUIZ8_PROCESSES,
    options: { algorithm: 'sjf' },
    note: 'Cho bảng 8 tiến trình của Quiz 8. Lập lịch bằng SJF không ngắt.',
    source: { label: 'Quiz 8 · CPU Scheduling (Ôn tập)', page: 1 },
  }),
  makeSchedExercise({
    id: 'ex-sched-q8-srtf',
    origin: 'quiz',
    title: 'Quiz 8 · Bộ 8 tiến trình — SRTF (có ngắt)',
    processes: QUIZ8_PROCESSES,
    options: { algorithm: 'srtf' },
    note: 'Cho bảng 8 tiến trình của Quiz 8. Lập lịch bằng SRTF (chỉ ngắt khi thời gian còn lại nhỏ hơn hẳn).',
    source: { label: 'Quiz 8 · CPU Scheduling (Ôn tập)', page: 1 },
  }),
  makeSchedExercise({
    id: 'ex-sched-q8-pri-p',
    origin: 'quiz',
    title: 'Quiz 8 · Bộ 8 tiến trình — Priority có ngắt',
    processes: QUIZ8_PROCESSES,
    options: { algorithm: 'priority-preemptive', priorityOrder: 'lower' },
    note: 'Cho bảng 8 tiến trình của Quiz 8 (số ưu tiên nhỏ hơn = ưu tiên cao hơn). Lập lịch bằng Preemptive Priority.',
    source: { label: 'Quiz 8 · CPU Scheduling (Ôn tập)', page: 1 },
  }),
  makeSchedExercise({
    id: 'ex-sched-q8-pri-np',
    origin: 'quiz',
    title: 'Quiz 8 · Bộ 8 tiến trình — Priority không ngắt',
    processes: QUIZ8_PROCESSES,
    options: { algorithm: 'priority', priorityOrder: 'lower' },
    note: 'Cho bảng 8 tiến trình của Quiz 8 (số ưu tiên nhỏ hơn = ưu tiên cao hơn). Lập lịch bằng Non-preemptive Priority.',
    source: { label: 'Quiz 8 · CPU Scheduling (Ôn tập)', page: 1 },
  }),
  makeSchedExercise({
    id: 'ex-sched-q8-rr',
    origin: 'quiz',
    title: 'Quiz 8 · Bộ 8 tiến trình — Round Robin (q = 4)',
    processes: QUIZ8_PROCESSES,
    options: { algorithm: 'rr', quantum: 4, rrBoundary: 'requeue-first' },
    note: 'Cho bảng 8 tiến trình của Quiz 8. Lập lịch bằng Round Robin với quantum = 4 (quy ước requeue-first tại biên quantum như đáp án Quiz 8).',
    source: { label: 'Quiz 8 · CPU Scheduling (Ôn tập)', page: 1 },
  }),
  makeSchedExercise({
    id: 'ex-sched-pdf-fcfs',
    origin: 'slide',
    title: 'CPU_Scheduling.pdf trang 2 · FCFS',
    processes: SLIDE45_PROCESSES,
    options: { algorithm: 'fcfs' },
    note: 'Bảng 8 tiến trình trên trang 2 của CPU_Scheduling.pdf (Slide 45). Lập lịch bằng FCFS.',
    source: { label: 'CPU_Scheduling.pdf · Lecture-05', page: 2 },
  }),
  makeSchedExercise({
    id: 'ex-sched-pdf-sjf',
    origin: 'slide',
    title: 'CPU_Scheduling.pdf trang 2 · SJF (không ngắt)',
    processes: SLIDE45_PROCESSES,
    options: { algorithm: 'sjf' },
    note: 'Bảng 8 tiến trình trên trang 2 của CPU_Scheduling.pdf (Slide 45). Lập lịch bằng SJF không ngắt.',
    source: { label: 'CPU_Scheduling.pdf · Lecture-05', page: 2 },
  }),
  makeSchedExercise({
    id: 'ex-sched-pdf-pri-np',
    origin: 'slide',
    title: 'CPU_Scheduling.pdf trang 2 · Priority không ngắt',
    processes: SLIDE45_PROCESSES,
    options: { algorithm: 'priority', priorityOrder: 'lower' },
    note: 'Bảng 8 tiến trình trên trang 2 của CPU_Scheduling.pdf (Slide 45), số ưu tiên nhỏ hơn = ưu tiên cao hơn. Lập lịch bằng Non-preemptive Priority.',
    source: { label: 'CPU_Scheduling.pdf · Lecture-05', page: 2 },
  }),
  makeSchedExercise({
    id: 'ex-sched-pdf-rr-q5',
    origin: 'slide',
    title: 'CPU_Scheduling.pdf trang 2 · Round Robin (q = 5)',
    processes: SLIDE45_PROCESSES,
    options: { algorithm: 'rr', quantum: 5, rrBoundary: 'requeue-first' },
    note: 'Bảng 8 tiến trình trên trang 2 của CPU_Scheduling.pdf (Slide 45). Lập lịch bằng Round Robin (q = 5, quy ước requeue-first theo đáp án Quiz 8).',
    source: { label: 'CPU_Scheduling.pdf · Lecture-05', page: 2 },
  }),
  makeSchedExercise({
    id: 'ex-sched-pdf-srtf',
    origin: 'slide',
    title: 'CPU_Scheduling.pdf trang 2 · SRTF',
    processes: SLIDE45_PROCESSES,
    options: { algorithm: 'srtf' },
    note: 'Bảng 8 tiến trình trên trang 2 của CPU_Scheduling.pdf (Slide 45). Lập lịch bằng SRTF.',
    source: { label: 'CPU_Scheduling.pdf · Lecture-05', page: 2 },
  }),
  makePaperCluster({
    id: 'ex-sched-paper-prip',
    title: 'Đề mẫu giấy Câu 19–21 · Cụm 3 câu Priority có ngắt (7 tiến trình)',
    processes: PAPER_PRIP_7,
    options: { algorithm: 'priority-preemptive', priorityOrder: 'lower' },
    note: 'Đề thi giấy giữa kỳ Câu 19–21: lập lịch ưu tiên có cưỡng chế (số nhỏ = ưu tiên cao) cho 7 tiến trình P1..P7.',
    source: { label: 'Đề mẫu giữa kỳ · Câu 19–21', page: 3 },
  }),
  makePaperCluster({
    id: 'ex-sched-paper-srtf',
    title: 'Đề mẫu giấy Câu 25–27 · Cụm 3 câu SRTF (7 tiến trình)',
    processes: PAPER_SRTF_7,
    options: { algorithm: 'srtf' },
    note: 'Đề thi giấy giữa kỳ Câu 25–27: lập lịch SRTF cho 7 tiến trình P1..P7.',
    source: { label: 'Đề mẫu giữa kỳ · Câu 25–27', page: 4 },
  }),
  makePaperCluster({
    id: 'ex-sched-paper-rr',
    title: 'Đề mẫu giấy Câu 28–30 · Cụm 3 câu Round Robin q = 3 (requeue-first)',
    processes: PAPER_RR_7,
    options: { algorithm: 'rr', quantum: 3, rrBoundary: 'requeue-first' },
    note: 'Đề thi giấy giữa kỳ Câu 28–30: lập lịch Round Robin với time quantum = 3 (quy ước requeue-first theo đáp án Quiz 8).',
    source: { label: 'Đề mẫu giữa kỳ · Câu 28–30', page: 4 },
  }),
  {
    id: 'ex-sched-paper-single',
    topic: 'scheduling',
    origin: 'paper',
    title: 'Đề mẫu giấy Câu 14 & 17 · Điền số nhanh TAT(P4) và Tổng WT',
    prompt: 'Hai câu điền số đơn lẻ lấy từ đề thi giấy mẫu:\n• Câu 14 (SJF không ngắt): P1(0,7), P2(2,4), P3(4,1), P4(5,5). Tính thời gian hoàn thành (turnaround time) của riêng P4.\n• Câu 17 (Priority không ngắt, số nhỏ ưu tiên cao): P1(0,8,3), P2(1,4,1), P3(2,6,2), P4(4,3,1). Tính TỔNG thời gian chờ của tất cả 4 tiến trình.',
    fields: [
      { key: 'tat4', label: 'Câu 14 · Turnaround time của P4', answer: 12, type: 'number', tol: 0.01 },
      { key: 'totWt', label: 'Câu 17 · Tổng thời gian chờ (Total WT)', answer: 28, type: 'number', tol: 0.01 },
    ],
    steps: [
      'Câu 14 (SJF): P1[0–7] → P3[7–8] → P2[8–12] → P4[12–17] ⇒ TAT(P4) = CT − AT = 17 − 5 = 12.',
      'Câu 17 (Priority NP): P1[0–8] (WT=0) → P2[8–12] (WT=7) → P4[12–15] (WT=8) → P3[15–21] (WT=13) ⇒ Tổng WT = 0 + 7 + 8 + 13 = 28.',
    ],
    source: { label: 'Đề mẫu giữa kỳ · Câu 14 & 17', page: 3 },
  },

  {
    id: 'ex-th-q6-7',
    topic: 'threads',
    origin: 'quiz',
    title: 'Quiz 6 Câu 7 · Amdahl với 25% tuần tự trên 2 lõi',
    prompt: 'Một chương trình có 25% thực hiện tuần tự và 75% có thể thực hiện song song. Khi chạy trên 2 lõi, mức tăng tốc tối đa theo định luật Amdahl là bao nhiêu lần?',
    fields: [{ key: 'speedup', label: 'Speedup tối đa (lần)', answer: Number(amd1.speedup.toFixed(2)), type: 'number', tol: 0.01 }],
    visual: { kind: 'amdahl', data: amd1 },
    steps: amd1.steps,
    source: { label: 'Quiz 6 · Multi-threading & Multi_Threading.pdf', page: 2 },
  },
  {
    id: 'ex-th-q6-8',
    topic: 'threads',
    origin: 'quiz',
    title: 'Quiz 6 Câu 8 · Amdahl khi số lõi N → ∞',
    prompt: 'Một chương trình có 20% thành phần tuần tự. Nếu số lõi xử lý tăng đến vô hạn, mức tăng tốc tối đa có thể đạt được là bao nhiêu lần?',
    fields: [{ key: 'limit', label: 'Speedup tối đa (lần)', answer: Number(amd2.speedup.toFixed(2)), type: 'number', tol: 0.01 }],
    visual: { kind: 'amdahl', data: amd2 },
    steps: amd2.steps,
    source: { label: 'Quiz 6 · Multi-threading', page: 2 },
  },
  {
    id: 'ex-th-q6-9',
    topic: 'threads',
    origin: 'quiz',
    title: 'Quiz 6 Câu 9 · Cận trên Amdahl trên 20 lõi (95% song song)',
    prompt: 'Một chương trình có 95% khối lượng công việc song song hóa được và 5% tuần tự, chạy trên 20 lõi. Tính cận trên lý thuyết theo định luật Amdahl (làm tròn 2 chữ số thập phân) và giới hạn khi N → ∞.',
    fields: [
      { key: 'bound', label: 'Cận trên Amdahl trên 20 lõi', answer: Number(amd3.speedup.toFixed(2)), type: 'number', tol: 0.02 },
      { key: 'limit', label: 'Giới hạn khi N → ∞', answer: 20, type: 'number', tol: 0.01 },
    ],
    visual: { kind: 'amdahl', data: amd3 },
    steps: [
      ...amd3.steps,
      'Lưu ý bẫy Quiz 6 Câu 9: 10,26 là giới hạn lý tưởng chưa tính overhead đa lõi; nên khi chọn con số thực tế hợp lý trong (12,48 / 8 / 10,26 / 20) phải chọn 8.',
    ],
    source: { label: 'Quiz 6 · Multi-threading', page: 2 },
  },
  {
    id: 'ex-th-paper-23-24',
    topic: 'threads',
    origin: 'paper',
    title: 'Đề mẫu giấy Câu 23 & 24 · Amdahl 100 lõi (80% song song) và N → ∞ (86% song song)',
    prompt: 'Hai câu điền số trực tiếp từ đề thi giấy mẫu (làm tròn 2 chữ số thập phân):\n• Câu 23: Một chương trình có 80% có thể song song hóa. Nếu chạy trên 100 lõi, tốc độ tăng tối đa là bao nhiêu?\n• Câu 24: Một chương trình có 86% song song hóa được. Nếu chạy trên rất nhiều lõi (N → ∞), mức tăng tốc tối đa bằng bao nhiêu lần?',
    fields: [
      { key: 'q23', label: 'Câu 23 · Speedup trên 100 lõi', answer: Number(amdPaper100.speedup.toFixed(2)), type: 'number', tol: 0.02 },
      { key: 'q24', label: 'Câu 24 · Speedup khi N → ∞', answer: Number(amdPaperInf.speedup.toFixed(2)), type: 'number', tol: 0.02 },
    ],
    visual: { kind: 'amdahl', data: amdPaper100 },
    steps: [
      `Câu 23: phần song song = 0,80 ⇒ S = 0,20, N = 100 ⇒ Speedup = 1 / (0,20 + 0,80/100) = 1 / 0,208 = ${formatNumber(amdPaper100.speedup, 3)} ≈ 4,81.`,
      `Câu 24: phần song song = 0,86 ⇒ S = 0,14, N → ∞ ⇒ Speedup = 1 / 0,14 = ${formatNumber(amdPaperInf.speedup, 3)} ≈ 7,14.`,
    ],
    source: { label: 'Đề mẫu giữa kỳ · Câu 23 & 24', page: 4 },
  },

  {
    id: 'ex-dl-4-5',
    topic: 'deadlocks',
    origin: 'quiz',
    title: 'Deadlocks.pdf Bài 4 & 5 · 20 băng từ và yêu cầu thêm của P2',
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
      ...dl4.trace.map(t => `[t0] ${t.text}`),
      ...dl5.steps,
    ],
    source: { label: 'Deadlocks.pdf Bài 4 & 5 · Quiz 12', page: 3 },
  },
  {
    id: 'ex-dl-6',
    topic: 'deadlocks',
    origin: 'quiz',
    title: 'Deadlocks.pdf Bài 6 · 15 băng từ tại t0',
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
    source: { label: 'Deadlocks.pdf Bài 6 · Quiz 12', page: 5 },
  },
  {
    id: 'ex-dl-7-8',
    topic: 'deadlocks',
    origin: 'quiz',
    title: 'Deadlocks.pdf Bài 7 & 8 · 6 băng từ và P2 xin thêm 3',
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
    source: { label: 'Deadlocks.pdf Bài 7 & 8 · Quiz 12', page: 6 },
  },
  {
    id: 'ex-dl-9-10',
    topic: 'deadlocks',
    origin: 'quiz',
    title: 'Deadlocks.pdf Bài 9 & 10 · Wait-for Graph (4 tiến trình)',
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
    source: { label: 'Deadlocks.pdf Bài 9 & 10 · Quiz 12', page: 8 },
  },
  {
    id: 'ex-dl-slide-banker',
    topic: 'deadlocks',
    origin: 'slide',
    title: 'Lecture-07 Slide 49–51 · Banker đa tài nguyên (A, B, C)',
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
    visual: { kind: 'banker', data: dlSlide.safety },
    steps: [
      'Need = Max − Allocation: P0=(7,4,3), P1=(1,2,2), P2=(6,0,0), P3=(0,1,1), P4=(4,3,1).',
      ...dlSlide.steps,
      ...dlSlide.safety.trace.map(t => t.text),
    ],
    source: { label: 'Lecture-07 · Deadlock', page: 49 },
  },

  {
    id: 'ex-mem-2-3',
    topic: 'main-memory',
    origin: 'quiz',
    title: 'Main_Memory.pdf Bài 2 & 3 · Base / Limit chuyển đổi địa chỉ',
    prompt: 'Tính địa chỉ vật lý (điền -1 nếu địa chỉ logic không hợp lệ):\n• Tiến trình P2: Base = 4000, Limit = 1000, địa chỉ logic = 650.\n• Tiến trình P3: Base = 12000, Limit = 5000, địa chỉ logic = 6000.',
    fields: [
      { key: 'p2', label: 'Địa chỉ vật lý của P2', answer: mem2.physical, type: 'number', tol: 0.001 },
      { key: 'p3', label: 'Địa chỉ vật lý của P3', answer: mem3.physical, type: 'number', tol: 0.001 },
    ],
    steps: [
      `P2: 0 ≤ 650 < 1000 hợp lệ ⇒ 4000 + 650 = ${mem2.physical}.`,
      `P3: 6000 ≥ 5000 (Limit) không hợp lệ ⇒ trap lỗi địa chỉ (${mem3.physical}).`,
    ],
    source: { label: 'Main_Memory.pdf Bài 2 & 3 · Quiz 14', page: 5 },
  },
  {
    id: 'ex-mem-4',
    topic: 'main-memory',
    origin: 'quiz',
    title: 'Main_Memory.pdf Bài 4 · First-fit, Best-fit, Worst-fit',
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
    source: { label: 'Main_Memory.pdf Bài 4 · Quiz 14', page: 9 },
  },
  {
    id: 'ex-mem-5',
    topic: 'main-memory',
    origin: 'quiz',
    title: 'Main_Memory.pdf Bài 5 · Phân mảnh trong MFT',
    prompt: 'Hệ điều hành dùng cấp phát phân vùng cố định MFT với mỗi partition = 16 KB. Các tiến trình đến gồm: P1 = 11 KB, P2 = 15 KB, P3 = 18 KB. Tính tổng phân mảnh trong (internal fragmentation) theo KB.',
    fields: [{ key: 'frag', label: 'Tổng phân mảnh trong (KB)', answer: mem5.totalInternalFrag, type: 'number', tol: 0.001 }],
    steps: [
      'P1 (11 KB ≤ 16 KB): cấp được, dư 16 − 11 = 5 KB.',
      'P2 (15 KB ≤ 16 KB): cấp được, dư 16 − 15 = 1 KB.',
      'P3 (18 KB > 16 KB): vượt kích thước partition nên KHÔNG cấp phát được (không tính phân mảnh trong).',
      'Tổng phân mảnh trong = 5 + 1 = 6 KB.',
    ],
    source: { label: 'Main_Memory.pdf Bài 5 · Quiz 14', page: 10 },
  },
  {
    id: 'ex-mem-6-7',
    topic: 'main-memory',
    origin: 'quiz',
    title: 'Main_Memory.pdf Bài 6 & 7 · MVT tổng bộ nhớ trống và compaction',
    prompt: 'HĐH dùng MVT có bố cục: Hole A (20 KB), P1 (30 KB), Hole B (10 KB), P2 (40 KB), Hole C (25 KB), P3 (35 KB), Hole D (15 KB). Tính tổng bộ nhớ trống (KB) và cho biết P4 (50 KB) có cấp được không nếu không làm compaction (Co / Khong).',
    fields: [
      { key: 'free', label: 'Tổng bộ nhớ trống (KB)', answer: 70, type: 'number', tol: 0.001 },
      { key: 'canFit', label: 'Cấp được P4 = 50 KB không compaction? (Co / Khong)', answer: 'Khong', accepted: ['khong', 'không', 'false', 'no'], type: 'text' },
    ],
    steps: [
      'Tổng bộ nhớ trống = 20 + 10 + 25 + 15 = 70 KB.',
      'Hole liên tục lớn nhất chỉ là Hole C = 25 KB < 50 KB ⇒ không cấp được nếu không compaction (phân mảnh ngoài).',
    ],
    source: { label: 'Main_Memory.pdf Bài 6 & 7 · Quiz 14', page: 11 },
  },
  {
    id: 'ex-mem-8',
    topic: 'main-memory',
    origin: 'quiz',
    title: 'Main_Memory.pdf Bài 8 · Số bit Offset, Frame và Page',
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
    source: { label: 'Main_Memory.pdf Bài 8 · Quiz 14', page: 13 },
  },
  {
    id: 'ex-mem-9-10',
    topic: 'main-memory',
    origin: 'quiz',
    title: 'Main_Memory.pdf Bài 9 & 10 · Tách Page number và Offset',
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
    source: { label: 'Main_Memory.pdf Bài 9 & 10 · Quiz 14', page: 14 },
  },
  {
    id: 'ex-mem-11',
    topic: 'main-memory',
    origin: 'quiz',
    title: 'Main_Memory.pdf Bài 11 · Tra bảng trang tính địa chỉ vật lý',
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
    source: { label: 'Main_Memory.pdf Bài 11 · Quiz 14', page: 15 },
  },
  {
    id: 'ex-mem-12-14',
    topic: 'main-memory',
    origin: 'quiz',
    title: 'Main_Memory.pdf Bài 12, 13 & 14 · TLB EAT và ngưỡng Hit Ratio',
    prompt: 'Cho thời gian truy cập bộ nhớ n = 100 ns, thời gian tìm trong TLB ε = 10 ns.\n• Bài 12: Tính EAT (ns) khi hit ratio α = 90%.\n• Bài 13: Tính EAT (ns) khi hit ratio α = 70%.\n• Bài 14: Tìm giá trị biên hit ratio α (dạng thập phân, vd 0.8) để EAT < 130 ns.',
    fields: [
      { key: 'eat90', label: 'EAT khi α = 90% (ns)', answer: mem12.eat, type: 'number', tol: 0.01 },
      { key: 'eat70', label: 'EAT khi α = 70% (ns)', answer: mem13.eat, type: 'number', tol: 0.01 },
      { key: 'alpha', label: 'Ngưỡng hit ratio α (EAT < 130 ns)', answer: Number(mem14.requiredHitRatio.toFixed(2)), type: 'number', tol: 0.01 },
    ],
    steps: [
      'Công thức: EAT = α(n + ε) + (1 − α)(2n + ε) = 2n + ε − αn = 210 − 100α.',
      'α = 0,9 ⇒ EAT = 210 − 90 = 120 ns.',
      'α = 0,7 ⇒ EAT = 210 − 70 = 140 ns.',
      'EAT < 130 ⇔ 210 − 100α < 130 ⇔ 100α > 80 ⇔ α > 0,8.',
    ],
    source: { label: 'Main_Memory.pdf Bài 12–14 · Quiz 14', page: 17 },
  },
  {
    id: 'ex-mem-15-17',
    topic: 'main-memory',
    origin: 'quiz',
    title: 'Main_Memory.pdf Bài 15, 16 & 17 · Chuyển địa chỉ Phân đoạn',
    prompt: 'Tính địa chỉ vật lý (điền -1 nếu vi phạm limit):\n• Bài 15: Segment 0 (base=2000, limit=600), logic (0, 700).\n• Bài 16: Seg 0 (base=1000, limit=400), Seg 1 (base=5000, limit=800), logic (1, 300).\n• Bài 17: Seg 0 (base=400, limit=500), Seg 1 (base=1500, limit=200), Seg 2 (base=2200, limit=300), logic (2, 100).',
    fields: [
      { key: 'b15', label: 'Bài 15 (điền -1 nếu không hợp lệ)', answer: -1, type: 'number', tol: 0.001 },
      { key: 'b16', label: 'Bài 16 (địa chỉ vật lý)', answer: mem16.physical, type: 'number', tol: 0.001 },
      { key: 'b17', label: 'Bài 17 (địa chỉ vật lý)', answer: mem17.physical, type: 'number', tol: 0.001 },
    ],
    steps: [
      'Bài 15: offset 700 ≥ limit 600 ⇒ KHÔNG hợp lệ (-1).',
      'Bài 16: offset 300 < limit 800 ⇒ hợp lệ ⇒ 5000 + 300 = 5300.',
      'Bài 17: offset 100 < limit 300 ⇒ hợp lệ ⇒ 2200 + 100 = 2300.',
    ],
    source: { label: 'Main_Memory.pdf Bài 15–17 · Quiz 14', page: 21 },
  },

  {
    id: 'ex-vm-q1-2',
    topic: 'virtual-memory',
    origin: 'quiz',
    title: 'Vitural_Memory.pdf Q1 & Q2 · Demand Paging EAT (Modify bit)',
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
    source: { label: 'Vitural_Memory.pdf Q1–Q2 · Quiz 16', page: 5 },
  },
  {
    id: 'ex-vm-q3-4',
    topic: 'virtual-memory',
    origin: 'quiz',
    title: 'Vitural_Memory.pdf Q3 & Q4 · FIFO và Nghịch lý Belady',
    prompt: 'Cho chuỗi tham chiếu trang: 2, 3, 4, 5, 2, 3, 6, 2, 3, 4, 5, 6. Sử dụng thuật toán FIFO, tính số page fault khi cấp 3 frame và khi cấp 4 frame.',
    fields: [
      { key: 'f3', label: 'Số page fault (3 frame)', answer: vmFifo3.faults, type: 'number', tol: 0.001 },
      { key: 'f4', label: 'Số page fault (4 frame)', answer: vmFifo4.faults, type: 'number', tol: 0.001 },
    ],
    visual: { kind: 'page-replacement', data: { algorithm: 'fifo', frameCount: 4, refs: [2, 3, 4, 5, 2, 3, 6, 2, 3, 4, 5, 6], ...vmFifo4 } },
    steps: [
      `Với 3 frame (FIFO): ${vmFifo3.faults} page fault, ${vmFifo3.hits} page hit.`,
      `Với 4 frame (FIFO): ${vmFifo4.faults} page fault, ${vmFifo4.hits} page hit — tăng thêm frame nhưng số lỗi trang lại tăng từ 9 lên 10 (nghịch lý Belady).`,
    ],
    source: { label: 'Vitural_Memory.pdf Q3–Q4 · Quiz 16', page: 10 },
  },
  {
    id: 'ex-vm-q5',
    topic: 'virtual-memory',
    origin: 'quiz',
    title: 'Vitural_Memory.pdf Q5 · Thay thế trang LRU (3 frame)',
    prompt: 'Một tiến trình được cấp phát 3 frame và có chuỗi tham chiếu trang: 3, 1, 2, 3, 4, 1, 3, 5, 1, 2, 4, 3. Sử dụng thuật toán LRU, tính số page fault.',
    fields: [{ key: 'faults', label: 'Số page fault (LRU)', answer: vmLru.faults, type: 'number', tol: 0.001 }],
    visual: { kind: 'page-replacement', data: { algorithm: 'lru', frameCount: 3, refs: [3, 1, 2, 3, 4, 1, 3, 5, 1, 2, 4, 3], ...vmLru } },
    steps: [
      'Tại mỗi page fault khi đủ 3 frame, chọn thay trang có lần tham chiếu gần nhất xa nhất về quá khứ.',
      `Tổng kết quả: ${vmLru.faults} page fault, ${vmLru.hits} page hit (tại bước 4 trang 3, bước 7 trang 3, bước 9 trang 1).`,
    ],
    source: { label: 'Vitural_Memory.pdf Q5 · Quiz 16', page: 11 },
  },
  {
    id: 'ex-vm-q6',
    topic: 'virtual-memory',
    origin: 'quiz',
    title: 'Vitural_Memory.pdf Q6 · Thay thế trang Optimal (tỉ lệ % fault)',
    prompt: 'Cho chuỗi tham chiếu 12 trang: 2, 1, 3, 2, 4, 1, 5, 2, 3, 4, 1, 5 với 3 frame. Dùng thuật toán Optimal (nếu nhiều trang đều không dùng lại nữa thì thay trang ở frame chỉ số nhỏ nhất). Tính số page fault và tỉ lệ page fault (%).',
    fields: [
      { key: 'faults', label: 'Số page fault', answer: vmOpt.faults, type: 'number', tol: 0.001 },
      { key: 'pct', label: 'Tỉ lệ page fault (%, làm tròn 2 chữ số)', answer: Number(vmOpt.faultRatePct.toFixed(2)), type: 'number', tol: 0.02 },
    ],
    visual: { kind: 'page-replacement', data: { algorithm: 'optimal', frameCount: 3, refs: [2, 1, 3, 2, 4, 1, 5, 2, 3, 4, 1, 5], ...vmOpt } },
    steps: [
      'Nhìn về tương lai sau mỗi bước để chọn thay trang lâu xuất hiện lại nhất.',
      `Tổng: ${vmOpt.faults} / 12 page fault = ${vmOpt.faultRatePct.toFixed(2)}%.`,
    ],
    source: { label: 'Vitural_Memory.pdf Q6 · Quiz 16', page: 12 },
  },
  {
    id: 'ex-vm-q7-8',
    topic: 'virtual-memory',
    origin: 'quiz',
    title: 'Vitural_Memory.pdf Q7 & Q8 · Working-Set đơn tiến trình (Δ = 4)',
    prompt: 'Cho chuỗi tham chiếu trang: 1, 2, 1, 3, 2, 4, 4, 2, 5, 4, 5, 6 với kích thước cửa sổ Δ = 4. Xác định WSS lớn nhất và thời điểm t (đếm từ 1) mà nếu chỉ cấp 3 frame thì không đáp ứng đủ working-set.',
    fields: [
      { key: 'maxWss', label: 'WSS lớn nhất', answer: vmWs1.maxWss, type: 'number', tol: 0.001 },
      { key: 'time', label: 'Thời điểm t không đủ 3 frame', answer: vmWs1.exceedTimes[0], type: 'number', tol: 0.001 },
    ],
    visual: { kind: 'working-set', data: { delta: 4, allocated: 3, ...vmWs1 } },
    steps: [
      'Xét từng cửa sổ 4 phần tử kết thúc tại t = 1..12.',
      'Tại t = 6, cửa sổ là [1, 3, 2, 4] gồm 4 trang phân biệt ⇒ WSS(6) = 4 > 3 (mọi thời điểm khác WSS ≤ 3).',
    ],
    source: { label: 'Vitural_Memory.pdf Q7–Q8 · Quiz 16', page: 15 },
  },
  {
    id: 'ex-vm-q9-10',
    topic: 'virtual-memory',
    origin: 'quiz',
    title: 'Vitural_Memory.pdf Q9 & Q10 · Working-Set nhiều tiến trình (Δ = 5, m = 9)',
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
    source: { label: 'Vitural_Memory.pdf Q9–Q10 · Quiz 16', page: 16 },
  },
  {
    id: 'ex-vm-q17-clock',
    topic: 'virtual-memory',
    origin: 'quiz',
    title: 'Quiz 17 · Thuật toán Second-Chance (Clock, 3 frame)',
    prompt: 'Tiến trình được cấp 3 frame, chuỗi tham chiếu: 1, 2, 3, 4, 2, 5, 3, 2, 6, 5, 4, 2. Quy ước: con trỏ khởi đầu tại frame 1, bit R ban đầu = 0, tham chiếu (kể cả mới nạp) đặt R = 1, nạp/thay xong nhích con trỏ vòng tròn, page hit con trỏ không di chuyển. Tính 4 chỉ số sau.',
    fields: [
      { key: 'faults', label: 'Số page fault', answer: vmClock.faults, type: 'number', tol: 0.001 },
      { key: 'hits', label: 'Số page hit', answer: vmClock.hits, type: 'number', tol: 0.001 },
      { key: 'repl', label: 'Số lần thay thế thực sự', answer: vmClock.replacements, type: 'number', tol: 0.001 },
      { key: 'rate', label: 'Tỉ lệ % page fault (xx.yy)', answer: Number(vmClock.faultRatePct.toFixed(2)), type: 'number', tol: 0.02 },
    ],
    visual: { kind: 'page-replacement', data: { algorithm: 'second-chance', frameCount: 3, refs: [1, 2, 3, 4, 2, 5, 3, 2, 6, 5, 4, 2], ...vmClock } },
    steps: [
      '3 tham chiếu đầu (1, 2, 3) lấp đầy 3 frame rỗng (3 fault, 0 replacement), con trỏ quay về frame 1 với R = [1, 1, 1].',
      'Chỉ có duy nhất bước 5 (trang 2) là page hit (con trỏ giữ nguyên tại frame 2).',
      'Các bước còn lại đều là page fault gây thay thế ⇒ 11 page fault, 1 page hit, 8 lần thay thế thực sự, tỉ lệ = 11/12 = 91,67%.',
    ],
    source: { label: 'Quiz 17 & Vitural_Memory.pdf', page: 17 },
  },

  {
    id: 'ex-fs-761',
    topic: 'file-system',
    origin: 'slide',
    title: 'File_System.pdf trang 2 · Giải mã quyền Unix/Linux 761',
    prompt: 'Theo ví dụ trên File_System.pdf trang 2: owner access = 7, group access = 6, public access = 1. Viết chuỗi ký tự quyền 9 ký tự (dạng rwx...) và chuỗi 9 bit nhị phân tương ứng.',
    fields: [
      { key: 'sym', label: 'Chuỗi ký tự quyền (9 ký tự)', answer: fs761.symbolic, accepted: [fs761.symbolic], type: 'text' },
      { key: 'bin', label: 'Nhị phân 9 bit (3 nhóm)', answer: fs761.binary, accepted: [fs761.binary, '111110001'], type: 'text' },
    ],
    visual: { kind: 'unix-perm', data: fs761 },
    steps: fs761.roles.map(r => `${r.role}: ${r.octal} = ${r.binary}₂ ⇒ ${r.symbolic}.`),
    source: { label: 'File_System.pdf · Lecture-10', page: 2 },
  },
  {
    id: 'ex-fs-reverse',
    topic: 'file-system',
    origin: 'slide',
    title: 'File_System.pdf · Quy đổi chuỗi quyền rwxr-xr-x và rw-r----- sang mã chmod',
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
    source: { label: 'File_System.pdf · Lecture-10', page: 2 },
  },
  {
    id: 'ex-fs-fat',
    topic: 'file-system',
    origin: 'slide',
    title: 'Lecture-11 trang 18 · Tra chuỗi khối dữ liệu trong bảng FAT',
    prompt: 'Trong bảng cấp phát tệp FAT (Lecture-11 trang 18), tệp test có start block = 217, với các mục FAT[217] = 618, FAT[618] = 339, FAT[339] = EOF. Nếu mỗi khối đĩa có kích thước 4 KB, tệp test chiếm bao nhiêu khối và dung lượng cấp phát là bao nhiêu KB?',
    fields: [
      { key: 'blocks', label: 'Số khối đĩa chiếm dụng', answer: fsFat.blockCount, type: 'number', tol: 0.001 },
      { key: 'kb', label: 'Dung lượng cấp phát (KB)', answer: fsFat.blockCount * 4, type: 'number', tol: 0.001 },
    ],
    steps: [
      `Lần theo con trỏ FAT từ khối đầu 217: ${fsFat.chain.join(' → ')} → EOF.`,
      `Tổng số khối = ${fsFat.blockCount} khối ⇒ dung lượng cấp phát = ${fsFat.blockCount} × 4 KB = ${fsFat.blockCount * 4} KB.`,
    ],
    source: { label: 'Lecture-11 · File System Implementation', page: 18 },
  },
  {
    id: 'ex-fs-inode',
    topic: 'file-system',
    origin: 'slide',
    title: 'Lecture-11 trang 23 · UNIX Inode (4 KB/block, con trỏ 4 byte)',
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
    source: { label: 'Lecture-11 · File System Implementation', page: 23 },
  },

  {
    id: 'ex-st-q18-fcfs',
    topic: 'storage-system',
    origin: 'quiz',
    title: 'Quiz 18 Câu 2 · Lập lịch đĩa FCFS (head = 50)',
    prompt: 'Đĩa có 200 cylinder (0–199). Đầu đọc ở cylinder 50. Hàng đợi yêu cầu theo thứ tự đến: 90, 10, 70, 130, 35, 160. Dùng FCFS, tính tổng quãng đường di chuyển của đầu đọc (cylinder).',
    fields: [{ key: 'move', label: 'Tổng quãng đường (cylinder)', answer: stQ18Fcfs.totalMovement, type: 'number', tol: 0.001 }],
    visual: { kind: 'disk', data: { ...stQ18Fcfs, algorithm: 'FCFS' } },
    steps: [
      `Thứ tự: ${stQ18Fcfs.order.join(' → ')}.`,
      `Tổng = ${stQ18Fcfs.segments.map(s => `|${s.to}−${s.from}|`).join(' + ')} = ${stQ18Fcfs.segments.map(s => s.distance).join(' + ')} = ${stQ18Fcfs.totalMovement}.`,
    ],
    source: { label: 'Quiz 18 · Storage Systems', page: 1 },
  },
  {
    id: 'ex-st-q18-scan',
    topic: 'storage-system',
    origin: 'quiz',
    title: 'Quiz 18 Câu 3 · Lập lịch đĩa SCAN chiều giảm (head = 50)',
    prompt: 'Đĩa có 200 cylinder (0–199). Đầu đọc ở cylinder 50 và đang di chuyển theo chiều giảm. Hàng đợi yêu cầu: 90, 10, 70, 130, 35, 160. Dùng SCAN, tính tổng quãng đường di chuyển của đầu đọc.',
    fields: [{ key: 'move', label: 'Tổng quãng đường (cylinder)', answer: stQ18Scan.totalMovement, type: 'number', tol: 0.001 }],
    visual: { kind: 'disk', data: { ...stQ18Scan, algorithm: 'SCAN (giảm)' } },
    steps: [
      `SCAN quét chiều giảm chạm biên 0 rồi đổi chiều tăng: ${stQ18Scan.order.join(' → ')}.`,
      `Quãng đường = (50 − 0) + (160 − 0) = 50 + 160 = ${stQ18Scan.totalMovement} cylinder.`,
    ],
    source: { label: 'Quiz 18 · Storage Systems', page: 1 },
  },
  {
    id: 'ex-st-q18-clook',
    topic: 'storage-system',
    origin: 'quiz',
    title: 'Quiz 18 Câu 5 · Lập lịch đĩa C-LOOK chiều tăng (head = 50)',
    prompt: 'Đĩa có 200 cylinder (0–199). Đầu đọc ở cylinder 50 và đang di chuyển theo chiều tăng. Hàng đợi: 90, 10, 70, 130, 35, 160. Dùng C-LOOK, tính tổng quãng đường di chuyển của đầu đọc (bao gồm cả đoạn di chuyển vòng).',
    fields: [{ key: 'move', label: 'Tổng quãng đường (cylinder)', answer: stQ18Clook.totalMovement, type: 'number', tol: 0.001 }],
    visual: { kind: 'disk', data: { ...stQ18Clook, algorithm: 'C-LOOK (tăng)' } },
    steps: [
      `C-LOOK phục vụ theo chiều tăng tới yêu cầu lớn nhất (160), nhảy vòng về yêu cầu nhỏ nhất (10) rồi quét tăng tiếp: ${stQ18Clook.order.join(' → ')}.`,
      `Tổng (gồm vòng về) = (160 − 50) + (160 − 10) + (35 − 10) = 110 + 150 + 25 = ${stQ18Clook.totalMovement} cylinder.`,
    ],
    source: { label: 'Quiz 18 · Storage Systems', page: 1 },
  },
  {
    id: 'ex-st-slide-set',
    topic: 'storage-system',
    origin: 'slide',
    title: 'Storage_System.pdf · Bộ kinh điển (head = 53): FCFS, SSTF, SCAN & C-SCAN',
    prompt: 'Đĩa 200 cylinder (0–199), đầu đọc tại 53, hàng đợi: 98, 183, 37, 122, 14, 124, 65, 67. Tính tổng quãng đường cho FCFS, SSTF, SCAN (chiều giảm chạm 0) và C-SCAN (chiều tăng, tính cả đoạn vòng 199→0).',
    fields: [
      { key: 'fcfs', label: 'FCFS (cylinder)', answer: stSlideFcfs.totalMovement, type: 'number', tol: 0.001 },
      { key: 'sstf', label: 'SSTF (cylinder)', answer: stSlideSstf.totalMovement, type: 'number', tol: 0.001 },
      { key: 'scan', label: 'SCAN chiều giảm (cylinder)', answer: stSlideScan.totalMovement, type: 'number', tol: 0.001 },
      { key: 'cscan', label: 'C-SCAN chiều tăng gồm vòng về', answer: stSlideCscan.totalMovement, type: 'number', tol: 0.001 },
    ],
    visual: { kind: 'disk', data: { ...stSlideSstf, algorithm: 'SSTF' } },
    steps: [
      `FCFS: ${stSlideFcfs.order.join(' → ')} = ${stSlideFcfs.totalMovement}.`,
      `SSTF: ${stSlideSstf.order.join(' → ')} = ${stSlideSstf.totalMovement}.`,
      `SCAN (giảm, chạm 0): ${stSlideScan.order.join(' → ')} = 53 + 183 = ${stSlideScan.totalMovement} (nếu không chạm 0 là LOOK = 208).`,
      `C-SCAN (tăng, 53→199→0→37): (199−53) + 199 + 37 = ${stSlideCscan.totalMovement} (nếu bỏ đoạn vòng về 199→0 là ${stSlideCscan.totalWithoutWrap}).`,
    ],
    source: { label: 'Storage_System.pdf · Lecture-12', page: 2 },
  },
];
