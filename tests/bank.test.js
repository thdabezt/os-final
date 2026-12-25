import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { TOPICS, TOPIC_MAP } from '../data/topics.js';
import { GUIDES } from '../data/guides.js';
import { NOTES } from '../data/notes.js';
import { FIGURES } from '../data/figures.js';
import { QUESTIONS } from '../data/questions.js';
import { EXERCISES, newNumbers } from '../data/exercises.js';
import { newQuestion, questionType } from '../data/question-variants.js';
import { buildCustom, buildTopicTest, splitCustom, topicPool } from '../data/topic-test.js';
import { CONTENT, LIGHT_TOPICS, MOCK_PRESETS, SCHEDULING, UNVERIFIED_PAPER, buildMock, pickProblems } from '../data/mock.js';
import { EN } from '../data/en.js';
import { PREDICTED, predictedGroups } from '../data/predicted.js';
import { DECKS, slidePath } from '../deck.js';
import { layoutGantt, numericCorrect, textCorrect, shuffleOptions } from '../solvers.js';

const variants = count => Array.from({ length: count }, (_, seed) => [
  ...EXERCISES.map(e => newNumbers(e.id, seed)),
  ...QUESTIONS.filter(q => questionType(q.id)).map(q => newQuestion(q, seed)),
]).flat();

test('Topics split cleanly into 7 core (with calc) and 5 extended (theory only)', () => {
  const core = TOPICS.filter(t => t.core);
  const ext = TOPICS.filter(t => !t.core);
  assert.deepEqual(TOPICS.map(t => t.id), ['intro', 'process', 'ipc', 'threads', 'scheduling', 'sync', 'deadlocks', 'main-memory', 'virtual-memory', 'file-system', 'storage-system', 'io-systems']);
  assert.deepEqual(TOPICS.map(t => Number(t.code)), TOPICS.map((_, i) => i + 1));
  assert.equal(core.length, 7);
  assert.equal(ext.length, 5);
  assert.ok(core.every(t => t.hasCalc === true));
  assert.ok(ext.every(t => t.hasCalc === false));
  for (const t of TOPICS) {
    assert.ok(GUIDES[t.id], `missing guide for ${t.id}`);
    assert.ok(GUIDES[t.id].glossary?.length >= 6, `glossary for ${t.id}`);
    for (const g of GUIDES[t.id].glossary) {
      assert.ok(g.term && g.desc.length >= 12, `glossary entry ${t.id}.${g.term}`);
    }
    assert.ok(GUIDES[t.id].concepts.length >= 2, `concepts for ${t.id}`);
    assert.ok(GUIDES[t.id].walkthroughs.length >= 1, `worked examples for ${t.id}`);
    for (const w of GUIDES[t.id].walkthroughs) {
      assert.ok(w.tab && w.title && w.method.length >= 1, `walkthrough shape ${t.id}.${w.id}`);
      assert.ok(w.example?.prompt && w.example?.steps?.length >= 1 && w.example?.answer, `concrete example ${t.id}.${w.id}`);
    }
    if (t.core) {
      assert.ok(GUIDES[t.id].walkthroughs.length >= 3, `core topic ${t.id} should have tabbed walkthroughs`);
      assert.ok(GUIDES[t.id].formulas.length >= 1, `formulas for ${t.id}`);
    }
  }
});

test('Theory notes: every topic, and every theory question belongs to a part', () => {
  assert.deepEqual(Object.keys(NOTES).sort(), TOPICS.map(t => t.id).sort());
  for (const [topic, parts] of Object.entries(NOTES)) {
    for (const part of parts) {
      assert.ok(part.title && part.points.length + (part.table?.rows.length ?? 0) > 0, `${topic}: empty part`);
      for (const row of part.table?.rows ?? []) assert.equal(row.length, part.table.headers.length, `${topic}: ${part.title.vi}`);
    }
    const theory = QUESTIONS.filter(q => q.topic === topic && !questionType(q.id)).map(q => q.id);
    assert.deepEqual([...new Set(parts.flatMap(p => p.covers))].sort(), theory.sort(), topic);
  }
});

