export function parseNumber(value, expected = null) {
  let text = String(value ?? '').trim().replace(/\s+/g, '').replace(/%$/, '');
  if (!text) return null;
  if (text.includes('/')) {
    const parts = text.split('/');
    if (parts.length !== 2) return null;
    const a = parseNumber(parts[0]);
    const b = parseNumber(parts[1]);
    return a !== null && b !== null && b !== 0 ? a / b : null;
  }
  const dots = (text.match(/\./g) || []).length;
  const commas = (text.match(/,/g) || []).length;
  if (dots > 1 && commas === 0) text = text.replace(/\./g, '');
  else if (commas > 1 && dots === 0) text = text.replace(/,/g, '');
  else if (dots >= 1 && commas >= 1) {
    if (text.lastIndexOf(',') > text.lastIndexOf('.')) text = text.replace(/\./g, '').replace(',', '.');
    else text = text.replace(/,/g, '');
  } else if (commas === 1) {
    const [, right] = text.split(',');
    if (right.length === 3 && expected !== null && Math.abs(expected) >= 1000 && Number.isInteger(expected)) {
      text = text.replace(',', '');
    } else {
      text = text.replace(',', '.');
    }
  } else if (dots === 1) {
    const [, right] = text.split('.');
    if (right.length === 3 && expected !== null && Math.abs(expected) >= 1000 && Number.isInteger(expected)) {
      text = text.replace('.', '');
    }
  }
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(text)) return null;
  const num = Number(text);
  return Number.isFinite(num) ? num : null;
}

export function numericCorrect(input, expected, tolerance = 0.01) {
  const num = parseNumber(input, expected);
  return num !== null && Math.abs(num - expected) <= tolerance + 1e-9;
}

export function textCorrect(input, accepted, { unorderedSet = false } = {}) {
  const norm = s => String(s ?? '').trim().toLowerCase().replace(/\s+/g, '');
  const list = Array.isArray(accepted) ? accepted : [accepted];
  if (unorderedSet) {
    const toSet = s => [...new Set(String(s ?? '').toLowerCase().split(/[\s,;]+/).filter(Boolean))].sort().join(',');
    const got = toSet(input);
    return got !== '' && list.some(a => toSet(a) === got);
  }
  const got = norm(input);
  return got !== '' && list.some(a => norm(a) === got);
}

export function formatNumber(n, maxDecimals = 3) {
  if (!Number.isFinite(n)) return '∞';
  if (Number.isInteger(n)) return String(n);
  return String(Number(n.toFixed(maxDecimals)));
}

export const bi = (vi, en) => ({ vi, en });

export function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function shuffleOptions(q) {
  if (q.fixedOrder || q.options.length === 2) return q;
  const order = shuffle(q.options.map((_, i) => i));
  const answer = q.kind === 'multi' ? q.answer.map(i => order.indexOf(i)).sort((a, b) => a - b) : order.indexOf(q.answer);
  return { ...q, options: order.map(i => q.options[i]), answer };
}

const SCHEDULING_RULES = {
  fcfs: bi('Cùng thời điểm đến thì theo thứ tự trong bảng.', 'Processes that arrive together go in table order.'),
  sjf: bi('Bằng nhau thì chọn tiến trình đến trước, rồi theo thứ tự trong bảng.', 'On a tie, pick the process that arrived first, then table order.'),
  srtf: bi('Chỉ ngắt khi thời gian còn lại của tiến trình mới nhỏ hơn hẳn; bằng nhau thì chọn tiến trình đến trước, rồi theo thứ tự trong bảng.', 'Preempt only when the new process has strictly less time left; on a tie, pick the process that arrived first, then table order.'),
  priority: bi('Bằng nhau thì chọn tiến trình đến trước, rồi theo thứ tự trong bảng.', 'On a tie, pick the process that arrived first, then table order.'),
  'priority-preemptive': bi('Chỉ ngắt khi tiến trình mới ưu tiên cao hơn hẳn; bằng nhau thì chọn tiến trình đến trước, rồi theo thứ tự trong bảng.', 'Preempt only when the new process has strictly higher priority; on a tie, pick the process that arrived first, then table order.'),
  rr: bi('Tiến trình vừa hết quantum xếp lại cuối hàng đợi trước tiến trình đến đúng lúc đó (requeue-first); cùng thời điểm đến thì theo thứ tự trong bảng.', 'A process whose quantum just ended goes back to the end of the queue before a process arriving at that same moment (requeue-first); processes that arrive together go in table order.'),
};

export function schedulingRule(algorithm) {
  return SCHEDULING_RULES[algorithm];
}

export function seededRng(seed) {
  let state = 2166136261;
  for (const ch of String(seed)) state = Math.imul(state ^ ch.codePointAt(0), 16777619) >>> 0;
  return max => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return Math.floor((state / 4294967296) * max);
  };
}

export function solveAmdahl({ serial, cores }) {
  const parallel = Number((1 - serial).toFixed(6));
  const limit = 1 / serial;
  const speedup = cores === Infinity ? limit : 1 / (serial + parallel / cores);
  return {
    serial,
    parallel,
    cores,
    speedup,
    limit,
    steps: [
      bi(`Phần tuần tự S = ${formatNumber(serial, 4)}, phần song song (1 − S) = ${formatNumber(parallel, 4)}.`, `Serial part S = ${formatNumber(serial, 4)}, parallel part (1 − S) = ${formatNumber(parallel, 4)}.`),
      cores === Infinity
        ? bi(`Khi số lõi N → ∞: (1 − S) / N → 0 ⇒ Speedup tối đa = 1 / S = 1 / ${formatNumber(serial, 4)} = ${formatNumber(limit, 3)} lần.`, `As the number of cores N → ∞: (1 − S) / N → 0 ⇒ maximum speedup = 1 / S = 1 / ${formatNumber(serial, 4)} = ${formatNumber(limit, 3)} times.`)
        : bi(`Áp dụng công thức Amdahl: Speedup ≤ 1 / (S + (1 − S) / N) = 1 / (${formatNumber(serial, 4)} + ${formatNumber(parallel, 4)} / ${cores}) = ${formatNumber(speedup, 3)} lần.`, `Amdahl formula: Speedup ≤ 1 / (S + (1 − S) / N) = 1 / (${formatNumber(serial, 4)} + ${formatNumber(parallel, 4)} / ${cores}) = ${formatNumber(speedup, 3)} times.`),
    ],
  };
}

export function scheduleCPU(processes, options = {}) {
  const algorithm = options.algorithm ?? 'fcfs';
  const priorityOrder = options.priorityOrder ?? 'lower';
  const rrBoundary = options.rrBoundary ?? 'requeue-first';
  const quantum = options.quantum ?? 2;
  const jobs = processes.map((p, index) => ({
    id: p.id,
    arrival: p.arrival,
    burst: p.burst,
    priority: p.priority ?? 0,
    index,
    remaining: p.burst,
    start: null,
    completion: null,
  }));
  const arrivals = [...jobs].sort((a, b) => a.arrival - b.arrival || a.index - b.index);
  const segments = [];
  let time = 0;

  const choices = [];
  const append = (id, start, end, ready = []) => {
    if (start === end) return;
    const prev = segments.at(-1);
    const continues = prev?.id === id && prev.end === start;
    if (continues) prev.end = end;
    else segments.push({ id, start, end });
    if (continues && algorithm !== 'rr') choices.at(-1).end = end;
    else choices.push({ id, start, end, ready });
  };

  const run = (job, duration, ready) => {
    if (job.start === null) job.start = time;
    append(job.id, time, time + duration, ready);
    time += duration;
    job.remaining -= duration;
    if (job.remaining === 0) job.completion = time;
  };

  if (algorithm === 'rr') {
    const queue = [];
    let next = 0;
    const enqueue = (includeBoundary = true) => {
      while (next < arrivals.length && (includeBoundary ? arrivals[next].arrival <= time : arrivals[next].arrival < time)) {
        queue.push(arrivals[next++]);
      }
    };
    enqueue();
    while (next < arrivals.length || queue.length > 0) {
      if (queue.length === 0) {
        append('idle', time, arrivals[next].arrival);
        time = arrivals[next].arrival;
        enqueue();
      }
      const ready = queue.map(j => `${j.id} (${j.remaining})`);
      const job = queue.shift();
      run(job, Math.min(quantum, job.remaining), ready);
      enqueue(rrBoundary === 'arrival-first');
      if (job.remaining > 0) queue.push(job);
      if (rrBoundary === 'requeue-first') enqueue();
    }
  } else {
    const preemptive = algorithm === 'srtf' || algorithm === 'priority-preemptive';
    const isPriority = algorithm === 'priority' || algorithm === 'priority-preemptive';
    const primary = job => {
      if (isPriority) return priorityOrder === 'lower' ? job.priority : -job.priority;
      if (algorithm === 'sjf') return job.burst;
      if (algorithm === 'srtf') return job.remaining;
      return job.arrival;
    };
    const compare = (a, b) => primary(a) - primary(b) || a.arrival - b.arrival || a.index - b.index;
    let completed = 0;
    let current = null;
    while (completed < jobs.length) {
      const ready = jobs.filter(j => j.remaining > 0 && j.arrival <= time).sort(compare);
      if (ready.length === 0) {
        const nextArr = Math.min(...jobs.filter(j => j.remaining > 0).map(j => j.arrival));
        append('idle', time, nextArr);
        time = nextArr;
        current = null;
        continue;
      }
      const best = ready[0];
      if (!current || current.remaining === 0 || !preemptive || primary(best) < primary(current)) current = best;
      let duration = current.remaining;
      if (preemptive) {
        const nextArr = arrivals.find(j => j.arrival > time)?.arrival;
        if (nextArr !== undefined) duration = Math.min(duration, nextArr - time);
      }
      run(current, duration, ready.map(j => `${j.id} (${Math.abs(primary(j))})`));
      if (current.remaining === 0) {
        completed += 1;
        current = null;
      }
    }
  }

  const metrics = jobs.map(({ id, arrival, burst, priority, start, completion }) => ({
    id,
    arrival,
    burst,
    priority,
    start,
    completion,
    turnaround: completion - arrival,
    waiting: completion - arrival - burst,
    response: start - arrival,
  }));
  const avg = k => metrics.reduce((s, m) => s + m[k], 0) / metrics.length;
  const total = k => metrics.reduce((s, m) => s + m[k], 0);
  return {
    segments,
    choices,
    metrics,
    averages: { waiting: avg('waiting'), turnaround: avg('turnaround'), response: avg('response') },
    totals: { waiting: total('waiting'), turnaround: total('turnaround'), response: total('response') },
    throughput: time > 0 ? metrics.length / time : 0,
    makespan: time,
  };
}

