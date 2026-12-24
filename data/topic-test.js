import { shuffle, shuffleOptions } from '../solvers.js';
import { EXERCISES, newNumbers } from './exercises.js';
import { QUESTIONS } from './questions.js';
import { newQuestion, questionType } from './question-variants.js';

export function topicPool(topicId, extra = false) {
  const types = new Map();
  const add = (type, make) => types.set(type, [...(types.get(type) ?? []), make]);
  const questions = QUESTIONS.filter(q => q.topic === topicId && (extra || !q.extra));
  for (const q of questions) if (questionType(q.id)) add(questionType(q.id), seed => shuffleOptions(newQuestion(q, seed)));
  for (const e of EXERCISES) if (e.topic === topicId) add(e.type, seed => newNumbers(e.id, seed));
  const theory = questions.filter(q => !questionType(q.id));
  return { types: [...types.values()], theory, usual: types.size + theory.length, most: types.size * 2 + theory.length };
}

export function buildTopicTest(topicId, count, seed = Date.now(), extra = false) {
  const { types, theory, usual } = topicPool(topicId, extra);
  const pairs = types.map(makers => {
    const list = shuffle(makers);
    return [list[0], list[1 % list.length]];
  });
  const once = [...pairs.map(([make]) => make), ...theory.map(q => () => shuffleOptions(q))];
  const again = shuffle(pairs.map(([, make]) => make)).slice(0, Math.max(0, count - usual));
  const used = new Set();
  const items = [...shuffle(once).slice(0, count), ...again].map((make, i) => {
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
