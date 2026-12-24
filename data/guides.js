import {
  bi,
  scheduleCPU,
  solveBanker,
  solveBankerRequest,
  solveWaitForGraph,
  solvePageReplacement,
  solveWorkingSet,
  solveUnixPerm,
  solveDiskScheduling,
  formatNumber,
} from '../solvers.js';
import { RAG_GRAPHS } from './questions.js';

const exFcfs = scheduleCPU([
  { id: 'P1', arrival: 0, burst: 21 },
  { id: 'P2', arrival: 30, burst: 10 },
  { id: 'P3', arrival: 20, burst: 40 },
  { id: 'P4', arrival: 50, burst: 15 },
], { algorithm: 'fcfs' });

const exSjf = scheduleCPU([
  { id: 'P1', arrival: 0, burst: 7 },
  { id: 'P2', arrival: 2, burst: 4 },
  { id: 'P3', arrival: 4, burst: 1 },
  { id: 'P4', arrival: 5, burst: 4 },
], { algorithm: 'sjf' });

const exSrtf = scheduleCPU([
  { id: 'P1', arrival: 0, burst: 12 },
  { id: 'P2', arrival: 4, burst: 5 },
  { id: 'P3', arrival: 6, burst: 8 },
  { id: 'P4', arrival: 7, burst: 3 },
], { algorithm: 'srtf' });

const exPriP = scheduleCPU([
  { id: 'P1', arrival: 0, burst: 18, priority: 3 },
  { id: 'P2', arrival: 2, burst: 5, priority: 1 },
  { id: 'P3', arrival: 4, burst: 7, priority: 2 },
  { id: 'P4', arrival: 6, burst: 3, priority: 1 },
], { algorithm: 'priority-preemptive', priorityOrder: 'lower' });

const exRr = scheduleCPU([
  { id: 'P1', arrival: 0, burst: 7 },
  { id: 'P2', arrival: 1, burst: 4 },
  { id: 'P3', arrival: 3, burst: 5 },
  { id: 'P4', arrival: 6, burst: 2 },
], { algorithm: 'rr', quantum: 3, rrBoundary: 'requeue-first' });

const exBanker1 = solveBankerRequest({
  allocation: [[7], [3], [6]],
  max: [[12], [6], [9]],
  available: [4],
  processIndex: 2,
  request: [2],
  processIds: ['P0', 'P1', 'P2'],
  resourceIds: ['Băng từ'],
});

const exBankerMulti = solveBankerRequest({
  allocation: [[0, 1, 0], [2, 0, 0], [3, 0, 2], [2, 1, 1], [0, 0, 2]],
  max: [[7, 5, 3], [3, 2, 2], [9, 0, 2], [2, 2, 2], [4, 3, 3]],
  available: [3, 3, 2],
  processIndex: 1,
  request: [1, 0, 2],
  processIds: ['P0', 'P1', 'P2', 'P3', 'P4'],
  resourceIds: ['A', 'B', 'C'],
});

const exWaitFor = solveWaitForGraph({
  holds: { P1: ['R1'], P2: ['R2'], P3: ['R3'], P4: ['R4'] },
  requests: { P1: ['R2'], P2: ['R3'], P3: ['R1'], P4: ['R2'] },
});

const exFifo3 = solvePageReplacement([2, 3, 4, 5, 2, 3, 6, 2, 3, 4, 5, 6], 3, 'fifo');
const exFifo4 = solvePageReplacement([2, 3, 4, 5, 2, 3, 6, 2, 3, 4, 5, 6], 4, 'fifo');
const exLru = solvePageReplacement([3, 1, 2, 3, 4, 1, 3, 5, 1, 2, 4, 3], 3, 'lru');
const exOpt = solvePageReplacement([2, 1, 3, 2, 4, 1, 5, 2, 3, 4, 1, 5], 3, 'optimal');
const exClock = solvePageReplacement([1, 2, 3, 4, 2, 5, 3, 2, 6, 5, 4, 2], 3, 'second-chance');
const exWs = solveWorkingSet([1, 2, 1, 3, 2, 4, 4, 2, 5, 4, 5, 6], 4, 3);

const exPerm = solveUnixPerm('761');

const exDiskFcfs = solveDiskScheduling({ requests: [90, 10, 70, 130, 35, 160], head: 50, algorithm: 'fcfs' });
const exDiskSstf = solveDiskScheduling({ requests: [98, 183, 37, 122, 14, 124, 65, 67], head: 53, algorithm: 'sstf' });
const exDiskScan = solveDiskScheduling({ requests: [90, 10, 70, 130, 35, 160], head: 50, algorithm: 'scan', direction: 'down' });
const exDiskLook = solveDiskScheduling({ requests: [90, 10, 70, 130, 35, 160], head: 50, algorithm: 'look', direction: 'down' });
const exDiskCscan = solveDiskScheduling({ requests: [98, 183, 37, 122, 14, 124, 65, 67], head: 53, algorithm: 'c-scan', direction: 'up', countWrap: true });
const exDiskClook = solveDiskScheduling({ requests: [90, 10, 70, 130, 35, 160], head: 50, algorithm: 'c-look', direction: 'up', countWrap: true });

