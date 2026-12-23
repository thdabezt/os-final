import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseNumber,
  numericCorrect,
  textCorrect,
  solveAmdahl,
  scheduleCPU,
  solveBanker,
  solveBankerRequest,
  solveWaitForGraph,
  findRagCycle,
  solveRag,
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
  generatePracticeExercise,
} from '../solvers.js';
import { QUESTIONS, RAG_GRAPHS } from '../data/questions.js';

test('Amdahl calculations', () => {
  assert.ok(numericCorrect(solveAmdahl({ serial: 0.25, cores: 2 }).speedup, 1.6, 0.001));
  assert.ok(numericCorrect(solveAmdahl({ serial: 0.2, cores: Infinity }).speedup, 5, 0.001));
  const q9 = solveAmdahl({ serial: 0.05, cores: 20 });
  assert.ok(Math.abs(q9.speedup - 10.2564) < 0.001);
});

test('Scheduling table A: all 18 averages match the answer key', () => {
  const tableA = [
    { id: 'P1', arrival: 0, burst: 7, priority: 3 },
    { id: 'P2', arrival: 1, burst: 4, priority: 2 },
    { id: 'P3', arrival: 2, burst: 8, priority: 4 },
    { id: 'P4', arrival: 4, burst: 3, priority: 1 },
    { id: 'P5', arrival: 5, burst: 6, priority: 3 },
    { id: 'P6', arrival: 8, burst: 2, priority: 2 },
    { id: 'P7', arrival: 9, burst: 5, priority: 1 },
    { id: 'P8', arrival: 12, burst: 4, priority: 4 },
  ];
  const expected = [
    [{ algorithm: 'fcfs' }, [13.875, 13.875, 18.75]],
    [{ algorithm: 'sjf' }, [10, 10, 14.875]],
    [{ algorithm: 'srtf' }, [9, 6.75, 13.875]],
    [{ algorithm: 'priority-preemptive', priorityOrder: 'lower' }, [10.75, 8, 15.625]],
    [{ algorithm: 'priority', priorityOrder: 'lower' }, [11.625, 11.625, 16.5]],
    [{ algorithm: 'rr', quantum: 4, rrBoundary: 'requeue-first' }, [16.25, 10.25, 21.125]],
  ];
  for (const [opts, [awt, art, atat]] of expected) {
    const res = scheduleCPU(tableA, opts);
    assert.ok(Math.abs(res.averages.waiting - awt) < 1e-6, `${opts.algorithm} AWT`);
    assert.ok(Math.abs(res.averages.response - art) < 1e-6, `${opts.algorithm} ART`);
    assert.ok(Math.abs(res.averages.turnaround - atat) < 1e-6, `${opts.algorithm} ATAT`);
  }
});

test('Banker and Wait-for Graph match exact answers', () => {
  const b4 = solveBanker({ allocation: [[7], [3], [6]], max: [[12], [6], [9]], available: [4] });
  assert.equal(b4.safe, true);

  const b5 = solveBankerRequest({ allocation: [[7], [3], [6]], max: [[12], [6], [9]], available: [4], processIndex: 2, request: [2] });
  assert.equal(b5.granted, true);

  const b6 = solveBanker({ allocation: [[5], [2], [7]], max: [[10], [4], [9]], available: [1] });
  assert.equal(b6.safe, false);

  const b7 = solveBanker({ allocation: [[2], [1], [0]], max: [[5], [5], [5]], available: [3] });
  assert.equal(b7.safe, true);

  const b8 = solveBankerRequest({ allocation: [[2], [1], [0]], max: [[5], [5], [5]], available: [3], processIndex: 2, request: [3] });
  assert.equal(b8.granted, false);

  const b9 = solveWaitForGraph({
    holds: { P1: ['R1'], P2: ['R2'], P3: ['R3'], P4: ['R4'] },
    requests: { P1: ['R2'], P2: ['R3'], P3: ['R1'], P4: ['R2'] },
  });
  assert.equal(b9.hasDeadlock, true);
  assert.deepEqual(b9.cycleProcesses, ['P1', 'P2', 'P3']);

  const threeResources = solveBankerRequest({
    allocation: [[0, 1, 0], [2, 0, 0], [3, 0, 2], [2, 1, 1], [0, 0, 2]],
    max: [[7, 5, 3], [3, 2, 2], [9, 0, 2], [2, 2, 2], [4, 3, 3]],
    available: [3, 3, 2],
    processIndex: 1,
    request: [1, 0, 2],
  });
  assert.equal(threeResources.granted, true);
});

