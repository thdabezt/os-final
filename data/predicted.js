import { bi } from '../solvers.js';

export const PREDICTED = [
  {
    topic: 'sync',
    points: bi('ba điều kiện của vùng găng, Peterson, giá trị khởi tạo semaphore, readers-writers', 'the three critical section conditions, Peterson, initial semaphore values, readers-writers'),
    theory: [['unv-85'], ['unv-84'], ['sync-x8'], ['sync-q10-1'], ['sync-q11-2'], ['sync-x9'], ['sync-x10'], ['sync-x11', 'sync-q11-5'], ['sync-x12']],
    calc: [],
  },
  {
    topic: 'deadlocks',
    points: bi('bốn điều kiện cần, đọc đồ thị cấp phát, ngăn chặn và tránh, Banker', 'the four conditions, reading a resource graph, prevention and avoidance, Banker'),
    theory: [['dl-05'], ['dl-x13'], ['unv-18'], ['unv-63'], ['dl-x15'], ['dl-x14'], ['dl-x2'], ['unv-20'], ['dl-06'], ['unv-16']],
    calc: [['dl-q12-1', 'dl-q12-2', 'dl-q12-3'], ['ex-dl-rag'], ['ex-dl-slide-banker'], ['ex-dl-4-5', 'ex-dl-6', 'ex-dl-7-8']],
  },
  {
    topic: 'main-memory',
    points: bi('first-fit, best-fit, worst-fit, MFT và MVT, phân đoạn, ba kiểu bảng trang', 'first-fit, best-fit, worst-fit, MFT and MVT, segmentation, three kinds of page table'),
    theory: [['mem-x15'], ['mem-x16'], ['mem-x7'], ['mem-x17'], ['mem-x6'], ['mem-x18'], ['mem-x19'], ['mem-x11'], ['mem-x12'], ['mem-x20'], ['mem-x13']],
    calc: [['ex-mem-4'], ['ex-mem-5'], ['ex-mem-6-7'], ['ex-mem-15-17']],
  },
  {
    topic: 'virtual-memory',
    points: bi('copy-on-write, FIFO và Belady, LRU, Second-Chance, thrashing, working-set', 'copy-on-write, FIFO and Belady, LRU, Second-Chance, thrashing, working set'),
    theory: [['vm-03'], ['vm-02'], ['vm-x14'], ['vm-08'], ['vm-x5'], ['vm-x7'], ['vm-04'], ['vm-x15'], ['vm-x16'], ['vm-05']],
    calc: [['ex-vm-q3-4'], ['ex-vm-q5'], ['ex-vm-q6'], ['ex-vm-q17-clock'], ['ex-vm-q7-8', 'ex-vm-q9-10']],
  },
  {
    topic: 'file-system',
    points: bi('cách truy cập tệp, cấu trúc thư mục, cấp phát liên tục, liên kết, chỉ số', 'file access methods, directory structures, contiguous, linked and indexed allocation'),
    theory: [['fs-x3'], ['fs-x14'], ['fs-x5'], ['fs-x15'], ['fs-x16'], ['fs-x17'], ['fs-05'], ['fs-x11', 'unv-21', 'unv-45'], ['unv-68'], ['fs-x12']],
    calc: [['ex-fs-fat'], ['ex-fs-inode']],
  },
  {
    topic: 'storage-system',
    points: bi('lập lịch đĩa SSTF, C-SCAN, C-LOOK', 'disk scheduling with SSTF, C-SCAN, C-LOOK'),
    theory: [['st-q18-1'], ['st-x11'], ['st-q18-4'], ['st-x4'], ['st-x10'], ['st-03']],
    calc: [['ex-st-slide-set'], ['ex-st-q18-clook']],
  },
  {
    topic: 'io-systems',
    points: bi('DMA, spooling và buffering', 'DMA, spooling and buffering'),
    theory: [['io-01', 'unv-76'], ['io-x7'], ['io-04'], ['unv-36']],
    calc: [],
  },
];

export const predictedGroups = part => PREDICTED.flatMap(x => x[part]);