test('Theory notes: pictures stay inside their frame, and every one is used', () => {
  const parts = Object.values(NOTES).flat();
  assert.deepEqual(parts.flatMap(p => p.figure ?? []).sort(), Object.keys(FIGURES).sort());
  for (const [name, { height, caption, boxes = [], arrows = [], labels = [] }] of Object.entries(FIGURES)) {
    assert.ok(caption, name);
    const points = [
      ...boxes.flatMap(([x, y, w, h]) => [[x, y], [x + w, y + h]]),
      ...arrows.flatMap(([p]) => p.flatMap((x, i) => (i % 2 ? [] : [[x, p[i + 1]]]))),
      ...labels.map(([x, y]) => [x, y]),
    ];
    for (const [x, y] of points) assert.ok(x >= 0 && x <= 460 && y >= 0 && y <= height, `${name}: ${x}, ${y}`);
  }
  for (const { demo } of parts) if (demo) assert.ok(/^[a-z-]+$/.test(demo[0]) && demo[1] >= 1 && demo[2], String(demo));
});

test('Every formula explains its own symbols', () => {
  const read = (v, lang) => (typeof v === 'string' ? (lang === 'en' ? EN[v] ?? v : v) : v[lang]);
  for (const [topic, guide] of Object.entries(GUIDES)) {
    for (const f of guide.formulas) {
      assert.ok(f.terms?.length, `${topic}: ${f.expr}`);
      for (const lang of ['vi', 'en']) {
        const shown = `${read(f.expr, lang)} ${read(f.note, lang)}`;
        for (const [symbol] of f.terms) {
          for (const part of read(symbol, lang).split(' ')) assert.ok(shown.includes(part), `${topic} ${lang}: ${part} is not in ${shown}`);
        }
      }
    }
  }
});

test('Question bank integrity (single and multi-select)', () => {
  const ids = new Set();
  for (const q of QUESTIONS) {
    assert.ok(!ids.has(q.id), `duplicate question id ${q.id}`);
    ids.add(q.id);
    assert.ok(TOPIC_MAP[q.topic], `unknown topic ${q.topic}`);
    assert.ok(q.options.length >= 2, `options for ${q.id}`);
    if (q.kind === 'single') {
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, `answer for ${q.id}`);
    } else {
      assert.equal(q.kind, 'multi');
      assert.ok(Array.isArray(q.answer) && q.answer.length >= (q.unverified ? 1 : 2), `multi answer for ${q.id}`);
      for (const idx of q.answer) assert.ok(idx >= 0 && idx < q.options.length, `multi idx ${q.id}`);
    }
    assert.ok((q.explanation.vi ?? q.explanation).length > 15, `explanation for ${q.id}`);
  }
  const multiCount = QUESTIONS.filter(q => q.kind === 'multi').length;
  assert.ok(multiCount >= 12, `expected multi-select questions, got ${multiCount}`);
});

test('Shuffled options keep the same right answers and spread them out', () => {
  const texts = list => list.map(o => o.vi ?? o).sort();
  const rightTexts = q => texts([q.answer].flat().map(i => q.options[i]));
  const positions = new Set();
  for (const q of QUESTIONS) {
    for (let i = 0; i < 20; i++) {
      const s = shuffleOptions(q);
      assert.deepEqual(texts(s.options), texts(q.options), `options of ${q.id}`);
      assert.deepEqual(rightTexts(s), rightTexts(q), `answers of ${q.id}`);
      if (q.fixedOrder || q.options.length === 2) assert.equal(s, q, `fixed order ${q.id}`);
      if (q.id === 'th-q6-1') positions.add(s.answer);
    }
  }
  assert.ok(positions.size > 1, 'right answer moves');
});

test('Exercise bank covers only the 7 core topics and self-validates every answer', () => {
  const ids = new Set();
  const perTopic = {};
  for (const ex of EXERCISES) {
    assert.ok(!ids.has(ex.id), `duplicate exercise id ${ex.id}`);
    ids.add(ex.id);
    const topic = TOPIC_MAP[ex.topic];
    assert.ok(topic && topic.core && topic.hasCalc, `exercise ${ex.id} must belong to a core calc topic`);
    perTopic[ex.topic] = (perTopic[ex.topic] || 0) + 1;
    assert.ok(ex.fields.length >= 1, `fields for ${ex.id}`);
    assert.ok(ex.steps.length >= 1, `steps for ${ex.id}`);
    for (const f of ex.fields) {
      if (f.type === 'text') {
        assert.ok(textCorrect(String(f.answer), f.accepted ?? [f.answer], { unorderedSet: Boolean(f.unorderedSet) }), `self-check text ${ex.id}.${f.key}`);
      } else {
        assert.ok(numericCorrect(String(f.answer), f.answer, f.tol ?? 0.01), `self-check num ${ex.id}.${f.key}`);
      }
    }
  }
  for (const t of TOPICS.filter(x => x.core)) {
    assert.ok((perTopic[t.id] || 0) >= 3, `core topic ${t.id} needs at least 3 fixed exercises`);
  }
  for (const t of TOPICS.filter(x => !x.core)) {
    assert.equal(perTopic[t.id] || 0, 0, `theory-only topic ${t.id} must have 0 calculation exercises`);
  }
});