test('Drawn RAGs match the questions: cycle, held instances, verdict', () => {
  const cycles = {
    a: ['P1', 'R2', 'P2', 'R1'],
    b: ['P1', 'R2', 'P2', 'R3', 'P3', 'R1'],
    c: ['P1', 'R3', 'P2', 'R1', 'P3', 'R2'],
  };
  const questionIds = { a: 'dl-q12-1', b: 'dl-q12-2', c: 'dl-q12-3' };
  for (const [id, graph] of Object.entries(RAG_GRAPHS)) {
    assert.deepEqual(findRagCycle(graph), cycles[id], id);
    const question = QUESTIONS.find(q => q.id === questionIds[id]);
    assert.equal(question.visual.data[0], graph, id);
    assert.ok(question.options[question.answer].startsWith(graph.result), id);
    for (const [r, n] of Object.entries(graph.instances)) {
      assert.ok(graph.holds.filter(([, held]) => held === r).length <= n, `${id} ${r}`);
    }
    for (const node of [...graph.holds, ...graph.requests].flat()) assert.ok(graph.at[node], `${id} ${node}`);
  }
  assert.deepEqual(findRagCycle({ holds: [['P1', 'R1']], requests: [['P2', 'R1']] }), []);
});

test('Full RAG analysis agrees with the graph questions', () => {
  const summary = id => {
    const { verdict, deadlocked } = solveRag(RAG_GRAPHS[id]);
    return [verdict, deadlocked.join()];
  };
  assert.deepEqual(summary('a'), ['possible', '']);
  assert.deepEqual(summary('b'), ['certain', 'P1,P2,P3']);
  assert.deepEqual(summary('c'), ['possible', '']);
});

test('Generated RAG problems cover every verdict and stay consistent', () => {
  const seen = new Set();
  let banker = 0;
  for (let seed = 0; seed < 400; seed++) {
    const ex = generatePracticeExercise('deadlocks', seed);
    if (ex.visual.kind === 'banker') { banker += 1; continue; }
    const [graph] = ex.visual.data;
    const [cycle, rule, full] = ex.fields.map(f => f.answer);
    seen.add(`${rule}/${full}`);
    assert.equal(cycle === 'Khong', rule === 'Khong the', `seed ${seed}`);
    if (rule === 'Chac chan') assert.equal(full, 'Co', `seed ${seed}`);
    if (rule === 'Khong the') assert.equal(full, 'Khong', `seed ${seed}`);
    for (const f of ex.fields) assert.ok(textCorrect(f.answer, f.accepted), `seed ${seed} ${f.key}`);
    for (const [r, n] of Object.entries(graph.instances)) assert.ok(graph.holds.filter(([, held]) => held === r).length <= n, `seed ${seed} ${r}`);
    const spots = Object.values(graph.at).map(String);
    assert.equal(new Set(spots).size, spots.length, `seed ${seed} nodes overlap`);
  }
  assert.deepEqual([...seen].sort(), ['Chac chan/Co', 'Co the/Co', 'Co the/Khong', 'Khong the/Khong']);
  assert.ok(banker > 100, 'Banker problems still appear');
});

test('Generated SCAN and C-SCAN problems really reach the edge', () => {
  for (let seed = 0; seed < 300; seed++) {
    const ex = generatePracticeExercise('storage-system', seed);
    if (/^C?-?SCAN$/.test(ex.visual.data.algorithm)) assert.ok(ex.visual.data.order.some(c => c === 0 || c === 199), `seed ${seed}`);
  }
});