const SCHEDULING_IDEAS = {
  fcfs: bi('FCFS: tiến trình đến trước chạy trước, chạy tới khi xong. Số trong ngoặc là AT.', 'FCFS: the process that arrived first runs first, until it finishes. The number in brackets is AT.'),
  sjf: bi('SJF: mỗi khi CPU rỗi, trong các tiến trình đã đến chọn BT nhỏ nhất. Số trong ngoặc là BT.', 'SJF: whenever the CPU is free, pick the smallest BT among the processes that have arrived. The number in brackets is BT.'),
  srtf: bi('SRTF: luôn chạy tiến trình đã đến có thời gian còn lại ít nhất. Số trong ngoặc là thời gian còn lại.', 'SRTF: always run the arrived process with the least time left. The number in brackets is the time left.'),
  priority: bi('Priority không ngắt: mỗi khi CPU rỗi, trong các tiến trình đã đến chọn số ưu tiên nhỏ nhất. Số trong ngoặc là số ưu tiên.', 'Non-preemptive Priority: whenever the CPU is free, pick the smallest priority number among the processes that have arrived. The number in brackets is the priority.'),
  'priority-preemptive': bi('Priority có ngắt: luôn chạy tiến trình đã đến có số ưu tiên nhỏ nhất. Số trong ngoặc là số ưu tiên.', 'Preemptive Priority: always run the arrived process with the smallest priority number. The number in brackets is the priority.'),
  rr: bi('Round Robin: lấy tiến trình đầu hàng đợi, chạy tối đa một quantum, chưa xong thì xếp lại cuối hàng đợi. Số trong ngoặc là thời gian còn lại.', 'Round Robin: take the process at the head of the queue, run it for at most one quantum, and if it is not done put it at the end of the queue. The number in brackets is the time left.'),
};

export function explainSchedule(res, algorithm) {
  const gantt = res.segments.map(s => `${s.id} [${s.start}–${s.end}]`).join(' → ');
  const list = algorithm === 'rr' ? bi('hàng đợi', 'queue') : bi('đã đến', 'arrived');
  return [
    SCHEDULING_IDEAS[algorithm],
    ...res.choices.map(s => (s.id === 'idle'
      ? bi(`t = ${s.start}: chưa có tiến trình nào, CPU rỗi tới ${s.end}.`, `t = ${s.start}: no process yet, the CPU is idle until ${s.end}.`)
      : bi(`t = ${s.start}, ${list.vi} ${s.ready.join(', ')}: chạy ${s.id} [${s.start}–${s.end}].`, `t = ${s.start}, ${list.en} ${s.ready.join(', ')}: run ${s.id} [${s.start}–${s.end}].`))),
    bi(`Trình tự Gantt: ${gantt}.`, `Gantt order: ${gantt}.`),
  ];
}

export function explainTimes(res) {
  return [
    bi('Từ Gantt: TAT = CT − AT; WT = TAT − BT; RT = lần đầu được chạy − AT.', 'From the Gantt chart: TAT = CT − AT; WT = TAT − BT; RT = first run − AT.'),
    ...res.metrics.map(m => `${m.id}: TAT = ${m.completion} − ${m.arrival} = ${m.turnaround}; WT = ${m.turnaround} − ${m.burst} = ${m.waiting}; RT = ${m.start} − ${m.arrival} = ${m.response}.`),
  ];
}

export function totalLine(name, res, key) {
  return `${name} = ${res.metrics.map(m => m[key]).join(' + ')} = ${res.totals[key]}.`;
}

export function averageLine(name, res, key) {
  const n = res.metrics.length;
  return `${name} = (${res.metrics.map(m => m[key]).join(' + ')}) / ${n} = ${res.totals[key]}/${n} = ${formatNumber(res.averages[key], 3)}.`;
}

export function solveBanker({ allocation, max, available, processIds, resourceIds }) {
  const n = allocation.length;
  const m = available.length;
  const pIds = processIds ?? Array.from({ length: n }, (_, i) => `P${i}`);
  const rIds = resourceIds ?? Array.from({ length: m }, (_, j) => (m === 1 ? 'R' : String.fromCharCode(65 + j)));
  const need = allocation.map((row, i) => row.map((a, j) => max[i][j] - a));
  const work = [...available];
  const finish = Array(n).fill(false);
  const sequence = [];
  const trace = [];
  const fmtVec = v => (m === 1 ? String(v[0]) : `(${v.join(', ')})`);

  let progressed = true;
  while (progressed) {
    progressed = false;
    for (let i = 0; i < n; i++) {
      if (!finish[i] && need[i].every((needVal, j) => needVal <= work[j])) {
        const before = [...work];
        for (let j = 0; j < m; j++) work[j] += allocation[i][j];
        finish[i] = true;
        sequence.push(pIds[i]);
        trace.push({
          process: pIds[i],
          need: [...need[i]],
          workBefore: before,
          allocation: [...allocation[i]],
          workAfter: [...work],
          text: bi(`Chọn ${pIds[i]} vì Need ${fmtVec(need[i])} ≤ Work ${fmtVec(before)} ⇒ thu hồi Allocation ${fmtVec(allocation[i])}, Work mới = ${fmtVec(work)}.`, `Pick ${pIds[i]} because Need ${fmtVec(need[i])} ≤ Work ${fmtVec(before)} ⇒ take back Allocation ${fmtVec(allocation[i])}, new Work = ${fmtVec(work)}.`),
        });
        progressed = true;
      }
    }
  }
  const safe = finish.every(Boolean);
  return {
    processIds: pIds,
    resourceIds: rIds,
    allocation,
    max,
    available,
    need,
    safe,
    sequence,
    trace,
    unfinished: pIds.filter((_, i) => !finish[i]),
  };
}

export function solveBankerRequest({ allocation, max, available, processIndex, request, processIds, resourceIds }) {
  const pIds = processIds ?? allocation.map((_, i) => `P${i}`);
  const m = available.length;
  const fmtVec = v => (m === 1 ? String(v[0]) : `(${v.join(', ')})`);
  const need = allocation[processIndex].map((a, j) => max[processIndex][j] - a);
  const steps = [];

  if (!request.every((r, j) => r <= need[j])) {
    steps.push(bi(`Kiểm tra Request ${fmtVec(request)} ≤ Need[${pIds[processIndex]}] ${fmtVec(need)}: Sai (vượt quá Max khai báo).`, `Check Request ${fmtVec(request)} ≤ Need[${pIds[processIndex]}] ${fmtVec(need)}: false (exceeds the declared Max).`));
    return { granted: false, reason: 'exceeds-need', steps, safety: null };
  }
  steps.push(bi(`Bước 1: Request ${fmtVec(request)} ≤ Need[${pIds[processIndex]}] ${fmtVec(need)} — thỏa mãn.`, `Step 1: Request ${fmtVec(request)} ≤ Need[${pIds[processIndex]}] ${fmtVec(need)}: satisfied.`));

  if (!request.every((r, j) => r <= available[j])) {
    steps.push(bi(`Bước 2: Request ${fmtVec(request)} ≤ Available ${fmtVec(available)}: Sai ⇒ không đủ tài nguyên rỗi, ${pIds[processIndex]} phải chờ.`, `Step 2: Request ${fmtVec(request)} ≤ Available ${fmtVec(available)}: false ⇒ not enough free resources, ${pIds[processIndex]} must wait.`));
    return { granted: false, reason: 'exceeds-available', steps, safety: null };
  }
  steps.push(bi(`Bước 2: Request ${fmtVec(request)} ≤ Available ${fmtVec(available)} — đủ tài nguyên rỗi.`, `Step 2: Request ${fmtVec(request)} ≤ Available ${fmtVec(available)}: enough free resources.`));

  const nextAvail = available.map((a, j) => a - request[j]);
  const nextAlloc = allocation.map((row, i) => (i === processIndex ? row.map((a, j) => a + request[j]) : [...row]));
  const safety = solveBanker({ allocation: nextAlloc, max, available: nextAvail, processIds: pIds, resourceIds });
  steps.push(bi(`Bước 3: Giả định cấp phát ⇒ Available mới = ${fmtVec(nextAvail)}, Allocation[${pIds[processIndex]}] = ${fmtVec(nextAlloc[processIndex])}.`, `Step 3: Pretend to grant it ⇒ new Available = ${fmtVec(nextAvail)}, Allocation[${pIds[processIndex]}] = ${fmtVec(nextAlloc[processIndex])}.`));
  steps.push(
    safety.safe
      ? bi(`Chạy kiểm tra an toàn: tồn tại chuỗi an toàn <${safety.sequence.join(', ')}> ⇒ CẤP PHÁT ĐƯỢC.`, `Run the safety check: a safe sequence <${safety.sequence.join(', ')}> exists ⇒ CAN BE GRANTED.`)
      : bi(`Chạy kiểm tra an toàn: bế tắc với tiến trình chưa xong {${safety.unfinished.join(', ')}} ⇒ TRẠNG THÁI KHÔNG AN TOÀN, TỪ CHỐI CẤP.`, `Run the safety check: stuck with unfinished processes {${safety.unfinished.join(', ')}} ⇒ UNSAFE STATE, REQUEST REFUSED.`)
  );
  return { granted: safety.safe, reason: safety.safe ? 'safe' : 'unsafe', newAvailable: nextAvail, safety, steps };
}