test('Scheduling table B: all 5 algorithms, RR graded requeue-first', () => {
  const expected = {
    'ex-sched-pdf-fcfs': [17.25, 17.25, 22.75],
    'ex-sched-pdf-sjf': [13.125, 13.125, 18.625],
    'ex-sched-pdf-srtf': [11.625, 9.125, 17.125],
    'ex-sched-pdf-pri-np': [17.875, 17.875, 23.375],
    'ex-sched-pdf-rr-q5': [20, 13, 25.5],
  };
  for (const [id, answers] of Object.entries(expected)) {
    assert.deepEqual(EXERCISES.find(e => e.id === id)?.fields.map(f => f.answer), answers, id);
  }
});

test('Every calculation question explains its steps, and the worked result is the marked answer', () => {
  const byId = Object.fromEntries(QUESTIONS.map(q => [q.id, q]));
  const calc = QUESTIONS.filter(q => questionType(q.id));
  assert.deepEqual([calc.filter(q => !q.unverified).length, calc.filter(q => q.unverified).length], [20, 21]);
  for (const q of [...calc, byId['mem-q13-2']]) assert.ok(q.steps?.length >= 2, `steps for ${q.id}`);

  const right = id => byId[id].options[byId[id].answer];
  const data = id => byId[id].visual.data;
  for (const id of ['sched-paper-09', 'sched-paper-11', 'sched-paper-15']) assert.equal(data(id).segments.map(s => s.id).join(', '), right(id), id);
  assert.equal(String(data('sched-paper-13').throughput), right('sched-paper-13'));
  assert.equal(String(data('sched-paper-18').totals.waiting), right('sched-paper-18'));
  assert.equal(String(data('vm-paper-calc').faults), right('vm-paper-calc'));
  assert.equal(`${data('fs-01').binary} (${data('fs-01').symbolic})`, right('fs-01'));
  assert.equal(`chmod ${data('fs-paper-calc').octal}`, right('fs-paper-calc'));
  assert.equal(data('st-paper-calc').order.join(' → '), right('st-paper-calc'));
  const marked = {
    'unv-1': '11', 'unv-2': '55', 'unv-3': '15', 'unv-4': '75', 'unv-56': 'P1, P1, P1, P2, P3, P2, P3',
    'unv-5': [0], 'unv-6': [0, 3], 'unv-7': [1, 2], 'unv-57': [0, 1, 3], 'unv-58': [1, 3],
    'unv-8': 'Page number = 2, offset = 0', 'unv-11': 'Page number = 0, offset = 1023', 'unv-60': 'Page number = 4, offset = 3',
    'unv-9': [1, 3], 'unv-10': '400 ms', 'unv-12': 'int (32 bit)', 'unv-61': '16 MB', 'unv-59': [2, 3],
    'unv-13': '65, 67, 98, 122, 124, 183, 14, 37', 'unv-14': '9', 'unv-15': '1, 2, 3, 4, 5, 4',
  };
  for (const [id, answer] of Object.entries(marked)) assert.deepEqual(Array.isArray(answer) ? byId[id].answer : right(id), answer, id);
});

test('New numbers keep the problem type: same id, same fields, valid answers, different numbers', () => {
  for (const e of EXERCISES) {
    const prompts = new Set();
    for (let seed = 0; seed < 60; seed++) {
      const v = newNumbers(e.id, seed);
      assert.equal(v.id, e.id);
      assert.equal(v.type, e.type);
      assert.deepEqual(v.fields.map(f => f.key), e.fields.map(f => f.key), e.id);
      for (const f of v.fields) {
        const ok = f.type === 'text' ? textCorrect(String(f.answer), f.accepted, { unorderedSet: Boolean(f.unorderedSet) }) : numericCorrect(String(f.answer), f.answer, f.tol);
        assert.ok(ok, `${e.id} seed ${seed} ${f.key}`);
      }
      prompts.add(JSON.stringify([v.prompt, v.table]));
    }
    assert.ok(prompts.size > 20, `${e.id} has only ${prompts.size} variants in 60`);
  }
});