test('Main memory: all 17 exercises verified', () => {
  assert.equal(solveBaseLimit(4000, 1000, 650).physical, 4650);
  assert.equal(solveBaseLimit(12000, 5000, 6000).physical, -1);
  const fit = solveAllocationFit([10, 18, 4, 20, 12], 12);
  assert.equal(fit.firstFit.size, 18);
  assert.equal(fit.bestFit.size, 12);
  assert.equal(fit.worstFit.size, 20);
  assert.equal(solveMFT(16, [11, 15, 18]).totalInternalFrag, 6);

  const bits = solvePagingBits({ ramBytes: 512 * 1024 * 1024, pageBytes: 4096, logicalBits: 32 });
  assert.deepEqual([bits.offsetBits, bits.frameBits, bits.pageBits], [12, 17, 20]);

  const p9 = solvePagingTranslate({ pageSize: 1024, logicalAddress: 4099 });
  assert.equal(p9.page, 4);
  assert.equal(p9.offset, 3);

  const p11 = solvePagingTranslate({ pageSize: 512, logicalAddress: 2 * 512 + 100, pageTable: [5, 2, 7, 10] });
  assert.equal(p11.physical, 3684);

  assert.equal(solveTlbEat({ memAccess: 100, tlbLookup: 10, hitRatio: 0.9 }).eat, 120);
  assert.equal(solveTlbEat({ memAccess: 100, tlbLookup: 10, hitRatio: 0.7 }).eat, 140);
  assert.ok(Math.abs(solveTlbEat({ memAccess: 100, tlbLookup: 10, targetEat: 130 }).requiredHitRatio - 0.8) < 1e-9);

  assert.equal(solveSegmentation([{ base: 2000, limit: 600 }], 0, 700).valid, false);
  assert.equal(solveSegmentation([{ base: 1000, limit: 400 }, { base: 5000, limit: 800 }], 1, 300).physical, 5300);
  assert.equal(solveSegmentation([{ base: 400, limit: 500 }, { base: 1500, limit: 200 }, { base: 2200, limit: 300 }], 2, 100).physical, 2300);
});

test('Virtual memory: all 14 exercises verified', () => {
  const eat = solveVmEat({
    memAccessNs: 100,
    faultOverheadNs: 2000,
    swapInNs: 4_000_000,
    swapOutNs: 6_000_000,
    restartOverheadNs: 3000,
    dirtyProb: 0.25,
    faultRate: 0.0002,
  });
  assert.equal(eat.tAvgFault, 5_505_000);
  assert.ok(Math.abs(eat.eat - 1200.98) < 1e-6);

  assert.equal(solvePageReplacement([2, 3, 4, 5, 2, 3, 6, 2, 3, 4, 5, 6], 3, 'fifo').faults, 9);
  assert.equal(solvePageReplacement([2, 3, 4, 5, 2, 3, 6, 2, 3, 4, 5, 6], 4, 'fifo').faults, 10);
  assert.equal(solvePageReplacement([3, 1, 2, 3, 4, 1, 3, 5, 1, 2, 4, 3], 3, 'lru').faults, 9);
  const opt = solvePageReplacement([2, 1, 3, 2, 4, 1, 5, 2, 3, 4, 1, 5], 3, 'optimal');
  assert.ok(Math.abs(opt.faultRatePct - 58.3333) < 0.01);

  const ws1 = solveWorkingSet([1, 2, 1, 3, 2, 4, 4, 2, 5, 4, 5, 6], 4, 3);
  assert.equal(ws1.maxWss, 4);
  assert.deepEqual(ws1.exceedTimes, [6]);

  const ws2 = solveMultiWorkingSet([
    { id: 'P1', refs: [1, 2, 3, 4, 1, 5] },
    { id: 'P2', refs: [1, 2, 2, 3, 4, 3] },
    { id: 'P3', refs: [5, 6, 5, 6, 7, 5] },
    { id: 'P4', refs: [1, 1, 2, 2, 1, 2] },
  ], 5, 9);
  assert.equal(ws2.perProcess[0].wss, 5);
  assert.deepEqual(ws2.singleSuspendCandidates, ['P1']);

  const clock = solvePageReplacement([1, 2, 3, 4, 2, 5, 3, 2, 6, 5, 4, 2], 3, 'second-chance');
  assert.equal(clock.faults, 11);
  assert.equal(clock.hits, 1);
  assert.equal(clock.replacements, 8);
  assert.ok(Math.abs(clock.faultRatePct - 91.6667) < 0.01);
});

test('File system: Unix permissions, FAT, inode', () => {
  const perm = solveUnixPerm('761');
  assert.equal(perm.symbolic, 'rwxrw---x');
  assert.equal(perm.binary, '111 110 001');
  assert.equal(solveUnixPerm('rwxr-xr-x').octal, '755');

  const fat = solveFatChain(217, { 217: 618, 618: 339, 339: 'EOF' });
  assert.deepEqual(fat.chain, [217, 618, 339]);

  const inode = solveUnixInode({ blockSize: 4096, pointerSize: 4, direct: 12, single: 1, double: 1, triple: 0 });
  assert.equal(inode.ptrsPerBlock, 1024);
  assert.equal(inode.totalBlocks, 12 + 1024 + 1024 * 1024);
});