export function solveWaitForGraph({ holds, requests }) {
  const processes = [...new Set([...Object.keys(holds), ...Object.keys(requests)])].sort();
  const ownerOf = {};
  for (const [p, resList] of Object.entries(holds)) {
    for (const r of resList) ownerOf[r] = p;
  }
  const adj = Object.fromEntries(processes.map(p => [p, []]));
  const waitForEdges = [];
  for (const [p, reqList] of Object.entries(requests)) {
    for (const r of reqList) {
      const holder = ownerOf[r];
      if (holder && holder !== p) {
        adj[p].push(holder);
        waitForEdges.push({ from: p, to: holder, resource: r });
      }
    }
  }
  let idx = 0;
  const indices = {};
  const lowlink = {};
  const stack = [];
  const onStack = new Set();
  const cycleSet = new Set();

  const strongConnect = v => {
    indices[v] = lowlink[v] = idx++;
    stack.push(v);
    onStack.add(v);
    for (const w of adj[v]) {
      if (indices[w] === undefined) {
        strongConnect(w);
        lowlink[v] = Math.min(lowlink[v], lowlink[w]);
      } else if (onStack.has(w)) {
        lowlink[v] = Math.min(lowlink[v], indices[w]);
      }
    }
    if (lowlink[v] === indices[v]) {
      const comp = [];
      let w;
      do {
        w = stack.pop();
        onStack.delete(w);
        comp.push(w);
      } while (w !== v);
      if (comp.length > 1 || adj[v].includes(v)) {
        for (const node of comp) cycleSet.add(node);
      }
    }
  };
  for (const p of processes) if (indices[p] === undefined) strongConnect(p);
  const cycleProcesses = [...cycleSet].sort();
  return {
    processes,
    waitForEdges,
    hasDeadlock: cycleProcesses.length > 0,
    cycleProcesses,
  };
}

export function findRagCycle({ holds, requests }) {
  const edges = [...requests, ...holds.map(([p, r]) => [r, p])];
  const walk = path => {
    for (const [from, to] of edges) {
      if (from !== path.at(-1)) continue;
      if (to === path[0]) return path;
      const found = path.includes(to) ? null : walk([...path, to]);
      if (found) return found;
    }
    return null;
  };
  for (const [p] of requests) {
    const found = walk([p]);
    if (found) return found;
  }
  return [];
}

export function solveRag({ instances, holds, requests }) {
  const edges = [...requests, ...holds.map(([p, r]) => [r, p])];
  const reaches = (from, target, seen = new Set()) => {
    if (from === target) return true;
    if (seen.has(from)) return false;
    seen.add(from);
    return edges.some(([a, b]) => a === from && reaches(b, target, seen));
  };
  const cycle = findRagCycle({ holds, requests });
  const shared = cycle.filter(node => instances[node] > 1);
  const verdict = !cycle.length ? 'impossible' : shared.length ? 'possible' : 'certain';
  const processes = [...new Set([...holds, ...requests].map(([p]) => p))].sort();
  const boxes = unit => Object.entries(instances).map(([r, n]) => `${r} (${n} ${unit}${unit === 'dot' && n > 1 ? 's' : ''})`).join(', ');
  const heldArrows = holds.map(([p, r]) => `${r} → ${p}`).join(', ');
  const requestArrows = requests.map(([p, r]) => `${p} → ${r}`).join(', ');
  const path = [...cycle, cycle[0]].join(' → ');
  const steps = [
    bi(`Vẽ nút: hình tròn ${processes.join(', ')}; ô vuông ${boxes('chấm')}.`, `Draw the nodes: circles ${processes.join(', ')}; boxes ${boxes('dot')}.`),
    bi(`Đang giữ thì vẽ mũi tên từ chấm tới tiến trình: ${heldArrows}.`, `Holding is an arrow from a dot to the process: ${heldArrows}.`),
    bi(`Đang yêu cầu thì vẽ mũi tên từ tiến trình tới ô: ${requestArrows}.`, `Requesting is an arrow from the process to the box: ${requestArrows}.`),
    cycle.length
      ? bi(`Đi theo mũi tên: ${path}. Quay về điểm đầu ⇒ có chu trình.`, `Follow the arrows: ${path}. Back at the start ⇒ there is a cycle.`)
      : bi('Đi theo mũi tên từ nút nào cũng không quay về được điểm đầu ⇒ không có chu trình.', 'Following the arrows never leads back to the starting node ⇒ there is no cycle.'),
    {
      impossible: bi('Quy tắc: không có chu trình ⇒ không thể deadlock.', 'Rule: no cycle ⇒ deadlock is impossible.'),
      possible: bi(`Quy tắc: có chu trình nhưng ${shared[0]} có ${instances[shared[0]]} thể hiện ⇒ chỉ kết luận được "Có thể" deadlock.`, `Rule: there is a cycle but ${shared[0]} has ${instances[shared[0]]} instances ⇒ deadlock is only "Possible".`),
      certain: bi('Quy tắc: có chu trình và mỗi tài nguyên trên chu trình chỉ có 1 thể hiện ⇒ chắc chắn deadlock.', 'Rule: there is a cycle and every resource on it has only 1 instance ⇒ deadlock for certain.'),
    }[verdict],
  ];

  const free = { ...instances };
  for (const [, r] of holds) free[r] -= 1;
  const freeList = Object.entries(free).map(([r, n]) => `${r} = ${n}`).join(', ');
  const fullSteps = [bi(`Xét đầy đủ trạng thái, số thể hiện còn rỗi: ${freeList}.`, `Full state, free instances: ${freeList}.`)];
  const wants = p => requests.filter(([q]) => q === p).map(([, r]) => r);
  const deadlocked = [...processes];
  let next = deadlocked.find(p => wants(p).every(r => free[r] > 0));
  while (next) {
    const held = holds.filter(([p]) => p === next).map(([, r]) => r);
    const got = wants(next);
    const back = [...new Set([...held, ...got])].sort().join(', ');
    fullSteps.push(got.length
      ? bi(`${next} nhận được ${got.join(', ')}, chạy xong rồi trả ${back}.`, `${next} gets ${got.join(', ')}, finishes and releases ${back}.`)
      : bi(`${next} không chờ gì, chạy xong rồi trả ${back}.`, `${next} waits for nothing, finishes and releases ${back}.`));
    for (const r of held) free[r] += 1;
    deadlocked.splice(deadlocked.indexOf(next), 1);
    next = deadlocked.find(p => wants(p).every(r => free[r] > 0));
  }
  fullSteps.push(deadlocked.length
    ? bi(`${deadlocked.join(', ')} chờ lẫn nhau, không ai nhận được tài nguyên ⇒ có deadlock.`, `${deadlocked.join(', ')} wait for each other and none can get a resource ⇒ there is a deadlock.`)
    : bi('Mọi tiến trình đều chạy xong ⇒ không có deadlock.', 'Every process finishes ⇒ there is no deadlock.'));

  return { cycle, cycleEdges: edges.filter(([from, to]) => reaches(to, from)), verdict, deadlocked, steps, fullSteps };
}

export function solveBaseLimit(base, limit, logical) {
  const valid = logical >= 0 && logical < limit;
  const physical = valid ? base + logical : -1;
  return {
    valid,
    physical,
    steps: valid
      ? [bi(`Kiểm tra 0 ≤ ${logical} < ${limit} (Limit): hợp lệ.`, `Check 0 ≤ ${logical} < ${limit} (Limit): valid.`), bi(`Địa chỉ vật lý = Base + Logical = ${base} + ${logical} = ${physical}.`, `Physical address = Base + Logical = ${base} + ${logical} = ${physical}.`)]
      : [bi(`Kiểm tra 0 ≤ ${logical} < ${limit} (Limit): KHÔNG hợp lệ (lỗi trap địa chỉ).`, `Check 0 ≤ ${logical} < ${limit} (Limit): NOT valid (addressing-error trap).`), bi(`Quy ước bài tập: trả về -1.`, `Convention here: return -1.`)],
  };
}

