import { shuffle, shuffleOptions } from '../solvers.js';
import { EXERCISES, newNumbers } from './exercises.js';
import { predictedGroups } from './predicted.js';
import { QUESTIONS } from './questions.js';
import { newQuestion, questionType } from './question-variants.js';
import { TOPICS } from './topics.js';

export const MOCK_PRESETS = {
  full: { calc: 42, theory: 18, scheduling: 6, problems: 26, minutes: 75 },
  medium: { calc: 21, theory: 9, scheduling: 3, problems: 13, minutes: 45 },
  quick: { calc: 14, theory: 6, scheduling: 2, problems: 9, minutes: 30 },
};

export const UNVERIFIED_PAPER = [
  { topic: 'scheduling', calc: true, count: 4 },
  { topic: 'deadlocks', calc: true, count: 3 },
  { topic: 'main-memory', calc: true, count: 5 },
  { topic: 'storage-system', calc: true, count: 1 },
  { topic: 'virtual-memory', calc: true, count: 2 },
  { topic: 'deadlocks', calc: false, count: 4 },
  { topic: 'file-system', calc: false, count: 13 },
  { topic: 'io-systems', calc: false, count: 4 },
  { topic: 'main-memory', calc: false, count: 4 },
  { topic: 'storage-system', calc: false, count: 5 },
  { topic: 'sync', calc: false, count: 5 },
  { topic: 'virtual-memory', calc: false, count: 5 },
];

export const unverifiedPaper = part => UNVERIFIED_PAPER.filter(({ calc }) => !part || calc === (part === 'calc'));

export const LIGHT_TOPICS = ['scheduling', 'virtual-memory'];

export const SCHEDULING = [
  { short: ['sched-paper-09'], long: ['ex-sched-q8-fcfs', 'ex-sched-pdf-fcfs'] },
  { short: ['sched-paper-11', 'sched-paper-13', 'ex-sched-paper-single:tat4'], long: ['ex-sched-q8-sjf', 'ex-sched-pdf-sjf'] },
  { short: ['sched-paper-15'], long: ['ex-sched-q8-srtf', 'ex-sched-pdf-srtf', 'ex-sched-paper-srtf'] },
  { short: ['sched-paper-18', 'ex-sched-paper-single:totWt'], long: ['ex-sched-q8-pri-p', 'ex-sched-q8-pri-np', 'ex-sched-pdf-pri-np', 'ex-sched-paper-prip'] },
  { short: [], long: ['ex-sched-q8-rr', 'ex-sched-pdf-rr-q5', 'ex-sched-paper-rr'] },
];

export const CONTENT = {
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
    ['vm-paper-calc', 'ex-vm-q3-4'],
    ['ex-vm-q5'],
    ['ex-vm-q6'],
    ['ex-vm-q17-clock'],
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
const longestAgo = (list, answered) => shuffle(list).sort((a, b) => (answered[a.id]?.date ?? 0) - (answered[b.id]?.date ?? 0));

export function pickProblems({ calc, scheduling, problems }) {
  const picked = new Map();
  let left = calc;
  const ask = (source, topic, count = 1) => {
    const [id, key] = source.split(':');
    const all = EXERCISES.find(e => e.id === id)?.fields.map(f => f.key) ?? [];
    const problem = picked.get(id) ?? { id, topic, all, asked: new Set() };
    const keys = (key ? [key] : shuffle(all).slice(0, count)).filter(k => !problem.asked.has(k));
    for (const k of keys) problem.asked.add(k);
    picked.set(id, problem);
    left -= all.length ? keys.length : 1;
  };

  const algorithms = shuffle(SCHEDULING);
  if (Math.random() < 0.5) ask(shuffle(algorithms.shift().long)[0], 'scheduling', scheduling);
  const short = byRank(algorithms.flatMap(a => shuffle(a.short).map((source, rank) => ({ source, rank }))));
  while (left > calc - scheduling) ask(short.shift().source, 'scheduling');

  const queue = byRank(Object.entries(CONTENT).flatMap(([topic, groups]) => shuffle(groups).map((group, rank) => ({ topic, group, rank }))));
  const next = ({ topic, group }) => ask(shuffle(group)[0], topic);
  queue.splice(0, problems).forEach(next);
  for (const { topic, all, asked } of shuffle([...picked.values()])) {
    if (isLight(topic)) continue;
    for (const key of all) {
      if (left && !asked.has(key)) {
        asked.add(key);
        left--;
      }
    }
  }
  while (left && queue.length) next(queue.shift());
  const spare = shuffle(Object.entries(CONTENT).flatMap(([topic, groups]) => (isLight(topic) ? [] : groups.flat().map(source => ({ topic, source })))));
  while (left) {
    const { topic, source } = spare.pop();
    if (!picked.has(source.split(':')[0])) ask(source, topic);
  }
  return [...picked.values()];
}

function pickTheory(count, scope, answered, extra, unverified) {
  const list = TOPICS.filter(t => scope === 'all' || t.core).flatMap(({ id: topic, core }) => {
    const oldestFirst = longestAgo(QUESTIONS.filter(q => q.topic === topic && (extra || !q.extra) && (unverified || !q.unverified) && !questionType(q.id)), answered);
    const first = core ? (isLight(topic) ? 2 : 1) : 0;
    return oldestFirst.map((q, i) => ({ q, rank: i ? (isLight(topic) ? 100 : 2) + i : first }));
  });
  return byRank(list).slice(0, count).map(x => x.q);
}

export function buildMock({ scope, preset, answered = {}, extra = false, unverified = false, part, seed = Date.now() }) {
  if (preset === 'unverified') {
    const items = unverifiedPaper(part).flatMap(({ topic, calc, count }) => longestAgo(QUESTIONS.filter(q => q.unverified && q.topic === topic && Boolean(questionType(q.id)) === calc), answered).slice(0, count));
    return { items: items.map((q, i) => shuffleOptions(questionType(q.id) ? newQuestion(q, `${seed}-${i}`) : q)), minutes: part ? undefined : 75 };
  }
  if (preset === 'predicted') {
    const ids = predicted => (part && part !== predicted ? [] : predictedGroups(predicted).map(group => shuffle(group)[0]));
    const question = id => QUESTIONS.find(q => q.id === id);
    const theory = ids('theory').map(id => shuffleOptions(question(id)));
    const problems = ids('calc').map((id, i) => (question(id) ? shuffleOptions(newQuestion(question(id), `${seed}-${i}`)) : newNumbers(id, `${seed}-${i}`)));
    return { items: [...theory, ...problems] };
  }
  if (preset === 'calc-only') {
    const items = shuffle(TOPICS.filter(t => t.core)).map(({ id: topic }, i) => newNumbers(shuffle(EXERCISES.filter(e => e.topic === topic))[0].id, `${seed}-${i}`));
    return { items, minutes: 45 };
  }
  const plan = MOCK_PRESETS[preset];
  const theory = pickTheory(plan.theory, scope, answered, extra, unverified).map(shuffleOptions);
  const problems = shuffle(pickProblems(plan)).map(({ id, all, asked }, i) => {
    if (!all.length) return shuffleOptions(newQuestion(QUESTIONS.find(q => q.id === id), `${seed}-${i}`));
    const ex = newNumbers(id, `${seed}-${i}`);
    return { ...ex, fields: ex.fields.filter(f => asked.has(f.key)), partial: asked.size < all.length };
  });
  return { items: [...theory, ...problems.filter(p => p.options), ...problems.filter(p => p.fields)], minutes: plan.minutes };
}