test('Disk scheduling exact answers', () => {
  const q18 = [90, 10, 70, 130, 35, 160];
  assert.equal(solveDiskScheduling({ requests: q18, head: 50, algorithm: 'fcfs' }).totalMovement, 460);
  assert.equal(solveDiskScheduling({ requests: q18, head: 50, algorithm: 'scan', direction: 'down' }).totalMovement, 210);
  assert.equal(solveDiskScheduling({ requests: q18, head: 50, algorithm: 'c-look', direction: 'up', countWrap: true }).totalMovement, 285);

  const queueB = [98, 183, 37, 122, 14, 124, 65, 67];
  assert.equal(solveDiskScheduling({ requests: queueB, head: 53, algorithm: 'fcfs' }).totalMovement, 640);
  assert.equal(solveDiskScheduling({ requests: queueB, head: 53, algorithm: 'sstf' }).totalMovement, 236);
  assert.equal(solveDiskScheduling({ requests: queueB, head: 53, algorithm: 'look', direction: 'down' }).totalMovement, 208);
});

test('Three-question clusters: Throughput, Total RT, and requeue-first RR verified', () => {
  const q13 = scheduleCPU([
    { id: 'P1', arrival: 0, burst: 7 },
    { id: 'P2', arrival: 2, burst: 4 },
    { id: 'P3', arrival: 4, burst: 1 },
    { id: 'P4', arrival: 5, burst: 4 },
  ], { algorithm: 'sjf' });
  assert.equal(q13.totals.waiting, 16);
  assert.equal(q13.throughput, 0.25);

  const q19 = scheduleCPU([
    { id: 'P1', arrival: 0, burst: 8, priority: 3 },
    { id: 'P2', arrival: 1, burst: 4, priority: 1 },
    { id: 'P3', arrival: 2, burst: 6, priority: 4 },
    { id: 'P4', arrival: 3, burst: 5, priority: 2 },
    { id: 'P5', arrival: 5, burst: 3, priority: 1 },
    { id: 'P6', arrival: 6, burst: 7, priority: 3 },
    { id: 'P7', arrival: 7, burst: 2, priority: 2 },
  ], { algorithm: 'priority-preemptive', priorityOrder: 'lower' });
  assert.ok(Math.abs(q19.averages.waiting - 9.714) < 0.01);
  assert.equal(q19.totals.response, 54);
  assert.ok(Math.abs(q19.averages.turnaround - 14.714) < 0.01);

  const q28 = scheduleCPU([
    { id: 'P1', arrival: 0, burst: 9 },
    { id: 'P2', arrival: 1, burst: 4 },
    { id: 'P3', arrival: 2, burst: 6 },
    { id: 'P4', arrival: 3, burst: 5 },
    { id: 'P5', arrival: 5, burst: 3 },
    { id: 'P6', arrival: 6, burst: 7 },
    { id: 'P7', arrival: 8, burst: 2 },
  ], { algorithm: 'rr', quantum: 3, rrBoundary: 'requeue-first' });
  assert.ok(Math.abs(q28.averages.waiting - 17.857) < 0.01);
  assert.equal(q28.totals.response, 52);
  assert.equal(q28.averages.turnaround, 23);

  assert.ok(numericCorrect(solveAmdahl({ serial: 0.2, cores: 100 }).speedup, 4.81, 0.01));
  assert.ok(numericCorrect(solveAmdahl({ serial: 0.14, cores: Infinity }).speedup, 7.14, 0.01));
});

test('Parsers and generators work cleanly across all 7 core topics', () => {
  assert.equal(parseNumber('5,505,000', 5505000), 5505000);
  assert.equal(parseNumber('5.505.000', 5505000), 5505000);
  assert.equal(parseNumber('4,650', 4650), 4650);
  assert.equal(parseNumber('1200,98', 1200.98), 1200.98);
  assert.equal(parseNumber('58.33%', 58.33), 58.33);
  assert.equal(textCorrect('p3, p1, p2', ['P1, P2, P3'], { unorderedSet: true }), true);
  for (const id of ['threads', 'scheduling', 'deadlocks', 'main-memory', 'virtual-memory', 'file-system', 'storage-system']) {
    const ex = generatePracticeExercise(id, 42);
    assert.ok(ex.fields.length >= 1, id);
    assert.ok(ex.steps.length >= 1, id);
  }
});
