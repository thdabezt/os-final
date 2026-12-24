import { shuffle, shuffleOptions } from '../solvers.js';
import { EXERCISES, newNumbers } from './exercises.js';
import { QUESTIONS } from './questions.js';
import { newQuestion, questionType } from './question-variants.js';
import { TOPICS } from './topics.js';

export const MOCK_PRESETS = {
  full: { calc: 35, theory: 15, problems: 29, minutes: 75 },
  medium: { calc: 21, theory: 9, problems: 15, minutes: 45 },
  quick: { calc: 14, theory: 6, problems: 10, minutes: 30 },
};

export const LIGHT_TOPICS = ['scheduling', 'virtual-memory'];

export const CONTENT = {
  scheduling: [
    ['sched-paper-09', 'ex-sched-q8-fcfs', 'ex-sched-pdf-fcfs'],
    ['sched-paper-11', 'sched-paper-13', 'ex-sched-q8-sjf', 'ex-sched-pdf-sjf', 'ex-sched-paper-single:tat4'],
    ['sched-paper-15', 'ex-sched-q8-srtf', 'ex-sched-pdf-srtf', 'ex-sched-paper-srtf'],
    ['sched-paper-18', 'ex-sched-q8-pri-p', 'ex-sched-q8-pri-np', 'ex-sched-pdf-pri-np', 'ex-sched-paper-prip', 'ex-sched-paper-single:totWt'],
    ['ex-sched-q8-rr', 'ex-sched-pdf-rr-q5', 'ex-sched-paper-rr'],
  ],
  threads: [
    ['ex-th-q6-7', 'ex-th-paper-23-24:q23'],
    ['ex-th-q6-8', 'ex-th-paper-23-24:q24'],
    ['th-q6-9', 'ex-th-q6-9'],
  ],
  deadlocks: [
    ['dl-q12-1', 'dl-q12-2', 'dl-q12-3', 'ex-dl-rag'],
    ['ex-dl-4-5', 'ex-dl-6', 'ex-dl-7-8'],
    ['dl-paper-calc', 'dl-09', 'ex-dl-slide-banker'],
    ['dl-q12-10', 'ex-dl-9-10'],
  ],
  'main-memory': [
    ['mem-q14-1', 'ex-mem-2-3'],
    ['ex-mem-4', 'ex-mem-5', 'ex-mem-6-7'],
    ['mem-08', 'mem-paper-calc', 'ex-mem-8', 'ex-mem-9-10', 'ex-mem-11'],
    ['ex-mem-12-14'],
    ['ex-mem-15-17'],
  ],
  'virtual-memory': [
    ['ex-vm-q1-2'],
    ['vm-paper-calc', 'ex-vm-q3-4', 'ex-vm-q5'],
    ['ex-vm-q6', 'ex-vm-q17-clock'],
    ['ex-vm-q7-8', 'ex-vm-q9-10'],
  ],
  'file-system': [
    ['fs-01', 'fs-paper-calc', 'ex-fs-761', 'ex-fs-reverse'],
    ['ex-fs-fat'],
    ['ex-fs-inode'],
  ],
  'storage-system': [
    ['ex-st-q18-fcfs', 'ex-st-slide-set:fcfs'],
    ['ex-st-slide-set:sstf'],
    ['st-paper-calc', 'ex-st-q18-scan', 'ex-st-look', 'ex-st-slide-set:scan'],
    ['ex-st-slide-set:cscan'],
    ['ex-st-q18-clook'],
  ],
};

const isLight = topic => LIGHT_TOPICS.includes(topic);
const byRank = list => shuffle(list).sort((a, b) => a.rank - b.rank);

function pickProblems({ calc, problems }) {
  const queue = byRank(Object.entries(CONTENT).flatMap(([topic, groups]) => shuffle(groups).map((group, i) => ({ topic, group, rank: isLight(topic) ? i * 2 : i }))));
  const picked = new Map();
  let left = calc;
  const take = ({ topic, group }) => {
    const [id, key] = shuffle(group)[0].split(':');
    const all = EXERCISES.find(e => e.id === id)?.fields.map(f => f.key) ?? [];
    const problem = picked.get(id) ?? { id, topic, all, asked: new Set() };
    if (all.length) problem.asked.add(key ?? shuffle(all)[0]);
    picked.set(id, problem);
    left--;
  };
  queue.splice(0, problems).forEach(take);
  for (const { topic, all, asked } of shuffle([...picked.values()])) {
    if (isLight(topic)) continue;
    for (const key of all) {
      if (left && !asked.has(key)) {
        asked.add(key);
        left--;
      }
    }
  }
  while (left && queue.length) take(queue.shift());
  return [...picked.values()];
}

function pickTheory(count, scope, answered) {
  const list = TOPICS.filter(t => scope === 'all' || t.core).flatMap(({ id: topic, core }) => {
    const oldestFirst = shuffle(QUESTIONS.filter(q => q.topic === topic && !(core && questionType(q.id))))
      .sort((a, b) => (answered[a.id]?.date ?? 0) - (answered[b.id]?.date ?? 0));
    const first = core ? (isLight(topic) ? 2 : 1) : 0;
    return oldestFirst.map((q, i) => ({ q, rank: i ? (isLight(topic) ? 100 : 2) + i : first }));
  });
  return byRank(list).slice(0, count).map(x => x.q);
}

export function buildMock({ scope, preset, answered = {}, seed = Date.now() }) {
  if (preset === 'calc-only') {
    const items = shuffle(Object.keys(CONTENT)).map((topic, i) => newNumbers(shuffle(EXERCISES.filter(e => e.topic === topic))[0].id, `${seed}-${i}`));
    return { items, minutes: 45 };
  }
  const plan = MOCK_PRESETS[preset];
  const question = (q, i) => shuffleOptions(questionType(q.id) ? newQuestion(q, `${seed}-${i}`) : q);
  const theory = pickTheory(plan.theory, scope, answered).map(question);
  const problems = shuffle(pickProblems(plan)).map(({ id, all, asked }, i) => {
    if (!all.length) return question(QUESTIONS.find(q => q.id === id), i);
    const ex = newNumbers(id, `${seed}-${i}`);
    return { ...ex, fields: ex.fields.filter(f => asked.has(f.key)), partial: asked.size < all.length };
  });
  return { items: [...theory, ...problems.filter(p => p.options), ...problems.filter(p => p.fields)], minutes: plan.minutes };
}