export function solveAllocationFit(holes, request) {
  const firstIdx = holes.findIndex(h => h >= request);
  let bestIdx = -1;
  let worstIdx = -1;
  holes.forEach((h, i) => {
    if (h >= request) {
      if (bestIdx === -1 || h < holes[bestIdx]) bestIdx = i;
      if (worstIdx === -1 || h > holes[worstIdx]) worstIdx = i;
    }
  });
  return {
    firstFit: firstIdx === -1 ? null : { index: firstIdx, size: holes[firstIdx] },
    bestFit: bestIdx === -1 ? null : { index: bestIdx, size: holes[bestIdx] },
    worstFit: worstIdx === -1 ? null : { index: worstIdx, size: holes[worstIdx] },
  };
}

export function solveMFT(partitionSize, processSizes) {
  const allocated = [];
  const rejected = [];
  let totalInternalFrag = 0;
  processSizes.forEach((size, idx) => {
    const id = `P${idx + 1}`;
    if (size <= partitionSize) {
      const waste = partitionSize - size;
      totalInternalFrag += waste;
      allocated.push({ id, size, waste });
    } else {
      rejected.push({ id, size });
    }
  });
  return { partitionSize, allocated, rejected, totalInternalFrag };
}

export function solvePagingBits({ ramBytes, pageBytes, logicalBits }) {
  const offsetBits = Math.round(Math.log2(pageBytes));
  const frameBits = Math.round(Math.log2(ramBytes / pageBytes));
  const pageBits = logicalBits - offsetBits;
  return {
    offsetBits,
    frameBits,
    pageBits,
    numFrames: ramBytes / pageBytes,
    numPages: 2 ** pageBits,
  };
}

export function solvePagingTranslate({ pageSize, logicalAddress, pageTable }) {
  const page = Math.floor(logicalAddress / pageSize);
  const offset = logicalAddress % pageSize;
  const frame = pageTable && page >= 0 && page < pageTable.length ? pageTable[page] : null;
  const physical = frame !== null && frame !== undefined ? frame * pageSize + offset : null;
  return { page, offset, frame, physical, valid: frame !== null && frame !== undefined };
}

export function solveTlbEat({ memAccess, tlbLookup, hitRatio, targetEat }) {
  const eat = hitRatio !== undefined ? (memAccess + tlbLookup) * hitRatio + (2 * memAccess + tlbLookup) * (1 - hitRatio) : null;
  const requiredHitRatio = targetEat !== undefined ? (2 * memAccess + tlbLookup - targetEat) / memAccess : null;
  return { eat, requiredHitRatio };
}

export function solveSegmentation(table, segment, offset) {
  const entry = table[segment];
  if (!entry || offset < 0 || offset >= entry.limit) {
    return { valid: false, physical: -1, entry: entry ?? null };
  }
  return { valid: true, physical: entry.base + offset, entry };
}

export function solveVmEat({ memAccessNs, faultOverheadNs, swapInNs, swapOutNs, restartOverheadNs, dirtyProb, faultRate }) {
  const tClean = faultOverheadNs + swapInNs + restartOverheadNs;
  const tDirty = tClean + swapOutNs;
  const tAvgFault = (1 - dirtyProb) * tClean + dirtyProb * tDirty;
  const eat = (1 - faultRate) * memAccessNs + faultRate * tAvgFault;
  return { tClean, tDirty, tAvgFault, eat };
}

export function solvePageReplacement(refs, frameCount, algorithm) {
  const frames = Array(frameCount).fill(null);
  const refBits = Array(frameCount).fill(0);
  let pointer = 0;
  const queue = [];
  const lastUsed = new Map();
  let faults = 0;
  let hits = 0;
  let replacements = 0;
  const trace = [];

  refs.forEach((page, stepIdx) => {
    const existingIdx = frames.indexOf(page);
    if (existingIdx !== -1) {
      hits += 1;
      if (algorithm === 'lru') lastUsed.set(page, stepIdx);
      if (algorithm === 'second-chance') refBits[existingIdx] = 1;
      trace.push({
        step: stepIdx + 1,
        page,
        status: 'H',
        replaced: null,
        frames: [...frames],
        refBits: [...refBits],
        pointer,
      });
      return;
    }

    faults += 1;
    let victimIdx = -1;
    let replaced = null;
    const skipped = [];

    if (algorithm === 'second-chance') {
      const emptyIdx = frames.indexOf(null);
      if (emptyIdx !== -1) {
        frames[emptyIdx] = page;
        refBits[emptyIdx] = 1;
        pointer = (emptyIdx + 1) % frameCount;
      } else {
        while (refBits[pointer] === 1) {
          skipped.push(frames[pointer]);
          refBits[pointer] = 0;
          pointer = (pointer + 1) % frameCount;
        }
        victimIdx = pointer;
        replaced = frames[victimIdx];
        frames[victimIdx] = page;
        refBits[victimIdx] = 1;
        pointer = (victimIdx + 1) % frameCount;
        replacements += 1;
      }
    } else {
      const emptyIdx = frames.indexOf(null);
      if (emptyIdx !== -1) {
        frames[emptyIdx] = page;
        if (algorithm === 'fifo') queue.push(emptyIdx);
        if (algorithm === 'lru') lastUsed.set(page, stepIdx);
      } else {
        replacements += 1;
        if (algorithm === 'fifo') {
          victimIdx = queue.shift();
          queue.push(victimIdx);
        } else if (algorithm === 'lru') {
          let oldest = Infinity;
          for (let f = 0; f < frameCount; f++) {
            const t = lastUsed.get(frames[f]) ?? -1;
            if (t < oldest) {
              oldest = t;
              victimIdx = f;
            }
          }
        } else if (algorithm === 'optimal') {
          let farthest = -1;
          for (let f = 0; f < frameCount; f++) {
            const nextUse = refs.indexOf(frames[f], stepIdx + 1);
            const dist = nextUse === -1 ? Infinity : nextUse;
            if (dist > farthest) {
              farthest = dist;
              victimIdx = f;
            }
          }
        }
        replaced = frames[victimIdx];
        frames[victimIdx] = page;
        if (algorithm === 'lru') lastUsed.set(page, stepIdx);
      }
    }

    trace.push({
      step: stepIdx + 1,
      page,
      status: 'F',
      replaced,
      skipped,
      frames: [...frames],
      refBits: [...refBits],
      pointer,
    });
  });

  const faultRatePct = (faults / refs.length) * 100;
  return { faults, hits, replacements, faultRatePct, trace };
}

const PAGE_IDEAS = {
  fifo: bi('FIFO: hết frame rỗng thì thay trang đã vào bộ nhớ sớm nhất.', 'FIFO: when no frame is empty, replace the page that was loaded earliest.'),
  lru: bi('LRU: hết frame rỗng thì thay trang lâu nhất chưa được dùng lại.', 'LRU: when no frame is empty, replace the page that has not been used for the longest time.'),
  optimal: bi('Optimal: hết frame rỗng thì thay trang có lần dùng tiếp theo xa nhất.', 'Optimal: when no frame is empty, replace the page whose next use is farthest away.'),
  'second-chance': bi('Second-Chance: hết frame rỗng thì xét trang tại con trỏ. R = 1 thì đặt về 0 và đi tiếp, R = 0 thì thay.', 'Second-Chance: when no frame is empty, look at the page under the pointer. If R = 1, set it to 0 and move on; if R = 0, replace it.'),
};

export function explainPages(refs, algorithm, sol) {
  const reason = (t, i) => {
    if (algorithm === 'fifo') {
      const loaded = sol.trace.findLast((x, j) => j < i && x.status === 'F' && x.page === t.replaced).step;
      return bi(`vào sớm nhất, từ bước ${loaded}`, `loaded earliest, at step ${loaded}`);
    }
    if (algorithm === 'lru') {
      const last = refs.lastIndexOf(t.replaced, i - 1) + 1;
      return bi(`lần dùng cuối ở bước ${last}`, `last used at step ${last}`);
    }
    if (algorithm === 'optimal') {
      const nextUse = refs.indexOf(t.replaced, i + 1) + 1;
      return nextUse ? bi(`tới bước ${nextUse} mới dùng lại`, `not used again until step ${nextUse}`) : bi('không dùng lại nữa', 'never used again');
    }
    return t.skipped.length
      ? bi(`con trỏ bỏ qua ${t.skipped.join(', ')} vì R = 1`, `the pointer skips ${t.skipped.join(', ')} because R = 1`)
      : bi('con trỏ gặp ngay R = 0', 'the pointer is already on R = 0');
  };
  const line = (t, i) => {
    if (t.status === 'H') return bi(`Bước ${t.step}, trang ${t.page}: đã có trong frame ⇒ hit.`, `Step ${t.step}, page ${t.page}: already in a frame ⇒ hit.`);
    if (t.replaced === null) return bi(`Bước ${t.step}, trang ${t.page}: nạp vào frame rỗng ⇒ fault.`, `Step ${t.step}, page ${t.page}: goes into an empty frame ⇒ fault.`);
    const why = reason(t, i);
    return bi(`Bước ${t.step}, trang ${t.page}: thay trang ${t.replaced} (${why.vi}) ⇒ fault.`, `Step ${t.step}, page ${t.page}: replaces page ${t.replaced} (${why.en}) ⇒ fault.`);
  };
  const rate = `${sol.faults}/${refs.length} = ${sol.faultRatePct.toFixed(2)}%`;
  return [
    PAGE_IDEAS[algorithm],
    ...sol.trace.map(line),
    bi(`Tổng: ${sol.faults} page fault, ${sol.hits} page hit, ${sol.replacements} lần thay trang. Tỉ lệ fault = ${rate}.`, `Total: ${sol.faults} page faults, ${sol.hits} page hits, ${sol.replacements} replacements. Fault rate = ${rate}.`),
  ];
}