test('New calculation questions have distinct options and one clear answer', () => {
  for (const q of QUESTIONS.filter(x => questionType(x.id))) {
    for (let seed = 0; seed < 60; seed++) {
      const v = newQuestion(q, seed);
      const options = v.options.map(o => o.vi ?? o);
      assert.equal(new Set(options).size, options.length, `${q.id} seed ${seed}: ${options}`);
      assert.ok([v.answer].flat().every(i => i >= 0 && i < options.length) && [v.answer].flat().length, `${q.id} seed ${seed}`);
      assert.ok(v.steps.length >= 2, `${q.id} seed ${seed}`);
    }
  }
});

test('Gantt scratch board: the right blocks in order rebuild every scheduling chart', () => {
  const calc = [...EXERCISES, ...QUESTIONS.filter(q => questionType(q.id)), ...variants(20)].filter(x => x.topic === 'scheduling');
  const seen = new Set();
  for (const { id, visual } of calc) {
    for (const { data } of [visual].flat()) {
      const blocks = data.segments.filter(s => s.id !== 'idle').map(s => ({ id: s.id, time: s.end - s.start }));
      assert.deepEqual(layoutGantt(blocks, data.metrics), data.segments, id);
      assert.equal(data.quantum > 0, data.algorithm === 'rr', id);
      seen.add(data.algorithm);
    }
  }
  assert.deepEqual([...seen].sort(), ['fcfs', 'priority', 'priority-preemptive', 'rr', 'sjf', 'srtf']);
  assert.deepEqual(layoutGantt([{ id: 'P2', time: 3 }, { id: 'P1', time: 2 }], [{ id: 'P1', arrival: 0 }, { id: 'P2', arrival: 4 }]), [
    { id: 'idle', start: 0, end: 4 },
    { id: 'P2', start: 4, end: 7 },
    { id: 'P1', start: 7, end: 9 },
  ]);
});

test('Whole-topic test: every type once by default, twice at most, theory never repeats', () => {
  for (const [t, extra] of TOPICS.flatMap(topic => [[topic, false], [topic, true]])) {
    const { types, theory, usual, most } = topicPool([t.id], { extra });
    assert.equal(theory.some(q => q.extra), extra, t.id);
    assert.equal(usual, types.length + theory.length);
    assert.equal(types.length > 0, t.core, `${t.id}: only core topics have problems`);
    const typeOf = item => (item.options ? questionType(item.id) : item.type);
    for (const count of [1, Math.ceil(usual / 2), usual, usual + 1, most]) {
      if (count > most) continue;
      const items = buildTopicTest([t.id], count, { seed: 7, extra });
      assert.equal(items.length, count, `${t.id} ${count}`);
      const theoryIds = items.filter(x => !typeOf(x)).map(x => x.id);
      assert.equal(new Set(theoryIds).size, theoryIds.length, `${t.id}: theory repeats`);
      const uses = {};
      for (const x of items.filter(typeOf)) uses[typeOf(x)] = (uses[typeOf(x)] ?? 0) + 1;
      assert.ok(Object.values(uses).every(n => n <= (count > usual ? 2 : 1)), `${t.id} ${count}: ${JSON.stringify(uses)}`);
      if (count >= usual) assert.equal(Object.keys(uses).length, types.length, `${t.id}: a type is missing`);
      if (count >= usual) assert.equal(theoryIds.length, theory.length, `${t.id}: theory is missing`);
      assert.ok(items.every(x => x.steps?.length || x.explanation), `${t.id}: a question has no solution`);
      assert.ok(items.filter(typeOf).every(x => x.origin === 'generated'), `${t.id}: old numbers`);
      const texts = items.map(x => JSON.stringify([x.id, x.prompt, x.table]));
      assert.equal(new Set(texts).size, texts.length, `${t.id}: same problem twice`);
    }
  }
});