export const GUIDES = {
  scheduling: {
    overview: 'Lập lịch CPU quyết định tiến trình nào trong Ready Queue được cấp CPU tiếp theo. Dạng câu hay gặp: trắc nghiệm tính nhanh, chọn thuật toán theo thuộc tính và cụm 3 câu điền số (AWT, Tổng RT, ATAT).',
    glossary: [
      { term: 'AT (Arrival Time)', desc: 'Thời điểm đến — mốc thời gian tiến trình xuất hiện và vào hàng đợi sẵn sàng (Ready Queue).' },
      { term: 'BT (Burst Time)', desc: 'Thời lượng CPU — tổng thời gian CPU mà tiến trình cần để hoàn thành công việc.' },
      { term: 'CT (Completion Time)', desc: 'Thời điểm hoàn thành — mốc thời gian tiến trình chạy xong trên biểu đồ Gantt.' },
      { term: 'TAT (Turnaround Time)', desc: 'Thời gian quay vòng / lưu lại hệ thống — tổng thời gian từ lúc đến đến lúc xong (CT − AT).' },
      { term: 'WT (Waiting Time)', desc: 'Thời gian chờ — tổng thời gian tiến trình nằm chờ trong Ready Queue, không tính lúc đang chạy (TAT − BT).' },
      { term: 'RT (Response Time)', desc: 'Thời gian phản hồi / đáp ứng — thời gian từ lúc đến cho tới lần ĐẦU TIÊN được cấp CPU (Start_đầu − AT).' },
      { term: 'AWT / ART / ATAT', desc: 'Giá trị trung bình cộng của WT, RT, TAT (lấy Tổng chia số tiến trình n). Khác với Total WT / Total RT (không chia n).' },
      { term: 'Makespan & Throughput', desc: 'Makespan là tổng thời gian tới khi tiến trình cuối cùng kết thúc; Throughput (thông lượng) = số tiến trình / Makespan.' },
      { term: 'Gantt chart', desc: 'Thanh trục thời gian thể hiện tiến trình nào đang chiếm CPU ở từng khoảng [bắt đầu – kết thúc].' },
      { term: 'Preemptive (P) / NP', desc: 'Có ngắt (HĐH có thể thu hồi CPU giữa chừng khi có tiến trình tốt hơn) / Không ngắt (chạy hết burst mới trả CPU).' },
      { term: 'Quantum (q) & requeue-first', desc: 'q là thời gian tối đa mỗi lượt Round Robin; requeue-first là quy ước đẩy tiến trình hết q về cuối hàng đợi trước tiến trình đến đúng mốc biên.' },
      { term: 'Convoy / Starvation / Aging', desc: 'Đoàn tàu (tiến trình dài chặn loạt tiến trình ngắn) / Đói CPU (chờ vô hạn) / Aging (tăng dần ưu tiên theo thời gian chờ để hết đói).' },
    ],
    concepts: [
      {
        title: 'Phân biệt Non-preemptive (NP) và Preemptive (P)',
        points: [
          'NP (không ngắt): FCFS, SJF, Priority (NP), Multi-level Queue (bản không ngắt). Tiến trình chạy hết burst mới trả CPU.',
          'P (có ngắt): SRTF, Priority (P), Round Robin, Multi-level Queue (bản có ngắt), Multi-level Feedback Queue.',
          'Convoy effect (hiệu ứng đoàn tàu): xảy ra ở FCFS và Priority khi tiến trình dài/ưu tiên cao giữ CPU khiến các tiến trình ngắn phải chờ.',
          'Starvation (đói CPU): xảy ra ở SJF, SRTF, Priority, Multi-level Queue. Cách khắc phục kinh điển là Aging (tăng dần độ ưu tiên theo thời gian chờ).',
        ],
      },
      {
        title: 'Quy ước tính toán dùng trên trang này',
        points: [
          '1 CPU, mỗi tiến trình chỉ có 1 CPU burst, bỏ qua thời gian context switch và I/O.',
          'Tie-break khi bằng tiêu chí chính: ưu tiên tiến trình đến trước (AT nhỏ hơn), rồi đến thứ tự trên bảng.',
          'SRTF và Priority (P) chỉ ngắt khi tiến trình mới thực sự tốt hơn hẳn; bằng nhau thì tiến trình đang chạy tiếp tục.',
          'Round Robin dùng requeue-first: tiến trình hết quantum về cuối hàng đợi trước tiến trình đến đúng thời điểm biên. Có tài liệu làm ngược lại, nên nếu đề ghi quy ước khác thì làm theo đề.',
        ],
      },
    ],
    formulas: [
      {
        expr: 'CT = Thời điểm kết thúc tiến trình trên biểu đồ Gantt',
        note: 'Completion Time — đọc trực tiếp tại mốc phải của đoạn cuối cùng tiến trình đó chạy',
        terms: [
          ['CT', bi('Completion Time: thời điểm tiến trình chạy xong', 'Completion Time: the moment the process finishes')],
        ],
      },
      {
        expr: 'TAT = CT − AT  ·  WT = TAT − BT  ·  RT = Start_đầu − AT',
        note: bi('Thuật toán không ngắt luôn có RT = WT', 'Non-preemptive algorithms always have RT = WT'),
        terms: [
          ['TAT', bi('Turnaround Time: tổng thời gian từ lúc đến tới lúc xong', 'Turnaround Time: total time from arrival to finish')],
          ['WT', bi('Waiting Time: thời gian nằm chờ trong Ready Queue', 'Waiting Time: time spent waiting in the ready queue')],
          ['RT', bi('Response Time: từ lúc đến tới lần đầu được chạy', 'Response Time: from arrival to the first run')],
          ['CT', bi('Completion Time: thời điểm tiến trình chạy xong', 'Completion Time: the moment the process finishes')],
          ['AT', bi('Arrival Time: thời điểm tiến trình đến', 'Arrival Time: when the process arrives')],
          ['BT', bi('Burst Time: thời lượng CPU tiến trình cần', 'Burst Time: CPU time the process needs')],
          [bi('Start_đầu', 'Start_first'), bi('thời điểm được cấp CPU lần đầu', 'the first moment it gets the CPU')],
        ],
      },
      {
        expr: 'AWT = (Σ WT) / n  ·  ATAT = (Σ TAT) / n  ·  Total RT = Σ RT',
        note: 'AWT/ATAT là trung bình (chia cho số tiến trình n); chú ý đề hay hỏi TỔNG RT (không chia n) xen giữa AWT và ATAT',
        terms: [
          ['AWT', bi('thời gian chờ trung bình', 'average waiting time')],
          ['ATAT', bi('thời gian quay vòng trung bình', 'average turnaround time')],
          ['Total RT', bi('tổng thời gian phản hồi, không chia n', 'total response time, not divided by n')],
          ['Σ', bi('cộng của mọi tiến trình', 'add up over every process')],
          ['n', bi('số tiến trình', 'number of processes')],
          ['WT', bi('Waiting Time: thời gian nằm chờ trong Ready Queue', 'Waiting Time: time spent waiting in the ready queue')],
          ['TAT', bi('Turnaround Time: tổng thời gian từ lúc đến tới lúc xong', 'Turnaround Time: total time from arrival to finish')],
          ['RT', bi('Response Time: từ lúc đến tới lần đầu được chạy', 'Response Time: from arrival to the first run')],
        ],
      },
      {
        expr: 'Throughput = n / Makespan',
        note: 'Thông lượng = số tiến trình hoàn thành chia cho tổng thời gian hoàn thành (Makespan). Ví dụ 4 tiến trình xong ở t = 16 ⇒ 4 / 16 = 0,25',
        terms: [
          ['Throughput', bi('thông lượng: số tiến trình xong trong 1 đơn vị thời gian', 'processes finished per unit of time')],
          ['n', bi('số tiến trình', 'number of processes')],
          ['Makespan', bi('thời điểm tiến trình cuối cùng chạy xong', 'the moment the last process finishes')],
        ],
      },
    ],
    walkthroughs: [
      {
        id: 'fcfs',
        tab: 'FCFS',
        title: 'Dạng 1 · Lập lịch FCFS (First Come, First Served)',
        method: [
          'Sắp xếp các tiến trình theo Arrival Time (AT) tăng dần; nếu cùng AT thì lấy theo thứ tự xuất hiện trên bảng.',
          'Chạy lần lượt hết toàn bộ CPU burst của từng tiến trình (không ngắt). Nếu CPU xong sớm hơn AT tiến trình kế tiếp, ghi thêm đoạn idle.',
          'Vì FCFS không ngắt nên mỗi tiến trình chỉ chạy đúng 1 đoạn: RT luôn bằng WT.',
        ],
        example: {
          prompt: 'Hệ thống dùng FCFS với 4 tiến trình như bảng dưới. Xác định thứ tự chạy, AWT, ATAT và thông lượng.',
          table: {
            headers: ['Tiến trình', 'AT', 'BT'],
            rows: [['P1', 0, 21], ['P2', 30, 10], ['P3', 20, 40], ['P4', 50, 15]],
          },
          steps: [
            'Sắp xếp theo AT tăng dần: P1 (AT=0) → P3 (AT=20) → P2 (AT=30) → P4 (AT=50).',
            'P1 chạy [0–21]: CT=21, TAT=21, WT=RT=0.',
            'P3 chạy [21–61]: CT=61, TAT=61−20=41, WT=RT=21−20=1.',
            'P2 chạy [61–71]: CT=71, TAT=71−30=41, WT=RT=61−30=31.',
            'P4 chạy [71–86]: CT=86, TAT=86−50=36, WT=RT=71−50=21.',
            `Tổng WT = 0+1+31+21 = 53 ⇒ AWT = ${formatNumber(exFcfs.averages.waiting, 2)} · ATAT = ${formatNumber(exFcfs.averages.turnaround, 2)} · Throughput = 4/86 ≈ ${formatNumber(exFcfs.throughput, 4)}.`,
          ],
          answer: `Thứ tự chạy: P1, P3, P2, P4 · AWT = ${formatNumber(exFcfs.averages.waiting, 2)} · ATAT = ${formatNumber(exFcfs.averages.turnaround, 2)}`,
          visual: { kind: 'gantt', data: exFcfs },
        },
      },
      {
        id: 'sjf',
        tab: 'SJF (không ngắt)',
        title: 'Dạng 2 · Lập lịch SJF không ngắt & tính Throughput',
        method: [
          'Tại thời điểm CPU rảnh (t = 0 hoặc sau khi một tiến trình chạy xong), liệt kê các tiến trình đã đến (AT ≤ t).',
          'Chọn tiến trình có Burst Time (BT) nhỏ nhất; bằng nhau thì chọn AT nhỏ hơn. Chạy liền đến hết burst.',
          'Tính Throughput = tổng số tiến trình hoàn thành / tổng thời gian hoàn thành cuối cùng (makespan).',
        ],
        example: {
          prompt: 'Hệ thống dùng SJF không ngắt với 4 tiến trình. Tính tổng thời gian chờ (Total WT), AWT và thông lượng (Throughput).',
          table: {
            headers: ['Tiến trình', 'AT', 'BT'],
            rows: [['P1', 0, 7], ['P2', 2, 4], ['P3', 4, 1], ['P4', 5, 4]],
          },
          steps: [
            't = 0: chỉ có P1 ⇒ P1 chạy [0–7] (CT=7, TAT=7, WT=0).',
            't = 7: P2(BT=4), P3(BT=1), P4(BT=4) đều đã đến ⇒ chọn P3 ngắn nhất chạy [7–8] (CT=8, TAT=4, WT=3).',
            't = 8: còn P2(BT=4, AT=2) và P4(BT=4, AT=5) ⇒ bằng BT nên chọn AT nhỏ hơn là P2 chạy [8–12] (CT=12, TAT=10, WT=6).',
            't = 12: còn P4 chạy [12–16] (CT=16, TAT=11, WT=7).',
            'Tổng WT = 0 + 6 + 3 + 7 = 16 ⇒ AWT = 16/4 = 4. Makespan = 16 ⇒ Throughput = 4 / 16 = 0,25.',
          ],
          answer: 'Thứ tự: P1 → P3 → P2 → P4 · Tổng WT = 16 · AWT = 4 · Throughput = 0,25',
          visual: { kind: 'gantt', data: exSjf },
        },
      },
      {
        id: 'srtf',
        tab: 'SRTF (có ngắt)',
        title: 'Dạng 3 · Lập lịch SRTF (ngắt khi thời gian còn lại nhỏ hơn hẳn)',
        method: [
          'Chỉ cần xét chuyển tiến trình tại 2 loại mốc: khi có tiến trình mới đến (AT) hoặc khi tiến trình đang chạy kết thúc.',
          'Tại mỗi mốc, so sánh remaining của tiến trình đang chạy với tiến trình mới: chỉ ngắt nếu remaining mới NHỎ HƠN HẲN (<). Bằng nhau thì giữ tiến trình đang chạy.',
          'Tính riêng RT = lần chạy ĐẦU TIÊN − AT (khác với WT = TAT − BT).',
        ],
        example: {
          prompt: 'Dùng SRTF với 4 tiến trình dưới đây. Tìm thứ tự các đoạn chạy, AWT và Tổng RT.',
          table: {
            headers: ['Tiến trình', 'AT', 'BT'],
            rows: [['P1', 0, 12], ['P2', 4, 5], ['P3', 6, 8], ['P4', 7, 3]],
          },
          steps: [
            't = 0: P1 chạy. Đến t = 4: P1 còn 8, P2 đến với BT = 5 < 8 ⇒ ngắt P1, chuyển sang P2.',
            't = 6: P2 còn 3, P3 đến (8 > 3) ⇒ P2 chạy tiếp.',
            't = 7: P2 còn 2, P4 đến (3 > 2) ⇒ P2 chạy tiếp tới khi xong ở t = 9 (CT=9, TAT=5, WT=0, RT=0).',
            't = 9: Ready có P1(còn 8), P3(8), P4(3) ⇒ chọn P4 chạy [9–12] (CT=12, TAT=5, WT=2, RT=2).',
            't = 12: P1(còn 8, AT=0) hòa P3(8, AT=6) ⇒ tie-break AT nhỏ hơn nên P1 chạy [12–20], cuối cùng P3 chạy [20–28].',
            `Tổng WT = 8 + 0 + 14 + 2 = 24 ⇒ AWT = 6 · Tổng RT = 0 + 0 + 14 + 2 = 16 · ATAT = ${formatNumber(exSrtf.averages.turnaround, 2)}.`,
          ],
          answer: 'Thứ tự: P1 → P2 → P4 → P1 → P3 · AWT = 6 · Tổng RT = 16 · ATAT = 13',
          visual: { kind: 'gantt', data: exSrtf },
        },
      },
      {
        id: 'priority',
        tab: 'Priority (NP & P)',
        title: 'Dạng 4 · Lập lịch theo độ ưu tiên (có ngắt & không ngắt)',
        method: [
          'Đọc kỹ quy ước chiều ưu tiên (trang này dùng số nhỏ hơn = ưu tiên cao hơn; có đề quy ước ngược lại).',
          'Với bản không ngắt (NP): chỉ chọn tiến trình ưu tiên cao nhất khi CPU rảnh. Với bản có ngắt (P): mỗi khi có tiến trình mới đến, so độ ưu tiên — chỉ ngắt khi tiến trình mới ưu tiên CAO HƠN HẲN.',
          'Nếu hai tiến trình cùng độ ưu tiên, chọn tiến trình đến trước (AT nhỏ hơn).',
        ],
        example: {
          prompt: 'Lập lịch Priority CÓ NGẮT (số nhỏ = ưu tiên cao) cho 4 tiến trình. Tính Tổng WT, AWT và Tổng RT.',
          table: {
            headers: ['Tiến trình', 'AT', 'BT', 'Priority'],
            rows: [['P1', 0, 18, 3], ['P2', 2, 5, 1], ['P3', 4, 7, 2], ['P4', 6, 3, 1]],
          },
          steps: [
            't = 0: P1 (pri 3) chạy. Đến t = 2: P2 (pri 1 < 3) đến ⇒ ngắt P1 (còn 16), chạy P2.',
            't = 4: P3 (pri 2) đến nhưng thua P2 (pri 1) ⇒ P2 chạy tiếp.',
            't = 6: P4 (pri 1) đến nhưng BẰNG ưu tiên P2 (pri 1) ⇒ không ngắt, P2 chạy xong ở t = 7 (CT=7, WT=0, RT=0).',
            't = 7: Ready có P1(pri 3), P3(pri 2), P4(pri 1) ⇒ chọn P4 chạy [7–10] (CT=10, WT=1, RT=1).',
            't = 10: Ready có P3(pri 2) và P1(pri 3) ⇒ P3 chạy [10–17] (CT=17, WT=6, RT=6), sau đó P1 chạy nốt [17–33] (CT=33, WT=15, RT=0).',
            'Tổng WT = 15 + 0 + 6 + 1 = 22 · AWT = 5,5 · Tổng RT = 0 + 0 + 6 + 1 = 7.',
          ],
          answer: 'Thứ tự: P1 → P2 → P4 → P3 → P1 · Tổng WT = 22 · AWT = 5,5 · Tổng RT = 7',
          visual: { kind: 'gantt', data: exPriP },
        },
      },
      {
        id: 'rr',
        tab: 'Round Robin (q)',
        title: 'Dạng 5 · Round Robin & quy ước biên requeue-first',
        method: [
          'Kẻ nháp 2 dòng: Biểu đồ Gantt và Hàng đợi Ready Queue theo từng mốc thời gian.',
          'Mỗi lượt chạy tối đa q đơn vị. Tiến trình đến GIỮA quantum luôn được xếp vào cuối hàng đợi trước.',
          'Quy ước requeue-first: nếu tiến trình đang chạy hết quantum (còn remaining > 0) đúng lúc có tiến trình mới đến cùng thời điểm t, đẩy tiến trình đang chạy về cuối hàng đợi TRƯỚC rồi mới thêm tiến trình đến đúng mốc t.',
        ],
        example: {
          prompt: 'Ví dụ biên quantum (q = 3, requeue-first): Cho 4 tiến trình dưới đây (chú ý P3 đến đúng t = 3 khi P1 vừa hết quantum đầu và P4 đến đúng t = 6). Tính AWT, Tổng RT và ATAT.',
          table: {
            headers: ['Tiến trình', 'AT', 'BT'],
            rows: [['P1', 0, 7], ['P2', 1, 4], ['P3', 3, 5], ['P4', 6, 2]],
          },
          steps: [
            't = 0: Queue=[P1]. P1 chạy [0–3] (còn 4). Giữa quantum (t=1) P2 vào queue → [P2]. Đúng mốc t=3: theo requeue-first, P1 vào trước → [P2, P1], rồi P3(AT=3) vào sau → [P2, P1, P3].',
            't = 3: P2 chạy [3–6] (còn 1). Đúng mốc t=6: P2 vào trước → [P1, P3, P2], rồi P4(AT=6) vào sau → [P1, P3, P2, P4].',
            't = 6: P1 chạy [6–9] (còn 1) → xếp lại cuối [P3, P2, P4, P1].',
            't = 9: P3 chạy [9–12] (còn 2) → xếp lại cuối [P2, P4, P1, P3].',
            't = 12: P2 xong [12–13] · t = 13: P4 xong [13–15] · t = 15: P1 xong [15–16] · t = 16: P3 xong [16–18].',
            `AWT = ${formatNumber(exRr.averages.waiting, 2)} · Tổng RT = ${exRr.totals.response} (P1=0, P2=2, P3=6, P4=7) · ATAT = ${formatNumber(exRr.averages.turnaround, 2)}.`,
          ],
          answer: `AWT = ${formatNumber(exRr.averages.waiting, 2)} · Tổng RT = ${exRr.totals.response} · ATAT = ${formatNumber(exRr.averages.turnaround, 2)}`,
          visual: { kind: 'gantt', data: exRr },
        },
      },
      {
        id: 'matrix',
        tab: 'Bảng thuộc tính',
        title: 'Dạng 6 · Bảng đối chiếu 7 thuật toán',
        method: [
          'Thuộc nhanh quy luật 4 cột để ăn trọn câu trắc nghiệm nhiều đáp án:',
          'NP (không ngắt): FCFS, SJF, Priority, MLQ. Preemptive (có ngắt): SRTF, Priority, RR, MLQ, MLFQ.',
          'Convoy effect: chỉ FCFS và Priority. Starvation: SJF, SRTF, Priority, MLQ (RR và MLFQ không bị đói CPU).',
        ],
        example: {
          prompt: 'Thuật toán nào có thể không ngắt (NP), có ngắt (P), gây Convoy effect, gây Starvation?',
          table: {
            headers: ['Thuật toán', 'NP', 'P', 'Convoy', 'Starvation'],
            rows: [
              ['a. FCFS', 'Có', '—', 'Có', '—'],
              ['b. SJF', 'Có', '—', '—', 'Có'],
              ['c. SRTF', '—', 'Có', '—', 'Có'],
              ['d. Priority scheduling', 'Có', 'Có', 'Có', 'Có'],
              ['e. Round Robin (RR)', '—', 'Có', '—', '—'],
              ['f. Multi-level queue (MLQ)', 'Có', 'Có', '—', 'Có'],
              ['g. Multi-level feedback queue', '—', 'Có', '—', '—'],
            ],
          },
          steps: [
            'Mẹo nhớ: Priority (d) và MLQ (f) xuất hiện ở cả cột NP lẫn P vì có cả 2 biến thể.',
            'RR (e) và MLFQ (g) chỉ nằm ở cột P, không bị Convoy effect và không bị Starvation.',
          ],
          answer: 'NP: a, b, d, f · P: c, d, e, f, g · Convoy: a, d · Starvation: b, c, d, f',
        },
      },
    ],
    pitfalls: [
      'Bẫy hay gặp nhất: trong cụm 3 câu liên tiếp, câu giữa có thể hỏi TỔNG thời gian phản hồi (Total response time) trong khi câu đầu và câu cuối hỏi TRUNG BÌNH (Average WT, Average TAT). Đọc kỹ chữ "Tổng" hay "Trung bình" trước khi chia cho n.',
      'Round Robin có 2 quy ước tại mốc biên quantum: tiến trình hết quantum xếp hàng trước tiến trình vừa đến (requeue-first, dùng trên trang này) hoặc ngược lại. Hai cách cho kết quả khác nhau, nên đọc kỹ đề trước khi kẻ Gantt.',
      'Nhầm WT với RT ở thuật toán có ngắt (SRTF, Priority P, RR): RT chỉ tính lần đầu được chạy, không cộng các khoảng chờ sau khi bị ngắt.',
      'Nhầm chiều độ ưu tiên: trang này quy ước số nhỏ hơn = ưu tiên cao hơn (1 cao nhất), đề khác có thể ngược lại.',
    ],
  },

  threads: {
    overview: 'Luồng (thread) là đơn vị cơ bản sử dụng CPU trong một tiến trình. Trọng tâm của chương này là các mô hình đa luồng, phân biệt concurrency/parallelism và tính toán theo định luật Amdahl.',
    glossary: [
      { term: 'Thread (Luồng)', desc: 'Đơn vị thực thi nhỏ nhất sử dụng CPU nằm bên trong một tiến trình; nhiều luồng cùng tiến trình chia sẻ mã và dữ liệu.' },
      { term: 'PC & Stack', desc: 'Program Counter (chỉ lệnh kế tiếp) và Ngăn xếp (biến cục bộ, lời gọi hàm) — đây là phần RIÊNG của từng luồng.' },
      { term: 'Concurrency vs Parallelism', desc: 'Đồng thời (nhiều việc cùng tiến triển, có thể chạy xen kẽ trên 1 lõi) khác với Song song (thật sự chạy cùng lúc trên nhiều lõi).' },
      { term: 'User / Kernel thread', desc: 'Luồng người dùng (thư viện quản lý, nhân không thấy) và luồng nhân (do HĐH trực tiếp tạo và lập lịch lên CPU).' },
      { term: 'Blocking system call', desc: 'Lời gọi hệ thống khiến luồng gọi phải tạm dừng chờ (ví dụ chờ đọc đĩa/I/O) tới khi hoàn thành.' },
      { term: 'Speedup', desc: 'Hệ số tăng tốc — tỉ số giữa thời gian chạy trên 1 lõi và thời gian chạy song song trên N lõi.' },
      { term: 'S và (1 − S)', desc: 'S là tỉ lệ phần tuần tự không thể chia song song (0 < S ≤ 1); (1 − S) là tỉ lệ phần có thể song song hóa.' },
      { term: 'SMT / Hyper-Threading', desc: 'Kỹ thuật cho 1 lõi CPU vật lý chạy nhiều luồng logic dùng chung đơn vị thực thi (hiệu năng tăng nhẹ, không bằng nhân đôi lõi vật lý).' },
    ],
    concepts: [
      {
        title: 'Luồng dùng chung gì và có riêng gì',
        points: [
          'Dùng chung trong cùng tiến trình: vùng code (text), vùng dữ liệu toàn cục (data), heap và tài nguyên HĐH (tệp đang mở, tín hiệu).',
          'Riêng cho từng luồng: Thread ID, Program Counter (PC), tập thanh ghi (register set) và ngăn xếp (stack).',
          'Tạo luồng rẻ hơn tạo tiến trình vì không cần cấp phát lại không gian địa chỉ mới; chuyển ngữ cảnh giữa các luồng cùng tiến trình cũng nhẹ hơn.',
        ],
      },
      {
        title: 'Concurrency vs Parallelism và mô hình ánh xạ',
        points: [
          'Concurrency (đồng thời): nhiều tác vụ cùng đạt tiến triển (có thể xen kẽ trên 1 lõi). Parallelism (song song): nhiều tác vụ thực sự chạy đồng thời tại cùng thời điểm trên nhiều lõi.',
          'Data parallelism: chia dữ liệu ra nhiều phần, các lõi thực hiện cùng một phép toán trên từng phần. Task parallelism: phân bổ các tác vụ/luồng khác nhau lên các lõi.',
          'Many-to-One: nhiều user thread → 1 kernel thread; một luồng gọi blocking system call sẽ chặn toàn bộ tiến trình, không chạy song song đa lõi.',
          'One-to-One: mỗi user thread ánh xạ 1 kernel thread (Windows, Linux); tận dụng đa lõi tốt nhưng tạo nhiều luồng tốn tài nguyên nhân.',
          'Many-to-Many: ghép kênh nhiều user thread lên số lượng kernel thread nhỏ hơn hoặc bằng.',
        ],
      },
    ],
    formulas: [
      {
        expr: 'Speedup ≤ 1 / (S + (1 − S) / N)',
        note: bi('Định luật Amdahl. S viết dạng thập phân: 25% là 0,25', 'Amdahl\'s law. Write S as a decimal: 25% is 0.25'),
        terms: [
          ['Speedup', bi('số lần chạy nhanh hơn so với 1 lõi', 'how many times faster than on 1 core')],
          ['S', bi('phần bắt buộc chạy tuần tự (0 < S ≤ 1)', 'the part that must run serially (0 < S ≤ 1)')],
          ['1 − S', bi('phần song song hóa được', 'the part that can run in parallel')],
          ['N', bi('số lõi', 'number of cores')],
        ],
      },
      {
        expr: 'lim (N → ∞) Speedup = 1 / S',
        note: 'Giới hạn tăng tốc tối đa dù có vô hạn lõi xử lý',
        terms: [
          ['lim (N → ∞)', bi('giới hạn khi số lõi N tăng mãi', 'the limit as the number of cores N keeps growing')],
          ['S', bi('phần bắt buộc chạy tuần tự', 'the part that must run serially')],
        ],
      },
    ],
    walkthroughs: [
      {
        id: 'amdahl-n',
        tab: 'Amdahl (N lõi)',
        title: 'Dạng 1 · Tính hệ số tăng tốc Amdahl trên N lõi',
        method: [
          'Đọc thật kỹ đề cho phần TUẦN TỰ (S) hay phần SONG SONG (1 − S). Nếu đề cho p% song song ⇒ S = 1 − p/100.',
          'Thay trực tiếp vào công thức Speedup = 1 / (S + (1 − S) / N) và bấm máy tính cầm tay.',
          'Kiểm tra nhanh hợp lý: kết quả luôn phải nằm giữa 1 và min(N, 1/S).',
        ],
        example: {
          prompt: '(a) Một chương trình có 80% có thể song song hóa. Nếu chạy trên 100 lõi, tốc độ tăng tối đa là bao nhiêu? (b) Một chương trình khác có 25% tuần tự, chạy trên 2 lõi thì tăng tối đa bao nhiêu?',
          steps: [
            '(a) Phần song song (1 − S) = 80% = 0,80 ⇒ phần tuần tự S = 1 − 0,80 = 0,20; N = 100.',
            'Mẫu số = S + (1 − S)/N = 0,20 + 0,80/100 = 0,20 + 0,008 = 0,208.',
            'Speedup = 1 / 0,208 ≈ 4,8077 ⇒ làm tròn 2 chữ số là 4,81 lần.',
            '(b) Tương tự (S = 0,25, 1 − S = 0,75, N = 2): 1 / (0,25 + 0,75/2) = 1 / 0,625 = 1,6 lần.',
          ],
          answer: '(a) 4,81 lần · (b) 1,6 lần',
        },
      },
      {
        id: 'amdahl-inf',
        tab: 'Giới hạn N → ∞',
        title: 'Dạng 2 · Giới hạn tăng tốc khi số lõi rất lớn (N → ∞)',
        method: [
          'Khi đề ghi "số lõi tăng đến vô hạn" hoặc "rất nhiều lõi", số hạng (1 − S)/N tiến về 0.',
          'Công thức rút gọn còn đúng 1 phép chia: Speedup_max = 1 / S (nhớ đổi từ % song song sang S trước!).',
        ],
        example: {
          prompt: '(a) Chương trình có 86% song song hóa được. Nếu chạy trên rất nhiều lõi thì tăng tốc tối đa bao nhiêu lần? (b) Nếu chương trình có 20% tuần tự thì sao?',
          steps: [
            '(a) Đề cho phần song song = 86% = 0,86 ⇒ phần tuần tự S = 1 − 0,86 = 0,14.',
            'Khi N → ∞: Speedup_max = 1 / S = 1 / 0,14 ≈ 7,1429 ⇒ 7,14 lần.',
            '(b) 20% tuần tự ⇒ S = 0,20 ⇒ 1 / 0,20 = 5 lần.',
          ],
          answer: '(a) 7,14 lần · (b) 5 lần',
        },
      },
      {
        id: 'amdahl-real',
        tab: 'Bẫy thực tế & SMT',
        title: 'Dạng 3 · Cận trên lý thuyết vs hiệu năng thực tế & CPU đa luồng SMT',
        method: [
          'Định luật Amdahl là cận trên lý tưởng (bỏ qua chi phí tạo luồng, đồng bộ khóa, tranh chấp cache/RAM). Do đó tốc độ đo được thực tế luôn NHỎ HƠN cận trên Amdahl.',
          'Với CPU có Hyper-Threading / SMT (nhiều luồng logic trên ít lõi vật lý), các luồng logic dùng chung bộ thực thi của lõi vật lý nên số lõi hiệu dụng N chỉ cao hơn số lõi vật lý khoảng 20–50%, không bằng tổng số luồng logic.',
        ],
        example: {
          prompt: '(a) Chương trình 95% song song chạy trên 20 lõi, chọn con số thực tế hợp lý trong (12,48 / 8 / 10,26 / 20). (b) CPU 5 lõi vật lý / 15 luồng phần cứng chạy 15 thread độc lập, nên ước lượng N khoảng bao nhiêu trong (5 / 6–8 / 11–13 / 15)?',
          steps: [
            '(a) S = 0,05, N = 20 ⇒ cận trên Amdahl = 1 / (0,05 + 0,95/20) = 1 / 0,0975 ≈ 10,26. Các số 12,48 và 20 vượt cận trên (vô lý); 10,26 là lý tưởng chưa có overhead ⇒ thực tế hợp lý duy nhất là 8.',
            '(b) 5 lõi vật lý với SMT 15 luồng không thể đạt năng lực như 15 lõi thật; mức tăng thêm nhờ SMT chỉ khoảng 1,2–1,6× lõi vật lý ⇒ N hợp lý nhất là 6–8. Đây là ước lượng, con số thật tùy CPU và chương trình.',
          ],
          answer: '(a) 8 · (b) khoảng 6–8 (ước lượng)',
        },
      },
    ],
    pitfalls: [
      'Thay nhầm phần song song (1 − S) vào vị trí của S trong mẫu số — đề thường ghi "80% song song hóa" hoặc "86% song song hóa", phải tự lấy S = 1 − 0,80 = 0,20 hoặc S = 0,14 trước khi tính.',
      'Chọn đúng giá trị cận trên Amdahl khi đề hỏi giá trị thực tế hợp lý ở hệ đa lõi hiện đại.',
      'Với CPU có SMT/Hyper-threading (ví dụ 5 lõi vật lý / 15 luồng logic), các luồng chia sẻ cùng lõi vật lý nên khi ước lượng N thực tế cho Amdahl không dùng thẳng 15 mà dùng mức hiệu dụng gần số lõi vật lý (khoảng 6–8). Đây là ước lượng, không phải công thức.',
    ],
  },

  deadlocks: {
    overview: 'Deadlocks gồm 4 dạng bài tập: quy tắc đồ thị RAG, Banker 1 loại tài nguyên, Banker đa tài nguyên và phát hiện chu trình bằng Wait-for Graph.',
    glossary: [
      { term: 'Deadlock (Bế tắc)', desc: 'Tình trạng một nhóm tiến trình chờ tài nguyên do nhau giữ vĩnh viễn, không tiến trình nào chạy tiếp được.' },
      { term: 'Instance (Thể hiện)', desc: 'Số lượng đơn vị giống hệt nhau của một loại tài nguyên (vd R2(2) nghĩa là tài nguyên R2 có 2 đơn vị).' },
      { term: 'RAG', desc: 'Resource Allocation Graph (Đồ thị cấp phát tài nguyên): mũi tên P → R là P đang yêu cầu R; mũi tên R → P là R đang được cấp cho P.' },
      { term: 'Wait-for Graph', desc: 'Đồ thị chờ rút gọn từ RAG cho tài nguyên 1 thể hiện: mũi tên Pi → Pj nghĩa là Pi đang chờ tài nguyên do Pj giữ.' },
      { term: 'Safe / Unsafe State', desc: 'An toàn = tồn tại ít nhất 1 thứ tự cấp phát để mọi tiến trình đều xong; Không an toàn = không đảm bảo tránh được bế tắc (nhưng chưa chắc đã deadlock ngay).' },
      { term: 'Allocation / Max', desc: 'Allocation là số tài nguyên tiến trình hiện đang giữ; Max là tổng nhu cầu tối đa tiến trình khai báo có thể cần.' },
      { term: 'Available / Need', desc: 'Available = tổng tài nguyên đang rỗi (Total − Σ Allocation); Need = số tài nguyên tiến trình còn cần thêm (Max − Allocation).' },
      { term: 'Work / Finish / Request', desc: 'Work là vector tài nguyên rỗi tạm khi chạy thử Banker; Finish đánh dấu tiến trình đã xong; Request[i] là yêu cầu xin cấp thêm của Pi.' },
    ],
    concepts: [
      {
        title: '4 điều kiện cần Coffman (phải xảy ra đồng thời)',
        points: [
          'Mutual Exclusion (Loại trừ lẫn nhau): ít nhất một tài nguyên không thể dùng chung cùng lúc.',
          'Hold and Wait (Giữ và chờ): tiến trình đang giữ ít nhất 1 tài nguyên và chờ tài nguyên khác đang bị giữ.',
          'No Preemption (Không trưng dụng): tài nguyên chỉ được giải phóng tự nguyện khi tiến trình dùng xong.',
          'Circular Wait (Chờ vòng): tồn tại vòng tiến trình P0 chờ P1, ..., Pn chờ P0.',
        ],
      },
      {
        title: 'Ba hướng xử lý bế tắc',
        points: [
          'Prevention (Ngăn chặn): phá vỡ ít nhất 1 trong 4 điều kiện Coffman (thường đánh số thứ tự tài nguyên để phá Circular Wait).',
          'Avoidance (Phòng tránh): biết trước nhu cầu tối đa (Max), chỉ cấp phát khi hệ thống vẫn ở Safe State (thuật toán Banker). Lưu ý: Safe ⇒ chắc chắn không deadlock; Unsafe ⇒ có nguy cơ deadlock (chưa chắc đã deadlock ngay).',
          'Detection & Recovery (Phát hiện & Khôi phục): dùng Wait-for Graph (tài nguyên 1 thể hiện) hoặc ma trận Request/Allocation (nhiều thể hiện, độ phức tạp O(m·n²)).',
        ],
      },
    ],
    formulas: [
      {
        expr: 'Available = Total − Σ Allocation',
        note: 'Vector tài nguyên đang rỗi hiện có',
        terms: [
          ['Available', bi('số tài nguyên đang rỗi', 'free resources')],
          ['Total', bi('tổng tài nguyên của hệ thống', 'all resources in the system')],
          ['Σ Allocation', bi('tổng tài nguyên các tiến trình đang giữ', 'resources held by all processes together')],
        ],
      },
      {
        expr: 'Need[i] = Max[i] − Allocation[i]',
        note: 'Tài nguyên tiến trình Pi còn có thể yêu cầu thêm',
        terms: [
          ['Need[i]', bi('số tài nguyên Pi còn cần thêm', 'resources Pi still needs')],
          ['Max[i]', bi('nhu cầu tối đa Pi đã khai báo', 'the maximum Pi declared')],
          ['Allocation[i]', bi('số tài nguyên Pi đang giữ', 'resources Pi holds now')],
        ],
      },
      {
        expr: 'Điều kiện chạy tiếp: Need[i] ≤ Work ⇒ Work = Work + Allocation[i]',
        note: 'An toàn nếu mọi tiến trình đều có Finish[i] = true',
        terms: [
          ['Need[i]', bi('số tài nguyên Pi còn cần thêm', 'resources Pi still needs')],
          ['Work', bi('tài nguyên rỗi tạm tính khi chạy thử, ban đầu = Available', 'free resources during the trial run, starts as Available')],
          ['Allocation[i]', bi('số tài nguyên Pi đang giữ', 'resources Pi holds now')],
          ['Finish[i]', bi('Pi đã chạy xong hay chưa', 'whether Pi has finished')],
        ],
      },
      {
        expr: 'Cấp Request[i]: (1) Req ≤ Need[i]  (2) Req ≤ Available  (3) Giả định cấp vẫn Safe',
        note: 'Thuật toán yêu cầu tài nguyên Banker',
        terms: [
          ['Request[i]', bi('số tài nguyên Pi xin thêm, viết tắt là Req', 'resources Pi asks for, short form Req')],
          ['Need[i]', bi('số tài nguyên Pi còn cần thêm', 'resources Pi still needs')],
          ['Available', bi('số tài nguyên đang rỗi', 'free resources')],
          ['Safe', bi('còn ít nhất 1 thứ tự để mọi tiến trình đều xong', 'at least 1 order lets every process finish')],
        ],
      },
    ],
    walkthroughs: [
      {
        id: 'rag',
        tab: 'Đồ thị RAG',
        title: 'Dạng 1 · Phân tích chu trình RAG',
        method: [
          'Cách vẽ: mỗi tiến trình là 1 hình tròn, mỗi tài nguyên là 1 ô vuông có số chấm bằng số thể hiện. "P giữ R" vẽ mũi tên từ 1 chấm trong ô R tới P. "P yêu cầu R" vẽ mũi tên từ P tới cạnh ô R. Đi theo chiều mũi tên mà quay về được điểm xuất phát thì có chu trình.',
          'Đọc kỹ câu hỏi yêu cầu "Chỉ áp dụng quy tắc chu trình trong RAG" hay "Phân tích đầy đủ trạng thái cấp phát".',
          'Quy tắc chu trình RAG: Không chu trình ⇒ Không thể deadlock. Có chu trình + mọi tài nguyên đều 1 thể hiện ⇒ Chắc chắn deadlock. Có chu trình + có tài nguyên nhiều thể hiện ⇒ Có thể deadlock.',
          'Phân tích đầy đủ trạng thái: đếm số thể hiện RỖI của từng loại tài nguyên! Nếu còn thể hiện rỗi thỏa mãn 1 tiến trình trong chu trình, tiến trình đó xong sẽ giải phóng tài nguyên và phá vỡ vòng chờ ⇒ Không thể deadlock.',
        ],
        example: {
          prompt: 'Ba tình huống dưới đây có deadlock không? Số trong ngoặc sau tên tài nguyên là số thể hiện. (a) và (b) chỉ dùng quy tắc chu trình RAG, (c) xét đầy đủ trạng thái cấp phát.',
          table: {
            headers: ['Bài', 'Tài nguyên & cấp phát', 'Phân tích', 'Đáp án'],
            rows: [
              ['(a) chỉ RAG', 'R1(1), R2(2): P1 giữ R1 xin R2; P2 giữ R2 xin R1; P3 giữ R2', 'Có chu trình P1→R2→P2→R1→P1, R2 có 2 thể hiện', 'Có thể'],
              ['(b) chỉ RAG', 'R1(1), R2(1), R3(1): P1→R2→P2→R3→P3→R1→P1', 'Có chu trình và mọi tài nguyên đều chỉ 1 thể hiện', 'Chắc chắn'],
              ['(c) đầy đủ', 'R1(1), R2(2), R3(1): P1 giữ R2(1) xin R3; P2 giữ R3 xin R1; P3 giữ R1 xin R2(1)', 'R2 mới cấp 1/2 ⇒ còn 1 R2 rỗi cấp ngay cho P3 ⇒ P3→P2→P1 đều xong', 'Không thể'],
            ],
          },
          steps: [
            'Vẽ (a), mỗi cụm trong đề là 1 mũi tên: P1 giữ R1 là R1 → P1; P1 xin R2 là P1 → R2; P2 giữ R2 là R2 → P2; P2 xin R1 là P2 → R1; P3 giữ R2 là R2 → P3. Đi từ P1: P1 → R2 → P2 → R1 → P1, có chu trình. P3 không có mũi tên đi ra nên nằm ngoài chu trình.',
            'Ở (a): chỉ nhìn quy tắc chu trình RAG thì đa thể hiện chỉ kết luận "Có thể" (dù nếu xét thêm P3 không xin gì thì P3 sẽ trả R2).',
            'Ở (c): tổng R2 bị giữ chỉ có 1 (ở P1) trong khi R2 có 2 thể hiện ⇒ còn 1 R2 rỗi ⇒ cấp cho P3 hoàn thành và phá sạch chu trình ⇒ Không thể deadlock.',
          ],
          answer: '(a) Có thể · (b) Chắc chắn · (c) Không thể',
          visual: { kind: 'rag', data: Object.entries(RAG_GRAPHS).map(([id, graph]) => ({ label: `(${id})`, ...graph })) },
        },
      },
      {
        id: 'banker-1',
        tab: 'Banker 1 tài nguyên',
        title: 'Dạng 2 · Trạng thái an toàn & cấp phát 1 loại tài nguyên',
        method: [
          'Bước 1: Tính Available = Tổng tài nguyên − Σ Allocation.',
          'Bước 2: Tính Need[i] = Max[i] − Allocation[i] cho từng tiến trình.',
          'Bước 3: Đặt Work = Available. Lần lượt chọn tiến trình chưa xong có Need ≤ Work, cộng Allocation của nó vào Work.',
          'Bước 4 (khi có yêu cầu thêm +k): trừ Available đi k, cộng Allocation thêm k, trừ Need đi k rồi chạy lại Bước 3.',
        ],
        example: {
          prompt: 'Hệ thống có 20 băng từ, P0..P2 có Max = (12, 6, 9), Allocation = (7, 3, 6). Kiểm tra t0 an toàn không, và tại t1 P2 yêu cầu thêm 2 băng từ có cấp được không?',
          table: {
            headers: ['Tiến trình', 'Max', 'Alloc (t0)', 'Need (t0)', 'Alloc (sau +2 cho P2)', 'Need mới'],
            rows: [
              ['P0', 12, 7, 5, 7, 5],
              ['P1', 6, 3, 3, 3, 3],
              ['P2', 9, 6, 3, 8, 1],
            ],
          },
          steps: [
            'Tại t0: Available = 20 − (7+3+6) = 4. Chọn P1 (Need 3 ≤ 4) → Work=7 → chọn P2 (3 ≤ 7) → Work=13 → chọn P0 (5 ≤ 13) ⇒ t0 AN TOÀN (<P1, P2, P0>).',
            'Tại t1 (P2 xin +2): kiểm tra 2 ≤ Need[P2]=3 và 2 ≤ Available=4 (đạt). Giả định cấp ⇒ Available mới = 4 − 2 = 2, Allocation[P2] = 8, Need[P2] = 1.',
            'Chạy kiểm tra an toàn với Work = 2: chọn P2 (Need 1 ≤ 2) → Work = 2 + 8 = 10 → chọn P0 (5 ≤ 10) → Work = 17 → chọn P1 (3 ≤ 17) ⇒ CẤP ĐƯỢC.',
          ],
          answer: 'Tại t0: An toàn · Tại t1: Cấp được cho P2 (chuỗi an toàn <P2, P0, P1>)',
          visual: { kind: 'banker', data: exBanker1.safety },
        },
      },
      {
        id: 'banker-multi',
        tab: 'Banker đa tài nguyên',
        title: 'Dạng 3 · Banker ma trận nhiều loại tài nguyên',
        method: [
          'So sánh vector theo TỪNG THÀNH PHẦN: (a1, b1, c1) ≤ (a2, b2, c2) ⇔ a1 ≤ a2 và b1 ≤ b2 và c1 ≤ c2.',
          'Kiểm tra yêu cầu Request[i] theo đúng 3 bước: (1) Request[i] ≤ Need[i]; (2) Request[i] ≤ Available; (3) giả định trừ Available, cộng Allocation, trừ Need rồi tìm chuỗi an toàn.',
        ],
        example: {
          prompt: 'Cho 5 tiến trình P0..P4 và 3 loại tài nguyên (A, B, C) với Available = (3, 3, 2) và bảng dưới đây. Khi P1 yêu cầu Request[1] = (1, 0, 2), hệ thống có cấp ngay được không?',
          table: {
            headers: ['Tiến trình', 'Allocation (A,B,C)', 'Max (A,B,C)', 'Need = Max − Allocation'],
            rows: [
              ['P0', '0, 1, 0', '7, 5, 3', '7, 4, 3'],
              ['P1', '2, 0, 0', '3, 2, 2', '1, 2, 2'],
              ['P2', '3, 0, 2', '9, 0, 2', '6, 0, 0'],
              ['P3', '2, 1, 1', '2, 2, 2', '0, 1, 1'],
              ['P4', '0, 0, 2', '4, 3, 3', '4, 3, 1'],
            ],
          },
          steps: [
            'Bước 1: Need[P1] = Max − Alloc = (3,2,2) − (2,0,0) = (1,2,2). Request[1] = (1,0,2) ≤ (1,2,2) ⇒ thỏa.',
            'Bước 2: Request[1] = (1,0,2) ≤ Available = (3,3,2) ⇒ đủ tài nguyên rỗi.',
            'Bước 3: Giả định cấp ⇒ Available mới = (2,3,0), Allocation[P1] = (3,0,2), Need[P1] = (0,2,0).',
            'Tìm chuỗi an toàn từ Work = (2,3,0): P1(0,2,0) → Work(5,3,2) → P3(0,1,1) → Work(7,4,3) → P4(4,3,1) → Work(7,4,5) → P0(7,4,3) → Work(7,5,5) → P2(6,0,0) ⇒ AN TOÀN.',
          ],
          answer: 'Cấp được ngay cho P1 · Chuỗi an toàn: <P1, P3, P4, P0, P2>',
          visual: { kind: 'banker', data: exBankerMulti.safety },
        },
      },
      {
        id: 'wait-for',
        tab: 'Wait-for Graph',
        title: 'Dạng 4 · Phát hiện chu trình bằng đồ thị chờ',
        method: [
          'Chỉ dùng khi mỗi tài nguyên có 1 thể hiện. Bỏ các đỉnh tài nguyên: nếu Pi yêu cầu R mà Pj đang giữ R thì vẽ mũi tên Pi → Pj.',
          'Xác định vòng tròn khép kín (chu trình có hướng). Chỉ các đỉnh nằm TRÊN vòng khép kín mới thuộc "chu trình deadlock".',
        ],
        example: {
          prompt: 'P1 giữ R1 xin R2; P2 giữ R2 xin R3; P3 giữ R3 xin R1; P4 giữ R4 xin R2. Có deadlock không và tiến trình nào tham gia chu trình?',
          table: {
            headers: ['Tiến trình', 'Đang giữ', 'Đang yêu cầu', 'Cạnh Wait-for'],
            rows: [
              ['P1', 'R1', 'R2 (P2 giữ)', 'P1 → P2'],
              ['P2', 'R2', 'R3 (P3 giữ)', 'P2 → P3'],
              ['P3', 'R3', 'R1 (P1 giữ)', 'P3 → P1'],
              ['P4', 'R4', 'R2 (P2 giữ)', 'P4 → P2'],
            ],
          },
          steps: [
            'Lần theo các cung: P1 → P2 → P3 → P1 tạo thành 1 chu trình khép kín ⇒ Có deadlock.',
            'Cung P4 → P2 chỉ đi vào chu trình nhưng không có đường nào quay lại P4 ⇒ P4 KHÔNG tham gia chu trình deadlock.',
          ],
          answer: 'Có deadlock · Tiến trình tham gia chu trình: P1, P2, P3 (không gồm P4)',
          visual: { kind: 'wait-for', data: exWaitFor },
        },
      },
    ],
    pitfalls: [
      'Đếm nhầm tiến trình P4 (chờ một tiến trình bị deadlock nhưng không nằm trên chu trình) vào tập "tiến trình tham gia chu trình deadlock".',
      'Quên cập nhật cả 3 giá trị (Available giảm, Allocation tăng, Need giảm) khi giả lập cấp phát trong Banker.',
      'Nhầm giữa "không an toàn" (unsafe) với "đã xảy ra deadlock": unsafe chỉ nghĩa là hệ thống không còn đảm bảo tránh được deadlock.',
    ],
  },

  'main-memory': {
    overview: 'Chương Quản lý bộ nhớ chính có 5 dạng bài tính ngắn. Mỗi tab ví dụ dưới đây là một dạng.',
    glossary: [
      { term: 'Logical / Physical address', desc: 'Địa chỉ logic (ảo) do CPU và chương trình sinh ra; địa chỉ vật lý là vị trí ô nhớ thật trên RAM.' },
      { term: 'MMU', desc: 'Memory Management Unit — bộ phận phần cứng tự động chuyển địa chỉ logic thành địa chỉ vật lý lúc chạy.' },
      { term: 'Base / Limit / Trap', desc: 'Base = địa chỉ vật lý bắt đầu; Limit = độ dài vùng hợp lệ (0 ≤ logic < Limit); vượt giới hạn sinh ngắt lỗi Trap (bài tập điền -1).' },
      { term: 'MFT / MVT / Hole', desc: 'MFT chia RAM thành phân vùng cố định; MVT chia động theo kích thước tiến trình; Hole là khoảng trống liên tục chưa cấp phát.' },
      { term: 'Internal / External Frag.', desc: 'Phân mảnh trong = phần dư bên trong khối đã cấp; Phân mảnh ngoài = tổng RAM trống đủ nhưng bị xé lẻ thành nhiều hole nhỏ.' },
      { term: 'Compaction', desc: 'Kỹ thuật dồn các tiến trình đang chạy về một phía để gộp các hole nhỏ rời rạc thành một vùng trống lớn liên tục.' },
      { term: 'Page (p) / Frame (f) / Offset (d)', desc: 'Page là khối bộ nhớ logic; Frame là khối RAM vật lý cùng kích thước; Offset là vị trí byte lệch tính từ đầu trang.' },
      { term: 'TLB & Hit ratio (α)', desc: 'TLB (Translation Lookaside Buffer) là bộ nhớ đệm tốc độ cao lưu sẵn ánh xạ page → frame; α là tỉ lệ tìm thấy ngay trong TLB.' },
      { term: 'EAT', desc: 'Effective Access Time — thời gian truy cập bộ nhớ trung bình hiệu dụng (tính gộp cả trường hợp TLB hit lẫn TLB miss).' },
      { term: 'Segmentation', desc: 'Phân đoạn — chia bộ nhớ theo các đoạn logic có độ dài khác nhau (code, stack, data), địa chỉ có dạng (segment, offset).' },
    ],
    concepts: [
      {
        title: 'Địa chỉ logic, vật lý và MMU',
        points: [
          'CPU sinh địa chỉ logic (ảo); chương trình người dùng chỉ làm việc với địa chỉ logic và không thấy địa chỉ vật lý thật.',
          'MMU (Memory Management Unit) chuyển đổi địa chỉ logic sang địa chỉ vật lý lúc chạy (execution-time binding).',
          'Thời gian swap tỷ lệ thuận với dung lượng bộ nhớ cần swap ra/vào đĩa.',
        ],
      },
      {
        title: 'Cấp phát liên tục, Phân trang và Phân đoạn',
        points: [
          'MFT (phân vùng cố định): có phân mảnh trong (internal fragmentation); tiến trình lớn hơn partition thì không nạp được.',
          'MVT (phân vùng động): có phân mảnh ngoài (external fragmentation — tổng trống đủ nhưng không liên tục), khắc phục bằng compaction hoặc chuyển sang paging.',
          'Paging (Phân trang): chia RAM thành các frame, bộ nhớ logic thành các page cùng kích thước; loại bỏ hoàn toàn phân mảnh ngoài, chỉ còn phân mảnh trong ở trang cuối. Khi TLB hit chỉ cần 1 lần truy cập RAM để lấy dữ liệu; khi TLB miss cần 2 lần truy cập RAM.',
          'Segmentation (Phân đoạn): địa chỉ là cặp (segment, offset); phản ánh góc nhìn logic của lập trình viên; vẫn gặp phân mảnh ngoài.',
        ],
      },
    ],
    formulas: [
      {
        expr: 'Base/Limit: hợp lệ ⇔ 0 ≤ logical < Limit ⇒ physical = Base + logical',
        note: 'Nếu logical ≥ Limit hoặc < 0 ⇒ trap lỗi địa chỉ (quy ước điền -1)',
        terms: [
          ['logical', bi('địa chỉ logic do CPU sinh ra', 'logical address made by the CPU')],
          ['Base', bi('địa chỉ vật lý bắt đầu của tiến trình', 'physical address where the process starts')],
          ['Limit', bi('độ dài vùng nhớ của tiến trình', 'length of the process\'s memory area')],
          ['physical', bi('địa chỉ vật lý: vị trí thật trên RAM', 'physical address: the real place in RAM')],
        ],
      },
      {
        expr: 'Offset bits = log₂(Page size) · Frame bits = log₂(RAM / Page size) · Page bits = Logical bits − Offset bits',
        note: 'Tách bit địa chỉ phân trang',
        terms: [
          ['Offset bits', bi('số bit chỉ vị trí byte trong trang', 'bits that locate a byte inside the page')],
          ['Frame bits', bi('số bit của số hiệu frame', 'bits of the frame number')],
          ['Page bits', bi('số bit của số hiệu trang', 'bits of the page number')],
          ['Logical bits', bi('tổng số bit của địa chỉ logic', 'all bits of the logical address')],
          ['log₂', bi('2 mũ mấy thì bằng số đó: log₂(4096) = 12', 'the power of 2 that gives the number: log₂(4096) = 12')],
          ['Page size', bi('kích thước 1 trang, đổi ra byte', 'size of 1 page, in bytes')],
        ],
      },
      {
        expr: 'p = ⌊logical / page_size⌋ · d = logical mod page_size · physical = frame × page_size + d',
        note: 'Chuyển địa chỉ thập phân trong phân trang',
        terms: [
          ['p', bi('số hiệu trang', 'page number')],
          ['d', bi('offset: vị trí byte trong trang', 'offset: position of the byte in the page')],
          ['⌊ ⌋', bi('chia rồi bỏ phần lẻ', 'divide and drop the fraction')],
          ['mod', bi('phần dư của phép chia', 'remainder of the division')],
          ['frame', bi('số hiệu frame, tra trong bảng trang theo p', 'frame number, looked up in the page table by p')],
          ['page_size', bi('kích thước trang (byte)', 'page size (bytes)')],
          ['logical', bi('địa chỉ logic do CPU sinh ra', 'logical address made by the CPU')],
          ['physical', bi('địa chỉ vật lý: vị trí thật trên RAM', 'physical address: the real place in RAM')],
        ],
      },
      {
        expr: 'EAT = α(n + ε) + (1 − α)(2n + ε) = 2n + ε − αn',
        note: bi('TLB hit tốn n + ε, TLB miss tốn 2n + ε vì phải đọc thêm bảng trang trong RAM', 'A TLB hit costs n + ε; a TLB miss costs 2n + ε because the page table in RAM must be read too'),
        terms: [
          ['EAT', bi('thời gian truy cập bộ nhớ trung bình', 'average memory access time')],
          ['α', bi('hit ratio: tỉ lệ tìm thấy trong TLB (0 đến 1)', 'hit ratio: share found in the TLB (0 to 1)')],
          ['1 − α', bi('tỉ lệ không tìm thấy trong TLB', 'share not found in the TLB')],
          ['n', bi('thời gian 1 lần truy cập RAM', 'time of 1 RAM access')],
          ['ε', bi('thời gian tra TLB', 'time to look up the TLB')],
        ],
      },
      {
        expr: 'Segmentation: hợp lệ ⇔ 0 ≤ offset < limit[s] ⇒ physical = base[s] + offset',
        note: 'Kiểm tra offset chặt (< limit), không lấy dấu =',
        terms: [
          ['s', bi('số hiệu đoạn (segment)', 'segment number')],
          ['offset', bi('vị trí tính từ đầu đoạn', 'position from the start of the segment')],
          ['base[s]', bi('địa chỉ vật lý bắt đầu của đoạn s', 'physical address where segment s starts')],
          ['limit[s]', bi('độ dài của đoạn s', 'length of segment s')],
          ['physical', bi('địa chỉ vật lý: vị trí thật trên RAM', 'physical address: the real place in RAM')],
        ],
      },
    ],
    walkthroughs: [
      {
        id: 'base-limit',
        tab: 'Base / Limit',
        title: 'Dạng 1 · Kiểm tra giới hạn & đổi địa chỉ Base/Limit',
        method: [
          'Kiểm tra điều kiện chặt: 0 ≤ địa chỉ logic < Limit. Chú ý: bằng đúng Limit là KHÔNG hợp lệ (ví dụ Limit = 2000 thì chỉ hợp lệ từ 0 đến 1999).',
          'Nếu hợp lệ: Địa chỉ vật lý = Base + Địa chỉ logic. Nếu không hợp lệ: sinh ngắt trap (quy ước điền -1).',
        ],
        example: {
          prompt: 'Kiểm tra hợp lệ và tính địa chỉ vật lý cho 3 trường hợp dưới đây.',
          table: {
            headers: ['Bài', 'Base', 'Limit', 'Địa chỉ logic', 'Kiểm tra 0 ≤ logic < Limit', 'Kết quả'],
            rows: [
              ['(a)', '—', '2000', '-1, 0, 1500, 1999, 2000, 3000', 'Chỉ 0, 1500, 1999 < 2000', 'Hợp lệ: 0, 1500, 1999'],
              ['(b)', '4000', '1000', '650', '0 ≤ 650 < 1000 (Đúng)', '4000 + 650 = 4650'],
              ['(c)', '12000', '5000', '6000', '6000 ≥ 5000 (Sai)', 'Lỗi trap (-1)'],
            ],
          },
          steps: [
            '(a) Loại ngay -1 (âm), 2000 (bằng Limit) và 3000 (lớn hơn Limit).',
            '(b) 650 < 1000 ⇒ hợp lệ ⇒ 4000 + 650 = 4650.',
            '(c) 6000 ≥ 5000 ⇒ vượt Limit ⇒ không hợp lệ (-1).',
          ],
          answer: '(a) 0, 1500, 1999 · (b) 4650 · (c) -1',
        },
      },
      {
        id: 'fit-frag',
        tab: 'Fit & MFT / MVT',
        title: 'Dạng 2 · First/Best/Worst-fit và Phân mảnh trong / ngoài',
        method: [
          'First-fit: lấy hole đầu tiên từ trái sang phải có kích thước ≥ yêu cầu.',
          'Best-fit: lấy hole nhỏ nhất trong các hole ≥ yêu cầu (dư ít nhất). Worst-fit: lấy hole lớn nhất.',
          'MFT internal fragmentation: chỉ cộng phần thừa (Partition − Size) của những tiến trình ĐƯỢC CẤP PHÁT. Tiến trình vượt kích thước partition bị từ chối nên không tính phân mảnh trong.',
          'MVT external fragmentation: cộng tất cả các hole trống để ra tổng trống; chỉ cấp được tiến trình mới (không compaction) nếu tồn tại ít nhất 1 hole đơn lẻ ≥ kích thước tiến trình.',
        ],
        example: {
          prompt: '(a) Holes = [10, 18, 4, 20, 12] KB, cần cấp 12 KB. (b) MFT mỗi partition = 16 KB, có P1 = 11 KB, P2 = 15 KB, P3 = 18 KB — tính tổng phân mảnh trong.',
          steps: [
            '(a) Các hole ≥ 12 KB là {18, 20, 12}. First-fit gặp 18 KB đầu tiên ⇒ 18 KB; Best-fit dư ít nhất ⇒ 12 KB; Worst-fit lớn nhất ⇒ 20 KB.',
            '(b) MFT 16 KB: P1(11 KB) cấp được, dư 16 − 11 = 5 KB; P2(15 KB) cấp được, dư 16 − 15 = 1 KB; P3(18 KB > 16 KB) không nạp được ⇒ bỏ qua.',
            'Tổng phân mảnh trong = 5 + 1 = 6 KB.',
          ],
          answer: '(a) First 18 KB · Best 12 KB · Worst 20 KB | (b) 6 KB',
        },
      },
      {
        id: 'paging',
        tab: 'Phân trang (Paging)',
        title: 'Dạng 3 · Đếm số bit và chuyển đổi địa chỉ Phân trang',
        method: [
          'Đổi mọi dung lượng sang lũy thừa của 2: 1 KB = 2¹⁰, 4 KB = 2¹², 1 MB = 2²⁰, 512 MB = 2²⁹, 1 GB = 2³⁰.',
          'Offset bits d = log₂(Page size) · Frame bits f = log₂(RAM) − d · Page bits p = Logical bits − d.',
          'Đổi địa chỉ thập phân: p = ⌊logical / page_size⌋, d = logical mod page_size. Tra frame = PageTable[p] ⇒ Physical = frame × page_size + d.',
        ],
        example: {
          prompt: '(a) RAM = 512 MB, Page = 4 KB, Logic = 32 bit → tìm số bit d, f, p. (b) Page = 1 KB, Logic = 4099 → tìm p, d. (c) Page = 512 B, PageTable = [5, 2, 7, 10], Logic (page=2, offset=100) → tìm địa chỉ vật lý.',
          steps: [
            '(a) Page = 4 KB = 2¹² ⇒ Offset = 12 bit. RAM = 512 MB = 2²⁹ ⇒ Số frame = 2²⁹ / 2¹² = 2¹⁷ ⇒ Frame = 17 bit. Logic 32 bit ⇒ Page = 32 − 12 = 20 bit.',
            '(b) 1 KB = 1024 B ⇒ p = ⌊4099 / 1024⌋ = 4; d = 4099 − 4×1024 = 3.',
            '(c) Tra Page 2 → Frame 7 ⇒ Physical = 7 × 512 + 100 = 3584 + 100 = 3684.',
          ],
          answer: '(a) d=12, f=17, p=20 · (b) p=4, d=3 · (c) 3684',
        },
      },
      {
        id: 'tlb-eat',
        tab: 'TLB & EAT',
        title: 'Dạng 4 · Tính EAT có TLB và giải ngược Hit Ratio',
        method: [
          'Dùng công thức rút gọn để bấm máy cực nhanh: EAT = 2n + ε − αn (với n là thời gian truy cập RAM, ε là thời gian tra TLB, α ∈ [0, 1] là hit ratio).',
          'Khi đề hỏi tìm α để EAT < T: thay trực tiếp vào 2n + ε − αn < T ⇒ α > (2n + ε − T) / n.',
        ],
        example: {
          prompt: 'Cho n = 100 ns, ε = 10 ns, bảng trang nằm trong RAM. Tính EAT khi α = 90%, α = 70%, và tìm α để EAT < 130 ns.',
          steps: [
            'Viết công thức rút gọn: EAT = 2(100) + 10 − 100α = 210 − 100α.',
            'Khi α = 0,9: EAT = 210 − 90 = 120 ns.',
            'Khi α = 0,7: EAT = 210 − 70 = 140 ns.',
            'Để EAT < 130: 210 − 100α < 130 ⇔ 100α > 80 ⇔ α > 0,8 (80%).',
          ],
          answer: 'α=90% → 120 ns · α=70% → 140 ns · EAT < 130 ns ⇔ α > 0,8',
        },
      },
      {
        id: 'segmentation',
        tab: 'Phân đoạn',
        title: 'Dạng 5 · Chuyển địa chỉ Phân đoạn (Segmentation)',
        method: [
          'Địa chỉ logic gồm cặp (segment s, offset d). Tra dòng s trong bảng phân đoạn để lấy Base[s] và Limit[s].',
          'Kiểm tra chặt 0 ≤ d < Limit[s]. Nếu sai ⇒ trap lỗi địa chỉ (-1). Nếu đúng ⇒ Physical = Base[s] + d.',
        ],
        example: {
          prompt: 'Cho bảng phân đoạn dưới đây. Đổi địa chỉ (seg=0, offset=700) và (seg=2, offset=100).',
          table: {
            headers: ['Segment', 'Base', 'Limit'],
            rows: [[0, 400, 500], [1, 1500, 200], [2, 2200, 300]],
          },
          steps: [
            'Với (seg=0, offset=700): Limit[0] = 500. Vì 700 ≥ 500 ⇒ KHÔNG hợp lệ (trap -1).',
            'Với (seg=2, offset=100): Limit[2] = 300. Vì 0 ≤ 100 < 300 ⇒ hợp lệ ⇒ Physical = Base[2] + 100 = 2200 + 100 = 2300.',
          ],
          answer: '(0, 700): không hợp lệ (-1) · (2, 100): 2300',
        },
      },
    ],
    pitfalls: [
      'Lấy nhầm dấu ≤ thay vì < ở kiểm tra Limit: địa chỉ logic 2000 với Limit = 2000 là sai (hợp lệ chỉ tới 1999).',
      'Quên loại tiến trình vượt kích thước partition khi tính internal fragmentation MFT.',
      'Nhập nhầm phần trăm 80 thay vì tỉ lệ 0.8 (hoặc ngược lại) trong câu hỏi Hit ratio.',
    ],
  },

  'virtual-memory': {
    overview: 'Bộ nhớ ảo gồm 6 dạng bài trọng tâm: Demand Paging EAT, FIFO/Belady, LRU, Optimal, Second-Chance (Clock) và Working-Set.',
    glossary: [
      { term: 'Demand Paging', desc: 'Phân trang theo yêu cầu — chỉ nạp một trang từ đĩa vào RAM khi CPU thực sự tham chiếu tới nó.' },
      { term: 'Page Fault / Page Hit', desc: 'Page Fault (lỗi trang) = trang cần dùng chưa có trong RAM nên phải nạp từ đĩa; Page Hit = trang đã có sẵn trong RAM.' },
      { term: 'Replacement', desc: 'Số lần thay thế thực sự khi tất cả frame đã đầy và phải đuổi 1 trang cũ ra (khác với nạp vào frame rỗng lúc ban đầu).' },
      { term: 'Valid / Invalid bit (v / i)', desc: 'Bit trong bảng trang báo trang đang nằm hợp lệ trong RAM (v) hay chưa được nạp / truy cập bất hợp lệ (i).' },
      { term: 'Modify (Dirty) bit', desc: 'Bit đánh dấu trang đã bị ghi thay đổi trên RAM: nếu = 1 mới cần swap out (ghi ngược ra đĩa) khi bị thay thế.' },
      { term: 'Swap in / Swap out', desc: 'Swap in = đọc trang từ đĩa vào RAM; Swap out = ghi trang bị sửa từ RAM ra đĩa cứng.' },
      { term: 'COW (Copy-on-Write)', desc: 'Sau fork(), tiến trình cha và con dùng chung frame RAM, chỉ tạo bản sao riêng khi một bên thực hiện thao tác ghi.' },
      { term: 'Bit R & con trỏ Clock (▸)', desc: 'Bit tham chiếu R (= 1 khi trang mới được dùng) và con trỏ vòng tròn quét tìm trang có R = 0 để thay trong Second-Chance.' },
      { term: 'LFU / MFU', desc: 'Hai thuật toán đếm số lần tham chiếu: LFU thay trang có biến đếm nhỏ nhất; MFU thay trang có biến đếm lớn nhất, vì trang ít được dùng là trang vừa mới được nạp.' },
      { term: 'Nghịch lý Belady', desc: 'Hiện tượng cấp thêm nhiều frame hơn nhưng số page fault lại TĂNG lên (xảy ra ở FIFO, không xảy ra ở LRU và Optimal).' },
      { term: 'Working-Set (Δ, WSS, D)', desc: 'Δ là kích thước cửa sổ tham chiếu gần nhất; WSS là số trang phân biệt trong cửa sổ; D = Σ WSS_i là tổng frame toàn hệ thống cần.' },
      { term: 'Thrashing', desc: 'Tình trạng hệ thống bận swap trang ra/vào liên tục thay vì chạy lệnh do tổng nhu cầu D lớn hơn tổng số frame khả dụng m.' },
    ],
    concepts: [
      {
        title: 'Demand Paging, Copy-on-Write và Modify Bit',
        points: [
          'Demand paging chỉ nạp trang vào RAM khi CPU thực sự tham chiếu đến nó; bit valid (v) = đang ở RAM, invalid (i) = chưa nạp hoặc địa chỉ bất hợp lệ.',
          'Modify (dirty) bit đánh dấu trang đã bị ghi sửa: khi bị thay thế, chỉ trang có modify bit = 1 mới cần swap out ra đĩa; trang sạch chỉ cần ghi đè.',
          'Copy-on-Write (COW): sau fork(), cha và con dùng chung frame vật lý; chỉ tạo bản sao trang mới khi một bên thực hiện ghi.',
        ],
      },
      {
        title: 'Nghịch lý Belady và Thrashing',
        points: [
          'Nghịch lý Belady (Belady’s anomaly): tăng số frame nhưng số page fault lại TĂNG lên — xảy ra ở FIFO, KHÔNG xảy ra ở Optimal và LRU (vì chúng là stack algorithms).',
          'Thrashing: hệ thống dành nhiều thời gian swap trang ra/vào hơn thực thi lệnh vì tổng số frame các tiến trình cần (D = Σ WSSi) vượt quá tổng frame khả dụng (m). Giải pháp: tạm dừng (suspend) tiến trình hoặc cấp phát cục bộ kết hợp Working-Set.',
        ],
      },
    ],
    formulas: [
      {
        expr: 'T_fault = (1 − q)·(overhead + swap_in + restart) + q·(overhead + swap_out + swap_in + restart)',
        note: bi('Đổi mọi thời gian về cùng 1 đơn vị (ns) trước khi cộng', 'Convert every time to the same unit (ns) before adding'),
        terms: [
          ['T_fault', bi('thời gian trung bình xử lý 1 page fault', 'average time to handle 1 page fault')],
          ['q', bi('xác suất trang bị thay đã bị sửa (modify bit = 1)', 'chance that the replaced page was modified (modify bit = 1)')],
          ['1 − q', bi('xác suất trang không bị sửa, khỏi phải ghi ra đĩa', 'chance it was not modified, so no write to disk')],
          ['overhead', bi('thời gian HĐH xử lý lỗi trang (page fault overhead)', 'time the OS spends handling the fault (page fault overhead)')],
          ['swap_in', bi('thời gian đọc trang từ đĩa vào RAM', 'time to read the page from disk into RAM')],
          ['swap_out', bi('thời gian ghi trang đã sửa từ RAM ra đĩa', 'time to write the modified page from RAM to disk')],
          ['restart', bi('thời gian để tiến trình chạy tiếp (restart overhead)', 'time to get the process going again (restart overhead)')],
        ],
      },
      {
        expr: 'EAT = (1 − p) × T_mem + p × T_fault',
        note: bi('Viết p dạng thập phân: 0,02% là 0,0002', 'Write p as a decimal: 0.02% is 0.0002'),
        terms: [
          ['EAT', bi('thời gian truy cập bộ nhớ trung bình', 'average memory access time')],
          ['p', bi('tỉ lệ page fault (0 đến 1)', 'page fault rate (0 to 1)')],
          ['1 − p', bi('tỉ lệ truy cập không bị lỗi trang', 'share of accesses without a page fault')],
          ['T_mem', bi('thời gian 1 lần truy cập RAM', 'time of 1 RAM access')],
          ['T_fault', bi('thời gian trung bình xử lý 1 page fault', 'average time to handle 1 page fault')],
        ],
      },
      {
        expr: 'Tỉ lệ page fault (%) = (Số page fault / Tổng số tham chiếu) × 100%',
        note: 'Nạp vào frame rỗng ban đầu vẫn tính là page fault, nhưng không tính là replacement',
        terms: [
          ['page fault', bi('trang cần dùng chưa có trong RAM, phải nạp từ đĩa', 'the needed page is not in RAM and must be loaded from disk')],
          [bi('tham chiếu', 'references'), bi('1 lần truy cập trang, tức 1 số trong chuỗi đề cho', '1 page access, that is 1 number in the given string')],
          ['replacement', bi('đuổi 1 trang cũ ra khi mọi frame đã đầy', 'throwing out an old page when every frame is full')],
        ],
      },
      {
        expr: 'D = Σ WSS_i  (so sánh với m frame khả dụng)',
        note: 'Nếu D > m ⇒ xảy ra thrashing ⇒ tạm dừng tiến trình để kéo D ≤ m',
        terms: [
          ['D', bi('tổng số frame mọi tiến trình cần', 'frames needed by all processes together')],
          ['WSS_i', bi('số trang khác nhau tiến trình i dùng trong cửa sổ Δ gần nhất', 'different pages process i used in its latest window Δ')],
          ['m', bi('số frame hệ thống đang có', 'frames the system has')],
          ['thrashing', bi('hệ thống bận nạp và đuổi trang thay vì chạy lệnh', 'the system is busy swapping pages instead of running')],
        ],
      },
    ],
    walkthroughs: [
      {
        id: 'vm-eat',
        tab: 'Demand Paging EAT',
        title: 'Dạng 1 · Tính EAT có Modify bit',
        method: [
          'Bước 1: Đổi TẤT CẢ các đơn vị thời gian sang nano giây (ns): 1 µs = 1.000 ns; 1 ms = 1.000.000 ns.',
          'Bước 2: T_sạch = overhead + swap_in + restart. T_bẩn = T_sạch + swap_out.',
          'Bước 3: T_fault = (1 − q)·T_sạch + q·T_bẩn (hoặc rút gọn: T_sạch + q·swap_out).',
          'Bước 4: EAT = (1 − p)·T_mem + p·T_fault.',
        ],
        example: {
          prompt: 'T_mem = 100 ns, page fault overhead = 2 µs, swap in = 4 ms, swap out = 6 ms, restart = 3 µs, xác suất ghi ra đĩa q = 25%, tỉ lệ page fault p = 0,0002. Tính T_fault và EAT (ns).',
          steps: [
            'Đổi đơn vị: overhead = 2.000 ns; swap_in = 4.000.000 ns; swap_out = 6.000.000 ns; restart = 3.000 ns.',
            'T_sạch = 2.000 + 4.000.000 + 3.000 = 4.005.000 ns.',
            'T_bẩn = 4.005.000 + 6.000.000 = 10.005.000 ns.',
            'T_fault = 0,75 × 4.005.000 + 0,25 × 10.005.000 = 5.505.000 ns (= 5,505 ms).',
            'EAT = (1 − 0,0002) × 100 + 0,0002 × 5.505.000 = 99,98 + 1.101 = 1.200,98 ns.',
          ],
          answer: 'T_fault = 5.505.000 ns · EAT = 1.200,98 ns',
        },
      },
      {
        id: 'fifo',
        tab: 'FIFO & Belady',
        title: 'Dạng 2 · Thay thế trang FIFO và Nghịch lý Belady',
        method: [
          'Kẻ bảng số dòng = số frame, số cột = chiều dài chuỗi tham chiếu. Ban đầu các frame đều rỗng.',
          'Nếu trang đã có trong frame ⇒ ghi H (Hit), giữ nguyên mọi frame. Nếu chưa có ⇒ ghi F (Fault).',
          'Khi hết frame rỗng, thay trang đã được NẠP VÀO RAM SỚM NHẤT (vòng tròn Frame 1 → 2 → 3 → 1...).',
        ],
        example: {
          prompt: 'Chuỗi 12 trang `2, 3, 4, 5, 2, 3, 6, 2, 3, 4, 5, 6`. So sánh số page fault FIFO với 3 frame và 4 frame.',
          steps: [
            'Với 3 frame: bước 1–4 nạp [2,3,4] rồi thay 2 bằng 5 → [5,3,4]; bước 5(2) thay 3 → [5,2,4]; bước 6(3) thay 4 → [5,2,3]; bước 7(6) thay 5 → [6,2,3]; bước 8(2) HIT; bước 9(3) HIT; bước 10(4) thay 2 → [6,4,3]; bước 11(5) thay 3 → [6,4,5]; bước 12(6) HIT ⇒ 9 fault, 3 hit.',
            'Với 4 frame (bảng dưới): chỉ có 2 hit tại bước 5(2) và bước 6(3) ⇒ tới 10 fault! Tăng frame từ 3 lên 4 lại làm tăng lỗi trang từ 9 lên 10 (Nghịch lý Belady).',
          ],
          answer: '3 frame: 9 page fault · 4 frame: 10 page fault (Belady)',
          visual: [
            { kind: 'page-replacement', data: { algorithm: 'fifo', frameCount: 3, refs: [2, 3, 4, 5, 2, 3, 6, 2, 3, 4, 5, 6], ...exFifo3 } },
            { kind: 'page-replacement', data: { algorithm: 'fifo', frameCount: 4, refs: [2, 3, 4, 5, 2, 3, 6, 2, 3, 4, 5, 6], ...exFifo4 } },
          ],
        },
      },
      {
        id: 'lru',
        tab: 'LRU',
        title: 'Dạng 3 · Thay thế trang LRU (Least Recently Used)',
        method: [
          'Khi xảy ra page fault mà mọi frame đã đầy, nhìn NGƯỢC VỀ QUÁ KHỨ (bên trái cột hiện tại).',
          'Chọn thay trang mà lần tham chiếu gần nhất của nó nằm XA NHẤT về bên trái.',
          'Mẹo kiểm nhanh: với 3 frame, 2 trang xuất hiện gần nhất bên trái luôn được giữ lại, trang còn lại chính là nạn nhân.',
        ],
        example: {
          prompt: 'Tiến trình có 3 frame và chuỗi tham chiếu `3, 1, 2, 3, 4, 1, 3, 5, 1, 2, 4, 3`. Tính số page fault theo LRU.',
          steps: [
            'Bước 1–3: nạp 3, 1, 2 (3 fault). Bước 4 (trang 3): HIT (3 thành mới dùng nhất).',
            'Bước 5 (trang 4): nhìn ngược từ bước 4 thấy thứ tự gần nhất là 3 (b4), 2 (b3), 1 (b2) ⇒ trang 1 ít dùng gần đây nhất ⇒ thay 1 bằng 4 → [3, 4, 2].',
            'Lặp tương tự tới hết bước 12 (xem bảng chi tiết từng cột bên dưới): có 3 hit (bước 4, 7, 9) ⇒ 9 page fault.',
          ],
          answer: '9 page fault · 3 page hit',
          visual: { kind: 'page-replacement', data: { algorithm: 'lru', frameCount: 3, refs: [3, 1, 2, 3, 4, 1, 3, 5, 1, 2, 4, 3], ...exLru } },
        },
      },
      {
        id: 'optimal',
        tab: 'Optimal',
        title: 'Dạng 4 · Thay thế trang tối ưu Optimal',
        method: [
          'Khi xảy ra page fault và đầy frame, nhìn VỀ TƯƠNG LAI (bên phải cột hiện tại).',
          'Chọn thay trang LÂU ĐƯỢC DÙNG LẠI NHẤT (hoặc không xuất hiện nữa).',
          'Quy ước khi hòa (dùng trên trang này): nếu nhiều trang cùng không còn xuất hiện trong tương lai, chọn trang nằm ở frame có chỉ số nhỏ nhất.',
        ],
        example: {
          prompt: 'Chuỗi 12 trang `2, 1, 3, 2, 4, 1, 5, 2, 3, 4, 1, 5` với 3 frame. Tính số page fault và tỉ lệ % page fault theo Optimal.',
          steps: [
            'Bước 1–3: nạp 2, 1, 3 (3 fault). Bước 4 (2): HIT.',
            'Bước 5 (4): nhìn tương lai của {2, 1, 3} thấy 1 ở b6, 2 ở b8, 3 ở b9 ⇒ thay 3 ⇒ [2, 1, 4].',
            'Bước 6 (1): HIT. Bước 7 (5): tương lai 2 ở b8, 4 ở b10, 1 ở b11 ⇒ thay 1 ⇒ [2, 5, 4].',
            'Tiếp tục tới bước 12 (bảng dưới): tổng 7 fault / 12 tham chiếu = 58,33%.',
          ],
          answer: '7 page fault · Tỉ lệ = 7 / 12 = 58,33%',
          visual: { kind: 'page-replacement', data: { algorithm: 'optimal', frameCount: 3, refs: [2, 1, 3, 2, 4, 1, 5, 2, 3, 4, 1, 5], ...exOpt } },
        },
      },
      {
        id: 'clock',
        tab: 'Second-Chance (Clock)',
        title: 'Dạng 5 · Thuật toán Second-Chance / Clock',
        method: [
          'Ghi cạnh mỗi trang giá trị bit R (0 hoặc 1) và đánh dấu vị trí con trỏ (▸). Khởi đầu con trỏ ở Frame 1.',
          'Cả khi mới nạp vào frame rỗng lẫn khi HIT đều đặt R = 1. Riêng khi HIT, con trỏ ĐỨNG YÊN.',
          'Khi FAULT trên frame rỗng: nạp vào, đặt R = 1, tiến con trỏ 1 bước. Khi FAULT mà đầy: quét vòng tròn từ con trỏ — gặp R = 1 thì hạ xuống R = 0 rồi đi tiếp; gặp R = 0 thì thay trang mới (đặt R = 1) và tiến con trỏ sang frame kế tiếp.',
        ],
        example: {
          prompt: '3 frame, chuỗi `1, 2, 3, 4, 2, 5, 3, 2, 6, 5, 4, 2`. Tính số page fault, hit, số lần thay thế thực sự và tỉ lệ %.',
          steps: [
            'Bước 1–3: nạp 1, 2, 3 vào Frame 1, 2, 3 (R đều = 1, con trỏ quay về Frame 1). Đây là 3 fault, 0 replacement.',
            'Bước 4 (4): quét Frame 1 (1→0), Frame 2 (1→0), Frame 3 (1→0), quay lại Frame 1 gặp R=0 ⇒ thay 1 bằng 4(1), con trỏ → Frame 2 (replacement #1).',
            'Bước 5 (2): HIT ở Frame 2 ⇒ đặt R=1 cho 2, con trỏ GIỮ NGUYÊN ở Frame 2.',
            'Bước 6 (5): từ Frame 2 gặp 2(R=1→0), sang Frame 3 gặp 3(R=0) ⇒ thay 3 bằng 5(1), con trỏ → Frame 1 (replacement #2).',
            'Theo tiếp bảng chi tiết bên dưới tới bước 12: tổng 11 fault, 1 hit, 8 lần thay thế thực sự, 11/12 = 91,67%.',
          ],
          answer: '11 fault · 1 hit · 8 replacement · 91,67%',
          visual: { kind: 'page-replacement', data: { algorithm: 'second-chance', frameCount: 3, refs: [1, 2, 3, 4, 2, 5, 3, 2, 6, 5, 4, 2], ...exClock } },
        },
      },
      {
        id: 'working-set',
        tab: 'Working-Set (Δ)',
        title: 'Dạng 6 · Mô hình Working-Set đơn & đa tiến trình',
        method: [
          'Tại thời điểm t (đếm từ 1), khoanh cửa sổ tối đa Δ phần tử kết thúc tại t, đếm số trang KHÁC NHAU ⇒ WSS(t).',
          'Đa tiến trình: lấy Δ tham chiếu cuối cùng của từng tiến trình → tính từng WSS_i → cộng D = Σ WSS_i. Nếu D > m (frame khả dụng), tính phần thiếu (D − m) và chọn tạm dừng ít tiến trình nhất có tổng WSS ≥ (D − m).',
        ],
        example: {
          prompt: 'Chuỗi `1, 2, 1, 3, 2, 4, 4, 2, 5, 4, 5, 6` với Δ = 4. Tìm WSS lớn nhất và thời điểm t không đáp ứng đủ nếu chỉ cấp 3 frame.',
          steps: [
            'Lập bảng cửa sổ 4 phần tử liên tiếp (bảng bên dưới).',
            'Từ t = 1..5, mỗi cửa sổ chỉ có tối đa 3 trang khác nhau (đủ 3 frame).',
            'Tại t = 6, cửa sổ là [1, 3, 2, 4] gồm 4 trang phân biệt ⇒ WSS(6) = 4 > 3 (không đủ frame!). Từ t = 7..12, WSS đều ≤ 3.',
          ],
          answer: 'WSS lớn nhất = 4 · Thời điểm không đủ 3 frame: t = 6',
          visual: { kind: 'working-set', data: { delta: 4, allocated: 3, ...exWs } },
        },
      },
    ],
    pitfalls: [
      'Đổi sai đơn vị µs (10³ ns) và ms (10⁶ ns) khi tính EAT. Ví dụ 5.505.000 ns = 5,505 ms.',
      'Nhầm "số lần page fault" với "số lần thay thế trang thực sự" (replacement = faults − số frame ban đầu được lấp đầy).',
      'Di chuyển nhầm con trỏ Second-Chance khi xảy ra page hit (quy ước: hit chỉ đặt R = 1, KHÔNG di chuyển con trỏ).',
    ],
  },

  'file-system': {
    overview: 'Hệ thống tệp gồm 2 phần: giao diện và cài đặt. Các dạng bài tính trọng tâm gồm quy đổi quyền Unix RWX, tra chuỗi FAT và tính kích thước tệp tối đa UNIX Inode.',
    glossary: [
      { term: 'FCB / Inode', desc: 'File Control Block (trên Unix gọi là Inode) — cấu trúc lưu siêu dữ liệu của tệp (kích thước, quyền, thời gian, vị trí các khối đĩa).' },
      { term: 'VFS (Virtual File System)', desc: 'Lớp giao diện hướng đối tượng trong nhân giúp cùng 1 bộ API thao tác thống nhất trên nhiều hệ tệp khác nhau (ext4, NTFS, NFS...).' },
      { term: 'Mount / Mount point', desc: 'Gắn kết một hệ thống tệp vào một thư mục điểm nối (mount point) cụ thể để có thể truy cập tệp bên trong.' },
      { term: 'DAG', desc: 'Directed Acyclic Graph — cấu trúc thư mục đồ thị không chu trình cho phép nhiều thư mục dùng chung tệp qua link/shortcut.' },
      { term: 'UFS / AFS / NFS / CIFS', desc: 'UFS (ghi thấy ngay) và AFS (thấy sau khi đóng — session semantics) là ngữ nghĩa tệp chung; NFS (Unix) và CIFS (Windows) là giao thức tệp mạng.' },
      { term: 'Mandatory / Advisory lock', desc: 'Khóa tệp bắt buộc do HĐH cưỡng chế toàn cục / khóa hợp tác do các tiến trình tự kiểm tra và tuân thủ.' },
      { term: 'Extent', desc: 'Một dãy gồm nhiều khối đĩa liên tục được cấp phát cho tệp (dùng trong cấp phát liên tục cải tiến).' },
      { term: 'FAT & EOF', desc: 'File Allocation Table — bảng đặt đầu phân vùng chứa con trỏ nối các khối của tệp; EOF (End Of File) đánh dấu khối cuối cùng.' },
      { term: 'Direct / Indirect block', desc: 'Con trỏ trực tiếp trỏ thẳng tới khối dữ liệu; con trỏ gián tiếp (single/double/triple) trỏ tới khối chỉ số chứa danh sách con trỏ tiếp theo.' },
      { term: 'RWX / Octal (chmod)', desc: 'Quyền đọc (r=4), ghi (w=2), thực thi (x=1) cho 3 nhóm Owner · Group · Public, viết gọn thành 3 chữ số bát phân (vd 761).' },
    ],
    concepts: [
      {
        title: 'Giao diện tệp, cấu trúc thư mục và ngữ nghĩa nhất quán',
        points: [
          'Cấu trúc thư mục: 1 mức (trùng tên, khó nhóm), 2 mức (mỗi user riêng nhưng khó nhóm), cây (đường dẫn tuyệt đối/tương đối), đồ thị phi chu trình DAG (hỗ trợ link/shortcut dùng chung tệp, xóa cần reference count), đồ thị tổng quát (cần phát hiện chu trình hoặc garbage collection).',
          'Mount: hệ thống tệp phải được gắn tại một mount point trước khi truy cập.',
          'Ngữ nghĩa nhất quán: UFS (Unix) — lệnh write có tác dụng ngay lập tức cho mọi tiến trình đọc khác; AFS (Andrew File System) — ngữ nghĩa theo phiên (session semantics), chỉ thấy thay đổi sau khi close.',
          'Open-file table lưu: file pointer, file-open count, vị trí trên đĩa và quyền truy cập. Khóa tệp có 2 loại: Mandatory (bắt buộc toàn cục) và Advisory (hợp tác).',
        ],
      },
      {
        title: 'Cài đặt và các phương pháp cấp phát khối đĩa',
        points: [
          'VFS (Virtual File System): lớp hướng đối tượng cho phép cùng bộ API thao tác trên nhiều loại hệ thống tệp khác nhau.',
          'Contiguous allocation: truy cập ngẫu nhiên nhanh (chỉ cần start + length) nhưng bị phân mảnh ngoài và khó mở rộng cỡ tệp. Hệ dựa trên extent mở rộng cho phép nhiều khối liên tục.',
          'Linked allocation: không phân mảnh ngoài, chỉ cần lưu khối đầu, nhưng truy cập ngẫu nhiên chậm O(n) và mất không gian cho con trỏ. FAT đưa toàn bộ con trỏ vào bảng riêng ở đầu phân vùng để tăng tốc truy cập ngẫu nhiên.',
          'Indexed allocation: gom mọi con trỏ khối vào index block; hỗ trợ truy cập ngẫu nhiên, không phân mảnh ngoài nhưng tốn khối chỉ số. UNIX dùng sơ đồ kết hợp (direct + single/double/triple indirect blocks trong inode).',
        ],
      },
    ],
    formulas: [
      {
        expr: 'Quyền RWX: r = 4 (100₂), w = 2 (010₂), x = 1 (001₂)',
        note: '3 nhóm liên tiếp: Owner · Group · Public (Others)',
        terms: [
          ['r', bi('read: quyền đọc', 'read permission')],
          ['w', bi('write: quyền ghi', 'write permission')],
          ['x', bi('execute: quyền thực thi', 'execute permission')],
          ['₂', bi('số viết ở hệ nhị phân', 'the number is written in binary')],
          ['Owner', bi('chủ tệp', 'owner of the file')],
          ['Group', bi('nhóm của chủ tệp', 'the owner\'s group')],
          ['Public', bi('mọi người dùng khác', 'everyone else')],
        ],
      },
      {
        expr: 'Số con trỏ / khối chỉ số: k = Block_size / Pointer_size',
        note: 'Ví dụ block 4 KB, con trỏ 4 byte ⇒ k = 1024 con trỏ/khối',
        terms: [
          ['k', bi('số con trỏ chứa được trong 1 khối chỉ số', 'pointers that fit in 1 index block')],
          ['Block_size', bi('kích thước 1 khối đĩa (byte)', 'size of 1 disk block (bytes)')],
          ['Pointer_size', bi('kích thước 1 con trỏ khối (byte)', 'size of 1 block pointer (bytes)')],
        ],
      },
      {
        expr: 'Max blocks (UNIX inode) = direct + single·k + double·k² + triple·k³',
        note: 'Kích thước tệp tối đa = Max blocks × Block_size',
        terms: [
          ['direct', bi('số con trỏ trỏ thẳng tới khối dữ liệu', 'pointers that go straight to data blocks')],
          ['single', bi('số con trỏ gián tiếp cấp 1', 'number of level-1 indirect pointers')],
          ['double', bi('số con trỏ gián tiếp cấp 2', 'number of level-2 indirect pointers')],
          ['triple', bi('số con trỏ gián tiếp cấp 3', 'number of level-3 indirect pointers')],
          ['k', bi('số con trỏ chứa được trong 1 khối chỉ số', 'pointers that fit in 1 index block')],
          ['Block_size', bi('kích thước 1 khối đĩa', 'size of 1 disk block')],
        ],
      },
    ],
    walkthroughs: [
      {
        id: 'unix-rwx',
        tab: 'Quyền Unix (chmod)',
        title: 'Dạng 1 · Quy đổi quyền truy cập tệp Unix/Linux',
        method: [
          'Luôn xếp 3 nhóm từ trái sang phải: Owner (Chủ tệp) → Group (Nhóm) → Public / Others (Người khác).',
          'Mỗi chữ số bát phân (0–7) đổi sang 3 bit [r w x] theo trọng số [4 2 1]: bit 1 bật ký tự, bit 0 ghi dấu gạch ngang `-`.',
          'Chiều ngược lại: cắt chuỗi 9 ký tự thành 3 bộ 3 ký tự rồi cộng tổng trọng số (r=4, w=2, x=1).',
        ],
        example: {
          prompt: 'Đổi mã quyền 761 sang nhị phân và ký tự rwx; sau đó đổi ngược `-rwxr-xr-x` sang mã chmod.',
          steps: [
            'Owner = 7 = 4 + 2 + 1 ⇒ 111₂ ⇒ rwx.',
            'Group = 6 = 4 + 2 + 0 ⇒ 110₂ ⇒ rw-.',
            'Public = 1 = 0 + 0 + 1 ⇒ 001₂ ⇒ --x.',
            'Ghép lại: 761 ↔ 111 110 001 ↔ rwxrw---x.',
            'Đổi ngược `rwxr-xr-x`: rwx(7), r-x(4+1=5), r-x(5) ⇒ chmod 755.',
          ],
          answer: '761 ↔ rwxrw---x (111 110 001) · rwxr-xr-x ↔ 755',
          visual: [{ kind: 'unix-perm', data: exPerm }, { kind: 'unix-perm', data: solveUnixPerm('755') }],
        },
      },
      {
        id: 'fat',
        tab: 'Bảng FAT',
        title: 'Dạng 2 · Lần chuỗi khối dữ liệu qua bảng FAT',
        method: [
          'Đọc mục thư mục (directory entry) để lấy số hiệu khối đầu tiên (start block).',
          'Tra FAT[block] liên tiếp để tìm khối tiếp theo cho tới khi gặp ký hiệu kết thúc tệp (EOF / -1).',
          'Dung lượng cấp phát = (tổng số khối đi qua) × (kích thước 1 khối).',
        ],
        example: {
          prompt: 'Tệp `test` có start block = 217, kích thước mỗi khối 4 KB và bảng FAT như sau. Xác định chuỗi khối và dung lượng tệp được cấp phát.',
          table: {
            headers: ['Chỉ số khối FAT', 'Giá trị trỏ tới'],
            rows: [['217', '618'], ['339', 'EOF'], ['618', '339']],
          },
          steps: [
            'Bắt đầu từ khối 217 (ghi trong mục thư mục của tệp `test`).',
            'Tra FAT[217] = 618 ⇒ khối thứ 2 là 618.',
            'Tra FAT[618] = 339 ⇒ khối thứ 3 là 339.',
            'Tra FAT[339] = EOF ⇒ kết thúc tệp. Tệp chiếm 3 khối ⇒ 3 × 4 KB = 12 KB.',
          ],
          answer: 'Chuỗi khối: 217 → 618 → 339 (3 khối · 12 KB)',
        },
      },
      {
        id: 'inode',
        tab: 'UNIX Inode',
        title: 'Dạng 3 · Tính kích thước tệp tối đa của UNIX Inode',
        method: [
          'Tính số con trỏ chứa được trong 1 khối chỉ số: k = Block_size / Pointer_size.',
          'Cộng số khối dữ liệu từng tầng: Direct + Single·k + Double·k² + Triple·k³.',
          'Nhân tổng số khối với Block_size (đổi ra KB / MB / GB theo 1024).',
        ],
        example: {
          prompt: 'Block = 4 KB (4096 B), con trỏ = 4 B, Inode có 12 direct + 1 single indirect + 1 double indirect (chưa tính triple). Tính tổng số khối dữ liệu tối đa và dung lượng gần đúng.',
          steps: [
            'Số con trỏ trên 1 khối chỉ số: k = 4096 / 4 = 1024 con trỏ.',
            'Tầng Direct: 12 khối.',
            'Tầng Single indirect: 1 × 1024 = 1.024 khối.',
            'Tầng Double indirect: 1 × 1024² = 1.048.576 khối.',
            'Tổng số khối = 12 + 1.024 + 1.048.576 = 1.049.612 khối ⇒ dung lượng = 1.049.612 × 4 KB ≈ 4,004 GB.',
          ],
          answer: 'k = 1024 con trỏ/khối · 1.049.612 khối (≈ 4 GB)',
        },
      },
    ],
    pitfalls: [
      'Nhầm thứ tự 3 nhóm quyền Unix: luôn là Owner → Group → Public/Others (trái sang phải).',
      'Nhầm trọng số: r=4, w=2, x=1 (không phải 1, 2, 4).',
      'Quên phân biệt ngữ nghĩa UFS (thấy ngay sau write) với AFS (thấy sau khi close).',
    ],
  },

  'storage-system': {
    overview: 'Trọng tâm của Hệ thống lưu trữ là 6 thuật toán lập lịch đĩa nhằm giảm tổng quãng đường di chuyển đầu đọc (cylinder). Chọn từng tab dưới đây để xem ví dụ và biểu đồ đường đi đầu đọc cụ thể.',
    glossary: [
      { term: 'Cylinder / Track / Sector', desc: 'Đĩa gồm các vòng đồng tâm (track) chia thành cung nhỏ (sector); các track cùng bán kính trên các mặt đĩa tạo thành một cylinder (trụ).' },
      { term: 'Head (Đầu đọc)', desc: 'Vị trí cylinder hiện tại mà đầu đọc/ghi đang đứng trước khi bắt đầu phục vụ hàng đợi yêu cầu.' },
      { term: 'Seek time', desc: 'Thời gian di chuyển tay cầm đầu đọc tới đúng cylinder cần đọc/ghi — tỉ lệ trực tiếp với tổng số cylinder dịch chuyển.' },
      { term: 'Rotational latency', desc: 'Thời gian chờ mặt đĩa quay sao cho sector cần truy cập nằm đúng dưới đầu đọc.' },
      { term: 'FCFS / SSTF', desc: 'FCFS phục vụ đúng thứ tự đến; SSTF (Shortest Seek Time First) luôn chọn yêu cầu gần đầu đọc nhất (dễ gây starvation).' },
      { term: 'SCAN / C-SCAN', desc: 'SCAN (thang máy) quét 2 chiều tới tận biên đĩa 0 hoặc N−1; C-SCAN chỉ phục vụ 1 chiều tới biên rồi nhảy vòng về đầu bên kia.' },
      { term: 'LOOK / C-LOOK', desc: 'Biến thể không chạm biên đĩa: chỉ đi tới yêu cầu nhỏ nhất (c_min) hoặc lớn nhất (c_max) rồi đảo chiều / nhảy vòng ngay.' },
      { term: 'Low-level format', desc: 'Định dạng vật lý chia mặt đĩa thành các sector (header, data, mã sửa lỗi ECC) để bộ điều khiển đĩa hiểu được.' },
      { term: 'Bootstrap & Swap space', desc: 'Bootstrap (trong ROM) gọi boot block trên đĩa để nạp HĐH; Swap space là vùng đĩa dùng làm phần mở rộng của RAM.' },
    ],
    concepts: [
      {
        title: 'Đặc điểm 6 thuật toán lập lịch đĩa',
        points: [
          'FCFS: phục vụ đúng thứ tự đến; công bằng nhưng tổng quãng đường di chuyển thường rất lớn.',
          'SSTF (Shortest Seek Time First): luôn chọn yêu cầu gần vị trí đầu đọc hiện tại nhất; giống SJF nên có thể gây starvation (bỏ đói) các yêu cầu ở xa.',
          'SCAN (Elevator): quét một chiều đến tận biên đĩa (0 hoặc N−1) rồi đảo chiều phục vụ nốt chiều ngược lại.',
          'C-SCAN (Circular SCAN): chỉ phục vụ theo 1 chiều đến biên, sau đó nhảy vòng về biên đầu bên kia (không phục vụ lúc quay về) rồi quét tiếp theo đúng chiều cũ — thời gian chờ đồng đều hơn SCAN.',
          'LOOK / C-LOOK: giống SCAN / C-SCAN nhưng chỉ đi tới yêu cầu xa nhất (cmin hoặc cmax) rồi quay đầu ngay, KHÔNG chạm biên 0 hay N−1.',
        ],
      },
      {
        title: 'Quản lý đĩa và không gian Swap',
        points: [
          'Low-level (physical) formatting chia đĩa thành các sector (header, data, trailer/ECC) để bộ điều khiển đọc/ghi.',
          'Bootstrap tối giản nằm trong ROM nạp chương trình boot block trên đĩa để khởi động HĐH.',
          'Swap space trên đĩa đóng vai trò phần mở rộng của bộ nhớ chính (có thể nằm trong file system thông thường hoặc trên một raw partition riêng nhanh hơn).',
        ],
      },
    ],
    formulas: [
      {
        expr: 'Tổng quãng đường = Σ |c_i − c_{i−1}|',
        note: 'Cộng trị tuyệt đối khoảng cách giữa mọi bước liên tiếp trong thứ tự di chuyển của đầu đọc',
        terms: [
          ['c_i', bi('cylinder đầu đọc tới ở bước i', 'cylinder the head reaches at step i')],
          ['c_{i−1}', bi('cylinder ở bước ngay trước đó', 'cylinder at the step just before')],
          ['| |', bi('trị tuyệt đối: bỏ dấu âm', 'absolute value: drop the minus sign')],
          ['Σ', bi('cộng mọi bước', 'add up every step')],
        ],
      },
      {
        expr: 'SCAN (giảm, 0..199): (head − 0) + (max_req − 0) nếu có yêu cầu > head',
        note: 'Đi tới biên 0 rồi quét lên tới yêu cầu lớn nhất',
        terms: [
          ['head', bi('vị trí ban đầu của đầu đọc', 'starting position of the head')],
          ['max_req', bi('yêu cầu có số cylinder lớn nhất', 'the request with the largest cylinder number')],
          ['0..199', bi('cylinder đầu và cuối của đĩa', 'first and last cylinder of the disk')],
        ],
      },
      {
        expr: 'C-LOOK (tăng, gồm vòng về): (c_max − head) + (c_max − c_min) + (last_below − c_min)',
        note: 'Trang này tính CẢ đoạn di chuyển vòng từ c_max về c_min; có đề không tính',
        terms: [
          ['head', bi('vị trí ban đầu của đầu đọc', 'starting position of the head')],
          ['c_max', bi('yêu cầu lớn nhất', 'the largest request')],
          ['c_min', bi('yêu cầu nhỏ nhất', 'the smallest request')],
          ['last_below', bi('yêu cầu lớn nhất trong số nhỏ hơn head', 'the largest request that is below head')],
        ],
      },
    ],
    walkthroughs: [
      {
        id: 'disk-fcfs',
        tab: 'FCFS',
        title: 'Dạng 1 · Lập lịch đĩa FCFS (đúng thứ tự hàng đợi)',
        method: [
          'Giữ nguyên thứ tự các cylinder trong đề bài, đặt vị trí đầu đọc `head` lên đầu dãy.',
          'Tính hiệu trị tuyệt đối giữa từng cặp số liên tiếp rồi cộng tổng.',
        ],
        example: {
          prompt: 'Đĩa 0–199, đầu đọc tại 50, hàng đợi: `90, 10, 70, 130, 35, 160`. Tính tổng quãng đường theo FCFS.',
          steps: [
            'Thứ tự đi: 50 → 90 → 10 → 70 → 130 → 35 → 160.',
            'Từng đoạn: |90−50|=40, |10−90|=80, |70−10|=60, |130−70|=60, |35−130|=95, |160−35|=125.',
            'Tổng = 40 + 80 + 60 + 60 + 95 + 125 = 460 cylinder.',
          ],
          answer: 'Tổng quãng đường FCFS = 460 cylinder',
          visual: { kind: 'disk', data: { ...exDiskFcfs, algorithm: 'FCFS' } },
        },
      },
      {
        id: 'disk-sstf',
        tab: 'SSTF',
        title: 'Dạng 2 · Lập lịch đĩa SSTF (gần vị trí hiện tại nhất)',
        method: [
          'Sắp xếp tạm các yêu cầu theo thứ tự tăng dần để dễ nhìn 2 số kề trái và kề phải của vị trí đầu đọc hiện tại.',
          'Tại mỗi bước, chọn yêu cầu chưa phục vụ có khoảng cách |c − cur| nhỏ nhất (xóa nó khỏi danh sách rồi lặp lại).',
        ],
        example: {
          prompt: 'Đĩa 0–199, đầu đọc tại 53, hàng đợi: `98, 183, 37, 122, 14, 124, 65, 67`. Tính tổng quãng đường theo SSTF.',
          steps: [
            'Sắp xếp tạm: 14, 37, [53], 65, 67, 98, 122, 124, 183.',
            'Từ 53: 65 (cách 12) gần hơn 37 (cách 16) ⇒ 53 → 65 → 67.',
            'Từ 67: 37 (cách 30) gần hơn 98 (cách 31) ⇒ đảo về 37 → 14.',
            'Từ 14 chỉ còn phía lớn hơn ⇒ quét thẳng 14 → 98 → 122 → 124 → 183.',
            'Tổng = (67−53) + (67−14) + (183−14) = 14 + 53 + 169 = 236 cylinder.',
          ],
          answer: 'Thứ tự: 53 → 65 → 67 → 37 → 14 → 98 → 122 → 124 → 183 · Tổng = 236 cylinder',
          visual: { kind: 'disk', data: { ...exDiskSstf, algorithm: 'SSTF' } },
        },
      },
      {
        id: 'disk-scan',
        tab: 'SCAN & LOOK',
        title: 'Dạng 3 · SCAN (chạm biên 0 hoặc 199) vs LOOK (không chạm biên)',
        method: [
          'Sắp xếp hàng đợi tăng dần, tách 2 nhóm: nhỏ hơn head và lớn hơn head.',
          'SCAN: quét theo chiều ban đầu qua hết nhóm đó, ĐI TỚI TẬN BIÊN (0 nếu giảm, 199 nếu tăng), rồi đảo chiều quét nhóm còn lại.',
          'LOOK: giống hệt SCAN nhưng quay đầu ngay tại yêu cầu cuối cùng của nhóm đầu (không chạm biên 0/199).',
        ],
        example: {
          prompt: 'Đĩa 0–199, đầu đọc tại 50 di chuyển theo chiều GIẢM, hàng đợi: `90, 10, 70, 130, 35, 160`. Tính tổng quãng đường theo SCAN (và so với LOOK).',
          steps: [
            'Tách 2 nhóm: nhỏ hơn 50 là {10, 35}; lớn hơn 50 là {70, 90, 130, 160}.',
            'SCAN (giảm): 50 → 35 → 10 → 0 (chạm biên 0) → 70 → 90 → 130 → 160.',
            'Tính nhanh 2 đoạn đơn điệu: (50 − 0) + (160 − 0) = 50 + 160 = 210 cylinder.',
            'Nếu đề hỏi LOOK (không chạm 0): 50 → 35 → 10 → 70 → ... → 160 ⇒ (50 − 10) + (160 − 10) = 40 + 150 = 190 cylinder.',
          ],
          answer: 'SCAN = 210 cylinder · (Nếu là LOOK = 190 cylinder)',
          visual: [
            { kind: 'disk', data: { ...exDiskScan, algorithm: 'SCAN (giảm)' } },
            { kind: 'disk', data: { ...exDiskLook, algorithm: bi('LOOK (giảm)', 'LOOK (down)') } },
          ],
        },
      },
      {
        id: 'disk-cscan',
        tab: 'C-SCAN',
        title: 'Dạng 4 · C-SCAN (phục vụ 1 chiều, vòng 199 → 0)',
        method: [
          'Quét theo chiều ban đầu tới tận biên cuối (vd 199 nếu chiều tăng), nhảy vòng về biên đầu bên kia (0) KHÔNG phục vụ trên đường về, rồi tiếp tục quét theo đúng chiều tăng cho phần còn lại.',
          'Chú ý đọc kỹ đề có cộng đoạn nhảy vòng (199 → 0 = 199) vào tổng quãng đường không.',
        ],
        example: {
          prompt: 'Đĩa 0–199, đầu đọc tại 53 chiều TĂNG, hàng đợi: `98, 183, 37, 122, 14, 124, 65, 67`. Tính tổng quãng đường C-SCAN.',
          steps: [
            'Nhóm > 53: 65, 67, 98, 122, 124, 183; nhóm < 53: 14, 37.',
            'Thứ tự đi: 53 → 65 → 67 → 98 → 122 → 124 → 183 → 199 → 0 → 14 → 37.',
            'Tổng (tính cả đoạn vòng 199→0): (199 − 53) + (199 − 0) + (37 − 0) = 146 + 199 + 37 = 382 cylinder.',
            'Nếu đề loại trừ đoạn vòng về: 146 + 37 = 183 cylinder.',
          ],
          answer: 'C-SCAN (gồm vòng về) = 382 cylinder · (bỏ vòng về = 183)',
          visual: { kind: 'disk', data: { ...exDiskCscan, algorithm: 'C-SCAN (tăng)' } },
        },
      },
      {
        id: 'disk-clook',
        tab: 'C-LOOK',
        title: 'Dạng 5 · C-LOOK (phục vụ 1 chiều, vòng c_max → c_min)',
        method: [
          'Giống C-SCAN nhưng dừng ở yêu cầu lớn nhất c_max rồi nhảy vòng thẳng về yêu cầu nhỏ nhất c_min (không chạm 199 và 0).',
          'Trên trang này, tổng quãng đường BAO GỒM CẢ đoạn di chuyển vòng |c_max − c_min|. Đề không ghi rõ thì đọc kỹ trước khi cộng.',
        ],
        example: {
          prompt: 'Đĩa 0–199, đầu đọc tại 50 chiều TĂNG, hàng đợi: `90, 10, 70, 130, 35, 160`. Tính tổng quãng đường C-LOOK (bao gồm cả đoạn di chuyển vòng).',
          steps: [
            'Nhóm > 50: 70, 90, 130, 160 (c_max = 160). Nhóm < 50: 10, 35 (c_min = 10).',
            'Thứ tự đi: 50 → 70 → 90 → 130 → 160 → (vòng về) 10 → 35.',
            '3 đoạn đơn điệu: (160 − 50) + (160 − 10) + (35 − 10) = 110 + 150 + 25 = 285 cylinder.',
          ],
          answer: 'Thứ tự: 50 → 70 → 90 → 130 → 160 → 10 → 35 · Tổng = 285 cylinder',
          visual: { kind: 'disk', data: { ...exDiskClook, algorithm: 'C-LOOK (tăng)' } },
        },
      },
    ],
    pitfalls: [
      'Nhầm SCAN với LOOK: SCAN đi tới tận biên đĩa, LOOK quay lại ở yêu cầu xa nhất. Với đầu đọc tại 53, chiều giảm, hàng đợi 98, 183, 37, 122, 14, 124, 65, 67: SCAN = 53 + 183 = 236, còn LOOK = 39 + 169 = 208.',
      'Quên cộng đoạn nhảy vòng trong C-LOOK / C-SCAN khi đề yêu cầu "bao gồm cả đoạn di chuyển vòng".',
      'Bỏ sót 1 yêu cầu trong hàng đợi khi sắp xếp tay: luôn đếm lại xem đủ N yêu cầu chưa.',
    ],
  },

  sync: {
    overview: 'Bài mở rộng, chỉ có lý thuyết: miền găng, semaphore, monitor và các bài toán đồng bộ kinh điển.',
    glossary: [
      { term: 'Race Condition', desc: 'Điều kiện tương tranh — kết quả dữ liệu bị sai lệch phụ thuộc vào thứ tự xen kẽ khi nhiều tiến trình cùng đọc/ghi biến chia sẻ.' },
      { term: 'Critical Section (Miền găng)', desc: 'Đoạn mã truy cập tài nguyên/biến chia sẻ, yêu cầu tối đa 1 tiến trình thực thi tại một thời điểm.' },
      { term: 'Mutual Exclusion / Progress / Bounded Waiting', desc: '3 điều kiện miền găng: Loại trừ lẫn nhau (tối đa 1 vào) · Tiến triển (trống thì không bị chặn vô lý) · Chờ có giới hạn (không đói vô hạn).' },
      { term: 'Semaphore (wait / signal)', desc: 'Biến nguyên đồng bộ chỉ thay đổi qua 2 thao tác nguyên tử wait(S)/P(S) và signal(S)/V(S).' },
      { term: 'Busy waiting (Spinlock)', desc: 'Chờ bận — tiến trình quay vòng lặp kiểm tra điều kiện liên tục làm tốn CPU trong khi chờ.' },
      { term: 'Monitor & Condition variable', desc: 'Cấu trúc đồng bộ cấp cao tự đảm bảo loại trừ lẫn nhau; biến điều kiện x dùng x.wait() để chờ và x.signal() để đánh thức 1 tiến trình.' },
    ],
    concepts: [
      {
        title: 'Race Condition và 3 điều kiện miền găng (Critical Section)',
        points: [
          'Race condition: kết quả phụ thuộc vào thứ tự xen kẽ khi nhiều tiến trình cùng truy cập và ghi dữ liệu chia sẻ.',
          'Mutual Exclusion (Loại trừ lẫn nhau): tại một thời điểm tối đa 1 tiến trình ở trong miền găng.',
          'Progress (Tiến triển): nếu không có tiến trình nào trong miền găng và có tiến trình muốn vào, chỉ những tiến trình không ở remainder section mới tham gia quyết định và việc chọn không thể bị trì hoãn vô hạn.',
          'Bounded Waiting (Chờ có giới hạn): có giới hạn số lần tiến trình khác được vào miền găng trước một tiến trình đã gửi yêu cầu.',
        ],
      },
      {
        title: 'Giải pháp Peterson, Semaphore và Monitor',
        points: [
          'Peterson (2 tiến trình): dùng mảng `flag[2]` (ý định muốn vào miền găng) và biến `turn` (nhường lượt cho tiến trình kia); thỏa cả 3 điều kiện.',
          'Semaphore cổ điển: `wait(S)` chờ bận `while (S <= 0); S--;` (busy waiting / spinlock); semaphore có cấu trúc đưa tiến trình vào hàng đợi `block()` để tránh chờ bận.',
          'Bounded-Buffer với 3 semaphore: `mutex = 1`, `empty = n`, `full = 0`. Producer gọi `wait(empty)` → `wait(mutex)` → thêm → `signal(mutex)` → `signal(full)`.',
          'Monitor: đảm bảo tối đa 1 tiến trình hoạt động bên trong; `x.signal()` chỉ đánh thức 1 tiến trình đang chờ trên x (nếu không ai chờ thì không có tác dụng).',
        ],
      },
    ],
    formulas: [],
    walkthroughs: [
      {
        id: 'sync-race',
        tab: 'Race Condition',
        title: 'Ví dụ 1 · Xen kẽ lệnh gây Race Condition',
        method: [
          'Tách mỗi lệnh cấp cao (`counter++`, `counter--`) thành 3 bước máy: đọc vào thanh ghi → tăng/giảm → ghi lại bộ nhớ.',
          'Lần theo đúng thứ tự xen kẽ; giá trị cuối cùng là giá trị của lệnh GHI sau cùng.',
        ],
        example: {
          prompt: '`counter = 5`. P chạy `counter++`, Q chạy `counter--`. Cả hai cùng đọc `5` trước khi ghi; P ghi `6` rồi Q ghi `4`.',
          steps: [
            'P đọc `R1 = counter = 5`, tính `R1 = 6`.',
            'Q đọc `R2 = counter = 5` (trước khi P kịp ghi), tính `R2 = 4`.',
            'P ghi `counter = 6`, sau đó Q ghi `counter = 4` đè lên kết quả của P.',
          ],
          answer: 'counter cuối cùng = 4 (mất hoàn toàn thao tác tăng của P)',
        },
      },
      {
        id: 'sync-cs',
        tab: '3 điều kiện miền găng',
        title: 'Ví dụ 2 · Nhận diện điều kiện bị vi phạm',
        method: [
          'Kiểm tra lần lượt: (1) Hai tiến trình có vào cùng lúc được không? (Mutual exclusion). (2) Miền găng trống nhưng tiến trình muốn vào vẫn bị chặn? (Progress). (3) Một tiến trình có thể chờ mãi vì tiến trình kia cứ vào liên tục? (Bounded waiting).',
        ],
        example: {
          prompt: 'Giải pháp chỉ dùng 1 biến `turn` — Pi chờ `while (turn != i);`, ra khỏi miền găng gán `turn = j`. Điều kiện nào bị vi phạm?',
          steps: [
            'Mutual exclusion: Thỏa (vì `turn` tại 1 thời điểm chỉ bằng i hoặc j, không thể bằng cả hai).',
            'Progress: VI PHẠM — nếu `turn = j` nhưng Pj đang ở remainder section và không muốn vào miền găng, Pi vẫn phải chờ vô hạn dù miền găng đang trống.',
            'Bounded waiting: Thỏa (khi luân phiên, mỗi bên tối đa chờ 1 lượt).',
          ],
          answer: 'Vi phạm duy nhất điều kiện Progress (Tiến triển)',
        },
      },
      {
        id: 'sync-bb',
        tab: 'Bounded-Buffer & Semaphore',
        title: 'Ví dụ 3 · Khởi tạo và thứ tự wait/signal trong Bounded-Buffer',
        method: [
          'Nhớ ý nghĩa từng semaphore: `mutex = 1` (khóa bảo vệ buffer), `empty = n` (đếm ô trống), `full = 0` (đếm ô có dữ liệu).',
          'Luôn gọi `wait(empty/full)` TRƯỚC `wait(mutex)` — nếu đảo ngược sẽ xảy ra deadlock khi buffer đầy/rỗng.',
        ],
        example: {
          prompt: 'So sánh luồng Producer và Consumer với buffer kích thước n:',
          table: {
            headers: ['Tiến trình', 'Bước 1 (chờ tài nguyên)', 'Bước 2 (vào găng)', 'Bước 3 (thoát găng)', 'Bước 4 (báo bên kia)'],
            rows: [
              ['Producer', 'wait(empty)', 'wait(mutex) → ghi', 'signal(mutex)', 'signal(full)'],
              ['Consumer', 'wait(full)', 'wait(mutex) → đọc', 'signal(mutex)', 'signal(empty)'],
            ],
          },
          steps: [
            'Ban đầu buffer rỗng: `empty = n`, `full = 0`, `mutex = 1` (không bao giờ khởi tạo `mutex = 0`).',
            'Sau khi Producer thêm 1 phần tử, gọi `signal(full)` để đánh thức Consumer đang chờ dữ liệu.',
          ],
          answer: 'empty = n · full = 0 · mutex = 1 · Producer gọi signal(full)',
        },
      },
    ],
    pitfalls: [
      'Đảo ngược thứ tự `wait(mutex)` và `wait(empty)` trong Bounded-Buffer sẽ gây deadlock.',
      'Nhầm `signal(S)` của Semaphore (luôn tăng S) với `x.signal()` của Monitor (chỉ đánh thức 1 tiến trình đang chờ trên x, nếu không ai chờ thì bỏ qua).',
      'Giải pháp chỉ dùng 1 biến `turn` vi phạm điều kiện Progress.',
    ],
  },

  'io-systems': {
    overview: 'Bài mở rộng, chỉ có lý thuyết. Chọn từng tab bên dưới để so sánh nhanh 3 nhóm kiến thức trọng yếu nhất của hệ vào/ra.',
    glossary: [
      { term: 'Polling', desc: 'CPU liên tục hỏi vòng bit trạng thái của thiết bị I/O xem đã xong chưa (chờ bận, lãng phí CPU).' },
      { term: 'Interrupt & ISR', desc: 'Ngắt phần cứng — thiết bị báo tín hiệu khi xong để CPU tạm dừng việc hiện tại và chạy trình phục vụ ngắt (ISR).' },
      { term: 'DMA', desc: 'Direct Memory Access — bộ điều khiển truyền thẳng khối dữ liệu lớn giữa thiết bị và RAM không qua CPU ở từng byte.' },
      { term: 'Block / Character device', desc: 'Thiết bị khối (ổ đĩa: truyền theo khối, hỗ trợ seek) vs thiết bị ký tự (bàn phím/chuột: dòng byte tuần tự get/put).' },
      { term: 'Blocking / Non-blocking / Async', desc: 'Treo tiến trình chờ xong / Trả ngay dữ liệu sẵn có / Tiếp tục chạy và nhận thông báo sau khi I/O hoàn tất.' },
      { term: 'Buffering / Caching / Spooling', desc: 'Đệm bù chênh lệch tốc độ / Bản sao tăng tốc đọc lại / Hàng đợi cho thiết bị độc quyền (như máy in).' },
      { term: 'STREAMS', desc: 'Kênh truyền song công toàn phần (full-duplex) trong UNIX nối tiến trình người dùng với driver thiết bị qua các module trung gian.' },
    ],
    concepts: [
      {
        title: 'Phần cứng I/O: Polling, Interrupt và DMA',
        points: [
          'Polling (busy-waiting): CPU liên tục kiểm tra bit trạng thái thiết bị — lãng phí CPU nếu thiết bị chậm.',
          'Interrupt (ngắt): bộ điều khiển thiết bị phát tín hiệu ngắt khi xong; CPU lưu trạng thái, tra bảng vector ngắt để gọi ISR rồi quay lại công việc cũ.',
          'DMA (Direct Memory Access): bộ điều khiển DMA truyền thẳng từng khối dữ liệu lớn giữa thiết bị và RAM không qua CPU ở từng byte; chỉ ngắt CPU 1 lần khi truyền xong cả khối.',
        ],
      },
      {
        title: 'Giao diện ứng dụng và dịch vụ I/O của nhân',
        points: [
          'Thiết bị block (ổ cứng): truyền theo khối cố định, hỗ trợ đọc/ghi/seek ngẫu nhiên. Thiết bị character (bàn phím, chuột): truyền dòng ký tự get/put. Thiết bị mạng dùng socket.',
          'Blocking I/O: tiến trình treo tới khi I/O xong. Non-blocking I/O: trả về ngay dữ liệu sẵn có. Asynchronous I/O: tiến trình chạy tiếp và nhận thông báo khi I/O hoàn tất.',
          'Buffering: xử lý chênh lệch tốc độ/kích thước truyền. Caching: giữ bản sao dữ liệu ở tầng nhanh hơn. Spooling: xếp hàng cho thiết bị độc quyền (máy in).',
        ],
      },
    ],
    formulas: [],
    walkthroughs: [
      {
        id: 'io-dma',
        tab: 'Polling · Interrupt · DMA',
        title: 'Ví dụ 1 · Khi nào dùng Polling, Interrupt hay DMA?',
        method: [
          'Nhìn kích thước dữ liệu truyền và tốc độ thiết bị để chọn cơ chế đúng.',
        ],
        example: {
          prompt: 'So sánh thực tế trên cùng 1 tác vụ đọc 64 KB dữ liệu từ ổ cứng vào RAM:',
          table: {
            headers: ['Cơ chế', 'Vai trò CPU', 'Số lần ngắt / xử lý', 'Phù hợp nhất'],
            rows: [
              ['Polling', 'Quay vòng kiểm tra từng byte', 'Không ngắt nhưng CPU bận 100%', 'Thiết bị cực nhanh, thời gian chờ ngắn'],
              ['Interrupt', 'Sao chép từng byte/từ khi có ngắt', 'Hàng nghìn ngắt cho 64 KB', 'Bàn phím, chuột, dữ liệu nhỏ rời rạc'],
              ['DMA', 'Chỉ cấu hình địa chỉ & số byte ban đầu', 'Đúng 1 ngắt khi truyền xong cả 64 KB', 'Ổ đĩa, card mạng, truyền khối lớn'],
            ],
          },
          steps: [
            'DMA thực hiện theo trình tự: Driver nạp địa chỉ đệm + số byte vào bộ điều khiển DMA → DMA truyền trực tiếp từ đĩa vào RAM qua bus → xong cả khối mới phát 1 ngắt báo CPU.',
          ],
          answer: 'Truyền khối lớn dùng DMA (1 ngắt/khối); dữ liệu nhỏ rời rạc dùng Interrupt',
        },
      },
      {
        id: 'io-modes',
        tab: 'Blocking · Async · Buffer/Cache',
        title: 'Ví dụ 2 · Phân biệt nhanh Blocking / Non-blocking / Async và Buffer / Cache / Spool',
        method: [
          'Gắn mỗi thuật ngữ với đúng 1 hình ảnh thực tế để không bao giờ nhầm trong câu nhiều đáp án.',
        ],
        example: {
          prompt: 'Phân biệt các cặp khái niệm hay bị nhầm trong bảng sau:',
          table: {
            headers: ['Cơ chế', 'Đặc điểm phân biệt cốt lõi', 'Ví dụ điển hình'],
            rows: [
              ['Blocking vs Async', 'Blocking treo tiến trình tới khi xong; Async cho tiến trình chạy tiếp và báo lại khi hoàn tất', 'read() thường vs I/O mạng bất đồng bộ'],
              ['Buffering', 'Vùng nhớ tạm có thể giữ BẢN DUY NHẤT dữ liệu đang truyền để bù chênh lệch tốc độ', 'Bộ đệm ghi từ mạng ra đĩa'],
              ['Caching', 'Luôn là BẢN SAO ở bộ nhớ nhanh hơn để tăng tốc truy cập lặp lại', 'Page cache trong RAM của khối đĩa'],
              ['Spooling', 'Xếp hàng dữ liệu cho thiết bị không thể chia sẻ đồng thời', 'Hàng đợi lệnh in (print spooler)'],
            ],
          },
          steps: [
            'Câu bẫy thường gặp: "Buffer luôn là bản sao của dữ liệu trên đĩa" ⇒ SAI, đó là định nghĩa của Cache.',
          ],
          answer: 'Buffer = đệm truyền · Cache = bản sao nhanh · Spool = xếp hàng thiết bị độc quyền',
        },
      },
    ],
    pitfalls: [
      'Nhầm Buffering với Caching: buffer có thể giữ bản dữ liệu duy nhất đang trên đường truyền; cache luôn là bản sao tốc độ cao của dữ liệu gốc ở tầng chậm hơn.',
      'Nhầm Spooling với Caching: spooling dùng để xếp hàng dùng chung cho thiết bị độc quyền như máy in.',
    ],
  },

  intro: {
    overview: 'Bài mở rộng, chỉ có lý thuyết. Chọn từng tab để đối chiếu nhanh kiến trúc nhân và cơ chế Dual-mode / System Call.',
    glossary: [
      { term: 'Kernel (Nhân HĐH)', desc: 'Phần cốt lõi của HĐH luôn thường trú trong bộ nhớ, trực tiếp quản lý phần cứng và đặc quyền hệ thống.' },
      { term: 'Shell / CLI / GUI', desc: 'Giao diện tương tác với người dùng (dòng lệnh hoặc đồ họa) — là chương trình chạy ngoài nhân, không phải kernel.' },
      { term: 'Dual-mode (User / Kernel)', desc: 'Hai chế độ chạy của CPU: User mode bị giới hạn lệnh đặc quyền để bảo vệ hệ thống; Kernel mode toàn quyền phần cứng.' },
      { term: 'System Call & API', desc: 'System call là cổng vào dịch vụ của nhân; ứng dụng thường gọi API thư viện (vd printf) rồi thư viện gọi system call (vd write).' },
      { term: 'Monolithic / Microkernel / Hybrid', desc: 'Nhân nguyên khối (nhanh, chặt) / Vi nhân (nhỏ gọn, dịch vụ chạy ở user space) / Nhân lai (kết hợp cả hai).' },
      { term: 'Hard vs Soft Real-Time', desc: 'Thời gian thực cứng tuyệt đối không được trễ hạn; thời gian thực mềm ưu tiên đáp ứng nhanh nhưng chấp nhận độ trễ nhỏ.' },
    ],
    concepts: [
      {
        title: 'Vai trò HĐH và phân loại hệ thống',
        points: [
          'Máy tính thuần túy (bare hardware) chỉ hiểu trực tiếp mã nhị phân (0/1) và thực hiện lệnh cơ bản; HĐH làm trung gian quản lý tài nguyên (CPU, RAM, đĩa, I/O) và tạo môi trường tiện dụng.',
          'Đa chương trình giữ nhiều tiến trình trong RAM để giảm thời gian CPU rỗi khi chờ I/O; chia sẻ thời gian (time sharing) chuyển đổi CPU nhanh tạo tương tác; đa xử lý chạy song song thật trên nhiều lõi/CPU.',
          'Hard real-time tuyệt đối không cho phép trễ hạn; Windows thuộc đa chương trình/đa dụng; macOS thuộc đa dụng; Ubuntu thuộc đa người dùng/đa nhiệm/đa dụng.',
        ],
      },
      {
        title: 'Cấu trúc nhân và System Call',
        points: [
          'Monolithic (nguyên khối): nhanh nhưng phụ thuộc chặt. Layered (phân lớp): dễ gỡ lỗi nhưng thêm chi phí đi qua các lớp. Microkernel (vi nhân): chuyển nhiều dịch vụ ra user space, cách ly tốt nhưng tốn chi phí truyền thông điệp. Hybrid: kết hợp nhiều hướng (Linux: monolithic + loadable modules; macOS: Mach + BSD).',
          'Dual-mode (User mode & Kernel mode): tách đặc quyền để bảo vệ hệ thống. Ứng dụng gọi API thư viện → giao diện system call chuyển vào kernel mode thực hiện dịch vụ.',
        ],
      },
    ],
    formulas: [],
    walkthroughs: [
      {
        id: 'intro-kernel',
        tab: 'So sánh kiến trúc nhân',
        title: 'Ví dụ 1 · Phân biệt 4 kiến trúc nhân HĐH',
        method: [
          'So sánh theo 2 trục: tốc độ giao tiếp nội bộ và khả năng mở rộng / cô lập lỗi.',
        ],
        example: {
          prompt: 'Bảng đối chiếu nhanh các kiến trúc nhân thường hỏi trong trắc nghiệm:',
          table: {
            headers: ['Kiến trúc', 'Ưu điểm chính', 'Nhược điểm chính', 'Ví dụ'],
            rows: [
              ['Monolithic', 'Giao tiếp trực tiếp trong nhân rất nhanh', 'Phụ thuộc chặt, sửa một chỗ ảnh hưởng rộng', 'UNIX gốc, Linux (kèm module)'],
              ['Layered', 'Tổ chức rõ ràng, dễ gỡ lỗi theo từng lớp', 'Khó phân định lớp, tốn chi phí đi qua nhiều lớp', '—'],
              ['Microkernel', 'Nhân gọn, dễ mở rộng, cô lập lỗi tốt', 'Tăng chi phí truyền thông điệp user ↔ kernel', 'Mach'],
              ['Hybrid', 'Cân bằng hiệu năng và tính mô-đun', 'Cấu trúc tổng thể phức tạp hơn', 'macOS (Mach+BSD), Windows'],
            ],
          },
          steps: [
            'Nhớ mẹo: Shell / GUI là chương trình giao diện người dùng (user space), KHÔNG đồng nhất với kernel.',
          ],
          answer: 'Nhanh nhất: Monolithic · Cô lập tốt nhất: Microkernel · Linux: Monolithic + module',
        },
      },
      {
        id: 'intro-syscall',
        tab: 'API & System Call',
        title: 'Ví dụ 2 · Đường đi từ lệnh C `printf()` tới nhân HĐH',
        method: [
          'Phân biệt rõ: Ứng dụng (User mode) → Thư viện API (`libc`) → System call interface (chuyển sang Kernel mode qua trap) → Hàm dịch vụ nhân → Trả kết quả về User mode.',
        ],
        example: {
          prompt: 'Khi chương trình C gọi `printf("Hello")`, quá trình thực thi đi qua những tầng nào?',
          steps: [
            '1. Ứng dụng ở User mode gọi hàm thư viện chuẩn `printf()` (đây là API, chưa phải system call).',
            '2. Thư viện chuẩn chuẩn bị tham số và gọi system call `write()` kèm số hiệu lời gọi hệ thống.',
            '3. CPU chuyển chế độ sang Kernel mode, tra bảng system call để thực hiện thao tác ghi ra thiết bị.',
            '4. Nhân trả kết quả và chuyển CPU trở lại User mode.',
          ],
          answer: 'printf() (API) → write() (System call) → Kernel mode → trả về User mode',
        },
      },
    ],
    pitfalls: [
      'Nhầm Shell/GUI với Kernel: shell là chương trình giao diện người dùng, không phải nhân HĐH.',
      'Nhầm tốc độ trung bình nhanh với Hard Real-Time.',
    ],
  },

  process: {
    overview: 'Bài mở rộng, chỉ có lý thuyết. Chọn từng tab để xem sơ đồ 5 trạng thái tiến trình và vai trò PCB / fork / exec / wait.',
    glossary: [
      { term: 'Program vs Process', desc: 'Program là tệp mã thụ động trên đĩa; Process là chương trình đang được nạp và thực thi chủ động trong bộ nhớ.' },
      { term: 'PCB', desc: 'Process Control Block — cấu trúc dữ liệu trong nhân lưu mọi thông tin quản lý của 1 tiến trình (trạng thái, PC, thanh ghi, bộ nhớ, I/O).' },
      { term: 'Context Switch', desc: 'Lưu trạng thái tiến trình cũ vào PCB và nạp PCB tiến trình mới để chuyển CPU (là chi phí phụ overhead).' },
      { term: 'Text / Data / Heap / Stack', desc: '4 vùng nhớ tiến trình: mã lệnh / biến toàn cục / cấp phát động / biến cục bộ và tham số gọi hàm.' },
      { term: 'fork() / exec() / wait()', desc: 'Các system call UNIX: nhân bản tiến trình con / nạp chương trình mới đè lên / cha chờ con kết thúc.' },
      { term: 'Zombie vs Orphan', desc: 'Zombie = con đã kết thúc nhưng cha chưa gọi wait(); Orphan = cha kết thúc trước khi con chạy xong.' },
    ],
    concepts: [
      {
        title: 'Bố cục bộ nhớ và 5 trạng thái tiến trình',
        points: [
          'Program trên đĩa là thực thể thụ động; Process là chương trình đang thực thi (chủ động). Một chương trình có thể có nhiều tiến trình chạy độc lập.',
          '4 vùng nhớ: Text (mã lệnh), Data (biến toàn cục), Heap (cấp phát động), Stack (biến cục bộ, tham số, địa chỉ trả về).',
          '5 trạng thái: New → Ready → Running → Waiting → Terminated. Lưu ý: khi I/O hoàn tất, tiến trình chuyển từ Waiting về Ready (không nhảy thẳng lên Running).',
        ],
      },
      {
        title: 'PCB, Context Switch và tạo tiến trình',
        points: [
          'PCB (Process Control Block) lưu trạng thái tiến trình, PC, thanh ghi, thông tin lập lịch, bộ nhớ, thống kê và I/O.',
          'Context switch lưu trạng thái tiến trình cũ vào PCB và nạp PCB tiến trình mới — hoàn toàn là chi phí phụ (overhead).',
          'UNIX/Linux: `fork()` nhân bản tiến trình con (trả 0 ở con, PID con ở cha), `exec()` thay thế mã chương trình, `wait()` chờ con kết thúc; con xong mà cha chưa `wait()` gọi là zombie; cha kết thúc trước con gọi là orphan.',
        ],
      },
    ],
    formulas: [],
    walkthroughs: [
      {
        id: 'proc-states',
        tab: '5 trạng thái tiến trình',
        title: 'Ví dụ 1 · Lần theo các bước chuyển trạng thái hợp lệ và bất hợp lệ',
        method: [
          'Chỉ ghi nhớ 6 mũi tên hợp lệ: New→Ready, Ready→Running, Running→Ready (hết quantum/bị ngắt), Running→Waiting (chờ I/O), Waiting→Ready (I/O xong), Running→Terminated.',
        ],
        example: {
          prompt: 'Kiểm tra nhanh 4 bước chuyển trạng thái sau đâu là hợp lệ, đâu là sai:',
          table: {
            headers: ['Chuyển trạng thái', 'Hợp lệ?', 'Lý do'],
            rows: [
              ['Running → Ready', 'Đúng', 'Hết time quantum hoặc bị tiến trình ưu tiên cao hơn ngắt'],
              ['Running → Waiting', 'Đúng', 'Tiến trình yêu cầu I/O hoặc chờ sự kiện'],
              ['Waiting → Ready', 'Đúng', 'I/O hoàn thành, tiến trình quay lại Ready Queue'],
              ['Waiting → Running', 'Sai', 'Không được nhảy thẳng lên CPU, bắt buộc phải qua Ready Queue'],
            ],
          },
          steps: [
            'Bẫy: khi xảy ra context switch, tiến trình cũ có thể về Ready (nếu bị thu hồi CPU) hoặc Waiting (nếu chờ I/O) — KHÔNG phải lúc nào cũng vào Waiting.',
          ],
          answer: 'I/O xong luôn chuyển Waiting → Ready (không bao giờ Waiting → Running)',
        },
      },
      {
        id: 'proc-mem',
        tab: 'Bộ nhớ & Zombie/Orphan',
        title: 'Ví dụ 2 · Phân vùng bộ nhớ tiến trình & phân biệt Zombie với Orphan',
        method: [
          'Gán đúng 4 phân vùng: mã nguồn biên dịch → Text; biến toàn cục → Data; `malloc`/`new` → Heap; biến cục bộ & gọi hàm → Stack.',
        ],
        example: {
          prompt: 'Phân biệt nhanh 2 trạng thái tiến trình con sau `fork()`:',
          steps: [
            'Zombie: Tiến trình CON đã kết thúc (`exit`) nhưng tiến trình CHA vẫn chưa gọi `wait()` để thu dọn trạng thái kết thúc trong bảng tiến trình.',
            'Orphan: Tiến trình CHA đã kết thúc trước khi tiến trình CON kết thúc (tiến trình con được `init`/`systemd` nhận nuôi).',
            'Lưu ý PCB: cấu trúc PCB khác nhau giữa các hệ điều hành (Windows, Linux, macOS không dùng chung một cấu trúc PCB giống hệt nhau).',
          ],
          answer: 'Zombie = con xong, cha chưa wait() · Orphan = cha xong trước con',
        },
      },
    ],
    pitfalls: [
      'Nhầm chuyển trạng thái Waiting → Running: sau khi I/O xong tiến trình luôn về Ready Queue trước.',
      'Nhầm zombie (đã kết thúc nhưng cha chưa wait) với orphan (cha kết thúc trước con).',
    ],
  },

  ipc: {
    overview: 'Bài mở rộng, chỉ có lý thuyết. Đối chiếu nhanh hai mô hình Shared Memory và Message Passing cùng các kênh giao tiếp phổ biến.',
    glossary: [
      { term: 'IPC', desc: 'Inter-Process Communication — các cơ chế giúp tiến trình trao đổi dữ liệu và đồng bộ hoạt động với nhau.' },
      { term: 'Shared Memory', desc: 'Hai tiến trình ánh xạ chung một vùng RAM; tốc độ truyền rất nhanh nhưng lập trình viên phải tự lo đồng bộ.' },
      { term: 'Message Passing', desc: 'Giao tiếp qua lời gọi send/receive do nhân chuyển tiếp; an toàn, chạy được qua mạng nhưng chậm hơn do đi qua kernel.' },
      { term: 'Mailbox / Port', desc: 'Hộp thư trung gian trong giao tiếp gián tiếp (Indirect communication) để gửi và nhận thông điệp.' },
      { term: 'Rendezvous', desc: 'Điểm gặp gỡ đồng bộ khi cả thao tác send lẫn receive đều ở chế độ chặn (blocking).' },
      { term: 'Pipe / FIFO / Socket / RPC', desc: 'Ống dẫn cha–con / Ống dẫn đặt tên cùng máy / Điểm cuối giao tiếp mạng / Gọi thủ tục từ xa qua mạng.' },
    ],
    concepts: [
      {
        title: 'Shared Memory vs Message Passing',
        points: [
          'Shared Memory (bộ nhớ chia sẻ): hai tiến trình dùng chung một vùng nhớ. Nhanh hơn sau khi thiết lập (tốc độ bộ nhớ, chỉ gọi system call lúc tạo vùng nhớ), nhưng lập trình viên phải tự đồng bộ truy cập.',
          'Message Passing (truyền thông điệp): trao đổi qua send/receive do nhân quản lý. Dễ cài đặt cho dữ liệu nhỏ và hệ phân tán, không lo xung đột bộ nhớ, nhưng chậm hơn do đi qua system call của nhân.',
        ],
      },
      {
        title: 'Truyền thông trực tiếp/gián tiếp và đồng bộ/bất đồng bộ',
        points: [
          'Direct: chỉ đích danh tiến trình nhận/gửi. Indirect: thông qua mailbox / port.',
          'Blocking send + Blocking receive gọi là Rendezvous (gặp gỡ đồng bộ). Non-blocking cho phép tiến trình tiếp tục chạy ngay.',
          'Ordinary pipe chỉ cho tiến trình có quan hệ cha–con; Named pipe (FIFO) dùng được giữa tiến trình bất kỳ trên cùng máy; Socket cho giao tiếp qua mạng.',
        ],
      },
    ],
    formulas: [],
    walkthroughs: [
      {
        id: 'ipc-compare',
        tab: 'Shared Memory vs Message Passing',
        title: 'Ví dụ 1 · So sánh 2 mô hình IPC cốt lõi',
        method: [
          'Dùng bảng đối chiếu 4 tiêu chí để trả lời nhanh mọi câu "Phát biểu nào ĐÚNG/SAI về IPC".',
        ],
        example: {
          prompt: 'Shared Memory và Message Passing khác nhau thế nào ở từng tiêu chí?',
          table: {
            headers: ['Tiêu chí', 'Shared Memory', 'Message Passing'],
            rows: [
              ['Tốc độ truyền dữ liệu lớn', 'Nhanh hơn (truy cập RAM trực tiếp)', 'Chậm hơn (mỗi send/receive qua kernel)'],
              ['Đồng bộ truy cập', 'Lập trình viên phải tự đồng bộ', 'Do nhân HĐH xử lý, ít xung đột'],
              ['Phạm vi hoạt động', 'Cùng máy (dùng chung RAM)', 'Cùng máy hoặc qua mạng (hệ phân tán)'],
              ['Biến chia sẻ', 'Bắt buộc có vùng nhớ chia sẻ', 'Không cần biến chia sẻ giữa tiến trình'],
            ],
          },
          steps: [
            'Phát biểu "Message passing luôn nhanh hơn Shared memory" là SAI vì Message passing chịu chi phí system call qua nhân cho mỗi thông điệp.',
            'Nhớ thêm: IPC dùng để truyền dữ liệu, đồng bộ hóa và xử lý miền găng — KHÔNG dùng để quản lý bộ nhớ toàn hệ thống.',
          ],
          answer: 'Shared memory nhanh hơn với dữ liệu lớn · Message passing chạy được qua mạng',
        },
      },
    ],
    pitfalls: [
      'Nhầm giữa tốc độ của Shared Memory (nhanh, chỉ cần kernel lúc thiết lập) với Message Passing (mọi thao tác gửi/nhận đều qua kernel).',
    ],
  },
};