export function solveWorkingSet(refs, delta, allocatedFrames = null) {
  const windows = refs.map((_, i) => {
    const slice = refs.slice(Math.max(0, i - delta + 1), i + 1);
    const set = [...new Set(slice)];
    return { t: i + 1, page: refs[i], slice, set, wss: set.length };
  });
  const maxWss = Math.max(...windows.map(w => w.wss));
  const exceedTimes = allocatedFrames !== null ? windows.filter(w => w.wss > allocatedFrames).map(w => w.t) : [];
  return { windows, maxWss, exceedTimes };
}

export function solveMultiWorkingSet(processes, delta, availableFrames) {
  const perProcess = processes.map(p => {
    const tail = p.refs.slice(-delta);
    const set = [...new Set(tail)];
    return { id: p.id, tail, set, wss: set.length };
  });
  const totalD = perProcess.reduce((s, p) => s + p.wss, 0);
  const thrashing = totalD > availableFrames;
  const excess = Math.max(0, totalD - availableFrames);
  const singleSuspendCandidates = thrashing ? perProcess.filter(p => p.wss >= excess).map(p => p.id) : [];
  return { perProcess, totalD, availableFrames, thrashing, excess, singleSuspendCandidates };
}

export function solveUnixPerm(input) {
  const mapBits = ['---', '--x', '-w-', '-wx', 'r--', 'r-x', 'rw-', 'rwx'];
  let octal = '';
  if (/^[0-7]{3}$/.test(String(input).trim())) {
    octal = String(input).trim();
  } else {
    const sym = String(input).trim().replace(/\s+/g, '');
    if (/^[r-][w-][x-][r-][w-][x-][r-][w-][x-]$/.test(sym)) {
      for (let i = 0; i < 9; i += 3) {
        const g = sym.slice(i, i + 3);
        const v = (g[0] === 'r' ? 4 : 0) + (g[1] === 'w' ? 2 : 0) + (g[2] === 'x' ? 1 : 0);
        octal += String(v);
      }
    }
  }
  const digits = octal.split('').map(Number);
  const symbolic = digits.map(d => mapBits[d]).join('');
  const binary = digits.map(d => d.toString(2).padStart(3, '0')).join(' ');
  const roles = [bi('Owner (Chủ tệp)', 'Owner'), bi('Group (Nhóm)', 'Group'), bi('Public / Others (Khác)', 'Public / Others')].map((role, i) => ({
    role,
    octal: digits[i],
    binary: digits[i].toString(2).padStart(3, '0'),
    symbolic: mapBits[digits[i]],
    read: Boolean(digits[i] & 4),
    write: Boolean(digits[i] & 2),
    exec: Boolean(digits[i] & 1),
  }));
  return { octal, symbolic, binary, roles };
}

export function solveFatChain(startBlock, fat) {
  const chain = [];
  const seen = new Set();
  let cur = startBlock;
  while (cur !== null && cur !== undefined && cur !== -1 && cur !== 'EOF' && !seen.has(cur)) {
    seen.add(cur);
    chain.push(cur);
    cur = fat[cur];
  }
  return { chain, blockCount: chain.length };
}

export function solveUnixInode({ blockSize, pointerSize, direct = 12, single = 1, double = 1, triple = 1 }) {
  const ptrsPerBlock = Math.floor(blockSize / pointerSize);
  const directBlocks = direct;
  const singleBlocks = single * ptrsPerBlock;
  const doubleBlocks = double * ptrsPerBlock ** 2;
  const tripleBlocks = triple * ptrsPerBlock ** 3;
  const totalBlocks = directBlocks + singleBlocks + doubleBlocks + tripleBlocks;
  const maxBytes = totalBlocks * blockSize;
  return { ptrsPerBlock, directBlocks, singleBlocks, doubleBlocks, tripleBlocks, totalBlocks, maxBytes };
}

export function solveDiskScheduling({ requests, head, cylinders = 200, algorithm = 'fcfs', direction = 'down', countWrap = true }) {
  const maxCyl = cylinders - 1;
  const order = [head];
  let wrapDistance = 0;

  if (algorithm === 'fcfs') {
    for (const r of requests) order.push(r);
  } else if (algorithm === 'sstf') {
    const remaining = [...requests];
    let cur = head;
    while (remaining.length) {
      let bestIdx = 0;
      let bestDist = Math.abs(remaining[0] - cur);
      for (let i = 1; i < remaining.length; i++) {
        const d = Math.abs(remaining[i] - cur);
        if (d < bestDist || (d === bestDist && remaining[i] < remaining[bestIdx])) {
          bestDist = d;
          bestIdx = i;
        }
      }
      cur = remaining.splice(bestIdx, 1)[0];
      order.push(cur);
    }
  } else {
    const lower = requests.filter(r => r < head).sort((a, b) => a - b);
    const equal = requests.filter(r => r === head);
    const upper = requests.filter(r => r > head).sort((a, b) => a - b);

    if (algorithm === 'scan') {
      if (direction === 'down') {
        order.push(...equal, ...[...lower].reverse());
        if (upper.length) order.push(0, ...upper);
      } else {
        order.push(...equal, ...upper);
        if (lower.length) order.push(maxCyl, ...[...lower].reverse());
      }
    } else if (algorithm === 'look') {
      if (direction === 'down') {
        order.push(...equal, ...[...lower].reverse(), ...upper);
      } else {
        order.push(...equal, ...upper, ...[...lower].reverse());
      }
    } else if (algorithm === 'c-scan') {
      if (direction === 'up') {
        order.push(...equal, ...upper);
        if (lower.length) {
          order.push(maxCyl, 0, ...lower);
          wrapDistance = maxCyl;
        }
      } else {
        order.push(...equal, ...[...lower].reverse());
        if (upper.length) {
          order.push(0, maxCyl, ...[...upper].reverse());
          wrapDistance = maxCyl;
        }
      }
    } else if (algorithm === 'c-look') {
      if (direction === 'up') {
        order.push(...equal, ...upper);
        if (lower.length) {
          const from = order.at(-1);
          const to = lower[0];
          wrapDistance = Math.abs(from - to);
          order.push(...lower);
        }
      } else {
        order.push(...equal, ...[...lower].reverse());
        if (upper.length) {
          const from = order.at(-1);
          const to = upper.at(-1);
          wrapDistance = Math.abs(from - to);
          order.push(...[...upper].reverse());
        }
      }
    }
  }

  const segments = [];
  let totalWithWrap = 0;
  for (let i = 1; i < order.length; i++) {
    const dist = Math.abs(order[i] - order[i - 1]);
    totalWithWrap += dist;
    segments.push({ from: order[i - 1], to: order[i], distance: dist });
  }
  const totalWithoutWrap = totalWithWrap - wrapDistance;
  return {
    order,
    segments,
    cylinders,
    totalMovement: countWrap ? totalWithWrap : totalWithoutWrap,
    totalWithWrap,
    totalWithoutWrap,
    wrapDistance,
  };
}

const DISK_IDEAS = {
  fcfs: bi('FCFS: phục vụ đúng thứ tự trong hàng đợi.', 'FCFS: serve the requests in queue order.'),
  sstf: bi('SSTF: mỗi bước chọn yêu cầu gần đầu đọc nhất.', 'SSTF: at every step pick the request closest to the head.'),
  scan: bi('SCAN: đi theo chiều hiện tại tới hết biên đĩa rồi quay ngược lại.', 'SCAN: keep going in the current direction to the edge of the disk, then turn back.'),
  'c-scan': bi('C-SCAN: đi theo chiều hiện tại tới hết biên, nhảy về biên bên kia rồi quét tiếp cùng chiều.', 'C-SCAN: keep going to the edge, jump to the other edge, then sweep in the same direction again.'),
  look: bi('LOOK: đi theo chiều hiện tại tới yêu cầu cuối cùng rồi quay ngược lại, không đi tới biên.', 'LOOK: keep going to the last request in the current direction, then turn back without reaching the edge.'),
  'c-look': bi('C-LOOK: đi theo chiều hiện tại tới yêu cầu cuối cùng, nhảy về yêu cầu xa nhất phía bên kia rồi quét tiếp cùng chiều.', 'C-LOOK: keep going to the last request in the current direction, jump to the farthest request on the other side, then sweep in the same direction again.'),
};