test('Review sets: only theory or only problems, spread over the chosen topics', () => {
  const answered = Object.fromEntries(QUESTIONS.filter(q => q.id.startsWith('dl-')).map(q => [q.id, { date: 1 }]));
  for (const all of [false, true]) {
    const topicIds = TOPICS.filter(t => all || t.core).map(t => t.id);
    for (const extra of [false, true]) {
      const theory = topicPool(topicIds, { extra, part: 'theory' });
      const calc = topicPool(topicIds, { extra, part: 'calc' });
      const both = topicPool(topicIds, { extra });
      assert.equal(theory.types.length + calc.theory.length, 0);
      assert.deepEqual([theory.usual, calc.usual], [both.theory.length, both.types.length]);
      for (const count of [topicIds.length, 50, theory.most]) {
        const items = buildTopicTest(topicIds, count, { part: 'theory', extra, answered });
        assert.equal(items.length, count);
        assert.equal(new Set(items.map(x => x.id)).size, count, 'theory repeats');
        assert.ok(items.every(x => x.options && !questionType(x.id) && (extra || !x.extra)));
        assert.equal(new Set(items.map(x => x.topic)).size, topicIds.length);
      }
      for (const count of [7, calc.usual, calc.most]) {
        const items = buildTopicTest(topicIds, count, { part: 'calc', extra });
        assert.equal(items.length, count);
        assert.ok(items.every(x => x.origin === 'generated' && x.steps.length && TOPIC_MAP[x.topic].core));
        const uses = {};
        for (const x of items) uses[questionType(x.id) ?? x.type] = (uses[questionType(x.id) ?? x.type] ?? 0) + 1;
        assert.ok(Object.values(uses).every(n => n <= (count > calc.usual ? 2 : 1)));
        if (count >= calc.usual) assert.equal(Object.keys(uses).length, calc.types.length);
      }
    }
  }
  const fresh = buildTopicTest(['deadlocks'], 12, { part: 'theory', extra: true, answered: Object.fromEntries(Object.entries(answered).filter(([id]) => !id.includes('-x'))) });
  assert.ok(fresh.every(x => x.extra), 'answered questions come last');

  const typeOf = x => questionType(x.id) ?? x.type;
  const done = {};
  const types = new Set();
  const { usual } = topicPool(['main-memory'], { part: 'calc' });
  for (let date = 1; date <= 2; date++) {
    for (const x of buildTopicTest(['main-memory'], Math.ceil(usual / 2), { part: 'calc', answered: done })) {
      done[x.id] = { date };
      types.add(typeOf(x));
    }
  }
  assert.equal(types.size, usual, 'two half sets cover every type');
});

test('Mock exam: 70% calculation, every topic and problem type, new numbers each time', () => {
  const core = TOPICS.filter(t => t.core).map(t => t.id);
  const sources = [...Object.values(CONTENT).flat(2), ...SCHEDULING.flatMap(a => [...a.short, ...a.long])].map(s => s.split(':')[0]);
  const calcIds = [...EXERCISES, ...QUESTIONS.filter(q => questionType(q.id) && !q.unverified)].filter(x => core.includes(x.topic)).map(x => x.id);
  assert.deepEqual([...new Set(sources)].sort(), calcIds.sort());
  const isLong = x => x.topic === 'scheduling' && Boolean(x.table);
  assert.deepEqual(EXERCISES.filter(isLong).map(e => e.id).sort(), SCHEDULING.flatMap(a => a.long).sort());
  const longSeen = new Set();
  const extraSeen = new Set();
  assert.equal(Object.values(CONTENT).flat().length, MOCK_PRESETS.full.problems);
  const isCalc = x => x.fields || questionType(x.id);
  const size = x => x.fields?.length ?? 1;
  const count = list => list.reduce((n, x) => n + size(x), 0);
  for (const scope of ['core', 'all']) {
    for (const [preset, plan] of Object.entries(MOCK_PRESETS)) {
      assert.equal(plan.calc / (plan.calc + plan.theory), 0.7);
      for (let run = 0; run < 20; run++) {
        const extra = run % 2 === 1;
        const { items } = buildMock({ scope, preset, extra, seed: run });
        const name = `${scope} ${preset} ${run}`;
        if (items.some(x => x.extra)) extraSeen.add(extra);
        assert.equal(count(items.filter(isCalc)), plan.calc, name);
        assert.equal(count(items.filter(x => !isCalc(x))), plan.theory, name);
        assert.equal(new Set(items.map(x => x.id)).size, items.length, `${name}: same question twice`);
        const topics = new Set(items.map(x => x.topic));
        for (const t of TOPICS) assert.equal(topics.has(t.id), scope === 'all' || t.core, `${name}: ${t.id}`);
        assert.ok(items.filter(isCalc).every(x => x.origin === 'generated' && x.steps.length), `${name}: old numbers or no solution`);
        assert.ok(items.filter(isCalc).every(x => core.includes(x.topic)), `${name}: problem from an extended topic`);
        const long = items.filter(isLong);
        assert.ok(long.length <= 1, `${name}: more than one long scheduling problem`);
        longSeen.add(!long.length ? 'none' : long[0].id.includes('-rr') ? 'rr' : 'other');
        assert.equal(count(items.filter(x => x.topic === 'scheduling' && isCalc(x))), plan.scheduling, name);
        if (preset !== 'full') continue;
        const asked = new Set(items.flatMap(x => [x.id, ...(x.fields ?? []).map(f => `${x.id}:${f.key}`)]));
        for (const [topic, groups] of Object.entries(CONTENT)) {
          for (const group of groups) assert.ok(group.some(s => asked.has(s)), `${name}: ${topic} misses ${group[0]}`);
          if (LIGHT_TOPICS.includes(topic)) assert.equal(count(items.filter(x => x.topic === topic)), groups.length + 1, `${name}: ${topic}`);
        }
      }
    }
  }
  assert.deepEqual([...longSeen].sort(), ['none', 'other', 'rr']);
  assert.deepEqual([...extraSeen], [true]);
  const [a, b] = [1, 2].map(seed => new Map(buildMock({ scope: 'core', preset: 'calc-only', seed }).items.map(x => [x.id, JSON.stringify([x.prompt, x.table])])));
  assert.equal(a.size, 7);
  for (const [id, text] of a) assert.notEqual(text, b.get(id));
});

