import { TOPICS, TOPIC_MAP, CORE_TOPIC_IDS, FIRST_TOPIC } from './data/topics.js';
import { GUIDES } from './data/guides.js';
import { NOTES } from './data/notes.js';
import { FIGURES } from './data/figures.js';
import { QUESTIONS as QUESTION_BANK } from './data/questions.js';
import { EXERCISES, newNumbers } from './data/exercises.js';
import { newQuestion, questionType } from './data/question-variants.js';
import { buildMock, unverifiedPaper } from './data/mock.js';
import { PREDICTED, predictedGroups } from './data/predicted.js';
import { buildCustom, buildTopicTest, splitCustom, topicPool } from './data/topic-test.js';
import { deckTab, mountDeck, renderDeck } from './deck.js';
import { bi, solveRag, numericCorrect, textCorrect, formatNumber, shuffleOptions, layoutGantt } from './solvers.js';

const QUESTIONS = QUESTION_BANK.map(shuffleOptions);

const STORAGE_KEY = 'os-final-studyroom-v1';
const THEME_KEY = 'os-final-theme';
const main = document.querySelector('#main');
const html = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LANG_KEY = 'os-final-lang';
let lang = 'vi';
let dictionary = {};
const L = (vi, en) => (lang === 'en' ? en : vi);
const translate = v => (v?.vi !== undefined ? L(v.vi, v.en) : lang === 'en' ? dictionary[v] ?? v : v);
const esc = v => html(translate(v));
const rich = v => esc(v).replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

const SUN_ICON = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
const MOON_ICON = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

function currentTheme() {
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
}

function applyTheme(theme) {
  const next = theme === 'light' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem(THEME_KEY, next); } catch {}
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = next === 'dark' ? '#161513' : '#f8f7f4';
  const btn = document.querySelector('#theme-toggle');
  if (btn) {
    btn.innerHTML = next === 'dark' ? SUN_ICON : MOON_ICON;
    const label = next === 'dark' ? L('Chuyển sang giao diện sáng', 'Switch to light theme') : L('Chuyển sang giao diện tối', 'Switch to dark theme');
    btn.setAttribute('aria-label', label);
    btn.setAttribute('title', label);
  }
}

async function setLang(next) {
  if (next === 'en') {
    try {
      dictionary = (await import('./data/en.js')).EN;
    } catch {
      showToast('Không tải được bản tiếng Anh. Kiểm tra mạng rồi thử lại. (Could not load English.)');
      return;
    }
  }
  lang = next;
  document.documentElement.lang = lang;
  document.title = L('OS Final · Ôn thi cuối kỳ Nguyên lý HĐH', 'OS Final · Operating Systems final review');
  try { localStorage.setItem(LANG_KEY, lang); } catch {}
  document.querySelectorAll('[data-en]').forEach(el => {
    el.dataset.vi ??= el.textContent;
    el.textContent = L(el.dataset.vi, el.dataset.en);
  });
  document.querySelectorAll('[data-en-label]').forEach(el => {
    el.dataset.viLabel ??= el.getAttribute('aria-label');
    el.setAttribute('aria-label', L(el.dataset.viLabel, el.dataset.enLabel));
  });
  const btn = document.querySelector('#lang-toggle');
  btn.textContent = L('EN', 'VI');
  btn.setAttribute('aria-label', L('Switch to English', 'Chuyển sang tiếng Việt'));
  btn.setAttribute('title', L('Switch to English', 'Chuyển sang tiếng Việt'));
  applyTheme(currentTheme());
}

function freshState() {
  return {
    showExtended: false,
    qAnswers: {},
    exDone: {},
    bookmarks: [],
    examHistory: [],
    mock: null,
    topicTests: {},
    useExtra: false,
    useUnverified: false,
    noteFilter: [],
    custom: { count: 60, minutes: 75, calcShare: 30, verified: true, extra: false, unverified: false },
    instant: false,
  };
}

let state;
try {
  const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
  state = { ...freshState(), ...(raw && typeof raw === 'object' ? raw : {}) };
} catch {
  state = freshState();
}

const ui = {
  topicId: FIRST_TOPIC.id,
  topicTab: 'guide',
  walkIndexByTopic: {},
  qIndexByTopic: {},
  qSelection: {},
  qChecked: {},
  qShowSteps: {},
  qVariants: {},
  exIdByTopic: {},
  exVariants: {},
  exValues: {},
  exChecked: {},
  exShowSteps: {},
  gantt: {},
  mockScope: 'core',
  mockPreset: 'full',
  examPart: '',
  reviewTab: 'wrong',
  testCount: {},
  practiceCount: null,
  theoryDeck: false,
};

let toastTimer;
let mockTimerInterval;

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    showToast(L('Không thể lưu tiến độ vào trình duyệt', 'Could not save progress in this browser'));
  }
  updateChrome();
}

function showToast(msg) {
  const el = document.querySelector('#toast');
  if (!el) return;
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 3200);
}

function visibleTopics() {
  return state.showExtended ? TOPICS : TOPICS.filter(t => t.core);
}

function topicQuestions(topicId) {
  return QUESTIONS.filter(q => q.topic === topicId).map(q => ui.qVariants[q.id] ?? q);
}

function topicExercises(topicId) {
  return EXERCISES.filter(e => e.topic === topicId).map(e => ui.exVariants[e.id] ?? e);
}

function isQuestionCorrect(q, selection) {
  if (q.kind === 'multi') {
    if (!Array.isArray(selection) || selection.length !== q.answer.length) return false;
    const a = [...selection].sort((x, y) => x - y);
    const b = [...q.answer].sort((x, y) => x - y);
    return a.every((v, i) => v === b[i]);
  }
  return selection === q.answer;
}

function isFieldCorrect(field, rawValue) {
  if (field.type === 'text') {
    return textCorrect(rawValue, field.accepted ?? [field.answer], { unorderedSet: Boolean(field.unorderedSet) });
  }
  return numericCorrect(rawValue, field.answer, field.tol ?? 0.01);
}

const inTopicOrder = list => TOPICS.flatMap(t => list.filter(x => x.topic === t.id));

function wrongQuestions() {
  return inTopicOrder(QUESTIONS.filter(q => state.qAnswers[q.id]?.correct === false));
}

function wrongExercises() {
  return inTopicOrder(EXERCISES.filter(e => state.exDone[e.id]?.correct === false));
}

function topicProgress(topicId) {
  const qs = topicQuestions(topicId);
  const exs = EXERCISES.filter(e => e.topic === topicId);
  const total = qs.length + exs.length;
  const doneQ = qs.filter(q => state.qAnswers[q.id]?.correct).length;
  const doneE = exs.filter(e => state.exDone[e.id]?.correct).length;
  return { total, done: doneQ + doneE, qs: qs.length, exs: exs.length, doneQ, doneE, pct: total ? Math.round(((doneQ + doneE) / total) * 100) : 0 };
}

function updateChrome() {
  const toggleBtn = document.querySelector('#global-scope-toggle');
  const toggleLabel = document.querySelector('#global-scope-label');
  if (toggleBtn && toggleLabel) {
    toggleBtn.setAttribute('aria-pressed', String(state.showExtended));
    toggleLabel.textContent = state.showExtended ? L('Toàn khóa · 12 bài', 'Full course · 12 topics') : L('Chỉ 7 bài trọng tâm', '7 core topics only');
  }
  const topicCount = document.querySelector('#nav-topic-count');
  if (topicCount) topicCount.textContent = String(visibleTopics().length);

  const wrongCount = wrongQuestions().length + wrongExercises().length;
  const reviewCount = document.querySelector('#nav-review-count');
  if (reviewCount) reviewCount.textContent = String(wrongCount);

  const coreContainer = document.querySelector('#side-core-topics');
  const extContainer = document.querySelector('#side-ext-topics');
  const extGroup = document.querySelector('#side-ext-group');

  const renderSideList = list => list.map(t => {
    const p = topicProgress(t.id);
    const active = currentRoute().view === 'topic' && ui.topicId === t.id;
    return `<a class="side-topic-link ${active ? 'active' : ''}" href="#topic/${t.id}">
      <span class="side-code">${t.code}</span>
      <span class="side-topic-name">${esc(t.name)}</span>
      <span class="side-dot ${p.done > 0 ? 'done' : ''}" aria-hidden="true"></span>
    </a>`;
  }).join('');

  if (coreContainer) coreContainer.innerHTML = renderSideList(TOPICS.filter(t => t.core));
  if (extGroup && extContainer) {
    extGroup.hidden = !state.showExtended;
    if (state.showExtended) extContainer.innerHTML = renderSideList(TOPICS.filter(t => !t.core));
  }

  const route = currentRoute();
  document.querySelectorAll('.sidebar nav a').forEach(a => {
    a.classList.toggle('active', a.dataset.nav === route.view);
  });

  const crumb = document.querySelector('#topbar-crumb');
  if (crumb) {
    if (route.view === 'home') crumb.textContent = L('Nguyên lý hệ điều hành / Tổng quan cuối kỳ', 'Operating Systems / Final overview');
    else if (route.view === 'topic') {
      const t = TOPIC_MAP[ui.topicId] || FIRST_TOPIC;
      crumb.textContent = `${L('Ôn từng bài', 'Topics')} / ${t.code} · ${t.name}`;
    } else if (route.view === 'theory') crumb.textContent = `${L('Học lý thuyết', 'Theory')} / ${TOPIC_MAP[ui.topicId].code} · ${TOPIC_MAP[ui.topicId].name}`;
    else if (route.view === 'mock') crumb.textContent = L('Nguyên lý hệ điều hành / Đề thi thử', 'Operating Systems / Mock exam');
    else if (route.view === 'review') crumb.textContent = L('Nguyên lý hệ điều hành / Sổ tay sai & đánh dấu', 'Operating Systems / Mistakes & bookmarks');
  }
}

