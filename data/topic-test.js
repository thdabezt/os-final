import { shuffle, shuffleOptions } from '../solvers.js';
import { EXERCISES, newNumbers } from './exercises.js';
import { QUESTIONS } from './questions.js';
import { newQuestion, questionType } from './question-variants.js';

export function topicPool(topicIds, { extra = false, part } = {}) {
  const types = new Map();
  const add = (type, topic, make) => types.set(type, { topic, makers: [...(types.get(type)?.makers ?? []), make] });
  const questions = QUESTIONS.filter(q => topicIds.includes(q.topic) && (extra || !q.extra));
  if (part !== 'theory') {
    for (const q of questions) if (questionType(q.id)) add(questionType(q.id), q.topic, seed => shuffleOptions(newQuestion(q, seed)));
    for (const e of EXERCISES) if (topicIds.includes(e.topic)) add(e.type, e.topic, seed => newNumbers(e.id, seed));
  }
  const theory = part === 'calc' ? [] : questions.filter(q => !questionType(q.id));
  return { types: [...types.values()], theory, usual: types.size + theory.length, most: types.size * 2 + theory.length };
}

function takeTurns(list) {
  const seen = {};
  return list.map(x => ({ ...x, turn: seen[x.topic] = (seen[x.topic] ?? 0) + 1 })).sort((a, b) => a.turn - b.turn);
}

export function buildTopicTest(topicIds, count, { seed = Date.now(), extra, part, answered = {} } = {}) {
  const { types, theory, usual } = topicPool(topicIds, { extra, part });
  const pairs = types.map(({ topic, makers }) => {
    const list = shuffle(makers);
    return { topic, makes: [list[0], list[1 % list.length]] };
  });
  const oldestFirst = shuffle(theory).sort((a, b) => (answered[a.id]?.date ?? 0) - (answered[b.id]?.date ?? 0));
  const once = [...pairs.map(({ topic, makes }) => ({ topic, make: makes[0] })), ...oldestFirst.map(q => ({ topic: q.topic, make: () => shuffleOptions(q) }))];
  const first = takeTurns(part === 'theory' ? once : shuffle(once)).slice(0, count).map(x => x.make);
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