test('Mock exam: the number of calculation questions is always exact', () => {
  for (const [preset, plan] of Object.entries(MOCK_PRESETS)) {
    for (let run = 0; run < 3000; run++) {
      const problems = pickProblems(plan);
      assert.equal(problems.reduce((n, p) => n + (p.all.length ? p.asked.size : 1), 0), plan.calc, preset);
      assert.equal(new Set(problems.map(p => p.id)).size, problems.length, preset);
    }
  }
});

test('Mock exam: theory questions answered longest ago come first', () => {
  const answered = {};
  for (let run = 1; run <= 6; run++) {
    for (const x of buildMock({ scope: 'core', preset: 'full', answered, seed: run }).items) answered[x.id] = { date: run };
  }
  const theory = QUESTIONS.filter(q => !q.extra && !q.unverified && TOPIC_MAP[q.topic].core && !questionType(q.id) && !LIGHT_TOPICS.includes(q.topic));
  assert.deepEqual(theory.filter(q => !answered[q.id]).map(q => q.id), []);
});

test('Unverified questions: only in tests when asked for, and in their own mock', () => {
  const all = QUESTIONS.filter(q => q.unverified);
  assert.equal(all.length, 88);
  const ids = TOPICS.map(t => t.id);
  const pool = opts => topicPool(ids, opts);
  assert.equal(pool({ unverified: true }).theory.length - pool({}).theory.length, 67);
  assert.ok(pool({}).theory.every(q => !q.unverified) && pool({}).types.every(t => t.ids.every(id => !id.startsWith('unv-'))));
  const seen = unverified => Array.from({ length: 10 }, () => buildMock({ scope: 'all', preset: 'full', unverified }).items).flat().some(q => q.unverified);
  assert.deepEqual([seen(false), seen(true)], [false, true]);
  const wanted = UNVERIFIED_PAPER.flatMap(({ topic, count }) => Array(count).fill(topic));
  for (let run = 0; run < 20; run++) {
    const { items, minutes } = buildMock({ preset: 'unverified', seed: run });
    assert.equal(minutes, 75);
    assert.deepEqual(items.map(q => q.topic), wanted);
    assert.equal(new Set(items.map(q => q.id)).size, 55);
    assert.ok(items.every(q => q.unverified && q.options));
    assert.equal(items.filter(q => questionType(q.id)).length, 15);
    assert.ok(items.filter(q => questionType(q.id)).every(q => q.origin === 'generated' && q.steps.length));
  }
  for (const [part, count] of [['theory', 40], ['calc', 15]]) {
    const { items, minutes } = buildMock({ preset: 'unverified', part });
    assert.deepEqual([items.length, minutes], [count, undefined]);
    assert.ok(items.every(q => Boolean(questionType(q.id)) === (part === 'calc')), part);
  }
});

test('Predicted exam covers every predicted point once, in both parts', () => {
  const ids = PREDICTED.flatMap(x => [...x.theory, ...x.calc]).flat();
  assert.equal(new Set(ids).size, ids.length, 'an id is listed twice');
  for (const { topic, theory, calc } of PREDICTED) {
    for (const id of theory.flat()) assert.ok(QUESTIONS.some(q => q.id === id && q.topic === topic && !questionType(id)), id);
    for (const id of calc.flat()) assert.ok([...QUESTIONS, ...EXERCISES].some(x => x.id === id && x.topic === topic && (x.fields || questionType(id))), id);
  }
  const groups = { theory: predictedGroups('theory'), calc: predictedGroups('calc') };
  for (let seed = 0; seed < 20; seed++) {
    for (const [part, wanted] of [['', [...groups.theory, ...groups.calc]], ['theory', groups.theory], ['calc', groups.calc]]) {
      const { items, minutes } = buildMock({ preset: 'predicted', part, seed });
      assert.equal(minutes, undefined);
      assert.equal(items.length, wanted.length);
      assert.ok(wanted.every((group, i) => group.includes(items[i].id)), part);
    }
  }
});