export function explainDisk(sol, algorithm) {
  const moves = `${sol.segments.map(s => `|${s.to}−${s.from}|`).join(' + ')} = ${sol.segments.map(s => s.distance).join(' + ')} = ${sol.totalWithWrap}`;
  return [
    DISK_IDEAS[algorithm],
    bi(`Thứ tự phục vụ: ${sol.order.join(' → ')}.`, `Service order: ${sol.order.join(' → ')}.`),
    bi(`Tổng quãng đường: ${moves} cylinder.`, `Total movement: ${moves} cylinders.`),
  ];
}

const YES = ['co', 'có', 'true', 'yes'];
const NO = ['khong', 'không', 'false', 'no'];

function generateRagProblem(rand, seed) {
  const size = 2 + rand(2);
  const kind = ['single', 'free', 'held', 'waiting', 'open'][rand(5)];
  const outsider = kind === 'held' || kind === 'waiting';
  const draw = (letter, count) => {
    const names = Array.from({ length: count }, (_, i) => `${letter}${i + 1}`);
    return Array.from({ length: count }, () => names.splice(rand(names.length), 1)[0]);
  };
  const ps = draw('P', size + (outsider ? 1 : 0));
  const rs = draw('R', size);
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
  holds.sort();
  requests.sort();
  const instances = Object.fromEntries([...rs].sort().map(r => [r, r === rs[0] && (outsider || kind === 'free') ? 2 : 1]));
  const graph = { instances, holds, requests, at };
  const sol = solveRag(graph);
  const listFor = (pairs, p) => pairs.filter(([q]) => q === p).map(([, r]) => r).join(', ') || '—';
  const counts = Object.entries(instances);
  const rule = {
    certain: { answer: 'Chac chan', accepted: ['chac chan', 'chắc chắn', 'certain'] },
    possible: { answer: 'Co the', accepted: ['co the', 'có thể', 'possible'] },
    impossible: { answer: 'Khong the', accepted: ['khong the', 'không thể', 'impossible'] },
  }[sol.verdict];
  const yesNo = yes => ({ answer: yes ? 'Co' : 'Khong', accepted: yes ? YES : NO, type: 'text' });
  return {
    id: `gen-deadlock-${seed}`,
    topic: 'deadlocks',
    origin: 'generated',
    title: bi(`Vẽ đồ thị RAG · ${ps.length} tiến trình, ${size} loại tài nguyên`, `Draw the RAG · ${ps.length} processes, ${size} resource types`),
    prompt: bi(`Vẽ đồ thị cấp phát tài nguyên (RAG) ra giấy cho bảng dưới đây rồi trả lời. Tài nguyên không bị trưng dụng. Số thể hiện: ${counts.map(([r, n]) => `${r} có ${n}`).join(', ')}. Mỗi lần giữ hoặc yêu cầu là 1 thể hiện.`, `Draw the resource allocation graph (RAG) on paper for the table below, then answer. Resources cannot be preempted. Instances: ${counts.map(([r, n]) => `${r} has ${n}`).join(', ')}. Every hold or request is for 1 instance.`),
    table: {
      headers: [bi('Tiến trình', 'Process'), bi('Đang giữ', 'Holds'), bi('Đang yêu cầu', 'Requests')],
      rows: [...ps].sort().map(p => [p, listFor(holds, p), listFor(requests, p)]),
    },
    fields: [
      { key: 'cycle', label: bi('Đồ thị có chu trình? (Co / Khong)', 'Is there a cycle? (Yes / No)'), ...yesNo(sol.cycle.length > 0) },
      { key: 'rule', label: bi('Chỉ theo quy tắc chu trình, deadlock: Chac chan / Co the / Khong the?', 'By the cycle rule alone, deadlock is: Certain / Possible / Impossible?'), ...rule, type: 'text' },
      { key: 'full', label: bi('Xét đầy đủ trạng thái, có deadlock? (Co / Khong)', 'Looking at the full state, is there a deadlock? (Yes / No)'), ...yesNo(sol.deadlocked.length > 0) },
    ],
    visual: { kind: 'rag', data: [graph] },
    steps: [...sol.steps, ...sol.fullSteps],
  };
}

