import { shuffle, shuffleOptions } from '../solvers.js';
import { EXERCISES, newNumbers } from './exercises.js';
import { QUESTIONS } from './questions.js';
import { newQuestion, questionType } from './question-variants.js';
import { TOPIC_MAP } from './topics.js';

export function topicPool(topicIds, { verified = true, extra = false, unverified = false, part } = {}) {
  const types = new Map();
  const add = (type, { id, topic }, make) => {
    const { ids = [], makers = [] } = types.get(type) ?? {};
    types.set(type, { topic, ids: [...ids, id], makers: [...makers, make] });
  };
  const questions = QUESTIONS.filter(q => topicIds.includes(q.topic) && (q.unverified ? unverified : q.extra ? extra : verified));
  if (part !== 'theory') {
    for (const q of questions) if (questionType(q.id) && TOPIC_MAP[q.topic].core) add(questionType(q.id), q, seed => shuffleOptions(newQuestion(q, seed)));
    for (const e of EXERCISES) if (verified && topicIds.includes(e.topic)) add(e.type, e, seed => newNumbers(e.id, seed));
  }
  const theory = part === 'calc' ? [] : questions.filter(q => !questionType(q.id));
  return { types: [...types.values()], theory, usual: types.size + theory.length, most: types.size * 2 + theory.length };
}

function takeTurns(list) {
  const seen = {};
  return list.map(x => ({ ...x, turn: seen[x.topic] = (seen[x.topic] ?? 0) + 1 })).sort((a, b) => a.turn - b.turn);
}

export function buildTopicTest(topicIds, count, { seed = Date.now(), verified, extra, unverified, part, answered = {} } = {}) {
  const { types, theory, usual } = topicPool(topicIds, { verified, extra, unverified, part });
  const oldestFirst = (list, ids) => {
    const last = x => Math.max(...ids(x).map(id => answered[id]?.date ?? 0));
    return shuffle(list).sort((a, b) => last(a) - last(b));
  };
  const pairs = oldestFirst(types, t => t.ids).map(({ topic, makers }) => {
    const list = shuffle(makers);
    return { topic, makes: [list[0], list[1 % list.length]] };
  });
  const once = [...pairs.map(({ topic, makes }) => ({ topic, make: makes[0] })), ...oldestFirst(theory, q => [q.id]).map(q => ({ topic: q.topic, make: () => shuffleOptions(q) }))];
  const first = takeTurns(part ? once : shuffle(once)).slice(0, count).map(x => x.make);
  const again = shuffle(pairs.map(({ makes }) => makes[1])).slice(0, Math.max(0, count - usual));
  const used = new Set();
  const items = [...first, ...again].map((make, i) => {
    let data;
    for (let k = 0; k < 20; k++) {
      data = make(`${seed}-${i}-${k}`);
      const text = JSON.stringify([data.id, data.prompt, data.table]);
      if (!used.has(text)) {
        used.add(text);
        break;
      }
    }
    return data;
  });
  return [...shuffle(items.filter(x => x.options)), ...shuffle(items.filter(x => x.fields))];
}

export function splitCustom(topicIds, { count, calcShare, ...pools }) {
  const calc = Math.round((count * calcShare) / 100);
  const wanted = { theory: count - calc, calc };
  const most = part => topicPool(topicIds, { ...pools, part }).most;
  return { wanted, got: { theory: Math.min(wanted.theory, most('theory')), calc: Math.min(wanted.calc, most('calc')) } };
}

export function buildCustom(topicIds, settings, { seed, answered } = {}) {
  const { count, calcShare, ...pools } = settings;
  const { got } = splitCustom(topicIds, settings);
  return ['theory', 'calc'].flatMap(part => buildTopicTest(topicIds, got[part], { ...pools, part, seed, answered }));
}