test('Custom exam: size, calculation share, sources and lessons are respected', () => {
  const core = TOPICS.filter(t => t.core).map(t => t.id);
  const all = TOPICS.map(t => t.id);
  const source = x => (x.unverified ? 'unverified' : x.extra ? 'extra' : 'verified');
  const isCalc = x => Boolean(x.fields || questionType(x.id));
  for (const topicIds of [core, all]) {
    for (let mask = 0; mask < 8; mask++) {
      const pools = { verified: Boolean(mask & 1), extra: Boolean(mask & 2), unverified: Boolean(mask & 4) };
      for (const [count, calcShare] of [[60, 30], [25, 0], [20, 100], [150, 50], [1, 50]]) {
        const settings = { count, calcShare, ...pools };
        const { wanted, got } = splitCustom(topicIds, settings);
        const items = buildCustom(topicIds, settings, { seed: mask });
        const name = JSON.stringify({ topics: topicIds.length, ...settings });
        assert.equal(wanted.calc + wanted.theory, count, name);
        assert.deepEqual([items.filter(isCalc).length, items.filter(x => !isCalc(x)).length], [got.calc, got.theory], name);
        assert.ok(items.every(x => pools[source(x)] && topicIds.includes(x.topic)), name);
        assert.equal(new Set(items.map(x => JSON.stringify([x.id, x.prompt, x.table, x.options?.map(o => JSON.stringify(o)).sort()]))).size, items.length, `${name}: repeated question`);
        if (pools.verified && count <= 60) assert.deepEqual(got, wanted, name);
      }
    }
  }
  assert.deepEqual(splitCustom(core, { count: 10, calcShare: 50, verified: false, extra: true, unverified: false }).got, { theory: 5, calc: 0 });
  const settings = { count: 10, calcShare: 50, verified: true, extra: true, unverified: true };
  for (const topicIds of [...TOPICS.map(t => [t.id]), ['intro', 'scheduling'], TOPICS.slice(2).map(t => t.id)]) {
    const items = buildCustom(topicIds, settings, { seed: 1 });
    assert.ok(items.length >= 5 && items.every(x => topicIds.includes(x.topic)), topicIds.join());
  }
  assert.equal(buildCustom([], settings, { seed: 1 }).length, 0);
});

test('Option length does not give the answer away', () => {
  const originalWording = ['th-q6-2', 'st-q18-4', 'sync-q11-2', 'intro-q1-1'];
  const own = QUESTIONS.filter(q => !q.unverified);
  const english = own.map(q => ({ ...q, options: q.options.map(o => EN[o] ?? o) }));
  for (const bank of [own, english]) {
    const singles = bank.filter(q => q.kind === 'single' && q.options.length > 2);
    let longest = 0;
    for (const q of singles) {
      const right = q.options[q.answer].length;
      const wrong = Math.max(...q.options.filter((_, i) => i !== q.answer).map(o => o.length));
      assert.ok(originalWording.includes(q.id) || right <= Math.max(wrong * 1.1, wrong + 3), `right option of ${q.id} stands out: ${right} vs ${wrong}`);
      if (right > wrong) longest += 1;
    }
    assert.ok(longest <= singles.length / 3, `right option is the longest in ${longest} of ${singles.length}`);
    for (const q of bank.filter(x => x.kind === 'multi' && x.answer.length < x.options.length)) {
      const right = Math.min(...q.answer.map(i => q.options[i].length));
      const wrong = Math.max(...q.options.filter((_, i) => !q.answer.includes(i)).map(o => o.length));
      assert.ok(right <= wrong, `every right option of ${q.id} is longer than every wrong one`);
    }
  }
});