export function generatePracticeExercise(topicId, seed) {
  const rand = seededRng(`${topicId}:${seed}`);
  if (topicId === 'threads') {
    const serials = [0.1, 0.2, 0.25, 0.4, 0.5];
    const serial = serials[rand(serials.length)];
    const coresList = [2, 4, 5, 8, 10];
    const cores = coresList[rand(coresList.length)];
    const sol = solveAmdahl({ serial, cores });
    return {
      id: `gen-threads-${seed}`,
      topic: 'threads',
      origin: 'generated',
      title: bi(`Định luật Amdahl · ${Math.round((1 - serial) * 100)}% song song, ${cores} lõi`, `Amdahl's law · ${Math.round((1 - serial) * 100)}% parallel, ${cores} cores`),
      prompt: bi(`Một chương trình có ${Math.round(serial * 100)}% thực thi tuần tự và ${Math.round((1 - serial) * 100)}% song song hóa hoàn toàn. Tính hệ số tăng tốc tối đa trên ${cores} lõi và giới hạn tăng tốc khi số lõi tiến tới vô hạn (làm tròn 2 chữ số thập phân).`, `A program is ${Math.round(serial * 100)}% serial and ${Math.round((1 - serial) * 100)}% fully parallel. Find the maximum speedup on ${cores} cores and the speedup limit as the number of cores goes to infinity (round to 2 decimals).`),
      fields: [
        { key: 'speedup', label: bi(`Speedup trên ${cores} lõi (lần)`, `Speedup on ${cores} cores (times)`), answer: Number(sol.speedup.toFixed(2)), type: 'number', tol: 0.02 },
        { key: 'limit', label: bi('Giới hạn tăng tốc khi N → ∞ (lần)', 'Speedup limit as N → ∞ (times)'), answer: Number(sol.limit.toFixed(2)), type: 'number', tol: 0.02 },
      ],
      visual: { kind: 'amdahl', data: sol },
      steps: [
        `S = ${serial}, (1 − S) = ${sol.parallel}, N = ${cores}.`,
        `Speedup(${cores}) = 1 / (${serial} + ${sol.parallel}/${cores}) = ${formatNumber(sol.speedup, 3)} ≈ ${sol.speedup.toFixed(2)}.`,
        bi(`Giới hạn N → ∞: 1 / S = 1 / ${serial} = ${formatNumber(sol.limit, 2)}.`, `Limit as N → ∞: 1 / S = 1 / ${serial} = ${formatNumber(sol.limit, 2)}.`),
      ],
    };
  }

  if (topicId === 'scheduling') {
    const algos = ['fcfs', 'sjf', 'srtf', 'priority', 'priority-preemptive', 'rr'];
    const labels = { fcfs: bi('FCFS', 'FCFS'), sjf: bi('SJF (không ngắt)', 'SJF (non-preemptive)'), srtf: bi('SRTF (có ngắt)', 'SRTF (preemptive)'), priority: bi('Priority (không ngắt)', 'Priority (non-preemptive)'), 'priority-preemptive': bi('Priority (có ngắt)', 'Priority (preemptive)'), rr: bi('Round Robin', 'Round Robin') };
    const algo = algos[rand(algos.length)];
    const count = 4 + rand(2);
    const quantum = 2 + rand(3);
    const processes = Array.from({ length: count }, (_, i) => ({
      id: `P${i + 1}`,
      arrival: i === 0 ? 0 : i + rand(3),
      burst: 2 + rand(7),
      priority: 1 + rand(4),
    }));
    if (algo === 'rr') processes[0].burst = Math.max(processes[0].burst, quantum + 2);
    const options = { algorithm: algo, quantum, priorityOrder: 'lower', rrBoundary: 'requeue-first' };
    const res = scheduleCPU(processes, options);
    return {
      id: `gen-sched-${seed}`,
      topic: 'scheduling',
      origin: 'generated',
      title: bi(`${labels[algo].vi}${algo === 'rr' ? ` (q = ${quantum})` : ''} · ${count} tiến trình (cụm 3 câu)`, `${labels[algo].en}${algo === 'rr' ? ` (q = ${quantum})` : ''} · ${count} processes (3-part set)`),
      prompt: bi(`Cho bảng ${count} tiến trình dưới đây (số ưu tiên nhỏ hơn là ưu tiên cao hơn; bỏ qua context switch). Lập lịch bằng ${labels[algo].vi}${algo === 'rr' ? ` với quantum = ${quantum}` : ''}. ${schedulingRule(algo).vi} Lưu ý câu thứ hai hỏi TỔNG thời gian phản hồi (không chia cho ${count}).`, `Schedule the ${count} processes below (a smaller priority number means higher priority; ignore context switches) with ${labels[algo].en}${algo === 'rr' ? `, quantum = ${quantum}` : ''}. ${schedulingRule(algo).en} Note that the second field asks for the TOTAL response time (do not divide by ${count}).`),
      table: {
        headers: [bi('Tiến trình', 'Process'), 'Arrival (AT)', 'Burst (BT)', 'Priority'],
        rows: processes.map(p => [p.id, p.arrival, p.burst, p.priority]),
      },
      fields: [
        { key: 'awt', label: bi('Thời gian chờ trung bình (AWT)', 'Average waiting time (AWT)'), answer: Number(res.averages.waiting.toFixed(2)), type: 'number', tol: 0.02 },
        { key: 'totRt', label: bi('TỔNG thời gian phản hồi (Total RT)', 'TOTAL response time (Total RT)'), answer: res.totals.response, type: 'number', tol: 0.01 },
        { key: 'atat', label: bi('Thời gian quay vòng trung bình (ATAT)', 'Average turnaround time (ATAT)'), answer: Number(res.averages.turnaround.toFixed(2)), type: 'number', tol: 0.02 },
      ],
      visual: { kind: 'gantt', data: res },
      steps: [
        ...explainSchedule(res, algo),
        ...explainTimes(res),
        averageLine('AWT', res, 'waiting'),
        totalLine('Total RT', res, 'response'),
        averageLine('ATAT', res, 'turnaround'),
      ],
    };
  }

  if (topicId === 'deadlocks') {
    if (rand(2)) return generateRagProblem(rand, seed);
    const total = 10 + rand(8);
    const alloc = [2 + rand(3), 1 + rand(3), 1 + rand(3)];
    while (alloc[0] + alloc[1] + alloc[2] >= total - 1) alloc[2] = Math.max(0, alloc[2] - 1);
    const max = alloc.map(a => a + 2 + rand(5));
    const avail = total - (alloc[0] + alloc[1] + alloc[2]);
    const sol = solveBanker({
      allocation: alloc.map(a => [a]),
      max: max.map(x => [x]),
      available: [avail],
      processIds: ['P0', 'P1', 'P2'],
      resourceIds: ['Băng từ'],
    });
    return {
      id: `gen-deadlock-${seed}`,
      topic: 'deadlocks',
      origin: 'generated',
      title: bi(`Kiểm tra trạng thái an toàn · ${total} tài nguyên`, `Safety check · ${total} resources`),
      prompt: bi(`Hệ thống có ${total} đơn vị tài nguyên cùng loại và 3 tiến trình P0, P1, P2 với Max và Allocation tại t0 như bảng sau. Tính số tài nguyên rỗi (Available), Need của từng tiến trình và xác định hệ thống có an toàn không (điền "Co" hoặc "Khong").`, `A system has ${total} units of one resource type and 3 processes P0, P1, P2, with Max and Allocation at t0 shown below. Find the free units (Available), the Need of each process, and whether the system is safe (enter "Yes" or "No").`),
      table: {
        headers: [bi('Tiến trình', 'Process'), 'Max', 'Allocation'],
        rows: [0, 1, 2].map(i => [`P${i}`, max[i], alloc[i]]),
      },
      fields: [
        { key: 'avail', label: bi('Available hiện tại', 'Current Available'), answer: avail, type: 'number', tol: 0.001 },
        { key: 'need0', label: 'Need(P0)', answer: sol.need[0][0], type: 'number', tol: 0.001 },
        { key: 'safe', label: bi('An toàn? (Co / Khong)', 'Safe? (Yes / No)'), answer: sol.safe ? 'Co' : 'Khong', accepted: sol.safe ? ['co', 'có', 'true', 'an toan', 'an toàn', 'yes'] : ['khong', 'không', 'false', 'khong an toan', 'không an toàn', 'no'], type: 'text' },
      ],
      visual: { kind: 'banker', data: sol },
      steps: [
        `Available = ${total} − (${alloc.join(' + ')}) = ${avail}.`,
        `Need = Max − Allocation: P0=${sol.need[0][0]}, P1=${sol.need[1][0]}, P2=${sol.need[2][0]}.`,
        ...sol.trace.map(t => t.text),
        sol.safe ? bi(`Kết luận: An toàn, ví dụ thứ tự <${sol.sequence.join(', ')}>.`, `Conclusion: safe, for example in the order <${sol.sequence.join(', ')}>.`) : bi(`Kết luận: Không an toàn vì không còn tiến trình nào có Need ≤ Work (${sol.unfinished.join(', ')} bị kẹt).`, `Conclusion: unsafe, because no remaining process has Need ≤ Work (${sol.unfinished.join(', ')} are stuck).`),
      ],
    };
  }

  if (topicId === 'main-memory') {
    const mode = rand(3);
    if (mode === 0) {
      const pageSizes = [512, 1024, 2048, 4096];
      const pageSize = pageSizes[rand(pageSizes.length)];
      const table = [3 + rand(5), 1 + rand(8), 6 + rand(6), 2 + rand(9)];
      const p = rand(4);
      const d = 17 + rand(pageSize - 30);
      const logical = p * pageSize + d;
      const sol = solvePagingTranslate({ pageSize, logicalAddress: logical, pageTable: table });
      return {
        id: `gen-mem-page-${seed}`,
        topic: 'main-memory',
        origin: 'generated',
        title: bi(`Phân trang · Chuyển địa chỉ logic (${pageSize} B/trang)`, `Paging · Translate a logical address (${pageSize} B/page)`),
        prompt: bi(`Hệ thống phân trang có kích thước trang = ${pageSize} bytes và bảng trang như dưới đây. Với địa chỉ logic thập phân = ${logical}, hãy tìm Page number (p), Offset (d) và Địa chỉ vật lý.`, `A paging system has page size = ${pageSize} bytes and the page table below. For the decimal logical address ${logical}, find the page number (p), the offset (d) and the physical address.`),
        table: {
          headers: ['Page', 'Frame'],
          rows: table.map((f, i) => [i, f]),
        },
        fields: [
          { key: 'page', label: 'Page number (p)', answer: sol.page, type: 'number', tol: 0.001 },
          { key: 'offset', label: 'Offset (d)', answer: sol.offset, type: 'number', tol: 0.001 },
          { key: 'phys', label: bi('Địa chỉ vật lý', 'Physical address'), answer: sol.physical, type: 'number', tol: 0.001 },
        ],
        steps: [
          `p = ⌊${logical} / ${pageSize}⌋ = ${sol.page}.`,
          `d = ${logical} mod ${pageSize} = ${sol.offset}.`,
          bi(`Tra bảng trang: page ${sol.page} → frame ${sol.frame}.`, `Page table: page ${sol.page} → frame ${sol.frame}.`),
          bi(`Địa chỉ vật lý = frame × page_size + d = ${sol.frame} × ${pageSize} + ${sol.offset} = ${sol.physical}.`, `Physical address = frame × page_size + d = ${sol.frame} × ${pageSize} + ${sol.offset} = ${sol.physical}.`),
        ],
      };
    }
    if (mode === 1) {
      const mem = [80, 100, 120, 150][rand(4)];
      const tlb = [10, 15, 20][rand(3)];
      const alpha = [0.7, 0.75, 0.8, 0.85, 0.9, 0.95][rand(6)];
      const sol = solveTlbEat({ memAccess: mem, tlbLookup: tlb, hitRatio: alpha });
      return {
        id: `gen-mem-eat-${seed}`,
        topic: 'main-memory',
        origin: 'generated',
        title: `TLB EAT · α = ${Math.round(alpha * 100)}%`,
        prompt: bi(`Hệ thống phân trang dùng TLB có thời gian truy cập RAM n = ${mem} ns, thời gian tra TLB ε = ${tlb} ns, bảng trang nằm trong RAM, tỷ lệ hit ratio α = ${Math.round(alpha * 100)}%. Tính thời gian truy cập bộ nhớ hiệu dụng EAT (ns).`, `A paging system with a TLB has RAM access time n = ${mem} ns, TLB lookup time ε = ${tlb} ns, the page table in RAM, and hit ratio α = ${Math.round(alpha * 100)}%. Find the effective access time EAT (ns).`),
        fields: [{ key: 'eat', label: 'EAT (ns)', answer: Number(sol.eat.toFixed(2)), type: 'number', tol: 0.02 }],
        steps: [
          bi(`TLB hit: tra TLB rồi đọc dữ liệu, tốn n + ε = ${mem} + ${tlb} = ${mem + tlb} ns.`, `TLB hit: look up the TLB, then read the data: n + ε = ${mem} + ${tlb} = ${mem + tlb} ns.`),
          bi(`TLB miss: tra TLB, đọc bảng trang trong RAM rồi đọc dữ liệu, tốn 2n + ε = ${2 * mem} + ${tlb} = ${2 * mem + tlb} ns.`, `TLB miss: look up the TLB, read the page table in RAM, then read the data: 2n + ε = ${2 * mem} + ${tlb} = ${2 * mem + tlb} ns.`),
          `EAT = α(n + ε) + (1 − α)(2n + ε) = 2n + ε − αn.`,
          `EAT = ${alpha}×(${mem}+${tlb}) + ${(1 - alpha).toFixed(2)}×(${2 * mem}+${tlb}) = ${formatNumber(sol.eat, 2)} ns.`,
        ],
      };
    }
    const holes = [8 + rand(12), 16 + rand(16), 6 + rand(8), 24 + rand(16), 12 + rand(10)];
    const req = 10 + rand(12);
    const sol = solveAllocationFit(holes, req);
    return {
      id: `gen-mem-fit-${seed}`,
      topic: 'main-memory',
      origin: 'generated',
      title: bi(`Cấp phát liên tục · First / Best / Worst-fit (${req} KB)`, `Contiguous allocation · First / Best / Worst-fit (${req} KB)`),
      prompt: bi(`Danh sách vùng nhớ rỗi (holes) theo thứ tự: ${holes.map(h => `${h} KB`).join(', ')}. Cần cấp phát tiến trình ${req} KB. Ghi kích thước vùng rỗi (theo KB) được chọn bởi First-fit, Best-fit và Worst-fit.`, `Free memory holes, in order: ${holes.map(h => `${h} KB`).join(', ')}. A process needs ${req} KB. Enter the size (in KB) of the hole chosen by First-fit, Best-fit and Worst-fit.`),
      fields: [
        { key: 'first', label: 'First-fit (KB)', answer: sol.firstFit.size, type: 'number', tol: 0.001 },
        { key: 'best', label: 'Best-fit (KB)', answer: sol.bestFit.size, type: 'number', tol: 0.001 },
        { key: 'worst', label: 'Worst-fit (KB)', answer: sol.worstFit.size, type: 'number', tol: 0.001 },
      ],
      steps: [
        bi(`Các hole đủ chứa ${req} KB: ${holes.filter(h => h >= req).join(', ')} KB.`, `Holes that fit ${req} KB: ${holes.filter(h => h >= req).join(', ')} KB.`),
        bi(`First-fit (đầu tiên đủ lớn): ${sol.firstFit.size} KB.`, `First-fit (first one large enough): ${sol.firstFit.size} KB.`),
        bi(`Best-fit (nhỏ nhất nhưng ≥ ${req}): ${sol.bestFit.size} KB.`, `Best-fit (smallest that is ≥ ${req}): ${sol.bestFit.size} KB.`),
        bi(`Worst-fit (lớn nhất): ${sol.worstFit.size} KB.`, `Worst-fit (largest): ${sol.worstFit.size} KB.`),
      ],
    };
  }

  if (topicId === 'virtual-memory') {
    const algos = ['fifo', 'lru', 'optimal', 'second-chance'];
    const labels = { fifo: 'FIFO', lru: 'LRU', optimal: 'Optimal', 'second-chance': 'Second-Chance (Clock)' };
    const algo = algos[rand(algos.length)];
    const pageRules = {
      optimal: bi(' (nhiều trang không dùng lại nữa thì thay trang ở frame số nhỏ nhất)', ' (if several pages are never used again, replace the one in the lowest-numbered frame)'),
      'second-chance': bi(' (trang vừa nạp hoặc hit đặt R = 1; hit thì con trỏ đứng yên, nạp xong con trỏ sang frame kế tiếp)', ' (a page just loaded or hit gets R = 1; on a hit the pointer stays, after a load it moves to the next frame)'),
    };
    const frames = 3 + rand(2);
    const refs = Array.from({ length: 12 }, () => 1 + rand(6));
    const sol = solvePageReplacement(refs, frames, algo);
    return {
      id: `gen-vm-${seed}`,
      topic: 'virtual-memory',
      origin: 'generated',
      title: bi(`Thay thế trang ${labels[algo]} · ${frames} frame`, `Page replacement ${labels[algo]} · ${frames} frames`),
      prompt: bi(`Tiến trình được cấp ${frames} frame (ban đầu rỗng) với chuỗi tham chiếu 12 trang: ${refs.join(', ')}. Sử dụng thuật toán ${labels[algo]}${pageRules[algo]?.vi ?? ''}, tính số page fault và số page hit.`, `A process has ${frames} frames (empty at first) and this 12-page reference string: ${refs.join(', ')}. Using ${labels[algo]}${pageRules[algo]?.en ?? ''}, count the page faults and the page hits.`),
      fields: [
        { key: 'faults', label: bi('Số page fault', 'Page faults'), answer: sol.faults, type: 'number', tol: 0.001 },
        { key: 'hits', label: bi('Số page hit', 'Page hits'), answer: sol.hits, type: 'number', tol: 0.001 },
      ],
      visual: { kind: 'page-replacement', data: { algorithm: algo, frameCount: frames, refs, ...sol } },
      steps: explainPages(refs, algo, sol),
    };
  }

  if (topicId === 'file-system') {
    const d1 = 4 + rand(4);
    const d2 = [0, 4, 5, 6, 7][rand(5)];
    const d3 = [0, 1, 4, 5][rand(4)];
    const octal = `${d1}${d2}${d3}`;
    const sol = solveUnixPerm(octal);
    return {
      id: `gen-fs-${seed}`,
      topic: 'file-system',
      origin: 'generated',
      title: bi(`Quyền truy cập Unix/Linux · đổi mã ${octal}`, `Unix/Linux permissions · convert ${octal}`),
      prompt: bi(`Một tệp trong Unix/Linux có mã quyền bát phân (chmod) là ${octal}. Hãy viết chuỗi ký tự quyền 9 ký tự (dạng rwx...) và chuỗi nhị phân 9 bit (3 nhóm cách nhau bởi khoảng trắng).`, `A Unix/Linux file has octal permission code (chmod) ${octal}. Write the 9-character permission string (like rwx...) and the 9-bit binary string (3 groups separated by spaces).`),
      fields: [
        { key: 'sym', label: bi('Chuỗi quyền 9 ký tự (vd rwxr-x--x)', '9-character permission string (e.g. rwxr-x--x)'), answer: sol.symbolic, accepted: [sol.symbolic], type: 'text' },
        { key: 'bin', label: bi('Nhị phân 9 bit (vd 111 101 001)', '9-bit binary (e.g. 111 101 001)'), answer: sol.binary, accepted: [sol.binary, sol.binary.replace(/\s+/g, '')], type: 'text' },
      ],
      visual: { kind: 'unix-perm', data: sol },
      steps: sol.roles.map(r => bi(`${r.role.vi}: ${r.octal} = ${r.binary}₂ ⇒ ${r.symbolic} (r=${r.read ? 4 : 0}, w=${r.write ? 2 : 0}, x=${r.exec ? 1 : 0}).`, `${r.role.en}: ${r.octal} = ${r.binary}₂ ⇒ ${r.symbolic} (r=${r.read ? 4 : 0}, w=${r.write ? 2 : 0}, x=${r.exec ? 1 : 0}).`)),
    };
  }

  const algos = ['fcfs', 'sstf', 'scan', 'c-scan', 'look', 'c-look'];
  const labels = { fcfs: 'FCFS', sstf: 'SSTF', scan: 'SCAN', 'c-scan': 'C-SCAN', look: 'LOOK', 'c-look': 'C-LOOK' };
  const algo = algos[rand(algos.length)];
  const dir = rand(2) === 0 ? 'down' : 'up';
  const head = 35 + rand(110);
  const reqSet = new Set([8 + rand(head - 8), head + 1 + rand(189 - head)]);
  while (reqSet.size < 6) {
    const c = 8 + rand(182);
    if (c !== head) reqSet.add(c);
  }
  const requests = [...reqSet];
  const sol = solveDiskScheduling({ requests, head, cylinders: 200, algorithm: algo, direction: dir, countWrap: true });
  return {
    id: `gen-storage-${seed}`,
    topic: 'storage-system',
    origin: 'generated',
    title: bi(`Lập lịch đĩa ${labels[algo]} · head = ${head}`, `Disk scheduling ${labels[algo]} · head = ${head}`),
    prompt: bi(`Đĩa cứng có 200 cylinder (0–199). Đầu đọc đang ở cylinder ${head}${['scan', 'c-scan', 'look', 'c-look'].includes(algo) ? ` và di chuyển theo chiều ${dir === 'up' ? 'tăng' : 'giảm'}` : ''}. Hàng đợi yêu cầu: ${requests.join(', ')}. Dùng thuật toán ${labels[algo]}, tính tổng quãng đường di chuyển của đầu đọc${['c-scan', 'c-look'].includes(algo) ? ' (tính cả đoạn di chuyển vòng)' : ''}${['scan', 'c-scan'].includes(algo) ? '. Đầu đọc đi hết tới biên đĩa' : ''}${algo === 'sstf' ? '. Bằng khoảng cách thì chọn cylinder nhỏ hơn' : ''}.`, `A disk has 200 cylinders (0–199). The head is at cylinder ${head}${['scan', 'c-scan', 'look', 'c-look'].includes(algo) ? ` and moving ${dir === 'up' ? 'up' : 'down'}` : ''}. Request queue: ${requests.join(', ')}. Using ${labels[algo]}, find the total head movement${['c-scan', 'c-look'].includes(algo) ? ' (count the wrap-around move too)' : ''}${['scan', 'c-scan'].includes(algo) ? '. The head goes all the way to the edge of the disk' : ''}${algo === 'sstf' ? '. If two requests are equally close, pick the smaller cylinder' : ''}.`),
    fields: [{ key: 'move', label: bi('Tổng quãng đường (cylinder)', 'Total movement (cylinders)'), answer: sol.totalMovement, type: 'number', tol: 0.001 }],
    visual: { kind: 'disk', data: { ...sol, algorithm: labels[algo], direction: dir } },
    steps: explainDisk(sol, algo),
  };
}