function currentRoute() {
  const hash = (location.hash || '#home').replace(/^#/, '');
  if (hash.startsWith('topic/')) {
    const id = hash.slice(6);
    if (TOPIC_MAP[id]) {
      ui.topicId = id;
      if (!TOPIC_MAP[id].core && !state.showExtended) state.showExtended = true;
    }
    return { view: 'topic', id: ui.topicId };
  }
  if (hash.startsWith('theory')) {
    if (TOPIC_MAP[hash.slice(7)]) ui.topicId = hash.slice(7);
    return { view: 'theory' };
  }
  if (hash === 'topics') return { view: 'topic', id: ui.topicId };
  if (hash === 'mock') return { view: 'mock' };
  if (hash === 'review') return { view: 'review' };
  return { view: 'home' };
}

function renderTagScope(topic) {
  return topic.core
    ? `<span class="tag tag-core">${L('Trọng tâm', 'Core')}</span>`
    : `<span class="tag tag-ext">${L('Mở rộng · Chỉ lý thuyết', 'Extended · Theory only')}</span>`;
}

function renderOriginTag(origin) {
  return origin === 'generated' ? `<span class="tag tag-core">${L('Bài sinh mới', 'New problem')}</span>` : '';
}

function renderExtraTag(q) {
  if (q.unverified) return `<span class="tag tag-multi">${L('Chưa kiểm chứng', 'Unverified')}</span>`;
  return q.extra ? `<span class="tag">${L('Câu bổ sung', 'Extra question')}</span>` : '';
}

function renderOption(key, text) {
  return `<label style="display:flex;align-items:flex-start;gap:10px;font-size:13px;color:var(--ink-2);cursor:pointer">
    <input type="checkbox" data-option="${key}" ${state[key] ? 'checked' : ''} style="margin-top:3px">
    <span>${text}</span>
  </label>`;
}

function renderPoolOptions(topicIds, part) {
  const count = flag => QUESTIONS.filter(q => q[flag] && topicIds.includes(q.topic) && (!part || (part === 'calc') === Boolean(questionType(q.id)))).length;
  const [extra, unverified] = [count('extra'), count('unverified')];
  return `${extra ? renderOption('useExtra', L(`Thêm ${extra} câu lý thuyết bổ sung`, `Add ${extra} extra theory questions`)) : ''}
    ${unverified ? renderOption('useUnverified', L(`Thêm ${unverified} câu chưa kiểm chứng: chép lại từ đề cũ, đáp án không chính thức`, `Add ${unverified} unverified questions: copied from past papers, answers not official`)) : ''}`;
}

function renderInstantOption() {
  return renderOption('instant', L('Chấm từng câu ngay khi làm: kiểm tra xong là khóa câu đó và hiện lời giải', 'Check each question as I go: a checked question is locked and shows its solution'));
}

const ARROW_DEFS = `<defs>
  <marker id="arr-err" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="var(--err)"/></marker>
  <marker id="arr-mut" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="var(--muted)"/></marker>
</defs>`;

function renderRagGraph({ label, result, instances, holds, requests, at }) {
  const { cycle, cycleEdges } = solveRag({ instances, holds, requests });
  const used = {};
  const dotX = (r, i) => at[r][0] + (i - (instances[r] - 1) / 2) * 16;
  const arrow = (from, to, [x1, y1], [x2, y2], startGap, endGap) => {
    const len = Math.hypot(x2 - x1, y2 - y1);
    const ux = (x2 - x1) / len;
    const uy = (y2 - y1) / len;
    const gap = endGap(ux, uy) + 3;
    const red = cycleEdges.some(([a, b]) => a === from && b === to);
    return `<line x1="${(x1 + ux * startGap).toFixed(1)}" y1="${(y1 + uy * startGap).toFixed(1)}" x2="${(x2 - ux * gap).toFixed(1)}" y2="${(y2 - uy * gap).toFixed(1)}" stroke="var(${red ? '--err' : '--muted'})" stroke-width="${red ? 2 : 1.4}" marker-end="url(#${red ? 'arr-err' : 'arr-mut'})"/>`;
  };
  const boxGap = (ux, uy) => Math.min(20 / Math.abs(ux), 15 / Math.abs(uy));
  const arrows = [
    ...requests.map(([p, r]) => arrow(p, r, at[p], at[r], 18, boxGap)),
    ...[...holds].sort((a, b) => at[a[0]][0] - at[b[0]][0]).map(([p, r]) => {
      used[r] = (used[r] ?? 0) + 1;
      return arrow(r, p, [dotX(r, used[r] - 1), at[r][1]], at[p], 0, () => 18);
    }),
  ].join('');
  const text = (x, y, name) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="12" fill="var(--ink)">${name}</text>`;
  const nodes = Object.entries(at).map(([name, [x, y]]) => {
    if (!instances[name]) return `<circle cx="${x}" cy="${y}" r="18" fill="var(--card)" stroke="var(--ink-2)" stroke-width="1.6"/>${text(x, y + 4, name)}`;
    return `<rect x="${x - 20}" y="${y - 15}" width="40" height="30" rx="4" fill="var(--card)" stroke="var(--ink-2)" stroke-width="1.6"/>${text(x, y > 100 ? y + 30 : y - 21, name)}`;
  }).join('');
  const dots = Object.entries(instances).flatMap(([r, n]) => Array.from({ length: n }, (_, i) =>
    `<circle cx="${dotX(r, i)}" cy="${at[r][1]}" r="4" fill="var(${i < (used[r] ?? 0) ? '--ink' : '--card'})" stroke="var(--ink)" stroke-width="1.4"/>`)).join('');
  const caption = `${label ? `${label} ` : ''}${cycle.length ? [...cycle, cycle[0]].join(' → ') : L('Không có chu trình', 'No cycle')}${result ? ` · ${esc(result)}` : ''}`;
  return `<figure class="rag-graph">
    <svg viewBox="0 0 260 200" role="img" aria-label="${caption}">
      ${ARROW_DEFS}
      ${nodes}${arrows}${dots}
    </svg>
    <figcaption>${caption}</figcaption>
  </figure>`;
}

function renderProblemTable({ topic, table }, values, inputAttrs, locked, part = '') {
  if (!table) return '';
  const draft = topic === 'scheduling' ? ['TAT', 'WT', 'RT'] : table.headers.some(h => String(h).startsWith('Max')) ? ['Need'] : [];
  const [width, mode] = draft[0] === 'Need' ? [88, 'text'] : [52, 'decimal'];
  const draftCell = (id, column) => {
    const key = `draft-${part}${id}-${column}`;
    return `<td class="draft-cell"><input class="field-input draft-input" style="width:${width}px" type="text" inputmode="${mode}" autocomplete="off" value="${html(values[key])}" ${inputAttrs(key)} aria-label="${L('Nháp', 'Draft')} ${column} ${html(id)}" ${locked ? 'readonly' : ''}></td>`;
  };
  return `<div class="table-wrap"><table ${draft.length ? 'class="draft-table"' : ''}>
      <thead><tr>${table.headers.map(h => `<th>${esc(h)}</th>`).join('')}${draft.map(h => `<th class="draft-cell">${h}</th>`).join('')}</tr></thead>
      <tbody>${table.rows.map(r => `<tr>${r.map(c => `<td class="mono">${esc(c)}</td>`).join('')}${draft.map(column => draftCell(r[0], column)).join('')}</tr>`).join('')}</tbody>
    </table></div>
    ${draft.length && !part ? `<p class="draft-note">${L(`Cột ${draft.join(', ')} là chỗ nháp: điền hay để trống đều được, không chấm điểm.`, `Scratch space (${draft.join(', ')}): fill it in or leave it blank, it is not marked.`)}</p>` : ''}`;
}

function ganttCharts({ id, visual }) {
  const bank = [[...EXERCISES, ...QUESTIONS].find(x => x.id === id)?.visual].flat();
  return [visual].flat().map((v, i) => v?.kind === 'gantt' && { algorithm: bank[i]?.data.algorithm, ...v.data }).filter(Boolean);
}

function ganttLeft(blocks, { id, burst }) {
  return burst - blocks.filter(b => b.id === id).reduce((sum, b) => sum + b.time, 0);
}

function renderScratchTable({ metrics, algorithm }, title, part, values, inputAttrs, locked) {
  if (locked && !Object.keys(values).some(key => key.startsWith(`draft-${part}`) && values[key])) return '';
  const priority = algorithm?.startsWith('priority');
  const table = {
    headers: ['Tiến trình', 'Arrival (AT)', 'Burst (BT)', ...(priority ? ['Priority'] : [])],
    rows: metrics.map(m => [m.id, m.arrival, m.burst, ...(priority ? [m.priority] : [])]),
  };
  return `<div class="draft-title">${title}</div>${renderProblemTable({ topic: 'scheduling', table }, values, inputAttrs, locked, part)}`;
}

function renderScheduleDrafts(data, drafts, values = {}, inputAttrs, locked) {
  const charts = ganttCharts(data);
  const asked = i => !data.partial || charts.length === 1 || data.fields.some(f => f.key === EXERCISES.find(e => e.id === data.id).fields[i].key);
  const title = i => `${L('Bảng nháp', 'Scratch table')}${charts.length > 1 ? ` · ${L('Câu', 'Part')} ${i + 1}` : ''}`;
  return charts.map((chart, i) => (asked(i) ? `${data.table ? '' : renderScratchTable(chart, title(i), `${i}-`, values, inputAttrs, locked)}${renderGanttDraft(data, i, drafts?.[i] ?? [], locked)}` : '')).join('');
}

function renderGanttDraft(data, index, blocks, locked) {
  if (locked && !blocks.length) return '';
  const charts = ganttCharts(data);
  const { metrics, algorithm } = charts[index];
  const custom = ['srtf', 'priority-preemptive', 'rr'].includes(algorithm);
  const scale = Math.min(12, 600 / metrics.reduce((sum, m) => sum + m.burst, 0));
  const width = s => `style="width:${Math.round((s.end - s.start) * scale)}px"`;
  const chips = metrics.map(m => {
    const left = ganttLeft(blocks, m);
    return `<button type="button" id="gantt-${index}-add-${m.id}" class="gantt-chip" draggable="${left > 0}" data-action="gantt-add" data-id="${m.id}" ${left > 0 ? '' : 'disabled'}>${m.id} <span>${left === 0 ? '✓' : custom ? L(`còn ${left}`, `${left} left`) : left}</span></button>`;
  }).join('');
  let i = -1;
  const track = layoutGantt(blocks, metrics).map(s => {
    const range = `<span class="gantt-range">${s.start}–${s.end}</span>`;
    if (s.id === 'idle') return `<div class="gantt-gap" ${width(s)}>${L('nghỉ', 'idle')}${range}</div>`;
    i++;
    return `<div class="gantt-block" ${width(s)} draggable="${!locked}" data-id="${s.id}" data-block="${i}">
        ${locked ? '' : `<button type="button" id="gantt-${index}-remove-${i}" class="gantt-remove" data-action="gantt-remove" data-idx="${i}" aria-label="${L('Xóa khối', 'Remove block')} ${s.id}">×</button>`}
        <strong>${s.id}</strong>
        ${custom && !locked ? `<input id="gantt-${index}-time-${i}" class="field-input" type="text" inputmode="numeric" autocomplete="off" value="${blocks[i].time}" data-gantt-time="${i}" aria-label="${L('Thời gian chạy của', 'Run time of')} ${s.id}">` : `<span>${blocks[i].time}</span>`}
        ${range}
      </div>`;
  }).join('');
  return `<div class="gantt-draft" data-owner="${data.id}" data-index="${index}">
    <div class="gantt-head">
      <strong>${L('Gantt nháp', 'Gantt scratch board')}${charts.length > 1 ? ` · ${L('Câu', 'Part')} ${index + 1}` : ''}</strong>
      ${blocks.length && !locked ? `<button type="button" class="btn btn-ghost" data-action="gantt-clear">${L('Xóa hết', 'Clear')}</button>` : ''}
    </div>
    ${locked ? '' : `<div class="gantt-chips">${chips}</div>`}
    <div class="gantt-drop">${track || `<span class="gantt-empty">${L('Thả tiến trình vào đây', 'Drop processes here')}</span>`}</div>
    ${locked ? '' : `<p>${L('Kéo tiến trình vào khung theo thứ tự chạy, hoặc bấm để thêm vào cuối. Kéo khối để đổi chỗ.', 'Drag processes into the box in the order they run, or press one to add it at the end. Drag a block to move it.')}${custom ? ` ${L('Sửa số trong khối để đổi thời gian chạy.', 'Edit the number in a block to change how long it runs.')}` : ''} ${L('Không chấm điểm.', 'Not marked.')}</p>`}
  </div>`;
}

function renderSteps({ steps, visual }) {
  return `${steps ? `<ol class="feedback-steps">${steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>` : ''}${renderVisual(visual)}`;
}

const FIGURE_WIDTH = 460;

function figureText(x, y, text, anchor = 'middle', color = 'var(--ink-2)', size = 11) {
  const lines = translate(text).split('\n');
  const top = y - ((lines.length - 1) * (size + 3)) / 2;
  return `<text x="${x}" y="${top}" text-anchor="${anchor}" font-size="${size}" fill="${color}">${lines.map((line, i) => `<tspan x="${x}" dy="${i ? size + 3 : 0}">${html(line)}</tspan>`).join('')}</text>`;
}

function figureArrow([points, text = '', opts = '', at]) {
  const has = word => opts.split(' ').includes(word);
  const color = has('hi') ? 'var(--accent)' : 'var(--muted)';
  const [x1, y1, x2, y2] = points.slice(-4);
  const turn = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  const head = has('line') ? '' : `<path d="M0 0L-8 -4L-8 4z" transform="translate(${x2} ${y2}) rotate(${turn.toFixed(1)})" fill="${color}"/>`;
  const [tx, ty, anchor] = at ?? [(points[0] + points[2]) / 2, (points[1] + points[3]) / 2 - 6];
  return `<polyline points="${points.join(' ')}" fill="none" stroke="${color}" stroke-width="1.4" ${has('dash') ? 'stroke-dasharray="4 4"' : ''}/>${head}${text ? figureText(tx, ty, text, anchor) : ''}`;
}

function figureBox([x, y, w, h, text, tone = 'plain', round = false]) {
  const [fill, stroke] = {
    plain: ['var(--card)', 'var(--line-strong)'],
    ghost: ['none', 'var(--line-strong)'],
    hi: ['var(--accent-soft)', 'var(--accent)'],
    ok: ['var(--ok-bg)', 'var(--ok)'],
    warn: ['var(--warn-bg)', 'var(--warn)'],
    err: ['var(--err-bg)', 'var(--err)'],
  }[tone];
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${round ? w / 2 : 5}" fill="${fill}" stroke="${stroke}" ${tone === 'ghost' ? 'stroke-dasharray="3 3"' : ''}/>${text ? figureText(x + w / 2, y + h / 2 + 4, text, 'middle', 'var(--ink)', 12) : ''}`;
}

function renderFigure({ height, caption, boxes = [], arrows = [], paths = [], labels = [] }) {
  return `<figure class="note-figure">
    <div class="note-figure-scroll"><svg viewBox="0 0 ${FIGURE_WIDTH} ${height}" role="img" aria-label="${esc(caption)}">
      ${paths.map(([d]) => `<path d="${d}" fill="none" stroke="var(--accent)" stroke-width="2"/>`).join('')}
      ${boxes.map(figureBox).join('')}${arrows.map(figureArrow).join('')}
      ${labels.map(([x, y, text, anchor]) => figureText(x, y, text, anchor, 'var(--ink)')).join('')}
    </svg></div>
    <figcaption>${esc(caption)}</figcaption>
  </figure>`;
}

const DEMO_SITE = 'https://os-visualized.vercel.app/#/';

function renderDemo([lesson, step, label]) {
  return `<div class="note-demo">
    <button type="button" class="btn btn-secondary" data-action="toggle-demo" data-src="${DEMO_SITE}${lesson}/${step}" aria-expanded="false">${L('Xem minh hoạ động', 'Watch the animation')}: ${esc(label)}</button>
    <a href="${DEMO_SITE}${lesson}/${step}" target="_blank" rel="noopener noreferrer">${L('Nguồn', 'Source')}: OS Visualized (Dilum Sanjaya) ↗</a>
  </div>`;
}

function renderVisual(visual) {
  if (!visual) return '';
  if (Array.isArray(visual)) return visual.map(renderVisual).join('');
  const { kind, data } = visual;

  if (kind === 'gantt') {
    const total = data.makespan || 1;
    const segs = data.segments.map((s, idx) => {
      const pct = Math.max(4, ((s.end - s.start) / total) * 100);
      return `<div class="gantt-seg ${s.id === 'idle' ? 'idle' : ''}" style="flex:0 0 ${pct.toFixed(2)}%">
        <span>${esc(s.id)}</span>
        <span class="t-start">${s.start}</span>
        ${idx === data.segments.length - 1 ? `<span class="t-end">${s.end}</span>` : ''}
      </div>`;
    }).join('');
    const rows = data.metrics.map(m => `<tr>
      <td class="mono">${esc(m.id)}</td>
      <td class="mono">${m.arrival}</td>
      <td class="mono">${m.burst}</td>
      <td class="mono">${m.completion}</td>
      <td class="mono">${m.turnaround}</td>
      <td class="mono">${m.waiting}</td>
      <td class="mono">${m.response}</td>
    </tr>`).join('');
    return `<div class="diagram-box">
      <div class="diagram-title">${L('Biểu đồ Gantt và bảng thời gian chi tiết', 'Gantt chart and detailed times')}</div>
      <div class="gantt-track">${segs}</div>
      <div class="table-wrap"><table>
        <thead><tr><th>${L('Tiến trình', 'Process')}</th><th>AT</th><th>BT</th><th>CT</th><th>TAT</th><th>WT</th><th>RT</th></tr></thead>
        <tbody>${rows}</tbody>
        <tfoot><tr class="row-hi"><td colspan="4">${L('Trung bình', 'Average')}</td><td class="mono">${formatNumber(data.averages.turnaround, 3)}</td><td class="mono">${formatNumber(data.averages.waiting, 3)}</td><td class="mono">${formatNumber(data.averages.response, 3)}</td></tr></tfoot>
      </table></div>
    </div>`;
  }

  if (kind === 'banker') {
    const rows = data.processIds.map((pid, i) => `<tr>
      <td class="mono">${esc(pid)}</td>
      <td class="mono">${data.allocation[i].join(', ')}</td>
      <td class="mono">${data.max[i].join(', ')}</td>
      <td class="mono">${data.need[i].join(', ')}</td>
    </tr>`).join('');
    const traceRows = data.trace.map((t, idx) => `<tr>
      <td class="mono">${idx + 1}</td>
      <td class="mono">${esc(t.process)}</td>
      <td class="mono">${t.need.join(', ')}</td>
      <td class="mono">${t.workBefore.join(', ')}</td>
      <td class="mono">${t.workAfter.join(', ')}</td>
    </tr>`).join('');
    return `<div class="diagram-box">
      <div class="diagram-title">${L('Bảng trạng thái Banker · Available ban đầu:', 'Banker state table · Initial Available:')} (${data.available.join(', ')})</div>
      <div class="table-wrap"><table>
        <thead><tr><th>${L('Tiến trình', 'Process')}</th><th>Allocation</th><th>Max</th><th>Need = Max − Alloc</th></tr></thead>
        <tbody>${rows}</tbody>
      </table></div>
      ${data.trace.length ? `<div class="table-wrap"><table>
        <thead><tr><th>${L('Bước', 'Step')}</th><th>${L('Chọn', 'Chosen')}</th><th>Need</th><th>${L('Work trước', 'Work before')}</th><th>${L('Work sau', 'Work after')}</th></tr></thead>
        <tbody>${traceRows}</tbody>
      </table></div>` : ''}
    </div>`;
  }

  if (kind === 'wait-for') {
    const nodes = data.processes;
    const positions = {};
    const cx = 200;
    const cy = 96;
    const rx = 130;
    const ry = 60;
    nodes.forEach((p, i) => {
      const ang = (Math.PI * 2 * i) / nodes.length - Math.PI / 2;
      positions[p] = { x: cx + Math.cos(ang) * rx, y: cy + Math.sin(ang) * ry };
    });
    const inCycle = new Set(data.cycleProcesses);
    const edgesSvg = data.waitForEdges.map(e => {
      const a = positions[e.from];
      const b = positions[e.to];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const x1 = a.x + (dx / len) * 20;
      const y1 = a.y + (dy / len) * 20;
      const x2 = b.x - (dx / len) * 22;
      const y2 = b.y - (dy / len) * 22;
      const isCyc = inCycle.has(e.from) && inCycle.has(e.to);
      return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${isCyc ? 'var(--err)' : 'var(--muted)'}" stroke-width="${isCyc ? 2 : 1.4}" marker-end="url(#${isCyc ? 'arr-err' : 'arr-mut'})"/>`;
    }).join('');
    const nodesSvg = nodes.map(p => {
      const pos = positions[p];
      const isCyc = inCycle.has(p);
      return `<g>
        <circle cx="${pos.x.toFixed(1)}" cy="${pos.y.toFixed(1)}" r="18" fill="${isCyc ? 'var(--err-bg)' : 'var(--card)'}" stroke="${isCyc ? 'var(--err)' : 'var(--ink-2)'}" stroke-width="1.6"/>
        <text x="${pos.x.toFixed(1)}" y="${(pos.y + 4).toFixed(1)}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="12" fill="${isCyc ? 'var(--err)' : 'var(--ink)'}">${esc(p)}</text>
      </g>`;
    }).join('');
    return `<div class="diagram-box">
      <div class="diagram-title">${L('Đồ thị chờ (Wait-for Graph) · Chu trình deadlock:', 'Wait-for graph · Deadlock cycle:')} ${data.cycleProcesses.join(', ') || L('Không có', 'None')}</div>
      <svg viewBox="0 0 400 192" width="100%" style="max-width:420px;display:block">
        ${ARROW_DEFS}
        ${edgesSvg}${nodesSvg}
      </svg>
    </div>`;
  }

  if (kind === 'rag') {
    return `<div class="diagram-box">
      <div class="diagram-title">${L('Đồ thị cấp phát tài nguyên (RAG)', 'Resource allocation graph (RAG)')}</div>
      <div class="rag-graphs">${data.map(renderRagGraph).join('')}</div>
      <p class="rag-legend">${L('Ô vuông là tài nguyên, mỗi chấm là 1 thể hiện (chấm rỗng: chưa ai giữ). R → P: P đang giữ R. P → R: P đang yêu cầu R. Mũi tên đỏ: chu trình.', 'A box is a resource and each dot is 1 instance (hollow dot: held by nobody). R → P: P holds R. P → R: P requests R. Red arrows: the cycle.')}</p>
    </div>`;
  }

  if (kind === 'page-replacement') {
    const cols = data.trace.map(t => `<th class="mono">${t.page}</th>`).join('');
    const frameRows = Array.from({ length: data.frameCount }, (_, f) => {
      const cells = data.trace.map(t => {
        const val = t.frames[f];
        const bit = data.algorithm === 'second-chance' && val !== null ? ` (${t.refBits[f]})` : '';
        const ptr = data.algorithm === 'second-chance' && t.pointer === f ? '▸ ' : '';
        return `<td class="mono">${val === null ? '—' : `${ptr}${val}${bit}`}</td>`;
      }).join('');
      return `<tr><th>Frame ${f + 1}</th>${cells}</tr>`;
    }).join('');
    const statusRow = data.trace.map(t => `<td class="mono ${t.status === 'F' ? 'pr-cell-f' : 'pr-cell-h'}">${t.status}</td>`).join('');
    return `<div class="diagram-box">
      <div class="diagram-title">${L('Bảng khung trang từng bước', 'Frames step by step')} · Fault: ${data.faults} · Hit: ${data.hits} · ${L('Thay thế', 'Replacements')}: ${data.replacements}</div>
      <div class="table-wrap"><table>
        <thead><tr><th>${L('Tham chiếu', 'Reference')}</th>${cols}</tr></thead>
        <tbody>${frameRows}<tr><th>${L('Kết quả', 'Result')}</th>${statusRow}</tr></tbody>
      </table></div>
    </div>`;
  }

  if (kind === 'working-set') {
    const rows = data.windows.map(w => `<tr class="${data.allocated && w.wss > data.allocated ? 'row-warn' : ''}">
      <td class="mono">${w.t}</td>
      <td class="mono">${w.page}</td>
      <td class="mono">[${w.slice.join(', ')}]</td>
      <td class="mono">{${w.set.join(', ')}}</td>
      <td class="mono">${w.wss}</td>
    </tr>`).join('');
    return `<div class="diagram-box">
      <div class="diagram-title">${L('Bảng cửa sổ Working-Set', 'Working-Set windows')} (Δ = ${data.delta}${data.allocated ? L(`, giới hạn ${data.allocated} frame`, `, limit ${data.allocated} frames`) : ''})</div>
      <div class="table-wrap"><table>
        <thead><tr><th>t</th><th>${L('Trang', 'Page')}</th><th>${L('Cửa sổ Δ', 'Window Δ')}</th><th>${L('Tập trang phân biệt', 'Distinct pages')}</th><th>WSS(t)</th></tr></thead>
        <tbody>${rows}</tbody>
      </table></div>
    </div>`;
  }

  if (kind === 'unix-perm') {
    const cols = data.roles.map(r => `<div class="perm-col">
      <div class="perm-role">${esc(r.role)} · <span class="mono">${r.octal}</span></div>
      <div class="perm-bits">
        <div class="perm-bit ${r.read ? 'on' : ''}">r · ${r.read ? '1' : '0'}</div>
        <div class="perm-bit ${r.write ? 'on' : ''}">w · ${r.write ? '1' : '0'}</div>
        <div class="perm-bit ${r.exec ? 'on' : ''}">x · ${r.exec ? '1' : '0'}</div>
      </div>
      <div class="mono" style="font-size:12px;color:var(--ink-2)">${r.binary}₂ → ${r.symbolic}</div>
    </div>`).join('');
    return `<div class="diagram-box">
      <div class="diagram-title">${L('Phân rã 9 bit quyền Unix/Linux · Mã', 'The 9 Unix/Linux permission bits · Code')} ${data.octal} (${data.symbolic})</div>
      <div class="perm-grid">${cols}</div>
    </div>`;
  }

  if (kind === 'disk') {
    const w = 640;
    const padX = 28;
    const stepY = 26;
    const h = Math.max(150, 44 + data.order.length * stepY);
    const maxC = (data.cylinders || 200) - 1;
    const mapX = c => padX + (c / maxC) * (w - padX * 2);
    const pts = data.order.map((c, i) => ({ c, x: mapX(c), y: 34 + i * stepY }));
    const poly = pts.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const ticks = [0, 50, 100, 150, maxC].map(t => {
      const tx = mapX(t).toFixed(1);
      return `<line x1="${tx}" y1="22" x2="${tx}" y2="${h - 14}" stroke="var(--line)" stroke-dasharray="3 3"/>
        <text x="${tx}" y="15" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" fill="var(--muted)">${t}</text>`;
    }).join('');
    const dots = pts.map((p, i) => `<g>
      <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${i === 0 ? 5 : 4}" fill="${i === 0 ? 'var(--ink)' : 'var(--accent)'}"/>
      <text x="${(p.x + (p.x > w - 70 ? -24 : 9)).toFixed(1)}" y="${(p.y + 4).toFixed(1)}" font-family="JetBrains Mono, monospace" font-size="11" fill="var(--ink)" style="paint-order:stroke;stroke:var(--card);stroke-width:4px;stroke-linejoin:round">${p.c}</text>
    </g>`).join('');
    return `<div class="diagram-box">
      <div class="diagram-title">${L('Đường đi đầu đọc đĩa', 'Disk head path')} · ${esc(data.algorithm)} · ${L('Tổng', 'Total')}: ${data.totalMovement} cylinder</div>
      <svg viewBox="0 0 ${w} ${h}" width="100%" style="max-width:680px;display:block">
        <line x1="${padX}" y1="22" x2="${w - padX}" y2="22" stroke="var(--line-strong)"/>
        ${ticks}
        <polyline fill="none" stroke="var(--accent)" stroke-width="1.8" points="${poly}"/>
        ${dots}
      </svg>
    </div>`;
  }

  return '';
}

function renderHome() {
  const coreTopics = TOPICS.filter(t => t.core);
  const extTopics = TOPICS.filter(t => !t.core);
  const activeTopics = visibleTopics();
  const activeQ = QUESTIONS.filter(q => state.showExtended || CORE_TOPIC_IDS.has(q.topic));
  const doneQ = activeQ.filter(q => state.qAnswers[q.id]?.correct).length;
  const doneEx = EXERCISES.filter(e => state.exDone[e.id]?.correct).length;
  const lastExam = state.examHistory.at(-1);

  const renderTopicRows = list => list.map(t => {
    const p = topicProgress(t.id);
    const metaText = t.hasCalc ? L(`${p.qs} câu · ${p.exs} bài`, `${p.qs} MCQ · ${p.exs} calc`) : L(`${p.qs} câu · lý thuyết`, `${p.qs} MCQ · theory`);
    return `<a class="topic-row" href="#topic/${t.id}">
      <span class="topic-num">${t.code}</span>
      <div class="topic-title-wrap">
        <div class="topic-title-line">
          <span class="topic-name">${esc(t.name)}</span>
          ${renderTagScope(t)}
        </div>
        <div class="topic-desc">${esc(t.summary)}</div>
      </div>
      <div class="topic-counts">${metaText}</div>
      <div class="bar-wrap">
        <div class="bar-track"><div class="bar-fill" style="width:${p.pct}%"></div></div>
        <span class="bar-pct">${p.pct}%</span>
      </div>
      <svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
    </a>`;
  }).join('');

  main.innerHTML = `
    <div class="page-head">
      <div>
        <h1>${L('Ôn thi cuối kỳ Nguyên lý hệ điều hành', 'Operating Systems final exam review')}</h1>
        <p>${L('7 chủ đề có bài tính toán và 5 chủ đề lý thuyết, kèm hướng dẫn giải từng bước, trắc nghiệm và đề thi thử. Mỗi đề đều ghi đủ số liệu và quy ước, không cần tài liệu nào khác.', '7 topics with calculation problems and 5 theory topics, with step-by-step guides, multiple-choice questions and mock exams. Every problem states all its data and rules, so nothing else is needed.')}</p>
      </div>
      <div class="head-actions">
        <a class="btn btn-primary btn-lg" href="#topic/${FIRST_TOPIC.id}">${L('Ôn 7 bài trọng tâm', 'Study the 7 core topics')}</a>
        <a class="btn btn-secondary btn-lg" href="#mock">${L('Làm đề thi thử', 'Take a mock exam')}</a>
      </div>
    </div>

    <div class="stat-row">
      <div class="stat-card">
        <div class="stat-label">${L('Phạm vi đang bật', 'Active scope')}</div>
        <div class="stat-value">${activeTopics.length}<span style="font-size:15px;color:var(--muted)"> / ${L('12 bài', '12 topics')}</span></div>
        <div class="stat-sub">${state.showExtended ? L('7 trọng tâm + 5 mở rộng', '7 core + 5 extended') : L('Đang lọc 7 bài trọng tâm', 'Showing the 7 core topics')}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">${L('Trắc nghiệm đã đúng', 'Questions answered right')}</div>
        <div class="stat-value">${doneQ}<span style="font-size:15px;color:var(--muted)"> / ${activeQ.length}</span></div>
        <div class="stat-sub">${L('Gồm câu 1 đáp án và nhiều đáp án', 'Single- and multiple-answer')}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">${L('Bài tập điền đáp án', 'Fill-in problems')}</div>
        <div class="stat-value">${doneEx}<span style="font-size:15px;color:var(--muted)"> / ${EXERCISES.length}</span></div>
        <div class="stat-sub">${L('Có lời giải từng bước', 'With step-by-step solutions')}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">${L('Đề thi thử gần nhất', 'Latest mock exam')}</div>
        <div class="stat-value">${lastExam ? `${lastExam.score10}` : '—'}<span style="font-size:15px;color:var(--muted)">${lastExam ? ' / 10' : ''}</span></div>
        <div class="stat-sub">${lastExam ? `${esc(lastExam.dateLabel)} · ${esc(lastExam.scopeLabel)}` : L('Chưa làm đề thi thử nào', 'No mock exam yet')}</div>
      </div>
    </div>

    <div class="home-grid">
      <section class="card card-lg">
        <div class="section-head">
          <div>
            <h2>${L('7 bài trọng tâm cuối kỳ', '7 core final topics')}</h2>
            <div class="section-sub">${L('Có đủ hướng dẫn, trắc nghiệm và bài tập điền đáp án', 'Each has a guide, multiple-choice questions and fill-in problems')}</div>
          </div>
          <span class="tag tag-core">${L('Ưu tiên trước', 'Start here')}</span>
        </div>
        <div class="topic-table">${renderTopicRows(coreTopics)}</div>

        <div class="ext-banner">
          <p>${L('<strong>5 chương ngoài trọng tâm bài tập</strong> (Đồng bộ hóa, Hệ I/O, Tổng quan, Tiến trình, IPC) — chỉ gồm lý thuyết & trắc nghiệm, không thêm bài tập tính toán.', '<strong>5 topics outside the calculation core</strong> (Synchronization, I/O Systems, Introduction, Processes, IPC): theory and multiple choice only, no calculation problems.')}</p>
          <button type="button" class="btn btn-secondary" data-action="toggle-extended">
            ${state.showExtended ? L('Ẩn 5 bài mở rộng', 'Hide the 5 extended topics') : L('Mở 5 bài mở rộng', 'Show the 5 extended topics')}
          </button>
        </div>
        ${state.showExtended ? `<div class="topic-table" style="margin-top:12px">${renderTopicRows(extTopics)}</div>` : ''}
      </section>

      <div style="display:flex;flex-direction:column;gap:16px">
        <section class="card">
          <div class="section-head" style="margin-bottom:8px">
            <h2>${L('Kỳ thi 25/12/2026', 'Exam on 25/12/2026')}</h2>
            <span class="tag">${L('Lớp INT2214 6', 'Class INT2214 6')}</span>
          </div>
          <ul class="exam-list">
            <li>${L('<strong>Thời gian & địa điểm:</strong> Thứ 6, 25/12/2026 tại Phòng 501B (theo ca thi thông báo trên portal)', '<strong>When & where:</strong> Friday 25/12/2026, room 501B (your time slot is on the portal)')}</li>
            <li>${L('<strong>Thời gian làm bài:</strong> 75 phút', '<strong>Duration:</strong> 75 minutes')}</li>
            <li>${L('<strong>Hình thức:</strong> Thi trên giấy, không sử dụng bất kỳ tài liệu nào', '<strong>Format:</strong> On paper, closed book')}</li>
            <li>${L('<strong>3 dạng câu hỏi:</strong> Trắc nghiệm 1 đáp án, Trắc nghiệm nhiều đáp án, Bài tập chỉ điền đáp án', '<strong>3 question types:</strong> Single-answer, multiple-answer, and problems where you write only the answer')}</li>
            <li>${L('<strong>Được mang vào phòng:</strong> Bút, tẩy, thẻ sinh viên, máy tính cầm tay không có chức năng soạn thảo văn bản và không có thẻ nhớ', '<strong>Allowed:</strong> Pen, eraser, student card, a calculator with no text editing and no memory card')}</li>
            <li>${L('<strong>Không được mang:</strong> Điện thoại, máy tính xách tay, giấy nháp, tài liệu giấy', '<strong>Not allowed:</strong> Phone, laptop, scratch paper, printed material')}</li>
          </ul>
        </section>

        <section class="card">
          <div class="section-head" style="margin-bottom:8px">
            <h2>${L('Cách ôn hiệu quả', 'How to study')}</h2>
          </div>
          <ul class="exam-list">
            <li>${L('Đi lần lượt <strong>7 bài trọng tâm</strong> từ trên xuống: đọc Hướng dẫn & công thức, làm Trắc nghiệm rồi tự bấm máy Bài tập điền đáp án', 'Go through the <strong>7 core topics</strong> from top to bottom: read the guide and formulas, do the multiple choice, then work the fill-in problems with a calculator')}</li>
            <li>${L('Bấm <strong>Sinh bài mới</strong> ở từng chương trọng tâm để luyện thuần thục thao tác tính tay', 'Press <strong>New problem</strong> in each core topic until the hand calculation feels routine')}</li>
            <li>${L('Sau khi vững 7 trọng tâm, bật <strong>5 bài mở rộng</strong> (đặc biệt Đồng bộ hóa & Hệ I/O) rồi làm 2–3 đề thi thử bấm giờ', 'Once the 7 core topics are solid, turn on the <strong>5 extended topics</strong> (Synchronization and I/O Systems first), then take 2–3 timed mock exams')}</li>
          </ul>
        </section>
      </div>
    </div>
  `;
}

function renderRail(list, view) {
  return `<div class="topic-rail">${list.map(t => `<a class="rail-pill ${t.id === ui.topicId ? 'active' : ''}" href="#${view}/${t.id}">
    <span class="rail-code">${t.code}</span>
    <span>${esc(t.name)}</span>
  </a>`).join('')}</div>`;
}

const NOTE_FILTERS = [
  ['core', bi('Câu trọng tâm', 'Core questions')],
  ['extra', bi('Câu bổ sung', 'Extra questions')],
  ['unverified', bi('Câu chưa kiểm chứng', 'Unverified questions')],
];
const NOTE_SOURCE = new Map(QUESTIONS.map(q => [q.id, q.unverified ? 'unverified' : q.extra ? 'extra' : 'core']));

function noteParts(topicId, filter = state.noteFilter) {
  const kept = covers => covers.filter(id => !filter.length || filter.includes(NOTE_SOURCE.get(id)));
  return NOTES[topicId].map((part, i) => ({ ...part, number: i + 1, covers: kept(part.covers) })).filter(part => !filter.length || part.covers.length);
}

function renderNoteFilter(topic) {
  const chip = (key, label, on) => `<button type="button" class="walk-tab ${on ? 'active' : ''}" aria-pressed="${on}" data-action="note-filter" data-val="${key}">${esc(label)} <span class="mono" style="font-size:11px;opacity:0.75">${noteParts(topic.id, key ? [key] : []).length}</span></button>`;
  return `<div class="walk-tabs" role="group" aria-label="${L('Lọc phần lý thuyết', 'Filter the theory parts')}">
    ${chip('', bi('Tất cả', 'All'), !state.noteFilter.length)}
    ${NOTE_FILTERS.map(([key, label]) => chip(key, label, state.noteFilter.includes(key))).join('')}
  </div>`;
}

function renderNotes(topic) {
  const order = topicQuestions(topic.id).map(q => q.id);
  const parts = noteParts(topic.id);
  const total = NOTES[topic.id].length;
  const chosen = NOTE_FILTERS.filter(([key]) => state.noteFilter.includes(key)).map(([, label]) => translate(label).toLowerCase()).join(', ');
  const questions = new Set(parts.flatMap(s => s.covers)).size;
  const blocks = parts.map(s => `<details class="card note-block" open>
    <summary><span class="mono">${String(s.number).padStart(2, '0')}</span> ${esc(s.title)}</summary>
    ${s.points.length ? `<ul class="guide-list">${s.points.map(p => `<li>${rich(p)}</li>`).join('')}</ul>` : ''}
    ${s.table ? `<div class="table-wrap"><table>
      <thead><tr>${s.table.headers.map(h => `<th>${rich(h)}</th>`).join('')}</tr></thead>
      <tbody>${s.table.rows.map(r => `<tr>${r.map(c => `<td>${rich(c)}</td>`).join('')}</tr>`).join('')}</tbody>
    </table></div>` : ''}
    ${s.figure ? renderFigure(FIGURES[s.figure]) : ''}
    ${renderVisual(s.visual)}
    ${s.demo ? renderDemo(s.demo) : ''}
    ${s.covers.length ? `<div class="note-links"><span>${L('Tự kiểm tra với câu trắc nghiệm', 'Test yourself with question')}</span>${s.covers.map(id => order.indexOf(id)).sort((a, b) => a - b).map(n => `<button type="button" class="dot-btn" data-action="open-q-in-topic" data-topic="${topic.id}" data-qid="${order[n]}">${n + 1}</button>`).join('')}</div>` : ''}
  </details>`).join('');
  if (!parts.length) {
    return `${renderNoteFilter(topic)}<div class="empty"><h3>${L(`Bài này không có ${chosen} về lý thuyết`, `This topic has no theory for: ${chosen}`)}</h3></div>`;
  }
  return `${renderNoteFilter(topic)}<div class="note-head">
    <span>${chosen
      ? L(`${parts.length}/${total} phần, đủ để làm ${questions} câu lý thuyết: ${chosen}.`, `${parts.length}/${total} parts, enough for ${questions} theory questions: ${chosen}.`)
      : L(`${total} phần, đủ để trả lời mọi câu trắc nghiệm lý thuyết của bài này trên trang. Bấm tiêu đề để ẩn hoặc hiện nội dung.`, `${total} parts, enough to answer every theory question on this topic here. Press a heading to hide or show its content.`)}</span>
    <button type="button" class="btn btn-secondary" data-action="toggle-notes">${L('Ẩn / hiện tất cả', 'Hide / show all')}</button>
  </div>
  <div class="note-list">${blocks}</div>`;
}

function renderTheory() {
  const topic = TOPIC_MAP[ui.topicId];
  const shown = t => ui.theoryDeck || noteParts(t.id).length;
  const next = TOPICS.slice(TOPICS.indexOf(topic) + 1).find(shown);
  main.innerHTML = `
    ${renderRail(TOPICS.filter(t => shown(t) || t === topic), 'theory')}
    <div class="page-head" style="margin-bottom:16px">
      <div>
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap">
          <span class="mono" style="font-size:13px;color:var(--muted)">${L('Lý thuyết bài', 'Theory, topic')} ${topic.code}</span>
          ${renderTagScope(topic)}
        </div>
        <h1>${esc(topic.name)}${L(` · ${topic.viName}`, '')}</h1>
      </div>
    </div>
    <div class="tab-bar" role="tablist">
      <button type="button" class="tab-btn ${ui.theoryDeck ? '' : 'active'}" data-action="theory-view">${L('Lý thuyết', 'Theory')}</button>
      <button type="button" class="tab-btn ${ui.theoryDeck ? 'active' : ''}" data-action="theory-view" data-deck-view="1">${deckTab(topic.id)}</button>
    </div>
    ${ui.theoryDeck ? renderDeck(topic.id) : renderNotes(topic)}
    ${next ? `<a class="btn btn-primary" style="margin-top:24px" href="#theory/${next.id}">${L('Bài tiếp theo', 'Next topic')}: ${esc(next.name)}</a>` : ''}
  `;
}

function renderTopic() {
  const topic = TOPIC_MAP[ui.topicId] || FIRST_TOPIC;
  if (!topic.hasCalc && ui.topicTab === 'exercises') ui.topicTab = 'guide';
  const guide = GUIDES[topic.id];
  const qs = topicQuestions(topic.id);
  const exs = topic.hasCalc ? topicExercises(topic.id) : [];

  let tabBody = '';
  if (ui.topicTab === 'guide') {
    const glossaryHtml = guide.glossary?.length ? `<section class="card card-lg glossary-card">
      <div class="section-head" style="margin-bottom:12px">
        <div>
          <h2>${L('Thuật ngữ & ký hiệu cần nắm', 'Terms & symbols')}</h2>
          <div class="section-sub">${L('Giải thích nhanh các từ viết tắt và khái niệm dùng trong công thức và bài tập của bài này', 'Short explanations of the abbreviations and ideas used in this topic')}</div>
        </div>
        <span class="mono" style="font-size:12px;color:var(--muted)">${guide.glossary.length} ${L('mục', 'terms')}</span>
      </div>
      <dl class="glossary-grid">${guide.glossary.map(g => `<div class="glossary-item">
        <dt class="mono">${esc(g.term)}</dt>
        <dd>${rich(g.desc)}</dd>
      </div>`).join('')}</dl>
    </section>` : '';

    const conceptsHtml = guide.concepts.map(c => `<section class="card guide-block">
      <h3>${esc(c.title)}</h3>
      <ul class="guide-list">${c.points.map(pt => `<li>${rich(pt)}</li>`).join('')}</ul>
    </section>`).join('');

    const formulasHtml = guide.formulas.length ? `<section class="card card-lg">
      <div class="section-head" style="margin-bottom:4px">
        <h2>${L('Công thức và quy ước cần nhớ', 'Formulas and conventions')}</h2>
              </div>
      <div class="formula-list">${guide.formulas.map(f => `<div class="formula-row">
        <div class="formula-expr">${esc(f.expr)}</div>
        <dl class="formula-terms">${f.terms.map(([symbol, meaning]) => `<div><dt>${esc(symbol)}</dt><dd>${esc(meaning)}</dd></div>`).join('')}</dl>
        <div class="formula-note">${esc(f.note)}</div>
      </div>`).join('')}</div>
    </section>` : '';

    let walkHtml = '';
    if (guide.walkthroughs.length) {
      const wIdx = Math.min(ui.walkIndexByTopic[topic.id] || 0, guide.walkthroughs.length - 1);
      ui.walkIndexByTopic[topic.id] = wIdx;
      const w = guide.walkthroughs[wIdx];
      const ex = w.example;
      const exTableHtml = ex?.table ? `<div class="table-wrap"><table>
        <thead><tr>${ex.table.headers.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
        <tbody>${ex.table.rows.map(r => `<tr>${r.map(c => `<td class="mono">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody>
      </table></div>` : '';
      const tabsHtml = guide.walkthroughs.length > 1
        ? `<div class="walk-tabs" role="tablist" aria-label="${L('Chọn dạng bài ví dụ', 'Choose an example type')}">${guide.walkthroughs.map((item, i) => `
            <button type="button" class="walk-tab ${i === wIdx ? 'active' : ''}" data-action="select-walk" data-idx="${i}">
              <span class="mono" style="font-size:11px;opacity:0.75">${String(i + 1).padStart(2, '0')}</span>
              <span>${esc(item.tab)}</span>
            </button>`).join('')}</div>`
        : '';

      walkHtml = `<section class="walkthrough-wrap">
        <div class="section-head" style="margin-bottom:12px">
          <div>
            <h2>${L('Hướng dẫn & ví dụ cụ thể theo từng dạng', 'Methods & worked examples by type')}</h2>
            <div class="section-sub">${L('Chọn từng dạng bài bên dưới để xem phương pháp, đề ví dụ, lời giải từng bước và biểu đồ', 'Pick a type below to see the method, an example, the step-by-step solution and a diagram')}</div>
          </div>
          <span class="mono" style="font-size:12px;color:var(--muted)">${wIdx + 1} / ${guide.walkthroughs.length} ${L('dạng', 'types')}</span>
        </div>
        ${tabsHtml}
        <article class="walkthrough">
          <h3>${esc(w.title)}</h3>
          <div class="walk-subhead">${L('Phương pháp làm bài', 'Method')}</div>
          <ol class="walk-steps">${w.method.map(step => `<li>${rich(step)}</li>`).join('')}</ol>
          ${ex ? `<div class="walk-example-panel">
            <div class="walk-subhead" style="margin-top:0">${L('Ví dụ cụ thể', 'Worked example')}</div>
            <p class="walk-ex-prompt">${rich(ex.prompt)}</p>
            ${exTableHtml}
            <div class="walk-subhead">${L('Giải chi tiết từng bước', 'Step-by-step solution')}</div>
            <ol class="walk-steps">${ex.steps.map(step => `<li>${rich(step)}</li>`).join('')}</ol>
            <div class="walk-answer"><strong>${L('Đáp số:', 'Answer:')}</strong> ${rich(ex.answer)}</div>
            ${renderVisual(ex.visual)}
          </div>` : ''}
        </article>
      </section>`;
    }

    const pitfallHtml = guide.pitfalls.length ? `<section class="pitfall-card">
      <h3>${L('Các bẫy dễ mất điểm', 'Common mistakes')}</h3>
      <ul>${guide.pitfalls.map(p => `<li>${esc(p)}</li>`).join('')}</ul>
    </section>` : '';

    tabBody = `
      ${glossaryHtml}
      <div class="guide-grid">${conceptsHtml}</div>
      ${formulasHtml}
      ${walkHtml}
      ${pitfallHtml}
      <div style="margin-top:24px;display:flex;gap:12px;flex-wrap:wrap">
        <button type="button" class="btn btn-primary" data-action="set-tab" data-tab="theory">${L(`Luyện ${qs.length} câu trắc nghiệm bài này`, `Practise ${qs.length} questions on this topic`)}</button>
        ${topic.hasCalc ? `<button type="button" class="btn btn-secondary" data-action="set-tab" data-tab="exercises">${L(`Làm ${exs.length} bài tập điền đáp án`, `Do ${exs.length} fill-in problems`)}</button>` : ''}
      </div>
    `;
  } else if (ui.topicTab === 'notes') {
    tabBody = renderNotes(topic);
  } else if (ui.topicTab === 'deck') {
    tabBody = renderDeck(topic.id);
  } else if (ui.topicTab === 'theory') {
    const idx = Math.min(ui.qIndexByTopic[topic.id] || 0, Math.max(0, qs.length - 1));
    ui.qIndexByTopic[topic.id] = idx;
    const q = qs[idx];
    if (!q) {
      tabBody = `<div class="empty"><h3>${L('Chưa có câu hỏi cho bài này', 'No questions for this topic yet')}</h3></div>`;
    } else {
      const sel = ui.qSelection[q.id];
      const checked = Boolean(ui.qChecked[q.id]);
      const showSteps = Boolean(ui.qShowSteps[q.id]);
      const isSaved = state.bookmarks.includes(q.id);
      const isSelected = i => (q.kind === 'multi' ? Array.isArray(sel) && sel.includes(i) : sel === i);
      const isCorrectOpt = i => (q.kind === 'multi' ? q.answer.includes(i) : q.answer === i);

      const optsHtml = q.options.map((opt, i) => {
        let cls = 'option-btn';
        if (checked) {
          if (isCorrectOpt(i) && isSelected(i)) cls += ' correct';
          else if (isSelected(i) && !isCorrectOpt(i)) cls += ' wrong';
          else if (isCorrectOpt(i) && !isSelected(i)) cls += ' missed';
        } else if (isSelected(i)) {
          cls += ' selected';
        }
        const letter = String.fromCharCode(65 + i);
        return `<button type="button" class="${cls}" data-action="pick-opt" data-qid="${q.id}" data-idx="${i}" ${checked ? 'disabled' : ''}>
          <span class="opt-ind">${q.kind === 'multi' ? (isSelected(i) ? '✓' : letter) : letter}</span>
          <span class="opt-text">${esc(opt)}</span>
        </button>`;
      }).join('');

      const ok = checked ? isQuestionCorrect(q, sel) : false;
      const answerLabels = q.kind === 'multi'
        ? q.answer.map(i => String.fromCharCode(65 + i)).join(', ')
        : String.fromCharCode(65 + q.answer);

      const dotsHtml = qs.map((item, i) => {
        const rec = state.qAnswers[item.id];
        let cls = 'dot-btn';
        if (i === idx) cls += ' current';
        else if (rec?.correct) cls += ' ok';
        else if (rec && !rec.correct) cls += ' err';
        return `<button type="button" class="${cls}" data-action="jump-q" data-idx="${i}">${i + 1}</button>`;
      }).join('');

      tabBody = `<div class="drill-layout">
        <section class="card card-lg">
          <div class="q-meta">
            <span class="mono" style="font-size:12px;color:var(--muted)">${L('Câu', 'Question')} ${idx + 1} / ${qs.length}</span>
            ${renderTagScope(topic)}
            ${q.kind === 'multi' ? `<span class="tag tag-multi">${L('Chọn mọi đáp án đúng', 'Choose all that apply')}</span>` : `<span class="tag">${L('1 đáp án đúng', '1 right answer')}</span>`}
            ${renderExtraTag(q)}
            ${renderOriginTag(q.origin)}
            <button type="button" class="bookmark-btn ${isSaved ? 'saved' : ''}" data-action="toggle-bookmark" data-qid="${q.id}">
              ${isSaved ? L('Đã đánh dấu', 'Bookmarked') : L('Đánh dấu', 'Bookmark')}
            </button>
          </div>
          <div class="q-prompt">${rich(q.prompt)}</div>
          ${renderScheduleDrafts(q, ui.gantt[q.id], ui.exValues[q.id], key => `data-ex-input="${q.id}" data-field="${key}"`, checked)}
          <div class="options">${optsHtml}</div>
          <div class="q-actions">
            <div style="display:flex;gap:8px">
              <button type="button" class="btn btn-secondary" data-action="jump-q" data-idx="${idx - 1}" ${idx === 0 ? 'disabled' : ''}>${L('Câu trước', 'Previous')}</button>
              <button type="button" class="btn btn-secondary" data-action="jump-q" data-idx="${idx + 1}" ${idx === qs.length - 1 ? 'disabled' : ''}>${L('Câu sau', 'Next')}</button>
            </div>
            <div class="q-actions-right">
              ${questionType(q.id) ? `<button type="button" class="btn btn-secondary" data-action="gen-q" data-qid="${q.id}">${L('Sinh câu mới cùng dạng', 'New question of this type')}</button>` : ''}
              ${q.steps && !checked ? `<button type="button" class="btn btn-secondary" data-action="toggle-q-steps" data-qid="${q.id}">
                ${showSteps ? L('Ẩn lời giải chi tiết', 'Hide the solution') : L('Xem hướng dẫn từng bước', 'Show the steps')}
              </button>` : ''}
              ${checked
                ? `<button type="button" class="btn btn-secondary" data-action="retry-q" data-qid="${q.id}">${L('Làm lại câu này', 'Try again')}</button>`
                : `<button type="button" class="btn btn-primary" data-action="check-q" data-qid="${q.id}">${L('Kiểm tra đáp án', 'Check answer')}</button>`}
            </div>
          </div>
          ${checked ? `<div class="feedback ${ok ? 'ok' : 'err'}">
            <div class="feedback-title">${ok ? L('Chính xác', 'Correct') : L(`Chưa chính xác · Đáp án đúng: ${answerLabels}`, `Not correct · Right answer: ${answerLabels}`)}</div>
            <div class="feedback-body">${rich(q.explanation)}</div>
            ${renderSteps(q)}
          </div>` : showSteps ? `<div class="feedback">
            <div class="feedback-title">${L('Hướng dẫn giải chi tiết', 'Detailed solution')}</div>
            ${renderSteps(q)}
          </div>` : ''}
        </section>

        <aside class="card nav-map">
          <h3>${L('Danh sách câu hỏi', 'Questions')}</h3>
          <div class="dot-grid">${dotsHtml}</div>
          <div style="margin-top:14px;font-size:12px;color:var(--muted);line-height:1.6">
            ${L('Phím tắt', 'Shortcuts')}: <span class="kbd">1</span>–<span class="kbd">8</span> ${L('chọn phương án', 'choose an option')}, <span class="kbd">Enter</span> ${L('kiểm tra hoặc sang câu kế.', 'check or go to the next question.')}
          </div>
        </aside>
      </div>`;
    }
  } else if (ui.topicTab === 'test') {
    tabBody = state.topicTests[topic.id] ? renderExam(state.topicTests[topic.id]) : renderTestSetup(topic);
  } else if (ui.topicTab === 'exercises' && topic.hasCalc) {
    const activeId = ui.exIdByTopic[topic.id] && exs.some(e => e.id === ui.exIdByTopic[topic.id]) ? ui.exIdByTopic[topic.id] : exs[0]?.id;
    ui.exIdByTopic[topic.id] = activeId;
    const ex = exs.find(e => e.id === activeId);
    const vals = ui.exValues[ex.id] || {};
    const checked = Boolean(ui.exChecked[ex.id]);
    const showSteps = checked || Boolean(ui.exShowSteps[ex.id]);

    const pickerHtml = exs.map((item, idx) => {
      const doneRec = state.exDone[item.id];
      return `<button type="button" class="ex-item-btn ${item.id === ex.id ? 'active' : ''}" data-action="select-ex" data-id="${item.id}">
        <span style="display:flex;align-items:baseline;gap:6px;width:100%">
          <span class="mono" style="font-size:12px;color:var(--muted);flex-shrink:0">${String(idx + 1).padStart(2, '0')}</span>
          <span style="font-weight:500">${esc(item.title)}</span>
        </span>
        <span style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
          ${renderOriginTag(item.origin)}
          ${doneRec?.correct ? `<span class="tag tag-done">${L('Đã đạt', 'Passed')}</span>` : ''}
        </span>
      </button>`;
    }).join('');

    const tableHtml = renderProblemTable(ex, vals, key => `data-ex-input="${ex.id}" data-field="${key}"`, checked);

    const fieldsHtml = ex.fields.map(f => {
      const val = vals[f.key] ?? '';
      const fOk = checked ? isFieldCorrect(f, val) : null;
      const cls = `field-input ${checked ? (fOk ? 'ok' : 'err') : ''}`;
      return `<div class="field-box">
        <label for="f-${ex.id}-${f.key}">${esc(f.label)}</label>
        <input id="f-${ex.id}-${f.key}" class="${cls}" type="text" value="${html(val)}" data-ex-input="${ex.id}" data-field="${f.key}" placeholder="${L('Nhập đáp án', 'Your answer')}" ${checked ? 'readonly' : ''}>
        ${checked && !fOk ? `<span class="field-ans">${L('Đáp án', 'Answer')}: ${esc(f.answer)}</span>` : ''}
      </div>`;
    }).join('');

    const allOk = checked && ex.fields.every(f => isFieldCorrect(f, vals[f.key] ?? ''));
    const rightCount = checked ? ex.fields.filter(f => isFieldCorrect(f, vals[f.key] ?? '')).length : 0;

    tabBody = `<div class="drill-layout">
      <section class="card card-lg">
        <div class="q-meta">
          ${renderTagScope(topic)}
          ${renderOriginTag(ex.origin)}
          <span class="tag">${L('Điền đáp án', 'Fill in')}</span>
        </div>
        <h2 style="font-size:18px;font-weight:600;margin-bottom:10px">${esc(ex.title)}</h2>
        <div class="q-prompt" style="font-size:14px;font-weight:400;color:var(--ink-2)">${esc(ex.prompt)}</div>
        ${tableHtml}
        ${renderScheduleDrafts(ex, ui.gantt[ex.id], vals, key => `data-ex-input="${ex.id}" data-field="${key}"`, checked)}
        <div class="field-grid">${fieldsHtml}</div>
        <div class="q-actions">
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            ${checked
              ? `<button type="button" class="btn btn-secondary" data-action="retry-ex" data-id="${ex.id}">${L('Làm lại bài này', 'Try again')}</button>`
              : `<button type="button" class="btn btn-primary" data-action="check-ex" data-id="${ex.id}">${L('Kiểm tra đáp án', 'Check answer')}</button>`}
            <button type="button" class="btn btn-secondary" data-action="toggle-ex-steps" data-id="${ex.id}">
              ${showSteps ? L('Ẩn lời giải chi tiết', 'Hide the solution') : L('Xem hướng dẫn từng bước', 'Show the steps')}
            </button>
          </div>
          <button type="button" class="btn btn-secondary" data-action="gen-ex" data-id="${ex.id}">${L('Sinh bài mới cùng dạng', 'New problem of this type')}</button>
        </div>

        ${checked ? `<div class="feedback ${allOk ? 'ok' : 'err'}">
          <div class="feedback-title">${allOk ? L(`Chính xác hoàn toàn (${rightCount}/${ex.fields.length} ô)`, `All correct (${rightCount}/${ex.fields.length} fields)`) : L(`Đúng ${rightCount}/${ex.fields.length} ô — xem đối chiếu từng bước bên dưới`, `${rightCount}/${ex.fields.length} fields correct. Compare with the steps below`)}</div>
        </div>` : ''}

        ${showSteps ? `<div class="feedback">
          <div class="feedback-title">${L('Hướng dẫn giải chi tiết', 'Detailed solution')}</div>
          ${renderSteps(ex)}
        </div>` : ''}
      </section>

      <aside class="card nav-map" style="padding:16px">
        <div class="ex-picker-head">
          <h3 style="margin:0">${L('Bộ bài tập', 'Problem set')} (${exs.length})</h3>
        </div>
        <div class="ex-list" style="margin-bottom:0">${pickerHtml}</div>
      </aside>
    </div>`;
  }

  main.innerHTML = `
    ${renderRail(visibleTopics(), 'topic')}
    <div class="page-head" style="margin-bottom:16px">
      <div>
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap">
          <span class="mono" style="font-size:13px;color:var(--muted)">${L('Bài', 'Topic')} ${topic.code}</span>
          ${renderTagScope(topic)}
          <span class="mono" style="font-size:12px;color:var(--muted)">${L('Đọc thêm: Silberschatz, Operating System Concepts (bản 10),', 'Further reading: Silberschatz, Operating System Concepts (10th edition),')} ${esc(topic.book)}</span>
        </div>
        <h1>${esc(topic.name)}${L(` · ${topic.viName}`, '')}</h1>
        <p>${esc(guide.overview)}</p>
      </div>
    </div>

    <div class="tab-bar" role="tablist">
      <button type="button" class="tab-btn ${ui.topicTab === 'guide' ? 'active' : ''}" data-action="set-tab" data-tab="guide">
        ${L('Hướng dẫn & ví dụ', 'Guide & examples')}
      </button>
      <button type="button" class="tab-btn ${ui.topicTab === 'notes' ? 'active' : ''}" data-action="set-tab" data-tab="notes">
        ${L('Lý thuyết', 'Theory')}
      </button>
      <button type="button" class="tab-btn ${ui.topicTab === 'deck' ? 'active' : ''}" data-action="set-tab" data-tab="deck">
        ${deckTab(topic.id)}
      </button>
      <button type="button" class="tab-btn ${ui.topicTab === 'theory' ? 'active' : ''}" data-action="set-tab" data-tab="theory">
        ${L('Trắc nghiệm', 'Multiple choice')} <span class="tab-count">${qs.length}</span>
      </button>
      ${topic.hasCalc ? `<button type="button" class="tab-btn ${ui.topicTab === 'exercises' ? 'active' : ''}" data-action="set-tab" data-tab="exercises">
        ${L('Bài tập điền đáp án', 'Fill-in problems')} <span class="tab-count">${exs.length}</span>
      </button>` : ''}
      <button type="button" class="tab-btn ${ui.topicTab === 'test' ? 'active' : ''}" data-action="set-tab" data-tab="test">
        ${L('Kiểm tra cả bài', 'Whole-topic test')}
      </button>
    </div>

    ${tabBody}
  `;
}

function renderTestSetup(topic) {
  const { types, theory, usual, most } = topicPool([topic.id], { extra: state.useExtra, unverified: state.useUnverified });
  const count = ui.testCount[topic.id] ?? usual;
  return `<section class="card card-lg" style="max-width:720px">
    <h2 style="font-size:18px;font-weight:600;margin-bottom:8px">${L('Kiểm tra cả bài', 'Whole-topic test')}</h2>
    <p style="font-size:14px;color:var(--ink-2)">${types.length
      ? L(`Bài này có ${types.length} dạng tính toán và ${theory.length} câu lý thuyết. Số trong mọi dạng được đổi mới mỗi lần tạo.`, `This topic has ${types.length} calculation types and ${theory.length} theory questions. Every type gets new numbers each time.`)
      : L(`Bài này có ${theory.length} câu lý thuyết, không có dạng tính toán.`, `This topic has ${theory.length} theory questions and no calculation types.`)}</p>
    <ul class="exam-list" style="margin:12px 0 16px">
      <li>${L(`<strong>${usual} câu</strong>: mỗi dạng và mỗi câu lý thuyết ra đúng 1 lần.`, `<strong>${usual} questions</strong>: every type and every theory question once.`)}</li>
      ${most > usual ? `<li>${L(`<strong>Nhiều hơn</strong> (tối đa ${most}): một dạng có thể ra 2 lần với số khác, câu lý thuyết không lặp.`, `<strong>More</strong> (up to ${most}): a type can appear twice with different numbers; theory never repeats.`)}</li>` : ''}
      <li>${L('<strong>Ít hơn</strong>: chọn ngẫu nhiên.', '<strong>Fewer</strong>: a random pick.')}</li>
      <li>${L('Nộp bài xong, câu nào cũng có lời giải.', 'After you submit, every question shows its solution.')}</li>
    </ul>
    <div style="display:flex;flex-direction:column;gap:12px;margin-bottom:16px">
      ${renderPoolOptions([topic.id])}
      ${renderInstantOption()}
    </div>
    <div style="display:flex;align-items:flex-end;gap:12px;flex-wrap:wrap">
      <div class="field-box" style="width:140px">
        <label for="test-count">${L(`Số câu (1–${most})`, `Questions (1–${most})`)}</label>
        <input id="test-count" class="field-input" type="number" inputmode="numeric" min="1" max="${most}" value="${count}">
      </div>
      <button type="button" class="btn btn-primary" data-action="start-test" data-topic="${topic.id}">${L('Tạo bài kiểm tra', 'Create the test')}</button>
    </div>
  </section>`;
}

function examItem(data, extra = {}) {
  const own = data.fields ? { type: 'exercise', values: {} } : { type: 'question', selection: data.kind === 'multi' ? [] : null };
  return { id: data.id, data, flagged: false, ...own, ...extra };
}

function itemParts(item) {
  return item.type === 'question' ? 1 : item.data.fields.length;
}

function rightParts(item) {
  if (item.type === 'question') return isQuestionCorrect(item.data, item.selection) ? 1 : 0;
  return item.data.fields.filter(f => isFieldCorrect(f, item.values[f.key] ?? '')).length;
}

function mockItemSize(item) {
  return item.size ?? itemParts(item);
}

function mockItemAnswered(item) {
  if (item.type === 'question') {
    return Number(item.data.kind === 'multi' ? Array.isArray(item.selection) && item.selection.length > 0 : item.selection !== null);
  }
  const filled = item.data.fields.filter(f => String(item.values[f.key] ?? '').trim() !== '').length;
  return Math.floor((filled * mockItemSize(item)) / itemParts(item));
}

function mockItemScore(item) {
  return (rightParts(item) * mockItemSize(item)) / itemParts(item);
}

function mockSum(items, count) {
  return items.reduce((sum, it) => sum + count(it), 0);
}

function mockNumber(items, index) {
  const first = mockSum(items.slice(0, index), mockItemSize) + 1;
  const last = first + mockItemSize(items[index]) - 1;
  return last > first ? `${first}–${last}` : String(first);
}

function workTime(seconds) {
  if (seconds === undefined) return '—';
  const [mins, secs] = [Math.floor(seconds / 60), seconds % 60];
  return L(`${mins} phút ${secs} giây`, `${mins} min ${secs} s`);
}

const PRACTICE_PARTS = { 'practice-theory': 'theory', 'practice-calc': 'calc' };
const PRACTICE_LIMITS = { theory: 50, calc: 30 };

const unverifiedTopics = () => [...new Set(unverifiedPaper(ui.examPart).map(x => TOPIC_MAP[x.topic].name))];

function mockScopeLabel() {
  if (ui.mockPreset === 'unverified') {
    const topics = unverifiedTopics().length;
    return bi(`${topics} bài theo đề cũ`, `${topics} topics, as in past papers`);
  }
  if (ui.mockPreset === 'predicted') return bi(`${PREDICTED.length} bài được dự đoán`, `${PREDICTED.length} predicted topics`);
  const scope = shownScope();
  if (!scope) return bi(`${customTopicIds().length} bài tự chọn`, `${customTopicIds().length} chosen topics`);
  return scope === 'core' || ['calc-only', 'practice-calc'].includes(ui.mockPreset) ? bi('Chỉ 7 bài trọng tâm', '7 core topics only') : bi('Toàn khóa (12 bài)', 'Full course (12 topics)');
}

function examParts() {
  const predicted = ui.mockPreset === 'predicted';
  const count = part => (predicted
    ? (part ? predictedGroups(part) : [...predictedGroups('theory'), ...predictedGroups('calc')]).length
    : unverifiedPaper(part).reduce((n, x) => n + x.count, 0));
  return [
    ['', predicted
      ? bi(`Cả đề · ${count('')} câu · không tính giờ`, `Whole exam · ${count('')} questions · no timer`)
      : bi(`Cả đề · ${count('')} câu · 75 phút`, `Whole exam · ${count('')} questions · 75 minutes`)],
    ['theory', bi(`Chỉ lý thuyết · ${count('theory')} câu · không tính giờ`, `Theory only · ${count('theory')} questions · no timer`)],
    ['calc', bi(`Chỉ bài tập · ${count('calc')} câu · không tính giờ`, `Calculation only · ${count('calc')} questions · no timer`)],
  ];
}

const renderPartOptions = () => `<div class="part-options" role="group" aria-label="${L('Phần muốn làm', 'Part to take')}">${examParts().map(([part, label]) => `<button type="button" class="radio-card ${ui.examPart === part ? 'active' : ''}" aria-pressed="${ui.examPart === part}" data-action="exam-part" data-val="${part}">${esc(label)}</button>`).join('')}</div>`;

const renderPredictedRules = () => `<li>${L('Mỗi ý trong danh sách dự đoán có ít nhất 1 câu:', 'Every point on the predicted list gets at least 1 question:')}
              <ul style="margin:4px 0 0;padding-left:16px">${PREDICTED.map(x => `<li><strong>${esc(TOPIC_MAP[x.topic].name)}</strong>: ${esc(x.points)}</li>`).join('')}</ul></li>
            <li>${L('Bài tập đổi số mới mỗi lần, đáp án trắc nghiệm đảo thứ tự.', 'Problems get new numbers each time and options are reordered.')}</li>
            <li>${L('Không tính giờ và không ghi vào lịch sử thi thử.', 'No timer, and it is not added to the mock exam history.')}</li>
            <li>${L('Đây chỉ là dự đoán. Danh sách này không có Lập lịch CPU, Đa luồng, Tổng quan, Tiến trình và IPC, nên vẫn cần ôn riêng các bài đó.', 'This is only a prediction. The list leaves out CPU Scheduling, Multi-Threading, Introduction, Processes and IPC, so review those separately.')}</li>`;

const CUSTOM_LIMITS = { count: [1, 150], minutes: [0, 300], calcShare: [0, 100] };
const mockTopicIds = () => TOPICS.filter(t => ui.mockScope === 'all' || t.core).map(t => t.id);
const customTopicIds = () => state.custom.topics ?? mockTopicIds();

function shownScope() {
  if (ui.mockPreset !== 'custom') return ui.mockScope;
  const ids = customTopicIds();
  if (ids.length === TOPICS.length) return 'all';
  return ids.length === CORE_TOPIC_IDS.size && ids.every(id => CORE_TOPIC_IDS.has(id)) ? 'core' : '';
}

function customSplit() {
  const { minutes, topics, ...settings } = state.custom;
  const { wanted, got } = splitCustom(customTopicIds(), settings);
  return { settings, minutes, wanted, got, total: got.theory + got.calc };
}

function renderCustomSummary() {
  const { minutes, wanted, got, total } = customSplit();
  const short = [
    got.calc < wanted.calc && L(`cần ${wanted.calc} câu bài tập, chỉ có ${got.calc}`, `needs ${wanted.calc} calculation, only ${got.calc} available`),
    got.theory < wanted.theory && L(`cần ${wanted.theory} câu lý thuyết, chỉ có ${got.theory}`, `needs ${wanted.theory} theory, only ${got.theory} available`),
  ].filter(Boolean);
  const pace = Math.round((minutes * 60) / total);
  return `<strong>${L(`Đề có ${total} câu: ${got.calc} bài tập + ${got.theory} lý thuyết`, `${total} questions: ${got.calc} calculation + ${got.theory} theory`)}</strong>
    <div>${minutes ? L(`${minutes} phút${total ? `, khoảng ${pace} giây mỗi câu` : ''}`, `${minutes} minutes${total ? `, about ${pace} seconds per question` : ''}`) : L('Không tính giờ, không ghi vào lịch sử thi thử', 'No timer, not added to the mock exam history')}</div>
    ${short.length ? `<div style="color:var(--warn)">${L('Bài và nguồn đã chọn không đủ câu', 'Not enough questions in the chosen topics and sources')}: ${short.join('; ')}.</div>` : ''}`;
}

function renderCustomSetup() {
  const field = (key, label) => `<div class="field-box">
      <label for="custom-${key}">${label}</label>
      <input id="custom-${key}" class="field-input" type="number" inputmode="numeric" min="${CUSTOM_LIMITS[key][0]}" max="${CUSTOM_LIMITS[key][1]}" value="${state.custom[key]}" data-custom="${key}">
    </div>`;
  const check = (attrs, on, text) => `<label style="display:flex;align-items:flex-start;gap:10px;font-size:13px;color:var(--ink-2);cursor:pointer">
      <input type="checkbox" ${attrs} ${on ? 'checked' : ''} style="margin-top:3px"><span>${text}</span>
    </label>`;
  const source = (key, vi, en) => {
    const { types, theory } = topicPool(customTopicIds(), { verified: false, [key]: true });
    const size = types.length ? L(`${theory.length} lý thuyết, ${types.length} dạng bài tập`, `${theory.length} theory, ${types.length} calculation types`) : L(`${theory.length} lý thuyết`, `${theory.length} theory`);
    return check(`data-custom="${key}"`, state.custom[key], `${L(vi, en)} <span style="color:var(--muted)">(${size})</span>`);
  };
  const topics = customTopicIds();
  const theoryOnly = TOPICS.filter(t => !t.hasCalc).map(t => t.code).join(', ');
  return `<h2 style="font-size:17px;font-weight:600">${L('Tùy chỉnh đề', 'Custom exam')}</h2>
    <div class="field-grid" style="margin:0;grid-template-columns:repeat(auto-fit,minmax(130px,1fr))">
      ${field('count', L('Số câu (1–150)', 'Questions (1–150)'))}
      ${field('minutes', L('Phút (0 = không tính giờ)', 'Minutes (0 = no timer)'))}
      ${field('calcShare', L('% bài tập (0–100)', '% calculation (0–100)'))}
    </div>
    <div style="display:flex;flex-direction:column;gap:10px">
      <strong style="font-size:13px;font-weight:500">${L('Nguồn câu hỏi', 'Question sources')}</strong>
      ${source('verified', 'Câu chính, đã kiểm chứng', 'Main questions, verified')}
      ${source('extra', 'Câu bổ sung', 'Extra questions')}
      ${source('unverified', 'Câu chưa kiểm chứng', 'Unverified questions')}
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:4px">
        <strong style="font-size:13px;font-weight:500">${L('Bài có trong đề', 'Topics in the exam')} <span class="mono" style="color:var(--muted)">${topics.length}/${TOPICS.length}</span></strong>
        <button type="button" class="walk-tab" data-action="custom-topic" data-val="${topics.length ? 'none' : 'all'}">${topics.length ? L('Bỏ hết', 'Clear all') : L('Chọn hết', 'Select all')}</button>
      </div>
      <div class="walk-tabs" role="group" aria-label="${L('Bài có trong đề', 'Topics in the exam')}" style="margin:0">
        ${TOPICS.map(t => `<button type="button" class="walk-tab ${topics.includes(t.id) ? 'active' : ''}" aria-pressed="${topics.includes(t.id)}" data-action="custom-topic" data-val="${t.id}"><span class="mono">${t.code}</span> ${esc(t.name)}</button>`).join('')}
      </div>
      <p style="font-size:12px;color:var(--muted)">${L('Bấm một bài để bỏ ra hoặc thêm vào.', 'Press a topic to leave it out or add it.')} ${L(`Bài ${theoryOnly} chỉ có lý thuyết.`, `Topics ${theoryOnly} are theory only.`)}</p>
    </div>
    <div id="custom-summary" style="padding:12px 14px;border-radius:8px;background:var(--bg);border:1px solid var(--line);font-size:13px;color:var(--ink-2);display:flex;flex-direction:column;gap:4px">${renderCustomSummary()}</div>
    <p style="font-size:12px;color:var(--muted)">${L('Bài tập luôn đổi số mới. Mỗi bài tính là 1 câu; bài có nhiều ô thì chia đều điểm cho các ô.', 'Problems always get new numbers. Each problem counts as 1 question; its mark is shared equally by its boxes.')}</p>`;
}

function practicePool() {
  const part = PRACTICE_PARTS[ui.mockPreset];
  const topicIds = TOPICS.filter(t => ui.mockScope === 'all' || t.core).map(t => t.id);
  const pool = topicPool(topicIds, { extra: state.useExtra, unverified: state.useUnverified, part });
  const most = Math.min(PRACTICE_LIMITS[part], pool.usual);
  return { ...pool, part, topicIds, most, count: ui.practiceCount ?? most };
}

function renderPracticeSetup() {
  const { part, types, theory, most, count } = practicePool();
  return `<h2 style="font-size:17px;font-weight:600">${L('Cách ra đề ôn tập', 'How the review set is made')}</h2>
    <ul style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:8px;font-size:13px;color:var(--ink-2)">
      <li>${L('Không tính giờ và không ghi vào lịch sử thi thử. Câu sai vẫn được lưu vào sổ tay.', 'No timer, and it is not added to the mock exam history. Wrong answers are still saved to your mistakes.')}</li>
      <li>${L(`Mỗi đề tối đa ${most} câu. Nộp bài rồi tạo đề mới để làm tiếp phần còn lại.`, `Each set has at most ${most} questions. Submit it, then make a new one to continue with the rest.`)}</li>
      ${part === 'theory'
        ? `<li>${L(`Có ${theory.length} câu lý thuyết trong phạm vi đã chọn. Câu chưa làm hoặc làm lâu nhất rồi được ra trước, chia đều các bài.`, `There are ${theory.length} theory questions in this scope. Ones you have not answered, or answered longest ago, come first, spread evenly over the topics.`)}</li>`
        : `<li>${L(`Có ${types.length} dạng bài, đều thuộc 7 bài trọng tâm (5 bài mở rộng chỉ ra lý thuyết), lần nào cũng đổi số mới. Dạng chưa làm hoặc làm lâu nhất rồi được ra trước, chia đều các bài.`, `There are ${types.length} problem types, all from the 7 core topics (the 5 extended topics are theory only), always with new numbers. Ones you have not done, or did longest ago, come first, spread evenly over the topics.`)}</li>
           <li>${L('Mỗi bài tính là 1 câu; bài có nhiều ô thì chia đều điểm cho các ô.', 'Each problem counts as 1 question; its mark is shared equally by its boxes.')}</li>`}
    </ul>
    <div class="field-box" style="width:140px">
      <label for="practice-count">${L(`Số câu (1–${most})`, `Questions (1–${most})`)}</label>
      <input id="practice-count" class="field-input" type="number" inputmode="numeric" min="1" max="${most}" value="${count}">
    </div>`;
}

function renderMock() {
  const m = state.mock;
  if (!m) {
    const practice = PRACTICE_PARTS[ui.mockPreset];
    const historyHtml = state.examHistory.length ? `<section class="card" style="margin-top:20px">
      <div class="section-head"><h2>${L('Lịch sử thi thử', 'Mock exam history')}</h2></div>
      <div class="table-wrap" style="margin:0"><table>
        <thead><tr><th>${L('Thời điểm', 'Date')}</th><th>${L('Phạm vi', 'Scope')}</th><th>${L('Cấu trúc', 'Format')}</th><th>${L('Kết quả', 'Result')}</th><th>${L('Quy đổi 10', 'Out of 10')}</th><th>${L('Thời gian làm', 'Time taken')}</th></tr></thead>
        <tbody>${state.examHistory.slice(-8).reverse().map(h => `<tr>
          <td>${esc(h.dateLabel)}</td>
          <td>${esc(h.scopeLabel)}</td>
          <td>${esc(h.presetLabel)}</td>
          <td class="mono">${h.rawScore} / ${h.total}</td>
          <td class="mono" style="font-weight:600">${h.score10}</td>
          <td>${workTime(h.seconds)}</td>
        </tr>`).join('')}</tbody>
      </table></div>
    </section>` : '';

    main.innerHTML = `
      <div class="page-head">
        <div>
          <h1>${L('Đề thi thử cuối kỳ (Mock)', 'Final mock exam')}</h1>
          <p>${L('Đề gồm 3 dạng câu hỏi: trắc nghiệm 1 đáp án, trắc nghiệm nhiều đáp án và bài tập điền đáp án. Điểm và lời giải hiện sau khi nộp bài, hoặc sau từng câu nếu bật chấm ngay.', 'Three question types: single-answer, multiple-answer and fill-in problems. Marks and solutions appear after you submit, or after each question if you turn on instant checking.')}</p>
        </div>
      </div>

      <div class="mock-setup-grid">
        <section class="card card-lg">
          <h2 style="font-size:17px;font-weight:600">${L('1. Chọn phạm vi câu hỏi', '1. Choose the scope')}</h2>
          <div class="radio-cards">
            <button type="button" class="radio-card ${shownScope() === 'core' ? 'active' : ''}" data-action="mock-scope" data-val="core">
              <strong>${L('Chỉ 7 bài trọng tâm (mặc định)', '7 core topics only (default)')}</strong>
              <span>CPU Scheduling, Multi-Threading, Deadlocks, Main Memory, Virtual Memory, File System, Storage System</span>
            </button>
            <button type="button" class="radio-card ${shownScope() === 'all' ? 'active' : ''}" data-action="mock-scope" data-val="all">
              <strong>${L('Toàn bộ 12 bài (gồm 5 bài mở rộng chỉ lý thuyết)', 'All 12 topics (adds the 5 theory-only topics)')}</strong>
              <span>${L('Bổ sung câu trắc nghiệm lý thuyết từ Đồng bộ hóa, Hệ I/O, Tổng quan, Tiến trình, IPC', 'Adds theory questions from Synchronization, I/O Systems, Introduction, Processes and IPC')}</span>
            </button>
          </div>

          <h2 style="font-size:17px;font-weight:600;margin-top:24px">${L('2. Chọn cấu trúc đề', '2. Choose the format')}</h2>
          <div class="radio-cards">
            <button type="button" class="radio-card ${ui.mockPreset === 'full' ? 'active' : ''}" data-action="mock-preset" data-val="full">
              <strong>${L('Đề đầy đủ · 60 câu · 75 phút', 'Full exam · 60 questions · 75 minutes')}</strong>
              <span>${L('42 câu bài tập + 18 câu lý thuyết. Mọi dạng bài có ít nhất 1 câu, riêng Lập lịch CPU chọn ngẫu nhiên', '42 calculation + 18 theory questions. Every problem type at least once, except CPU Scheduling, which is random')}</span>
            </button>
            <button type="button" class="radio-card ${ui.mockPreset === 'predicted' ? 'active' : ''}" data-action="mock-preset" data-val="predicted">
              <strong>${L('Đề dự đoán · không tính giờ', 'Predicted exam · no timer')}</strong>
              <span>${L(`${predictedGroups('theory').length} câu lý thuyết + ${predictedGroups('calc').length} bài tập, đủ mọi ý được dự đoán. Chọn được chỉ lý thuyết hoặc chỉ bài tập`, `${predictedGroups('theory').length} theory questions + ${predictedGroups('calc').length} problems, covering every predicted point. Can be theory only or problems only`)}</span>
            </button>
            ${ui.mockPreset === 'predicted' ? renderPartOptions() : ''}
            <button type="button" class="radio-card ${ui.mockPreset === 'medium' ? 'active' : ''}" data-action="mock-preset" data-val="medium">
              <strong>${L('Đề vừa · 30 câu · 45 phút', 'Medium · 30 questions · 45 minutes')}</strong>
              <span>${L('21 câu bài tập + 9 câu lý thuyết. Đủ các bài, mỗi bài chọn ngẫu nhiên vài dạng', '21 calculation + 9 theory questions. Every topic, with a random few of its problem types')}</span>
            </button>
            <button type="button" class="radio-card ${ui.mockPreset === 'quick' ? 'active' : ''}" data-action="mock-preset" data-val="quick">
              <strong>${L('Đề nhanh · 20 câu · 30 phút', 'Quick · 20 questions · 30 minutes')}</strong>
              <span>${L('14 câu bài tập + 6 câu lý thuyết. Đủ các bài, mỗi bài chọn ngẫu nhiên 1–2 dạng', '14 calculation + 6 theory questions. Every topic, with a random 1–2 of its problem types')}</span>
            </button>
            <button type="button" class="radio-card ${ui.mockPreset === 'custom' ? 'active' : ''}" data-action="mock-preset" data-val="custom">
              <strong>${L('Đề tùy chỉnh', 'Custom exam')}</strong>
              <span>${L('Tự chọn số câu, thời gian, tỉ lệ bài tập, nguồn câu hỏi và phạm vi', 'You choose the number of questions, time, calculation share, sources and lessons')}</span>
            </button>
            <button type="button" class="radio-card ${ui.mockPreset === 'calc-only' ? 'active' : ''}" data-action="mock-preset" data-val="calc-only">
              <strong>${L('Chuyên đề 7 bài tập tính toán · 45 phút', '7 calculation problems · 45 minutes')}</strong>
              <span>${L('7 bài tập điền đáp án — mỗi bài trọng tâm 1 dạng', '7 fill-in problems, one per core topic')}</span>
            </button>
            <button type="button" class="radio-card ${ui.mockPreset === 'practice-theory' ? 'active' : ''}" data-action="mock-preset" data-val="practice-theory">
              <strong>${L('Ôn tập chỉ lý thuyết · không tính giờ', 'Theory only review · no timer')}</strong>
              <span>${L('Tự chọn số câu, thêm được câu bổ sung và 5 bài mở rộng', 'You choose how many; extra questions and the 5 extended topics can be added')}</span>
            </button>
            <button type="button" class="radio-card ${ui.mockPreset === 'practice-calc' ? 'active' : ''}" data-action="mock-preset" data-val="practice-calc">
              <strong>${L('Ôn tập chỉ bài tập · không tính giờ', 'Problems only review · no timer')}</strong>
              <span>${L('Tự chọn số câu, mọi dạng bài tính toán của 7 bài trọng tâm với số mới', 'You choose how many; every calculation type of the 7 core topics, with new numbers')}</span>
            </button>
            <button type="button" class="radio-card ${ui.mockPreset === 'unverified' ? 'active' : ''}" data-action="mock-preset" data-val="unverified">
              <strong>${L('Đề chưa kiểm chứng', 'Unverified exam')}</strong>
            </button>
            ${ui.mockPreset === 'unverified' ? renderPartOptions() : ''}
          </div>
        </section>

        <aside class="card card-lg" style="display:flex;flex-direction:column;gap:16px">
          ${ui.mockPreset === 'custom' ? renderCustomSetup() : practice ? renderPracticeSetup() : `<h2 style="font-size:17px;font-weight:600">${L('Cách ra đề và chấm', 'How the exam is made and marked')}</h2>
          <ul style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:8px;font-size:13px;color:var(--ink-2)">
            ${ui.mockPreset === 'predicted' ? renderPredictedRules() : ui.mockPreset === 'unverified' ? `<li>${L(`Số câu mỗi bài và thứ tự bài giữ đúng như đề cũ. Phạm vi cố định: ${unverifiedTopics().join(', ')}.`, `The number of questions per topic and the topic order match past papers. The scope is fixed: ${unverifiedTopics().join(', ')}.`)}</li>
            ${ui.examPart === 'theory' ? '' : `<li>${L('Câu tính toán đổi số mỗi lần, đáp án do trang này tự tính.', 'Calculation questions get new numbers each time and this site works out the answers.')}</li>`}
            ${ui.examPart === 'calc' ? '' : `<li>${L('Câu lý thuyết lấy từ 67 câu chép lại, câu chưa làm ra trước.', 'Theory comes from 67 copied questions, ones you have not done first.')}</li>`}
            ${ui.examPart ? `<li>${L('Không tính giờ và không ghi vào lịch sử thi thử.', 'No timer, and it is not added to the mock exam history.')}</li>` : ''}
            <li>${L('Đáp án gốc do người chép đánh dấu, không phải bản chính thức. Có thể sai.', 'The original answers were marked by whoever copied them, not taken from an official key. They may be wrong.')}</li>
            <li>${L('Câu "Chọn các phát biểu..." có thể có 1 hoặc nhiều đáp án, phải chọn đủ mới được điểm.', 'Questions that say "Choose the statements..." can have 1 or more right answers; you need all of them for the mark.')}</li>` : `<li>${L('Mỗi lần bắt đầu là một đề mới: bài tập đổi số, đáp án trắc nghiệm đảo thứ tự.', 'Every start gives a new exam: problems get new numbers and options are reordered.')}</li>
            <li>${L('70% bài tập, 30% lý thuyết.', '70% calculation, 30% theory.')}</li>
            <li>${L('Lập lịch CPU ra ít hơn: 7 câu trong đề đầy đủ. Ngẫu nhiên hoặc toàn câu ngắn, hoặc có 1 bài dài (bảng 7–8 tiến trình) với thuật toán bất kỳ.', 'CPU Scheduling gets fewer questions: 7 in the full exam. At random, either all are short, or 1 is a long problem (a table of 7–8 processes) with any algorithm.')}</li>
            <li>${L('Câu lý thuyết chưa làm hoặc làm lâu nhất rồi được ra trước.', 'Theory questions you have not answered, or answered longest ago, come first.')}</li>`}
          </ul>
          <div style="padding:12px 14px;border-radius:8px;background:var(--bg);border:1px solid var(--line);font-size:13px;color:var(--ink-2)">
            ${ui.mockPreset === 'predicted' ? L('Mỗi bài tập tính là 1 câu; bài có nhiều ô thì chia đều điểm cho các ô.', 'Each problem counts as 1 question; its mark is shared equally by its boxes.') : L('Mỗi câu trắc nghiệm và mỗi ô đáp án tính là 1 câu, 1 điểm, rồi quy đổi về thang 10. Thi thật làm trong 75 phút, bằng Đề đầy đủ. Số câu của đề thật có thể khác.', 'Every multiple-choice question and every answer box counts as 1 question worth 1 point, then the total is scaled to 10. The real exam lasts 75 minutes, the same as the full exam here. The real number of questions may differ.')}
          </div>`}
          ${['calc-only', 'unverified', 'predicted', 'custom'].includes(ui.mockPreset) ? '' : renderPoolOptions(mockTopicIds(), practice ?? 'theory')}
          ${renderInstantOption()}
          <button type="button" class="btn btn-primary btn-lg" data-action="start-mock">${practice ? L('Bắt đầu ôn tập', 'Start the review') : L('Bắt đầu làm đề thi thử', 'Start the mock exam')}</button>
        </aside>
      </div>
      ${historyHtml}
    `;
    return;
  }
  main.innerHTML = renderExam(m);
}

function renderExam(m) {
  const timed = Boolean(m.expiresAt);
  const item = m.items[m.index];
  const topic = TOPIC_MAP[item.data.topic];
  const shown = m.finished || item.checked;
  const checked = m.finished ? [] : m.items.filter(it => it.checked);
  const total = mockSum(m.items, mockItemSize);
  const answeredCount = mockSum(m.items, mockItemAnswered);
  const remainingSec = m.finished ? 0 : Math.max(0, Math.floor((m.expiresAt - Date.now()) / 1000));
  const mm = String(Math.floor(remainingSec / 60)).padStart(2, '0');
  const ss = String(remainingSec % 60).padStart(2, '0');

  let summaryHtml = '';
  if (m.finished) {
    const raw = mockSum(m.items, mockItemScore);
    const score10 = ((raw / total) * 10).toFixed(2);
    const byTopic = {};
    for (const it of m.items) {
      const tid = it.data.topic;
      if (!byTopic[tid]) byTopic[tid] = { got: 0, total: 0 };
      byTopic[tid].got += mockItemScore(it);
      byTopic[tid].total += mockItemSize(it);
    }
    const breakdown = Object.entries(byTopic).map(([tid, v]) => {
      const t = TOPIC_MAP[tid];
      return `<tr><td>${esc(t.name)}</td><td>${renderTagScope(t)}</td><td class="mono">${formatNumber(v.got, 2)} / ${v.total}</td></tr>`;
    }).join('');
    summaryHtml = `<div class="score-summary">
      <div>
        <div style="font-size:13px;color:var(--ink-2)">${m.presetLabel ? `${timed ? L('Kết quả bài thi thử', 'Mock exam result') : L('Kết quả ôn tập', 'Review result')} · ${esc(m.scopeLabel)}` : L('Kết quả kiểm tra cả bài', 'Topic test result')}</div>
        <div class="score-big">${score10} / 10</div>
        <div style="font-size:13px;color:var(--ink-2)">${L(`Đúng ${formatNumber(raw, 2)} / ${total} câu. Bấm từng số ở bảng điều hướng để xem lời giải chi tiết`, `${formatNumber(raw, 2)} / ${total} questions right. Press any number in the question map to see its solution`)}</div>
        ${m.seconds === undefined ? '' : `<div style="font-size:13px;color:var(--ink-2);margin-top:4px">${L('Thời gian làm bài', 'Time taken')}: <strong>${workTime(m.seconds)}</strong> / ${L(`${m.minutes} phút`, `${m.minutes} min`)}</div>`}
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button type="button" class="btn btn-primary" data-action="end-mock">${timed ? L('Tạo đề thi thử mới', 'New mock exam') : m.presetLabel ? L('Tạo đề ôn tập mới', 'New review set') : L('Tạo bài kiểm tra mới', 'New test')}</button>
      </div>
    </div>
    ${m.presetLabel ? `<div class="card" style="margin-bottom:20px">
      <div class="section-head" style="margin-bottom:8px"><h2>${L('Thống kê theo từng chủ đề', 'Result by topic')}</h2></div>
      <div class="table-wrap" style="margin:0"><table>
        <thead><tr><th>${L('Chủ đề', 'Topic')}</th><th>${L('Nhãn', 'Type')}</th><th>${L('Điểm', 'Score')}</th></tr></thead>
        <tbody>${breakdown}</tbody>
      </table></div>
    </div>` : ''}`;
  }

  let bodyHtml = '';
  if (item.type === 'question') {
    const q = item.data;
    const isSel = i => (q.kind === 'multi' ? Array.isArray(item.selection) && item.selection.includes(i) : item.selection === i);
    const isCorr = i => (q.kind === 'multi' ? q.answer.includes(i) : q.answer === i);
    const opts = q.options.map((opt, i) => {
      let cls = 'option-btn';
      if (shown) {
        if (isCorr(i) && isSel(i)) cls += ' correct';
        else if (isSel(i) && !isCorr(i)) cls += ' wrong';
        else if (isCorr(i) && !isSel(i)) cls += ' missed';
      } else if (isSel(i)) cls += ' selected';
      const letter = String.fromCharCode(65 + i);
      return `<button type="button" class="${cls}" data-action="mock-pick" data-idx="${i}" ${shown ? 'disabled' : ''}>
        <span class="opt-ind">${q.kind === 'multi' ? (isSel(i) ? '✓' : letter) : letter}</span>
        <span class="opt-text">${esc(opt)}</span>
      </button>`;
    }).join('');
    const ok = shown ? isQuestionCorrect(q, item.selection) : false;
    bodyHtml = `
      <div class="q-prompt">${rich(q.prompt)}</div>
      ${renderScheduleDrafts(q, item.gantt, item.values, key => `data-mock-field="${key}"`, shown)}
      <div class="options">${opts}</div>
      ${shown ? `<div class="feedback ${ok ? 'ok' : 'err'}">
        <div class="feedback-title">${ok ? L('Chính xác', 'Correct') : L('Chưa chính xác', 'Not correct')}</div>
        <div class="feedback-body">${rich(q.explanation)}</div>
        ${renderSteps(q)}
      </div>` : ''}
    `;
  } else {
    const ex = item.data;
    const tbl = renderProblemTable(ex, item.values, key => `data-mock-field="${key}"`, shown);
    const fields = ex.fields.map(f => {
      const val = item.values[f.key] ?? '';
      const fOk = shown ? isFieldCorrect(f, val) : false;
      const cls = `field-input ${shown ? (fOk ? 'ok' : 'err') : ''}`;
      return `<div class="field-box">
        <label for="mf-${f.key}">${esc(f.label)}</label>
        <input id="mf-${f.key}" class="${cls}" type="text" value="${html(val)}" data-mock-field="${f.key}" placeholder="${L('Nhập đáp án', 'Your answer')}" ${shown ? 'readonly' : ''}>
        ${shown && !fOk ? `<span class="field-ans">${L('Đáp án', 'Answer')}: ${esc(f.answer)}</span>` : ''}
      </div>`;
    }).join('');
    bodyHtml = `
      <h2 style="font-size:17px;font-weight:600;margin-bottom:8px">${esc(ex.title)}</h2>
      <div class="q-prompt" style="font-size:14px;font-weight:400;color:var(--ink-2)">${esc(ex.prompt)}</div>
      ${tbl}
      ${renderScheduleDrafts(ex, item.gantt, item.values, key => `data-mock-field="${key}"`, shown)}
      ${ex.partial ? `<p style="font-size:13px;font-weight:500;margin:12px 0">${L('Câu này chỉ hỏi:', 'This question asks only for:')}</p>` : ''}
      <div class="field-grid">${fields}</div>
      ${shown ? `<div class="feedback">
        <div class="feedback-title">${L('Lời giải chi tiết', 'Detailed solution')} (${rightParts(item)}/${itemParts(item)})</div>
        ${renderSteps(ex)}
      </div>` : ''}
    `;
  }

  const dots = m.items.map((it, i) => {
    let cls = 'dot-btn';
    if (i === m.index) cls += ' current';
    else if (m.finished || it.checked) cls += mockItemScore(it) === mockItemSize(it) ? ' ok' : ' err';
    else if (mockItemAnswered(it) === mockItemSize(it)) cls += ' answered';
    return `<button type="button" class="${cls}" data-action="mock-jump" data-idx="${i}">${mockNumber(m.items, i)}${it.flagged ? '*' : ''}</button>`;
  }).join('');

  return `
    <div class="page-head" style="margin-bottom:16px">
      <div>
        ${m.presetLabel ? `<h1>${timed ? L('Đề thi thử', 'Mock exam') : L('Ôn tập', 'Review')} · ${esc(m.presetLabel)}</h1>` : `<h2>${L(`Kiểm tra cả bài · ${total} câu`, `Whole-topic test · ${total} questions`)}</h2>`}
        <p>${m.presetLabel ? `${esc(m.scopeLabel)} · ` : ''}${L(`Đã trả lời ${answeredCount}/${total} câu`, `${answeredCount}/${total} answered`)}${checked.length ? L(` · Đúng ${formatNumber(mockSum(checked, mockItemScore), 2)}/${mockSum(checked, mockItemSize)} câu đã chấm`, ` · ${formatNumber(mockSum(checked, mockItemScore), 2)}/${mockSum(checked, mockItemSize)} right so far`) : ''}</p>
      </div>
      <div class="head-actions">
        ${timed && !m.finished ? `<span class="timer-pill ${remainingSec < 300 ? 'urgent' : ''}" id="mock-timer">${mm}:${ss}</span>` : ''}
        ${!m.finished
          ? `<button type="button" class="btn btn-primary" data-action="submit-mock">${L('Nộp bài & chấm điểm', 'Submit & mark')}</button>`
          : `<button type="button" class="btn btn-secondary" data-action="end-mock">${L('Thoát về thiết lập', 'Back to setup')}</button>`}
      </div>
    </div>

    ${summaryHtml}

    <div class="drill-layout">
      <section class="card card-lg">
        <div class="q-meta">
          <span class="mono" style="font-size:12px;color:var(--muted)">${L('Câu', 'Question')} ${mockNumber(m.items, m.index)} / ${total}</span>
          ${renderTagScope(topic)}
          <span class="tag">${esc(topic.name)}</span>
          ${item.type === 'exercise'
            ? `<span class="tag tag-core">${L('Điền đáp án', 'Fill in')}</span>`
            : item.data.kind === 'multi' ? `<span class="tag tag-multi">${L('Chọn mọi đáp án đúng', 'Choose all that apply')}</span>` : questionType(item.id) ? `<span class="tag tag-core">${L('Trắc nghiệm tính nhanh', 'Quick calculation')}</span>` : `<span class="tag">${L('1 đáp án', '1 answer')}</span>`}
          ${renderExtraTag(item.data)}
          ${!m.finished ? `<button type="button" class="bookmark-btn ${item.flagged ? 'saved' : ''}" data-action="mock-flag">${item.flagged ? L('Đã gắn cờ', 'Flagged') : L('Xem lại sau', 'Review later')}</button>` : ''}
        </div>
        ${bodyHtml}
        <div class="q-actions">
          <div style="display:flex;gap:8px">
            <button type="button" class="btn btn-secondary" data-action="mock-jump" data-idx="${m.index - 1}" ${m.index === 0 ? 'disabled' : ''}>${L('Câu trước', 'Previous')}</button>
            <button type="button" class="btn btn-secondary" data-action="mock-jump" data-idx="${m.index + 1}" ${m.index === m.items.length - 1 ? 'disabled' : ''}>${L('Câu sau', 'Next')}</button>
          </div>
          <div class="q-actions-right">
            ${state.instant && !shown ? `<button type="button" class="btn btn-primary" data-action="check-mock">${L('Kiểm tra câu này', 'Check this question')}</button>` : ''}
            ${!m.finished ? `<button type="button" class="btn btn-ghost" data-action="cancel-mock">${L('Hủy đề này', 'Discard this exam')}</button>` : ''}
          </div>
        </div>
      </section>

      <aside class="card nav-map">
        <h3>${L('Phiếu câu hỏi', 'Question map')}</h3>
        <div class="dot-grid">${dots}</div>
        <div style="margin-top:12px;font-size:12px;color:var(--muted)">${L('Dấu * là câu gắn cờ xem lại sau.', '* marks a question flagged for review.')}</div>
        ${m.finished ? '' : `<div style="margin-top:16px;padding-top:16px;border-top:1px solid var(--line)">${renderInstantOption()}</div>`}
      </aside>
    </div>
  `;
}

function renderReview() {
  const wrongQs = wrongQuestions();
  const wrongExs = wrongExercises();
  const savedQs = inTopicOrder(QUESTIONS.filter(q => state.bookmarks.includes(q.id)));
  const list = ui.reviewTab === 'wrong' ? wrongQs : savedQs;
  const exCards = ui.reviewTab === 'wrong' ? wrongExs.map(e => {
    const t = TOPIC_MAP[e.topic];
    return `<article class="review-card">
        <div class="q-meta" style="margin-bottom:0">
          ${renderTagScope(t)}
          <span class="tag">${esc(t.name)}</span>
          ${renderOriginTag(e.origin)}
          <span class="tag">${L('Điền đáp án', 'Fill in')}</span>
        </div>
        <div style="font-weight:500">${esc(e.title)}</div>
        <div style="font-size:13px;color:var(--ink-2)">${esc(e.prompt)}</div>
        <div style="margin-top:4px">
          <button type="button" class="btn btn-secondary" data-action="open-ex-in-topic" data-topic="${e.topic}" data-id="${e.id}">${L('Làm lại bài tập', 'Redo this problem')}</button>
        </div>
      </article>`;
  }).join('') : '';

  main.innerHTML = `
    <div class="page-head">
      <div>
        <h1>${L('Sổ tay sai & đánh dấu', 'Mistakes & bookmarks')}</h1>
        <p>${L('Tập trung xem lại những câu từng trả lời sai hoặc đã đánh dấu để tránh lặp lỗi trong phòng thi.', 'Review what you got wrong or bookmarked, so the same mistake does not happen in the exam.')}</p>
      </div>
      <div class="head-actions">
        <button type="button" class="btn btn-secondary" data-action="reset-progress">${L('Xóa toàn bộ tiến độ', 'Erase all progress')}</button>
      </div>
    </div>

    <div class="tab-bar">
      <button type="button" class="tab-btn ${ui.reviewTab === 'wrong' ? 'active' : ''}" data-action="review-tab" data-tab="wrong">
        ${L('Câu làm sai', 'Wrong answers')} <span class="tab-count">${wrongQs.length + wrongExs.length}</span>
      </button>
      <button type="button" class="tab-btn ${ui.reviewTab === 'saved' ? 'active' : ''}" data-action="review-tab" data-tab="saved">
        ${L('Đã đánh dấu', 'Bookmarked')} <span class="tab-count">${savedQs.length}</span>
      </button>
    </div>

    ${list.length || exCards ? `<div class="review-list">${list.map(q => {
      const t = TOPIC_MAP[q.topic];
      const ans = q.kind === 'multi'
        ? q.answer.map(i => translate(q.options[i])).join(' | ')
        : translate(q.options[q.answer]);
      return `<article class="review-card">
        <div class="q-meta" style="margin-bottom:0">
          ${renderTagScope(t)}
          <span class="tag">${esc(t.name)}</span>
        </div>
        <div style="font-weight:500">${rich(q.prompt)}</div>
        <div style="font-size:13px;color:var(--ok)">${L('Đáp án đúng', 'Right answer')}: ${html(ans)}</div>
        <div style="font-size:13px;color:var(--ink-2)">${rich(q.explanation)}</div>
        ${renderSteps(q)}
        <div style="display:flex;gap:12px;margin-top:4px">
          <button type="button" class="btn btn-secondary" data-action="open-q-in-topic" data-topic="${q.topic}" data-qid="${q.id}">${L('Luyện lại trong bài', 'Practise again')}</button>
          <button type="button" class="btn btn-ghost" data-action="toggle-bookmark" data-qid="${q.id}">${state.bookmarks.includes(q.id) ? L('Bỏ đánh dấu', 'Remove bookmark') : L('Đánh dấu', 'Bookmark')}</button>
        </div>
      </article>`;
    }).join('')}${exCards}</div>` : `<div class="empty">
      <h3>${ui.reviewTab === 'wrong' ? L('Chưa có câu làm sai', 'No wrong answers yet') : L('Chưa có câu được đánh dấu', 'No bookmarks yet')}</h3>
      <p>${ui.reviewTab === 'wrong' ? L('Những câu trả lời sai khi luyện từng bài hoặc thi thử sẽ tự động lưu tại đây.', 'Questions you get wrong in practice or in a mock exam are saved here automatically.') : L('Bấm nút Đánh dấu trên bất kỳ câu hỏi nào để lưu lại xem nhanh trước giờ thi.', 'Press Bookmark on any question to keep it here for a last look before the exam.')}</p>
    </div>`}
  `;
}

function activeExam() {
  return currentRoute().view === 'mock' ? state.mock : state.topicTests[ui.topicId];
}

function examOnScreen() {
  const { view } = currentRoute();
  return view === 'mock' || (view === 'topic' && ui.topicTab === 'test') ? activeExam() : null;
}

function submitExam(m) {
  if (!m || m.finished) return;
  m.finished = true;
  if (m.startedAt) m.seconds = Math.round((Math.min(Date.now(), m.expiresAt) - m.startedAt) / 1000);
  const raw = mockSum(m.items, mockItemScore);
  const total = mockSum(m.items, mockItemSize);
  for (const it of m.items) {
    const correct = m.items.filter(x => x.id === it.id).every(x => rightParts(x) === itemParts(x));
    const done = { correct, date: Date.now() };
    if (it.type === 'question') state.qAnswers[it.id] = done;
    else if (EXERCISES.some(e => e.id === it.id)) state.exDone[it.id] = done;
  }
  const score10 = ((raw / total) * 10).toFixed(2);
  if (m.expiresAt) state.examHistory.push({
    dateLabel: new Date().toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }),
    scopeLabel: m.scopeLabel,
    presetLabel: m.presetLabel,
    rawScore: raw,
    total,
    score10,
    seconds: m.seconds,
  });
  save();
  render();
  document.querySelector('.score-summary')?.scrollIntoView({ block: 'center' });
  showToast(L(`Đã chấm xong: ${score10} / 10`, `Marked: ${score10} / 10`));
}

function syncMockTimer() {
  clearInterval(mockTimerInterval);
  if (state.mock?.expiresAt && !state.mock.finished) {
    mockTimerInterval = setInterval(() => {
      if (!state.mock || state.mock.finished) {
        clearInterval(mockTimerInterval);
        return;
      }
      const rem = Math.max(0, Math.floor((state.mock.expiresAt - Date.now()) / 1000));
      const el = document.querySelector('#mock-timer');
      if (el) {
        el.textContent = `${String(Math.floor(rem / 60)).padStart(2, '0')}:${String(rem % 60).padStart(2, '0')}`;
        el.classList.toggle('urgent', rem < 300);
      }
      if (rem === 0) submitExam(state.mock);
    }, 1000);
  }
}

function render() {
  const route = currentRoute();
  updateChrome();
  if (route.view === 'home') renderHome();
  else if (route.view === 'topic') renderTopic();
  else if (route.view === 'theory') renderTheory();
  else if (route.view === 'mock') renderMock();
  else if (route.view === 'review') renderReview();
  const deck = document.querySelector('.deck');
  if (deck) mountDeck(deck, L);
  syncMockTimer();
}

function editGantt(board, edit) {
  const { owner, index } = board.dataset;
  const exam = examOnScreen();
  const item = exam?.items[exam.index];
  if (item ? exam.finished || item.checked : ui.qChecked[owner] || ui.exChecked[owner]) return;
  const data = item?.data ?? [...topicQuestions(ui.topicId), ...topicExercises(ui.topicId)].find(x => x.id === owner);
  const drafts = item ? (item.gantt ??= []) : (ui.gantt[owner] ??= []);
  const blocks = (drafts[index] ??= []);
  edit(blocks, ganttCharts(data)[index]);
  save();
  const focused = document.activeElement?.id;
  board.outerHTML = renderGanttDraft(data, Number(index), blocks, false);
  const el = document.getElementById(focused);
  el?.focus({ preventScroll: true });
  el?.setSelectionRange?.(el.value.length, el.value.length);
}

function addGanttBlock(blocks, { metrics, quantum }, id, at = blocks.length) {
  const left = ganttLeft(blocks, metrics.find(m => m.id === id));
  if (left > 0) blocks.splice(at, 0, { id, time: Math.min(quantum ?? left, left) });
}

let ganttDrag = null;

function ganttDropIndex(e) {
  const zone = e.target.closest?.('.gantt-drop');
  if (!zone || zone.parentElement !== ganttDrag?.board) return -1;
  const blocks = [...zone.querySelectorAll('.gantt-block')];
  const at = blocks.findIndex(b => {
    const r = b.getBoundingClientRect();
    return e.clientY < r.top || (e.clientY <= r.bottom && e.clientX < (r.left + r.right) / 2);
  });
  return at === -1 ? blocks.length : at;
}

function markGanttDrop(at) {
  for (const el of document.querySelectorAll('.drop-over, .drop-before, .drop-after')) el.classList.remove('drop-over', 'drop-before', 'drop-after');
  if (at < 0) return;
  const zone = ganttDrag.board.querySelector('.gantt-drop');
  const blocks = zone.querySelectorAll('.gantt-block');
  zone.classList.add('drop-over');
  if (blocks[at]) blocks[at].classList.add('drop-before');
  else blocks[at - 1]?.classList.add('drop-after');
}

document.addEventListener('dragstart', e => {
  const source = e.target.closest?.('.gantt-chip, .gantt-block');
  if (!source) return;
  ganttDrag = { board: source.closest('.gantt-draft'), id: source.dataset.id, from: source.dataset.block };
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', source.dataset.id);
});

document.addEventListener('dragover', e => {
  if (!ganttDrag) return;
  const at = ganttDropIndex(e);
  markGanttDrop(at);
  if (at >= 0) e.preventDefault();
});

document.addEventListener('drop', e => {
  const at = ganttDropIndex(e);
  if (at < 0) return;
  e.preventDefault();
  const { board, id, from } = ganttDrag;
  ganttDrag = null;
  editGantt(board, (blocks, chart) => {
    if (from === undefined) addGanttBlock(blocks, chart, id, at);
    else blocks.splice(at > from ? at - 1 : at, 0, ...blocks.splice(from, 1));
  });
});

document.addEventListener('dragend', () => {
  markGanttDrop(-1);
  ganttDrag = null;
});

document.addEventListener('click', e => {
  if (e.target.dataset.ganttTime) e.target.select();
  const btn = e.target.closest('[data-action], #global-scope-toggle, #theme-toggle, #lang-toggle');
  if (!btn) return;
  if (btn.id === 'lang-toggle') {
    setLang(L('en', 'vi')).then(render);
    return;
  }
  if (btn.id === 'theme-toggle') {
    applyTheme(currentTheme() === 'dark' ? 'light' : 'dark');
    return;
  }
  if (btn.id === 'global-scope-toggle' || btn.dataset.action === 'toggle-extended') {
    state.showExtended = !state.showExtended;
    if (!state.showExtended && !TOPIC_MAP[ui.topicId]?.core) {
      ui.topicId = FIRST_TOPIC.id;
      if (location.hash.startsWith('#topic/')) history.replaceState(null, '', `#topic/${FIRST_TOPIC.id}`);
    }
    save();
    render();
    showToast(state.showExtended ? L('Đã mở rộng toàn bộ 12 bài (gồm 5 bài chỉ lý thuyết)', 'Showing all 12 topics (5 are theory only)') : L('Đã chuyển về tập trung 7 bài trọng tâm', 'Back to the 7 core topics'));
    return;
  }

  const action = btn.dataset.action;
  if (action === 'set-tab') {
    ui.topicTab = btn.dataset.tab;
    render();
  } else if (action === 'theory-view') {
    ui.theoryDeck = Boolean(btn.dataset.deckView);
    render();
  } else if (action === 'toggle-demo') {
    const box = btn.closest('.note-demo');
    const open = Boolean(box.querySelector('iframe'));
    document.querySelectorAll('.note-demo iframe').forEach(frame => {
      const other = frame.closest('.note-demo');
      other.querySelector('button').setAttribute('aria-expanded', 'false');
      other.querySelector('p').remove();
      frame.remove();
    });
    if (open) return;
    const frame = document.createElement('iframe');
    Object.assign(frame, { src: btn.dataset.src, title: btn.textContent, referrerPolicy: 'no-referrer' });
    frame.setAttribute('sandbox', 'allow-scripts allow-same-origin');
    const hint = document.createElement('p');
    hint.textContent = L('Khung hiện tiếng Anh thì bấm nút EN trong khung rồi chọn Tiếng Việt. Bấm lại nút trên để đóng.', 'The frame has its own language button. Press the button above again to close it.');
    box.append(frame, hint);
    btn.setAttribute('aria-expanded', 'true');
    box.scrollIntoView({ block: 'start' });
  } else if (action === 'note-filter') {
    const key = btn.dataset.val;
    const on = state.noteFilter;
    state.noteFilter = !key ? [] : on.includes(key) ? on.filter(x => x !== key) : [...on, key];
    save();
    render();
  } else if (action === 'toggle-notes') {
    const blocks = [...document.querySelectorAll('.note-block')];
    const open = !blocks.some(b => b.open);
    blocks.forEach(b => { b.open = open; });
  } else if (action === 'select-walk') {
    ui.walkIndexByTopic[ui.topicId] = Number(btn.dataset.idx) || 0;
    render();
  } else if (action === 'pick-opt') {
    const qid = btn.dataset.qid;
    const idx = Number(btn.dataset.idx);
    const q = topicQuestions(ui.topicId).find(x => x.id === qid);
    if (!q || ui.qChecked[qid]) return;
    if (q.kind === 'multi') {
      const cur = Array.isArray(ui.qSelection[qid]) ? [...ui.qSelection[qid]] : [];
      const pos = cur.indexOf(idx);
      if (pos === -1) cur.push(idx);
      else cur.splice(pos, 1);
      ui.qSelection[qid] = cur;
    } else {
      ui.qSelection[qid] = idx;
    }
    render();
  } else if (action === 'check-q') {
    const qid = btn.dataset.qid;
    const q = topicQuestions(ui.topicId).find(x => x.id === qid);
    const sel = ui.qSelection[qid];
    if (!q) return;
    if (q.kind === 'multi' ? !Array.isArray(sel) || sel.length === 0 : sel === undefined || sel === null) {
      showToast(L('Hãy chọn ít nhất một đáp án trước khi kiểm tra', 'Choose at least one option first'));
      return;
    }
    ui.qChecked[qid] = true;
    state.qAnswers[qid] = { correct: isQuestionCorrect(q, sel), date: Date.now() };
    save();
    render();
  } else if (action === 'retry-q') {
    const qid = btn.dataset.qid;
    delete ui.qChecked[qid];
    delete ui.qSelection[qid];
    delete ui.gantt[qid];
    delete ui.exValues[qid];
    delete ui.qShowSteps[qid];
    render();
  } else if (action === 'gen-q') {
    const qid = btn.dataset.qid;
    const text = q => q.prompt.vi ?? q.prompt;
    const shown = topicQuestions(ui.topicId).find(x => x.id === qid);
    let seed = Date.now();
    let tries = 20;
    do ui.qVariants[qid] = shuffleOptions(newQuestion(shown, seed++)); while (text(ui.qVariants[qid]) === text(shown) && --tries);
    delete ui.qChecked[qid];
    delete ui.qSelection[qid];
    delete ui.gantt[qid];
    delete ui.exValues[qid];
    delete ui.qShowSteps[qid];
    render();
    showToast(L('Đã đổi số mới cho dạng này', 'New numbers for this problem type'));
  } else if (action === 'gantt-add') {
    editGantt(btn.closest('.gantt-draft'), (blocks, chart) => addGanttBlock(blocks, chart, btn.dataset.id));
  } else if (action === 'gantt-remove') {
    editGantt(btn.closest('.gantt-draft'), blocks => blocks.splice(btn.dataset.idx, 1));
  } else if (action === 'gantt-clear') {
    editGantt(btn.closest('.gantt-draft'), blocks => blocks.splice(0));
  } else if (action === 'toggle-q-steps') {
    const qid = btn.dataset.qid;
    ui.qShowSteps[qid] = !ui.qShowSteps[qid];
    render();
  } else if (action === 'jump-q') {
    const qs = topicQuestions(ui.topicId);
    const next = Number(btn.dataset.idx);
    if (next >= 0 && next < qs.length) {
      ui.qIndexByTopic[ui.topicId] = next;
      render();
    }
  } else if (action === 'toggle-bookmark') {
    const qid = btn.dataset.qid;
    const idx = state.bookmarks.indexOf(qid);
    if (idx === -1) state.bookmarks.push(qid);
    else state.bookmarks.splice(idx, 1);
    save();
    render();
  } else if (action === 'select-ex') {
    ui.exIdByTopic[ui.topicId] = btn.dataset.id;
    render();
  } else if (action === 'check-ex') {
    const id = btn.dataset.id;
    const ex = topicExercises(ui.topicId).find(x => x.id === id);
    if (!ex) return;
    const vals = ui.exValues[id] || {};
    if (ex.fields.every(f => String(vals[f.key] ?? '').trim() === '')) {
      showToast(L('Hãy điền ít nhất một đáp án trước khi kiểm tra', 'Fill in at least one field first'));
      return;
    }
    ui.exChecked[id] = true;
    const allOk = ex.fields.every(f => isFieldCorrect(f, vals[f.key] ?? ''));
    if (EXERCISES.some(x => x.id === id)) {
      state.exDone[id] = { correct: allOk, date: Date.now() };
      save();
    }
    render();
  } else if (action === 'retry-ex') {
    const id = btn.dataset.id;
    delete ui.exChecked[id];
    delete ui.exValues[id];
    delete ui.gantt[id];
    render();
  } else if (action === 'toggle-ex-steps') {
    const id = btn.dataset.id;
    ui.exShowSteps[id] = !ui.exShowSteps[id];
    render();
  } else if (action === 'gen-ex') {
    const id = btn.dataset.id;
    const text = ex => JSON.stringify([ex.prompt, ex.table]);
    const shown = text(topicExercises(ui.topicId).find(x => x.id === id));
    let seed = Date.now();
    do ui.exVariants[id] = newNumbers(id, seed++); while (text(ui.exVariants[id]) === shown);
    delete ui.exValues[id];
    delete ui.gantt[id];
    delete ui.exChecked[id];
    delete ui.exShowSteps[id];
    render();
    showToast(L('Đã đổi số mới cho dạng này', 'New numbers for this problem type'));
  } else if (action === 'mock-scope') {
    ui.mockScope = btn.dataset.val;
    ui.practiceCount = null;
    if (ui.mockPreset === 'custom') {
      state.custom.topics = null;
      save();
    }
    render();
  } else if (action === 'custom-topic') {
    const { val } = btn.dataset;
    const on = customTopicIds();
    state.custom.topics = TOPICS.map(t => t.id).filter(id => val === 'all' || (val !== 'none' && on.includes(id) !== (id === val)));
    save();
    render();
  } else if (action === 'exam-part') {
    ui.examPart = btn.dataset.val;
    render();
  } else if (action === 'mock-preset') {
    ui.mockPreset = btn.dataset.val;
    ui.practiceCount = null;
    render();
  } else if (action === 'start-mock' && PRACTICE_PARTS[ui.mockPreset]) {
    const { part, topicIds, most, count } = practicePool();
    const wanted = Math.round(Number(document.querySelector('#practice-count').value)) || count;
    ui.practiceCount = Math.min(most, Math.max(1, wanted));
    const items = buildTopicTest(topicIds, ui.practiceCount, { extra: state.useExtra, unverified: state.useUnverified, part, answered: { ...state.qAnswers, ...state.exDone } });
    state.mock = {
      scopeLabel: mockScopeLabel(),
      presetLabel: part === 'theory' ? bi(`Chỉ lý thuyết, ${items.length} câu`, `Theory only, ${items.length} questions`) : bi(`Chỉ bài tập, ${items.length} câu`, `Problems only, ${items.length} questions`),
      items: items.map(data => examItem(data, { size: 1 })),
      index: 0,
      finished: false,
    };
    save();
    render();
  } else if (action === 'start-mock' && ui.mockPreset === 'custom') {
    const { settings, minutes, total } = customSplit();
    if (!total) {
      showToast(L('Chưa có câu nào. Hãy chọn thêm bài hoặc nguồn câu hỏi.', 'No questions yet. Choose more topics or question sources.'));
      return;
    }
    const startedAt = Date.now();
    state.mock = {
      scopeLabel: mockScopeLabel(),
      presetLabel: bi(`Đề tùy chỉnh ${total} câu`, `Custom exam, ${total} questions`),
      items: buildCustom(customTopicIds(), settings, { answered: { ...state.qAnswers, ...state.exDone } }).map(data => examItem(data, { size: 1 })),
      index: 0,
      finished: false,
      ...(minutes && { minutes, startedAt, expiresAt: startedAt + minutes * 60000 }),
    };
    save();
    render();
  } else if (action === 'start-mock') {
    const { items, minutes } = buildMock({ scope: ui.mockScope, preset: ui.mockPreset, answered: state.qAnswers, extra: state.useExtra, unverified: state.useUnverified, part: ui.examPart });
    const startedAt = Date.now();
    const presetLabels = { full: bi('Đề đầy đủ 60 câu', 'Full exam, 60 questions'), medium: bi('Đề vừa 30 câu', 'Medium, 30 questions'), quick: bi('Đề nhanh 20 câu', 'Quick, 20 questions'), 'calc-only': bi('7 bài tập trọng tâm', '7 core problems'), unverified: { '': bi('Đề chưa kiểm chứng 55 câu', 'Unverified exam, 55 questions'), theory: bi(`Đề chưa kiểm chứng, chỉ lý thuyết ${items.length} câu`, `Unverified exam, theory only, ${items.length} questions`), calc: bi(`Đề chưa kiểm chứng, chỉ bài tập ${items.length} câu`, `Unverified exam, calculation only, ${items.length} questions`) }[ui.examPart], predicted: { '': bi(`Đề dự đoán ${items.length} câu`, `Predicted exam, ${items.length} questions`), theory: bi(`Đề dự đoán, chỉ lý thuyết ${items.length} câu`, `Predicted exam, theory only, ${items.length} questions`), calc: bi(`Đề dự đoán, chỉ bài tập ${items.length} câu`, `Predicted exam, problems only, ${items.length} questions`) }[ui.examPart] };
    state.mock = {
      scopeLabel: mockScopeLabel(),
      presetLabel: presetLabels[ui.mockPreset],
      items: items.map(data => examItem(data, ui.mockPreset === 'predicted' ? { size: 1 } : {})),
      index: 0,
      finished: false,
      ...(minutes && { minutes, startedAt, expiresAt: startedAt + minutes * 60000 }),
    };
    save();
    render();
  } else if (action === 'mock-pick') {
    const m = activeExam();
    if (!m || m.finished) return;
    const it = m.items[m.index];
    if (it.checked) return;
    const idx = Number(btn.dataset.idx);
    if (it.data.kind === 'multi') {
      const cur = Array.isArray(it.selection) ? [...it.selection] : [];
      const pos = cur.indexOf(idx);
      if (pos === -1) cur.push(idx);
      else cur.splice(pos, 1);
      it.selection = cur;
    } else {
      it.selection = idx;
    }
    save();
    render();
  } else if (action === 'check-mock') {
    const m = activeExam();
    if (!m || m.finished) return;
    m.items[m.index].checked = true;
    save();
    render();
  } else if (action === 'mock-jump') {
    const m = activeExam();
    const next = Number(btn.dataset.idx);
    if (m && next >= 0 && next < m.items.length) {
      m.index = next;
      save();
      render();
    }
  } else if (action === 'mock-flag') {
    const m = activeExam();
    if (!m || m.finished) return;
    m.items[m.index].flagged = !m.items[m.index].flagged;
    save();
    render();
  } else if (action === 'submit-mock') {
    const m = activeExam();
    if (!m) return;
    const left = mockSum(m.items, it => mockItemSize(it) - mockItemAnswered(it));
    if (confirm(left ? L(`Còn ${left} câu chưa trả lời. Nộp bài và chấm điểm?`, `${left} questions are still unanswered. Submit and mark?`) : L('Nộp bài và chấm điểm?', 'Submit and mark?'))) submitExam(m);
  } else if (action === 'end-mock' || action === 'cancel-mock') {
    if (action === 'cancel-mock' && !confirm(L('Hủy đề đang làm? Mọi câu trả lời của đề này sẽ mất.', 'Discard this exam? All its answers will be lost.'))) return;
    if (currentRoute().view === 'mock') state.mock = null;
    else delete state.topicTests[ui.topicId];
    save();
    render();
  } else if (action === 'start-test') {
    const tid = btn.dataset.topic;
    const { usual, most } = topicPool([tid], { extra: state.useExtra });
    const wanted = Math.round(Number(document.querySelector('#test-count').value)) || usual;
    const count = Math.min(most, Math.max(1, wanted));
    ui.testCount[tid] = count;
    state.topicTests[tid] = { items: buildTopicTest([tid], count, { extra: state.useExtra }).map(data => examItem(data, { size: 1 })), index: 0, finished: false };
    save();
    render();
  } else if (action === 'review-tab') {
    ui.reviewTab = btn.dataset.tab;
    render();
  } else if (action === 'open-q-in-topic') {
    const tid = btn.dataset.topic;
    const qid = btn.dataset.qid;
    if (!TOPIC_MAP[tid]?.core) state.showExtended = true;
    ui.topicId = tid;
    ui.topicTab = 'theory';
    const qs = topicQuestions(tid);
    ui.qIndexByTopic[tid] = Math.max(0, qs.findIndex(q => q.id === qid));
    delete ui.qChecked[qid];
    delete ui.qSelection[qid];
    delete ui.gantt[qid];
    delete ui.exValues[qid];
    delete ui.qShowSteps[qid];
    delete ui.qVariants[qid];
    save();
    location.hash = `#topic/${tid}`;
    render();
  } else if (action === 'open-ex-in-topic') {
    const { topic: tid, id } = btn.dataset;
    ui.topicId = tid;
    ui.topicTab = 'exercises';
    ui.exIdByTopic[tid] = id;
    delete ui.exChecked[id];
    delete ui.exValues[id];
    delete ui.gantt[id];
    delete ui.exShowSteps[id];
    delete ui.exVariants[id];
    location.hash = `#topic/${tid}`;
    render();
  } else if (action === 'reset-progress') {
    if (!confirm(L('Xóa toàn bộ tiến độ, câu đánh dấu, đề đang làm và lịch sử thi thử trên trình duyệt này? Không thể khôi phục.', 'Erase all progress, bookmarks, the current exam and exam history in this browser? This cannot be undone.'))) return;
    state = freshState();
    save();
    render();
    showToast(L('Đã xóa tiến độ trên trình duyệt này', 'Progress erased in this browser'));
  }
});

document.addEventListener('input', e => {
  const { ganttTime } = e.target.dataset;
  if (ganttTime) {
    const time = Math.round(Number(e.target.value));
    if (time >= 1) editGantt(e.target.closest('.gantt-draft'), (blocks, { metrics }) => {
      const block = blocks[ganttTime];
      block.time = Math.min(time, block.time + ganttLeft(blocks, metrics.find(m => m.id === block.id)));
    });
    return;
  }
  const exInput = e.target.closest('[data-ex-input]');
  if (exInput) {
    const id = exInput.dataset.exInput;
    const field = exInput.dataset.field;
    if (!ui.exValues[id]) ui.exValues[id] = {};
    ui.exValues[id][field] = exInput.value;
    return;
  }
  const mockInput = e.target.closest('[data-mock-field]');
  const exam = mockInput && activeExam();
  if (exam && !exam.finished && !exam.items[exam.index].checked) {
    (exam.items[exam.index].values ??= {})[mockInput.dataset.mockField] = mockInput.value;
    save();
  }
});

document.addEventListener('input', e => {
  const key = e.target.dataset.custom;
  if (!key) return;
  const [min, max] = CUSTOM_LIMITS[key] ?? [];
  state.custom[key] = CUSTOM_LIMITS[key] ? Math.min(max, Math.max(min, Math.round(Number(e.target.value)) || 0)) : e.target.checked;
  save();
  document.querySelector('#custom-summary').innerHTML = renderCustomSummary();
});

document.addEventListener('change', e => {
  if (CUSTOM_LIMITS[e.target.dataset.custom]) e.target.value = state.custom[e.target.dataset.custom];
  const { option, ganttTime } = e.target.dataset;
  if (ganttTime) e.target.value = e.target.defaultValue;
  if (!option) return;
  state[option] = e.target.checked;
  if (option !== 'instant') Object.assign(ui, { testCount: {}, practiceCount: null });
  save();
  render();
});

document.addEventListener('keydown', e => {
  const route = currentRoute();
  const exam = examOnScreen();
  if (exam && e.key === 'Enter' && !e.target.closest('button, a, input:not([data-mock-field])')) {
    const item = exam.items[exam.index];
    if (exam.finished || item.checked) document.querySelector(`[data-action="mock-jump"][data-idx="${exam.index + 1}"]`)?.click();
    else if (mockItemAnswered(item) === mockItemSize(item)) document.querySelector('[data-action="check-mock"]')?.click();
    return;
  }
  if (e.target.closest('input, textarea, select, .gantt-draft')) return;
  if (route.view === 'topic' && ui.topicTab === 'theory') {
    const qs = topicQuestions(ui.topicId);
    const idx = ui.qIndexByTopic[ui.topicId] || 0;
    const q = qs[idx];
    if (!q) return;
    if (/^[1-8]$/.test(e.key)) {
      const optIdx = Number(e.key) - 1;
      if (optIdx < q.options.length && !ui.qChecked[q.id]) {
        document.querySelector(`[data-action="pick-opt"][data-qid="${q.id}"][data-idx="${optIdx}"]`)?.click();
      }
    } else if (e.key === 'Enter') {
      if (!ui.qChecked[q.id]) document.querySelector(`[data-action="check-q"][data-qid="${q.id}"]`)?.click();
      else if (idx < qs.length - 1) {
        ui.qIndexByTopic[ui.topicId] = idx + 1;
        render();
      }
    }
  }
});

window.addEventListener('hashchange', () => {
  render();
  if (document.querySelector('.deck')) window.scrollTo({ top: 0, behavior: 'instant' });
});
let savedLang = 'vi';
try { savedLang = localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'vi'; } catch {}
await setLang(savedLang);
render();