test('Site text stands on its own, without pointing at course files', async () => {
  const noIds = list => list.map(({ id, type, ...rest }) => rest);
  const generated = variants(20);
  const texts = {
    topics: JSON.stringify(TOPICS),
    guides: JSON.stringify(GUIDES),
    figures: JSON.stringify(FIGURES),
    notes: JSON.stringify(Object.values(NOTES).flat().map(({ covers, ...rest }) => rest)),
    questions: JSON.stringify(noIds(QUESTIONS)),
    exercises: JSON.stringify(noIds(EXERCISES)),
    english: JSON.stringify(Object.values(EN)),
    generated: JSON.stringify(noIds(generated)),
    app: await readFile(new URL('../app.js', import.meta.url), 'utf8'),
    html: await readFile(new URL('../index.html', import.meta.url), 'utf8'),
  };
  const courseOnly = /(?<![\p{L}\d])(?:quiz|slides?|lecture|midterm|bài giảng|môn học|giữa kỳ|đề mẫu|đề giấy|của cô|giảng viên)(?!\p{L})|\.pdf/iu;
  for (const [name, text] of Object.entries(texts)) {
    const hit = text.match(courseOnly);
    assert.equal(hit && text.slice(Math.max(0, hit.index - 40), hit.index + 40), null, name);
  }
  assert.equal(/undefined|NaN/.test(texts.exercises + texts.generated), false, 'no missing values in exercise text');
});

test('Every text has an English version with the same numbers', () => {
  const vietnamese = /[àáâãèéêìíòóôõùúýăđĩũơưÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚÝĂĐĨŨƠƯ\u1ea0-\u1ef9]/;
  const digits = text => (text.replace(/(?<=\d)[.,](?=\d)/g, '').match(/\d+/g) ?? []).filter(n => n.length > 1).sort();
  const skip = new Set(['covers', 'id', 'topic', 'kind', 'key', 'type', 'viName', 'accepted', 'resourceIds']);
  const check = (value, where) => {
    if (typeof value === 'string') {
      if (!vietnamese.test(value) && !(value in EN)) return;
      assert.ok(EN[value], `no English for ${where}: ${value}`);
      value = { vi: value, en: EN[value] };
    }
    if (Array.isArray(value)) value.forEach(v => check(v, where));
    else if (value?.vi !== undefined) {
      assert.equal(vietnamese.test(value.en), false, `Vietnamese left in ${where}: ${value.en}`);
      assert.deepEqual(digits(value.en), digits(value.vi), `numbers differ in ${where}: ${value.vi}`);
    } else if (value && typeof value === 'object') {
      for (const [k, v] of Object.entries(value)) if (!skip.has(k)) check(v, `${where}.${k}`);
    }
  };
  check(TOPICS, 'topics');
  check(GUIDES, 'guides');
  check(NOTES, 'notes');
  check(FIGURES, 'figures');
  check(PREDICTED.map(x => x.points), 'predicted');
  check(QUESTIONS, 'questions');
  check(EXERCISES, 'exercises');
  for (const v of variants(40)) check(v, `generated ${v.id}`);
});

test('Every topic has its slides, with the size the page reserves', async () => {
  assert.deepEqual(Object.keys(DECKS), TOPICS.map(t => t.id));
  for (const [deck, count, height] of Object.values(DECKS).flat()) {
    assert.equal((await readdir(new URL(`../decks/${deck}/`, import.meta.url))).length, count, `deck ${deck}`);
    for (let i = 1; i <= count; i++) {
      const data = await readFile(new URL(`../${slidePath(deck, i)}`, import.meta.url));
      assert.equal(data.toString('latin1', 8, 16), 'WEBPVP8 ', slidePath(deck, i));
      assert.deepEqual([data.readUInt16LE(26), data.readUInt16LE(28)], [1280, height], slidePath(deck, i));
    }
  }
});

test('Unslop UI hygiene checks on styles.css and index.html', async () => {
  const css = await readFile(new URL('../styles.css', import.meta.url), 'utf8');
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const js = await readFile(new URL('../app.js', import.meta.url), 'utf8');
  assert.equal(/transition\s*:\s*all\b/i.test(css), false, 'no transition: all');
  assert.equal(/text-transform\s*:\s*uppercase/i.test(css), false, 'no uppercase labels');
  assert.equal(/linear-gradient|radial-gradient/i.test(css), false, 'no decorative gradients');
  assert.equal(/[\u{1F300}-\u{1FAFF}]/u.test(html), false, 'no emoji in index.html');
  assert.equal(/:root\[data-theme="dark"\]/.test(css), true, 'dark theme tokens defined');
  assert.equal(/#[0-9a-fA-F]{3,6}/.test(js.replace(/#161513|#f8f7f4/g, '')), false, 'SVGs in app.js use CSS variables instead of hardcoded hex');
});
