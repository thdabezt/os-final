import { TOPICS, TOPIC_MAP, CORE_TOPIC_IDS } from './data/topics.js';
import { GUIDES } from './data/guides.js';
import { QUESTIONS as QUESTION_BANK } from './data/questions.js';
import { EXERCISES } from './data/exercises.js';
import { numericCorrect, textCorrect, formatNumber, generatePracticeExercise, shuffle, shuffleOptions } from './solvers.js';

const QUESTIONS = QUESTION_BANK.map(shuffleOptions);

const STORAGE_KEY = 'os-final-studyroom-v1';
const THEME_KEY = 'os-final-theme';
const main = document.querySelector('#main');
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rich = v => esc(v).replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>');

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
    const label = next === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối';
    btn.setAttribute('aria-label', label);
    btn.setAttribute('title', label);
  }
}

function freshState() {
  return {
    showExtended: false,
    qAnswers: {},
    exDone: {},
    bookmarks: [],
    examHistory: [],
    mock: null,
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
  topicId: 'scheduling',
  topicTab: 'guide',
  walkIndexByTopic: {},
  qIndexByTopic: {},
  qSelection: {},
  qChecked: {},
  exIdByTopic: {},
  exGenerated: {},
  exValues: {},
  exChecked: {},
  exShowSteps: {},
  mockScope: 'core',
  mockPreset: 'paper30',
  mockUseGenerated: false,
  reviewTab: 'wrong',
};

let toastTimer;
let mockTimerInterval;

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    showToast('Không thể lưu tiến độ vào trình duyệt');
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
  return QUESTIONS.filter(q => q.topic === topicId);
}

function topicExercises(topicId) {
  const fixed = EXERCISES.filter(e => e.topic === topicId);
  const gen = ui.exGenerated[topicId];
  return gen ? [gen, ...fixed] : fixed;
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

function wrongQuestions() {
  return QUESTIONS.filter(q => state.qAnswers[q.id]?.correct === false);
}

function wrongExercises() {
  return EXERCISES.filter(e => state.exDone[e.id]?.correct === false);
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
    toggleLabel.textContent = state.showExtended ? 'Toàn khóa · 12 bài' : 'Chỉ 7 bài trọng tâm';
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
    if (route.view === 'home') crumb.textContent = 'Nguyên lý hệ điều hành / Tổng quan cuối kỳ';
    else if (route.view === 'topic') {
      const t = TOPIC_MAP[ui.topicId] || TOPICS[0];
      crumb.textContent = `Ôn từng bài / ${t.code} · ${t.name}`;
    } else if (route.view === 'mock') crumb.textContent = 'Nguyên lý hệ điều hành / Đề thi thử';
    else if (route.view === 'review') crumb.textContent = 'Nguyên lý hệ điều hành / Sổ tay sai & đánh dấu';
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
  if (hash === 'topics') return { view: 'topic', id: ui.topicId };
  if (hash === 'mock') return { view: 'mock' };
  if (hash === 'review') return { view: 'review' };
  return { view: 'home' };
}

function renderTagScope(topic) {
  return topic.core
    ? '<span class="tag tag-core">Trọng tâm</span>'
    : '<span class="tag tag-ext">Mở rộng · Chỉ lý thuyết</span>';
}

function renderOriginTag(origin) {
  if (origin === 'quiz') return '<span class="tag tag-quiz">Quiz kỳ này</span>';
  if (origin === 'paper') return '<span class="tag">Đề mẫu giữa kỳ</span>';
  if (origin === 'generated') return '<span class="tag tag-core">Bài sinh mới</span>';
  return '<span class="tag">Slide & PDF</span>';
}

function renderVisual(visual) {
  if (!visual) return '';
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
      <div class="diagram-title">Biểu đồ Gantt và bảng thời gian chi tiết</div>
      <div class="gantt-track">${segs}</div>
      <div class="table-wrap"><table>
        <thead><tr><th>Tiến trình</th><th>AT</th><th>BT</th><th>CT</th><th>TAT</th><th>WT</th><th>RT</th></tr></thead>
        <tbody>${rows}</tbody>
        <tfoot><tr class="row-hi"><td colspan="4">Trung bình</td><td class="mono">${formatNumber(data.averages.turnaround, 3)}</td><td class="mono">${formatNumber(data.averages.waiting, 3)}</td><td class="mono">${formatNumber(data.averages.response, 3)}</td></tr></tfoot>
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
      <div class="diagram-title">Bảng trạng thái Banker · Available ban đầu: (${data.available.join(', ')})</div>
      <div class="table-wrap"><table>
        <thead><tr><th>Tiến trình</th><th>Allocation</th><th>Max</th><th>Need = Max − Alloc</th></tr></thead>
        <tbody>${rows}</tbody>
      </table></div>
      ${data.trace.length ? `<div class="table-wrap"><table>
        <thead><tr><th>Bước</th><th>Chọn</th><th>Need</th><th>Work trước</th><th>Work sau</th></tr></thead>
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
      <div class="diagram-title">Đồ thị chờ (Wait-for Graph) · Chu trình deadlock: ${data.cycleProcesses.join(', ') || 'Không có'}</div>
      <svg viewBox="0 0 400 192" width="100%" style="max-width:420px;display:block">
        <defs>
          <marker id="arr-err" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="var(--err)"/></marker>
          <marker id="arr-mut" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="var(--muted)"/></marker>
        </defs>
        ${edgesSvg}${nodesSvg}
      </svg>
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
      <div class="diagram-title">Bảng khung trang từng bước · Fault: ${data.faults} · Hit: ${data.hits} · Thay thế: ${data.replacements}</div>
      <div class="table-wrap"><table>
        <thead><tr><th>Tham chiếu</th>${cols}</tr></thead>
        <tbody>${frameRows}<tr><th>Kết quả</th>${statusRow}</tr></tbody>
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
      <div class="diagram-title">Bảng cửa sổ Working-Set (Δ = ${data.delta}${data.allocated ? `, giới hạn ${data.allocated} frame` : ''})</div>
      <div class="table-wrap"><table>
        <thead><tr><th>t</th><th>Trang</th><th>Cửa sổ Δ</th><th>Tập trang phân biệt</th><th>WSS(t)</th></tr></thead>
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
      <div class="diagram-title">Phân rã 9 bit quyền Unix/Linux · Mã ${data.octal} (${data.symbolic})</div>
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
      <div class="diagram-title">Đường đi đầu đọc đĩa · ${esc(data.algorithm)} · Tổng: ${data.totalMovement} cylinder</div>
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
    const metaText = t.hasCalc ? `${p.qs} TN · ${p.exs} BT` : `${p.qs} TN · Lý thuyết`;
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
        <h1>Ôn thi cuối kỳ Nguyên lý hệ điều hành</h1>
        <p>Tập trung trước vào 7 dạng bài tập trọng tâm trong mục THI CUỐI KỲ, kèm hướng dẫn giải từng bước và đề thi thử theo đúng cấu trúc thi giấy ngày 25/12/2026.</p>
      </div>
      <div class="head-actions">
        <a class="btn btn-primary btn-lg" href="#topic/scheduling">Ôn 7 bài trọng tâm</a>
        <a class="btn btn-secondary btn-lg" href="#mock">Làm đề thi thử</a>
      </div>
    </div>

    <div class="stat-row">
      <div class="stat-card">
        <div class="stat-label">Phạm vi đang bật</div>
        <div class="stat-value">${activeTopics.length}<span style="font-size:15px;color:var(--muted)"> / 12 bài</span></div>
        <div class="stat-sub">${state.showExtended ? '7 trọng tâm + 5 mở rộng' : 'Đang lọc 7 bài trọng tâm'}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Trắc nghiệm đã đúng</div>
        <div class="stat-value">${doneQ}<span style="font-size:15px;color:var(--muted)"> / ${activeQ.length}</span></div>
        <div class="stat-sub">Gồm câu 1 đáp án và nhiều đáp án</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Bài tập điền đáp án</div>
        <div class="stat-value">${doneEx}<span style="font-size:15px;color:var(--muted)"> / ${EXERCISES.length}</span></div>
        <div class="stat-sub">Từ 7 file PDF + Quiz 6–18</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Đề thi thử gần nhất</div>
        <div class="stat-value">${lastExam ? `${lastExam.score10}` : '—'}<span style="font-size:15px;color:var(--muted)">${lastExam ? ' / 10' : ''}</span></div>
        <div class="stat-sub">${lastExam ? `${lastExam.dateLabel} · ${lastExam.scopeLabel}` : 'Chưa làm đề thi thử nào'}</div>
      </div>
    </div>

    <div class="home-grid">
      <section class="card card-lg">
        <div class="section-head">
          <div>
            <h2>7 bài trọng tâm cuối kỳ</h2>
            <div class="section-sub">Theo đúng danh mục file PDF của cô Lê Hoàng Quỳnh — có đủ hướng dẫn, trắc nghiệm và bài tập điền đáp án</div>
          </div>
          <span class="tag tag-core">Ưu tiên trước</span>
        </div>
        <div class="topic-table">${renderTopicRows(coreTopics)}</div>

        <div class="ext-banner">
          <p><strong>5 chương ngoài trọng tâm bài tập</strong> (Đồng bộ hóa, Hệ I/O, Tổng quan, Tiến trình, IPC) — chỉ gồm lý thuyết & trắc nghiệm, không thêm bài tập tính toán.</p>
          <button type="button" class="btn btn-secondary" data-action="toggle-extended">
            ${state.showExtended ? 'Ẩn 5 bài mở rộng' : 'Mở 5 bài mở rộng'}
          </button>
        </div>
        ${state.showExtended ? `<div class="topic-table" style="margin-top:12px">${renderTopicRows(extTopics)}</div>` : ''}
      </section>

      <div style="display:flex;flex-direction:column;gap:16px">
        <section class="card">
          <div class="section-head" style="margin-bottom:8px">
            <h2>Cấu trúc kỳ thi 25/12/2026</h2>
            <span class="tag tag-quiz">Quiz 19</span>
          </div>
          <ul class="exam-list">
            <li><strong>Thời gian & địa điểm:</strong> Thứ 6, 25/12/2026 tại Phòng 501B (theo ca thi thông báo trên portal)</li>
            <li><strong>Hình thức:</strong> Thi trên giấy, không sử dụng bất kỳ tài liệu nào</li>
            <li><strong>3 dạng câu hỏi:</strong> Trắc nghiệm 1 đáp án, Trắc nghiệm nhiều đáp án, Bài tập chỉ điền đáp án</li>
            <li><strong>Được mang vào phòng:</strong> Bút, tẩy, thẻ sinh viên, máy tính cầm tay không có chức năng soạn thảo văn bản và không có thẻ nhớ</li>
            <li><strong>Không được mang:</strong> Điện thoại, máy tính xách tay, giấy nháp, tài liệu giấy</li>
          </ul>
        </section>

        <section class="card">
          <div class="section-head" style="margin-bottom:8px">
            <h2>Cách ôn hiệu quả trong 4 ngày</h2>
          </div>
          <ul class="exam-list">
            <li>Đi lần lượt từng bài từ <strong>01 → 07</strong>: đọc Hướng dẫn & công thức, làm Trắc nghiệm rồi tự bấm máy Bài tập điền đáp án</li>
            <li>Bấm <strong>Sinh bài mới</strong> ở từng chương trọng tâm để luyện thuần thục thao tác tính tay</li>
            <li>Sau khi vững 7 trọng tâm, bật <strong>5 bài mở rộng</strong> (đặc biệt Đồng bộ hóa & Hệ I/O) rồi làm 2–3 đề Mock bấm giờ</li>
          </ul>
        </section>
      </div>
    </div>
  `;
}

function renderTopic() {
  const topic = TOPIC_MAP[ui.topicId] || TOPICS[0];
  if (!topic.hasCalc && ui.topicTab === 'exercises') ui.topicTab = 'guide';
  const guide = GUIDES[topic.id];
  const qs = topicQuestions(topic.id);
  const exs = topic.hasCalc ? topicExercises(topic.id) : [];

  const rail = visibleTopics().map(t => `<a class="rail-pill ${t.id === topic.id ? 'active' : ''}" href="#topic/${t.id}">
    <span class="rail-code">${t.code}</span>
    <span>${esc(t.name)}</span>
  </a>`).join('');

  let tabBody = '';
  if (ui.topicTab === 'guide') {
    const glossaryHtml = guide.glossary?.length ? `<section class="card card-lg glossary-card">
      <div class="section-head" style="margin-bottom:12px">
        <div>
          <h2>Thuật ngữ & ký hiệu cần nắm</h2>
          <div class="section-sub">Giải thích nhanh các từ viết tắt và khái niệm dùng trong công thức và bài tập của bài này</div>
        </div>
        <span class="mono" style="font-size:12px;color:var(--muted)">${guide.glossary.length} mục</span>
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
        <h2>Công thức và quy ước cần nhớ</h2>
        <span class="mono" style="font-size:12px;color:var(--muted)">${esc(topic.pdf || topic.lecture)}</span>
      </div>
      <div class="formula-list">${guide.formulas.map(f => `<div class="formula-row">
        <div class="formula-expr">${esc(f.expr)}</div>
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
        ? `<div class="walk-tabs" role="tablist" aria-label="Chọn dạng bài ví dụ">${guide.walkthroughs.map((item, i) => `
            <button type="button" class="walk-tab ${i === wIdx ? 'active' : ''}" data-action="select-walk" data-idx="${i}">
              <span class="mono" style="font-size:11px;opacity:0.75">${String(i + 1).padStart(2, '0')}</span>
              <span>${esc(item.tab)}</span>
            </button>`).join('')}</div>`
        : '';

      walkHtml = `<section class="walkthrough-wrap">
        <div class="section-head" style="margin-bottom:12px">
          <div>
            <h2>Hướng dẫn & ví dụ cụ thể theo từng dạng</h2>
            <div class="section-sub">Chọn từng dạng bài bên dưới để xem phương pháp, đề mẫu, lời giải từng bước và biểu đồ</div>
          </div>
          <span class="mono" style="font-size:12px;color:var(--muted)">${wIdx + 1} / ${guide.walkthroughs.length} dạng</span>
        </div>
        ${tabsHtml}
        <article class="walkthrough">
          <h3>${esc(w.title)}</h3>
          <div class="walk-subhead">Phương pháp làm bài</div>
          <ol class="walk-steps">${w.method.map(step => `<li>${rich(step)}</li>`).join('')}</ol>
          ${ex ? `<div class="walk-example-panel">
            <div class="walk-subhead" style="margin-top:0">Ví dụ cụ thể</div>
            <p class="walk-ex-prompt">${rich(ex.prompt)}</p>
            ${exTableHtml}
            <div class="walk-subhead">Giải chi tiết từng bước</div>
            <ol class="walk-steps">${ex.steps.map(step => `<li>${rich(step)}</li>`).join('')}</ol>
            <div class="walk-answer"><strong>Đáp số:</strong> ${rich(ex.answer)}</div>
            ${renderVisual(ex.visual)}
          </div>` : ''}
        </article>
      </section>`;
    }

    const pitfallHtml = guide.pitfalls.length ? `<section class="pitfall-card">
      <h3>Các bẫy dễ mất điểm khi thi giấy</h3>
      <ul>${guide.pitfalls.map(p => `<li>${esc(p)}</li>`).join('')}</ul>
    </section>` : '';

    tabBody = `
      ${glossaryHtml}
      <div class="guide-grid">${conceptsHtml}</div>
      ${formulasHtml}
      ${walkHtml}
      ${pitfallHtml}
      <div style="margin-top:24px;display:flex;gap:12px;flex-wrap:wrap">
        <button type="button" class="btn btn-primary" data-action="set-tab" data-tab="theory">Luyện ${qs.length} câu trắc nghiệm bài này</button>
        ${topic.hasCalc ? `<button type="button" class="btn btn-secondary" data-action="set-tab" data-tab="exercises">Làm ${exs.length} bài tập điền đáp án</button>` : ''}
      </div>
    `;
  } else if (ui.topicTab === 'theory') {
    const idx = Math.min(ui.qIndexByTopic[topic.id] || 0, Math.max(0, qs.length - 1));
    ui.qIndexByTopic[topic.id] = idx;
    const q = qs[idx];
    if (!q) {
      tabBody = '<div class="empty"><h3>Chưa có câu hỏi cho bài này</h3></div>';
    } else {
      const sel = ui.qSelection[q.id];
      const checked = Boolean(ui.qChecked[q.id]);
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
            <span class="mono" style="font-size:12px;color:var(--muted)">Câu ${idx + 1} / ${qs.length}</span>
            ${renderTagScope(topic)}
            ${renderOriginTag(q.origin)}
            ${q.kind === 'multi' ? '<span class="tag tag-multi">Nhiều đáp án đúng</span>' : '<span class="tag">1 đáp án đúng</span>'}
            <button type="button" class="bookmark-btn ${isSaved ? 'saved' : ''}" data-action="toggle-bookmark" data-qid="${q.id}">
              ${isSaved ? 'Đã đánh dấu' : 'Đánh dấu'}
            </button>
          </div>
          <div class="q-prompt">${rich(q.prompt)}</div>
          <div class="options">${optsHtml}</div>
          <div class="q-actions">
            <div style="display:flex;gap:8px">
              <button type="button" class="btn btn-secondary" data-action="jump-q" data-idx="${idx - 1}" ${idx === 0 ? 'disabled' : ''}>Câu trước</button>
              <button type="button" class="btn btn-secondary" data-action="jump-q" data-idx="${idx + 1}" ${idx === qs.length - 1 ? 'disabled' : ''}>Câu sau</button>
            </div>
            <div class="q-actions-right">
              ${checked
                ? `<button type="button" class="btn btn-secondary" data-action="retry-q" data-qid="${q.id}">Làm lại câu này</button>`
                : `<button type="button" class="btn btn-primary" data-action="check-q" data-qid="${q.id}">Kiểm tra đáp án</button>`}
            </div>
          </div>
          ${checked ? `<div class="feedback ${ok ? 'ok' : 'err'}">
            <div class="feedback-title">${ok ? 'Chính xác' : `Chưa chính xác · Đáp án đúng: ${answerLabels}`}</div>
            <div class="feedback-body">${rich(q.explanation)}</div>
            <div class="source-line">Nguồn: ${esc(q.source.label)} · trang ${esc(q.source.page)}</div>
          </div>` : ''}
        </section>

        <aside class="card nav-map">
          <h3>Danh sách câu hỏi</h3>
          <div class="dot-grid">${dotsHtml}</div>
          <div style="margin-top:14px;font-size:12px;color:var(--muted);line-height:1.6">
            Phím tắt: <span class="kbd">1</span>–<span class="kbd">7</span> chọn phương án, <span class="kbd">Enter</span> kiểm tra hoặc sang câu kế.
          </div>
        </aside>
      </div>`;
    }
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
          ${doneRec?.correct ? '<span class="tag tag-quiz">Đã đạt</span>' : ''}
        </span>
      </button>`;
    }).join('');

    const tableHtml = ex.table ? `<div class="table-wrap"><table>
      <thead><tr>${ex.table.headers.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
      <tbody>${ex.table.rows.map(r => `<tr>${r.map(c => `<td class="mono">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody>
    </table></div>` : '';

    const fieldsHtml = ex.fields.map(f => {
      const val = vals[f.key] ?? '';
      const fOk = checked ? isFieldCorrect(f, val) : null;
      const cls = `field-input ${checked ? (fOk ? 'ok' : 'err') : ''}`;
      return `<div class="field-box">
        <label for="f-${ex.id}-${f.key}">${esc(f.label)}</label>
        <input id="f-${ex.id}-${f.key}" class="${cls}" type="text" value="${esc(val)}" data-ex-input="${ex.id}" data-field="${f.key}" placeholder="Nhập đáp án" ${checked ? 'readonly' : ''}>
        ${checked && !fOk ? `<span class="field-ans">Đáp án: ${esc(f.answer)}</span>` : ''}
      </div>`;
    }).join('');

    const allOk = checked && ex.fields.every(f => isFieldCorrect(f, vals[f.key] ?? ''));
    const rightCount = checked ? ex.fields.filter(f => isFieldCorrect(f, vals[f.key] ?? '')).length : 0;

    tabBody = `<div class="drill-layout">
      <section class="card card-lg">
        <div class="q-meta">
          ${renderTagScope(topic)}
          ${renderOriginTag(ex.origin)}
          <span class="tag">Điền đáp án</span>
        </div>
        <h2 style="font-size:18px;font-weight:600;margin-bottom:10px">${esc(ex.title)}</h2>
        <div class="q-prompt" style="font-size:14px;font-weight:400;color:var(--ink-2)">${esc(ex.prompt)}</div>
        ${tableHtml}
        <div class="field-grid">${fieldsHtml}</div>
        <div class="q-actions">
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            ${checked
              ? `<button type="button" class="btn btn-secondary" data-action="retry-ex" data-id="${ex.id}">Làm lại bài này</button>`
              : `<button type="button" class="btn btn-primary" data-action="check-ex" data-id="${ex.id}">Kiểm tra đáp án</button>`}
            <button type="button" class="btn btn-secondary" data-action="toggle-ex-steps" data-id="${ex.id}">
              ${showSteps ? 'Ẩn lời giải chi tiết' : 'Xem hướng dẫn từng bước'}
            </button>
          </div>
          <button type="button" class="btn btn-secondary" data-action="gen-ex" data-topic="${topic.id}">Sinh bài mới cùng dạng</button>
        </div>

        ${checked ? `<div class="feedback ${allOk ? 'ok' : 'err'}">
          <div class="feedback-title">${allOk ? `Chính xác hoàn toàn (${rightCount}/${ex.fields.length} ô)` : `Đúng ${rightCount}/${ex.fields.length} ô — xem đối chiếu từng bước bên dưới`}</div>
        </div>` : ''}

        ${showSteps ? `<div class="feedback">
          <div class="feedback-title">Hướng dẫn giải chi tiết</div>
          <ol class="feedback-steps">${ex.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
          ${renderVisual(ex.visual)}
          <div class="source-line">Nguồn: ${esc(ex.source.label)} · trang ${esc(ex.source.page)}</div>
        </div>` : ''}
      </section>

      <aside class="card nav-map" style="padding:16px">
        <div class="ex-picker-head">
          <h3 style="margin:0">Bộ bài tập (${exs.length})</h3>
        </div>
        <div class="ex-list" style="margin-bottom:0">${pickerHtml}</div>
      </aside>
    </div>`;
  }

  main.innerHTML = `
    <div class="topic-rail">${rail}</div>
    <div class="page-head" style="margin-bottom:16px">
      <div>
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap">
          <span class="mono" style="font-size:13px;color:var(--muted)">Bài ${topic.code}</span>
          ${renderTagScope(topic)}
          <span class="mono" style="font-size:12px;color:var(--muted)">${esc(topic.pdf ? `${topic.pdf} · ${topic.lecture} · ${topic.quizzes}` : `${topic.lecture} · ${topic.quizzes}`)}</span>
        </div>
        <h1>${esc(topic.name)} · ${esc(topic.viName)}</h1>
        <p>${esc(guide.overview)}</p>
      </div>
    </div>

    <div class="tab-bar" role="tablist">
      <button type="button" class="tab-btn ${ui.topicTab === 'guide' ? 'active' : ''}" data-action="set-tab" data-tab="guide">
        Hướng dẫn & ví dụ
      </button>
      <button type="button" class="tab-btn ${ui.topicTab === 'theory' ? 'active' : ''}" data-action="set-tab" data-tab="theory">
        Trắc nghiệm <span class="tab-count">${qs.length}</span>
      </button>
      ${topic.hasCalc ? `<button type="button" class="tab-btn ${ui.topicTab === 'exercises' ? 'active' : ''}" data-action="set-tab" data-tab="exercises">
        Bài tập điền đáp án <span class="tab-count">${exs.length}</span>
      </button>` : ''}
    </div>

    ${tabBody}
  `;
}

function buildMockItems({ scope, preset, useGenerated }) {
  const poolQ = QUESTIONS.filter(q => scope === 'all' || CORE_TOPIC_IDS.has(q.topic)).map(shuffleOptions);
  const theorySingles = shuffle(poolQ.filter(q => q.kind === 'single' && !q.calcMcq));
  const calcMcqs = shuffle(poolQ.filter(q => q.kind === 'single' && q.calcMcq));
  const multis = shuffle(poolQ.filter(q => q.kind === 'multi'));

  const coreIds = TOPICS.filter(t => t.core).map(t => t.id);
  const pickExercises = count => {
    const selectedTopics = shuffle(coreIds).slice(0, count);
    return selectedTopics.map((tid, idx) => {
      if (useGenerated) return generatePracticeExercise(tid, Date.now() + idx * 17);
      const list = shuffle(EXERCISES.filter(e => e.topic === tid));
      return list[0];
    });
  };

  if (preset === 'paper30') {
    const exList = pickExercises(6);
    const items = [
      ...theorySingles.slice(0, 12).map(q => ({ type: 'question', id: q.id, data: q, selection: null, flagged: false })),
      ...multis.slice(0, 4).map(q => ({ type: 'question', id: q.id, data: q, selection: [], flagged: false })),
      ...calcMcqs.slice(0, 8).map(q => ({ type: 'question', id: q.id, data: q, selection: null, flagged: false })),
      ...exList.map(ex => ({ type: 'exercise', id: ex.id, data: ex, values: {}, flagged: false })),
    ];
    return { items, minutes: 60 };
  }

  let qSingleCount = 12;
  let qMultiCount = 4;
  let exCount = 5;
  let minutes = 60;
  if (preset === 'quick') {
    qSingleCount = 8;
    qMultiCount = 2;
    exCount = 3;
    minutes = 30;
  } else if (preset === 'calc-only') {
    qSingleCount = 0;
    qMultiCount = 0;
    exCount = 7;
    minutes = 45;
  }

  const allSingles = shuffle(poolQ.filter(q => q.kind === 'single'));
  const items = [
    ...allSingles.slice(0, qSingleCount).map(q => ({ type: 'question', id: q.id, data: q, selection: null, flagged: false })),
    ...multis.slice(0, qMultiCount).map(q => ({ type: 'question', id: q.id, data: q, selection: [], flagged: false })),
    ...pickExercises(exCount).map(ex => ({ type: 'exercise', id: ex.id, data: ex, values: {}, flagged: false })),
  ];
  return { items, minutes };
}

function mockItemAnswered(item) {
  if (item.type === 'question') {
    return item.data.kind === 'multi' ? Array.isArray(item.selection) && item.selection.length > 0 : item.selection !== null;
  }
  return item.data.fields.some(f => String(item.values[f.key] ?? '').trim() !== '');
}

function mockItemScore(item) {
  if (item.type === 'question') return isQuestionCorrect(item.data, item.selection) ? 1 : 0;
  const ok = item.data.fields.filter(f => isFieldCorrect(f, item.values[f.key] ?? '')).length;
  return ok / item.data.fields.length;
}

function renderMock() {
  const m = state.mock;
  if (!m) {
    const historyHtml = state.examHistory.length ? `<section class="card" style="margin-top:20px">
      <div class="section-head"><h2>Lịch sử thi thử</h2></div>
      <div class="table-wrap" style="margin:0"><table>
        <thead><tr><th>Thời điểm</th><th>Phạm vi</th><th>Cấu trúc</th><th>Kết quả</th><th>Quy đổi 10</th></tr></thead>
        <tbody>${state.examHistory.slice(-8).reverse().map(h => `<tr>
          <td>${esc(h.dateLabel)}</td>
          <td>${esc(h.scopeLabel)}</td>
          <td>${esc(h.presetLabel)}</td>
          <td class="mono">${h.rawScore} / ${h.total}</td>
          <td class="mono" style="font-weight:600">${h.score10}</td>
        </tr>`).join('')}</tbody>
      </table></div>
    </section>` : '';

    main.innerHTML = `
      <div class="page-head">
        <div>
          <h1>Đề thi thử cuối kỳ (Mock)</h1>
          <p>Mô phỏng đủ 3 dạng của đề thi giấy 25/12/2026: trắc nghiệm 1 đáp án, trắc nghiệm nhiều đáp án và bài tập điền đáp án. Nộp bài xong mới chấm điểm và mở lời giải chi tiết.</p>
        </div>
      </div>

      <div class="mock-setup-grid">
        <section class="card card-lg">
          <h2 style="font-size:17px;font-weight:600">1. Chọn phạm vi câu hỏi</h2>
          <div class="radio-cards">
            <button type="button" class="radio-card ${ui.mockScope === 'core' ? 'active' : ''}" data-action="mock-scope" data-val="core">
              <strong>Chỉ 7 bài trọng tâm (mặc định)</strong>
              <span>CPU Scheduling, Multi-Threading, Deadlocks, Main Memory, Virtual Memory, File System, Storage System</span>
            </button>
            <button type="button" class="radio-card ${ui.mockScope === 'all' ? 'active' : ''}" data-action="mock-scope" data-val="all">
              <strong>Toàn bộ 12 bài (gồm 5 bài mở rộng chỉ lý thuyết)</strong>
              <span>Bổ sung câu trắc nghiệm lý thuyết từ Đồng bộ hóa, Hệ I/O, Tổng quan, Tiến trình, IPC</span>
            </button>
          </div>

          <h2 style="font-size:17px;font-weight:600;margin-top:24px">2. Chọn cấu trúc đề</h2>
          <div class="radio-cards">
            <button type="button" class="radio-card ${ui.mockPreset === 'paper30' ? 'active' : ''}" data-action="mock-preset" data-val="paper30">
              <strong>Đề form thi giấy 30 mục · 60 phút (theo mẫu đề giấy)</strong>
              <span>12 lý thuyết 1 đáp án + 4 nhiều đáp án + 8 trắc nghiệm tính nhanh A/B/C/D + 6 cụm bài điền đáp án</span>
            </button>
            <button type="button" class="radio-card ${ui.mockPreset === 'standard' ? 'active' : ''}" data-action="mock-preset" data-val="standard">
              <strong>Đề chuẩn cuối kỳ · 60 phút</strong>
              <span>12 câu 1 đáp án + 4 câu nhiều đáp án + 5 bài tập điền đáp án rải đều 7 trọng tâm</span>
            </button>
            <button type="button" class="radio-card ${ui.mockPreset === 'quick' ? 'active' : ''}" data-action="mock-preset" data-val="quick">
              <strong>Đề luyện nhanh · 30 phút</strong>
              <span>8 câu 1 đáp án + 2 câu nhiều đáp án + 3 bài tập điền đáp án</span>
            </button>
            <button type="button" class="radio-card ${ui.mockPreset === 'calc-only' ? 'active' : ''}" data-action="mock-preset" data-val="calc-only">
              <strong>Chuyên đề 7 bài tập tính toán · 45 phút</strong>
              <span>7 bài tập điền đáp án — mỗi bài trọng tâm 1 dạng</span>
            </button>
          </div>
        </section>

        <aside class="card card-lg" style="display:flex;flex-direction:column;gap:16px">
          <h2 style="font-size:17px;font-weight:600">Tùy chọn đề bài tập</h2>
          <label style="display:flex;align-items:flex-start;gap:10px;font-size:13px;color:var(--ink-2);cursor:pointer">
            <input type="checkbox" id="mock-gen-check" ${ui.mockUseGenerated ? 'checked' : ''} style="margin-top:3px">
            <span>Dùng số liệu sinh mới ngẫu nhiên cho phần bài tập điền đáp án (thay vì lấy đúng đề cố định trong 7 PDF)</span>
          </label>
          <div style="padding:12px 14px;border-radius:8px;background:var(--bg);border:1px solid var(--line);font-size:13px;color:var(--ink-2)">
            Thang điểm: mỗi câu trắc nghiệm và mỗi bài tập tính 1 điểm (bài tập nhiều ô chia đều theo số ô), quy đổi về thang 10. Thời lượng các đề là mức tự luyện, thời gian thi thật chưa công bố.
          </div>
          <button type="button" class="btn btn-primary btn-lg" data-action="start-mock">Bắt đầu làm đề thi thử</button>
        </aside>
      </div>
      ${historyHtml}
    `;
    return;
  }

  const item = m.items[m.index];
  const topic = TOPIC_MAP[item.data.topic];
  const answeredCount = m.items.filter(mockItemAnswered).length;
  const remainingSec = m.finished ? 0 : Math.max(0, Math.floor((m.expiresAt - Date.now()) / 1000));
  const mm = String(Math.floor(remainingSec / 60)).padStart(2, '0');
  const ss = String(remainingSec % 60).padStart(2, '0');

  let summaryHtml = '';
  if (m.finished) {
    const raw = m.items.reduce((s, it) => s + mockItemScore(it), 0);
    const score10 = ((raw / m.items.length) * 10).toFixed(2);
    const byTopic = {};
    for (const it of m.items) {
      const tid = it.data.topic;
      if (!byTopic[tid]) byTopic[tid] = { got: 0, total: 0 };
      byTopic[tid].got += mockItemScore(it);
      byTopic[tid].total += 1;
    }
    const breakdown = Object.entries(byTopic).map(([tid, v]) => {
      const t = TOPIC_MAP[tid];
      return `<tr><td>${esc(t.name)}</td><td>${renderTagScope(t)}</td><td class="mono">${v.got.toFixed(2)} / ${v.total}</td></tr>`;
    }).join('');
    summaryHtml = `<div class="score-summary">
      <div>
        <div style="font-size:13px;color:var(--ink-2)">Kết quả bài thi thử · ${esc(m.scopeLabel)}</div>
        <div class="score-big">${score10} / 10</div>
        <div style="font-size:13px;color:var(--ink-2)">Đạt ${raw.toFixed(2)} / ${m.items.length} điểm gốc — bấm từng số ở bảng điều hướng để xem lời giải chi tiết</div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button type="button" class="btn btn-primary" data-action="end-mock">Tạo đề thi thử mới</button>
      </div>
    </div>
    <div class="card" style="margin-bottom:20px">
      <div class="section-head" style="margin-bottom:8px"><h2>Thống kê theo từng chủ đề</h2></div>
      <div class="table-wrap" style="margin:0"><table>
        <thead><tr><th>Chủ đề</th><th>Nhãn</th><th>Điểm</th></tr></thead>
        <tbody>${breakdown}</tbody>
      </table></div>
    </div>`;
  }

  let bodyHtml = '';
  if (item.type === 'question') {
    const q = item.data;
    const isSel = i => (q.kind === 'multi' ? Array.isArray(item.selection) && item.selection.includes(i) : item.selection === i);
    const isCorr = i => (q.kind === 'multi' ? q.answer.includes(i) : q.answer === i);
    const opts = q.options.map((opt, i) => {
      let cls = 'option-btn';
      if (m.finished) {
        if (isCorr(i) && isSel(i)) cls += ' correct';
        else if (isSel(i) && !isCorr(i)) cls += ' wrong';
        else if (isCorr(i) && !isSel(i)) cls += ' missed';
      } else if (isSel(i)) cls += ' selected';
      const letter = String.fromCharCode(65 + i);
      return `<button type="button" class="${cls}" data-action="mock-pick" data-idx="${i}" ${m.finished ? 'disabled' : ''}>
        <span class="opt-ind">${q.kind === 'multi' ? (isSel(i) ? '✓' : letter) : letter}</span>
        <span class="opt-text">${esc(opt)}</span>
      </button>`;
    }).join('');
    const ok = m.finished ? isQuestionCorrect(q, item.selection) : false;
    bodyHtml = `
      <div class="q-prompt">${rich(q.prompt)}</div>
      <div class="options">${opts}</div>
      ${m.finished ? `<div class="feedback ${ok ? 'ok' : 'err'}">
        <div class="feedback-title">${ok ? 'Chính xác' : 'Chưa chính xác'}</div>
        <div class="feedback-body">${rich(q.explanation)}</div>
        <div class="source-line">Nguồn: ${esc(q.source.label)} · trang ${esc(q.source.page)}</div>
      </div>` : ''}
    `;
  } else {
    const ex = item.data;
    const tbl = ex.table ? `<div class="table-wrap"><table>
      <thead><tr>${ex.table.headers.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
      <tbody>${ex.table.rows.map(r => `<tr>${r.map(c => `<td class="mono">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody>
    </table></div>` : '';
    const fields = ex.fields.map(f => {
      const val = item.values[f.key] ?? '';
      const fOk = m.finished ? isFieldCorrect(f, val) : false;
      const cls = `field-input ${m.finished ? (fOk ? 'ok' : 'err') : ''}`;
      return `<div class="field-box">
        <label for="mf-${f.key}">${esc(f.label)}</label>
        <input id="mf-${f.key}" class="${cls}" type="text" value="${esc(val)}" data-mock-field="${f.key}" placeholder="Nhập đáp án" ${m.finished ? 'readonly' : ''}>
        ${m.finished && !fOk ? `<span class="field-ans">Đáp án: ${esc(f.answer)}</span>` : ''}
      </div>`;
    }).join('');
    bodyHtml = `
      <h2 style="font-size:17px;font-weight:600;margin-bottom:8px">${esc(ex.title)}</h2>
      <div class="q-prompt" style="font-size:14px;font-weight:400;color:var(--ink-2)">${esc(ex.prompt)}</div>
      ${tbl}
      <div class="field-grid">${fields}</div>
      ${m.finished ? `<div class="feedback">
        <div class="feedback-title">Lời giải chi tiết (${(mockItemScore(item) * 100).toFixed(0)}%)</div>
        <ol class="feedback-steps">${ex.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
        ${renderVisual(ex.visual)}
      </div>` : ''}
    `;
  }

  const dots = m.items.map((it, i) => {
    let cls = 'dot-btn';
    if (i === m.index) cls += ' current';
    else if (m.finished) cls += mockItemScore(it) >= 0.99 ? ' ok' : ' err';
    else if (mockItemAnswered(it)) cls += ' answered';
    return `<button type="button" class="${cls}" data-action="mock-jump" data-idx="${i}">${i + 1}${it.flagged ? '*' : ''}</button>`;
  }).join('');

  main.innerHTML = `
    <div class="page-head" style="margin-bottom:16px">
      <div>
        <h1>Đề thi thử · ${esc(m.presetLabel)}</h1>
        <p>${esc(m.scopeLabel)} · Đã trả lời ${answeredCount}/${m.items.length} câu</p>
      </div>
      <div class="head-actions">
        ${!m.finished ? `<span class="timer-pill ${remainingSec < 300 ? 'urgent' : ''}" id="mock-timer">${mm}:${ss}</span>` : ''}
        ${!m.finished
          ? '<button type="button" class="btn btn-primary" data-action="submit-mock">Nộp bài & chấm điểm</button>'
          : '<button type="button" class="btn btn-secondary" data-action="end-mock">Thoát về thiết lập</button>'}
      </div>
    </div>

    ${summaryHtml}

    <div class="drill-layout">
      <section class="card card-lg">
        <div class="q-meta">
          <span class="mono" style="font-size:12px;color:var(--muted)">Câu ${m.index + 1} / ${m.items.length}</span>
          ${renderTagScope(topic)}
          <span class="tag">${esc(topic.name)}</span>
          ${item.type === 'exercise'
            ? '<span class="tag tag-core">Điền đáp án</span>'
            : item.data.kind === 'multi' ? '<span class="tag tag-multi">Nhiều đáp án</span>' : item.data.calcMcq ? '<span class="tag tag-core">Trắc nghiệm tính nhanh</span>' : '<span class="tag">1 đáp án</span>'}
          ${!m.finished ? `<button type="button" class="bookmark-btn ${item.flagged ? 'saved' : ''}" data-action="mock-flag">${item.flagged ? 'Đã gắn cờ' : 'Xem lại sau'}</button>` : ''}
        </div>
        ${bodyHtml}
        <div class="q-actions">
          <div style="display:flex;gap:8px">
            <button type="button" class="btn btn-secondary" data-action="mock-jump" data-idx="${m.index - 1}" ${m.index === 0 ? 'disabled' : ''}>Câu trước</button>
            <button type="button" class="btn btn-secondary" data-action="mock-jump" data-idx="${m.index + 1}" ${m.index === m.items.length - 1 ? 'disabled' : ''}>Câu sau</button>
          </div>
          ${!m.finished ? '<button type="button" class="btn btn-ghost" data-action="cancel-mock">Hủy đề này</button>' : ''}
        </div>
      </section>

      <aside class="card nav-map">
        <h3>Phiếu câu hỏi</h3>
        <div class="dot-grid">${dots}</div>
        <div style="margin-top:12px;font-size:12px;color:var(--muted)">Dấu * là câu gắn cờ xem lại sau.</div>
      </aside>
    </div>
  `;
}

function renderReview() {
  const wrongQs = wrongQuestions();
  const wrongExs = wrongExercises();
  const savedQs = QUESTIONS.filter(q => state.bookmarks.includes(q.id));
  const list = ui.reviewTab === 'wrong' ? wrongQs : savedQs;
  const exCards = ui.reviewTab === 'wrong' ? wrongExs.map(e => {
    const t = TOPIC_MAP[e.topic];
    return `<article class="review-card">
        <div class="q-meta" style="margin-bottom:0">
          ${renderTagScope(t)}
          <span class="tag">${esc(t.name)}</span>
          ${renderOriginTag(e.origin)}
          <span class="tag">Điền đáp án</span>
        </div>
        <div style="font-weight:500">${esc(e.title)}</div>
        <div style="font-size:13px;color:var(--ink-2)">${esc(e.prompt)}</div>
        <div style="margin-top:4px">
          <button type="button" class="btn btn-secondary" data-action="open-ex-in-topic" data-topic="${e.topic}" data-id="${e.id}">Làm lại bài tập</button>
        </div>
      </article>`;
  }).join('') : '';

  main.innerHTML = `
    <div class="page-head">
      <div>
        <h1>Sổ tay sai & đánh dấu</h1>
        <p>Tập trung xem lại những câu từng trả lời sai hoặc đã đánh dấu để tránh lặp lỗi trong phòng thi.</p>
      </div>
      <div class="head-actions">
        <button type="button" class="btn btn-secondary" data-action="reset-progress">Xóa toàn bộ tiến độ</button>
      </div>
    </div>

    <div class="tab-bar">
      <button type="button" class="tab-btn ${ui.reviewTab === 'wrong' ? 'active' : ''}" data-action="review-tab" data-tab="wrong">
        Câu làm sai <span class="tab-count">${wrongQs.length + wrongExs.length}</span>
      </button>
      <button type="button" class="tab-btn ${ui.reviewTab === 'saved' ? 'active' : ''}" data-action="review-tab" data-tab="saved">
        Đã đánh dấu <span class="tab-count">${savedQs.length}</span>
      </button>
    </div>

    ${list.length || exCards ? `<div class="review-list">${list.map(q => {
      const t = TOPIC_MAP[q.topic];
      const ans = q.kind === 'multi'
        ? q.answer.map(i => q.options[i]).join(' | ')
        : q.options[q.answer];
      return `<article class="review-card">
        <div class="q-meta" style="margin-bottom:0">
          ${renderTagScope(t)}
          <span class="tag">${esc(t.name)}</span>
          ${renderOriginTag(q.origin)}
        </div>
        <div style="font-weight:500">${rich(q.prompt)}</div>
        <div style="font-size:13px;color:var(--ok)">Đáp án đúng: ${esc(ans)}</div>
        <div style="font-size:13px;color:var(--ink-2)">${rich(q.explanation)}</div>
        <div style="display:flex;gap:12px;margin-top:4px">
          <button type="button" class="btn btn-secondary" data-action="open-q-in-topic" data-topic="${q.topic}" data-qid="${q.id}">Luyện lại trong bài</button>
          <button type="button" class="btn btn-ghost" data-action="toggle-bookmark" data-qid="${q.id}">${state.bookmarks.includes(q.id) ? 'Bỏ đánh dấu' : 'Đánh dấu'}</button>
        </div>
      </article>`;
    }).join('')}${exCards}</div>` : `<div class="empty">
      <h3>${ui.reviewTab === 'wrong' ? 'Chưa có câu làm sai' : 'Chưa có câu được đánh dấu'}</h3>
      <p>${ui.reviewTab === 'wrong' ? 'Những câu trả lời sai khi luyện từng bài hoặc thi thử sẽ tự động lưu tại đây.' : 'Bấm nút Đánh dấu trên bất kỳ câu hỏi nào để lưu lại xem nhanh trước giờ thi.'}</p>
    </div>`}
  `;
}

function submitMockExam() {
  const m = state.mock;
  if (!m || m.finished) return;
  m.finished = true;
  let raw = 0;
  for (const it of m.items) {
    const sc = mockItemScore(it);
    raw += sc;
    if (it.type === 'question') {
      state.qAnswers[it.id] = { correct: sc === 1, date: Date.now() };
    } else if (EXERCISES.some(e => e.id === it.id)) {
      state.exDone[it.id] = { correct: sc >= 0.99, date: Date.now() };
    }
  }
  const score10 = ((raw / m.items.length) * 10).toFixed(2);
  state.examHistory.push({
    dateLabel: new Date().toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }),
    scopeLabel: m.scopeLabel,
    presetLabel: m.presetLabel,
    rawScore: raw.toFixed(2),
    total: m.items.length,
    score10,
  });
  save();
  render();
  showToast(`Đã chấm xong bài thi thử: ${score10} / 10`);
}

function syncMockTimer() {
  clearInterval(mockTimerInterval);
  if (state.mock && !state.mock.finished) {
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
      if (rem === 0) submitMockExam();
    }, 1000);
  }
}

function render() {
  const route = currentRoute();
  updateChrome();
  if (route.view === 'home') renderHome();
  else if (route.view === 'topic') renderTopic();
  else if (route.view === 'mock') renderMock();
  else if (route.view === 'review') renderReview();
  syncMockTimer();
}

document.addEventListener('click', e => {
  const btn = e.target.closest('[data-action], #global-scope-toggle, #theme-toggle');
  if (!btn) return;
  if (btn.id === 'theme-toggle') {
    applyTheme(currentTheme() === 'dark' ? 'light' : 'dark');
    return;
  }
  if (btn.id === 'global-scope-toggle' || btn.dataset.action === 'toggle-extended') {
    state.showExtended = !state.showExtended;
    if (!state.showExtended && !TOPIC_MAP[ui.topicId]?.core) {
      ui.topicId = 'scheduling';
      if (location.hash.startsWith('#topic/')) history.replaceState(null, '', '#topic/scheduling');
    }
    save();
    render();
    showToast(state.showExtended ? 'Đã mở rộng toàn bộ 12 bài (gồm 5 bài chỉ lý thuyết)' : 'Đã chuyển về tập trung 7 bài trọng tâm');
    return;
  }

  const action = btn.dataset.action;
  if (action === 'set-tab') {
    ui.topicTab = btn.dataset.tab;
    render();
  } else if (action === 'select-walk') {
    ui.walkIndexByTopic[ui.topicId] = Number(btn.dataset.idx) || 0;
    render();
  } else if (action === 'pick-opt') {
    const qid = btn.dataset.qid;
    const idx = Number(btn.dataset.idx);
    const q = QUESTIONS.find(x => x.id === qid);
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
    const q = QUESTIONS.find(x => x.id === qid);
    const sel = ui.qSelection[qid];
    if (!q) return;
    if (q.kind === 'multi' ? !Array.isArray(sel) || sel.length === 0 : sel === undefined || sel === null) {
      showToast('Hãy chọn ít nhất một đáp án trước khi kiểm tra');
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
      showToast('Hãy điền ít nhất một đáp án trước khi kiểm tra');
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
    render();
  } else if (action === 'toggle-ex-steps') {
    const id = btn.dataset.id;
    ui.exShowSteps[id] = !ui.exShowSteps[id];
    render();
  } else if (action === 'gen-ex') {
    const tid = btn.dataset.topic;
    const ex = generatePracticeExercise(tid, Date.now());
    ui.exGenerated[tid] = ex;
    ui.exIdByTopic[tid] = ex.id;
    render();
    showToast('Đã sinh một bài tập số liệu mới');
  } else if (action === 'mock-scope') {
    ui.mockScope = btn.dataset.val;
    render();
  } else if (action === 'mock-preset') {
    ui.mockPreset = btn.dataset.val;
    render();
  } else if (action === 'start-mock') {
    const useGen = Boolean(document.querySelector('#mock-gen-check')?.checked);
    ui.mockUseGenerated = useGen;
    const { items, minutes } = buildMockItems({ scope: ui.mockScope, preset: ui.mockPreset, useGenerated: useGen });
    const presetLabels = { paper30: 'Form thi giấy 30 mục', standard: 'Đề chuẩn 60 phút', quick: 'Đề nhanh 30 phút', 'calc-only': '7 bài tập trọng tâm' };
    state.mock = {
      scopeLabel: ui.mockScope === 'core' ? 'Chỉ 7 bài trọng tâm' : 'Toàn khóa (12 bài)',
      presetLabel: presetLabels[ui.mockPreset],
      items,
      index: 0,
      finished: false,
      expiresAt: Date.now() + minutes * 60000,
    };
    save();
    render();
  } else if (action === 'mock-pick') {
    const m = state.mock;
    if (!m || m.finished) return;
    const it = m.items[m.index];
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
  } else if (action === 'mock-jump') {
    const m = state.mock;
    const next = Number(btn.dataset.idx);
    if (m && next >= 0 && next < m.items.length) {
      m.index = next;
      save();
      render();
    }
  } else if (action === 'mock-flag') {
    const m = state.mock;
    if (!m || m.finished) return;
    m.items[m.index].flagged = !m.items[m.index].flagged;
    save();
    render();
  } else if (action === 'submit-mock') {
    if (!state.mock) return;
    const left = state.mock.items.filter(it => !mockItemAnswered(it)).length;
    if (confirm(left ? `Còn ${left} câu chưa trả lời. Nộp bài và chấm điểm?` : 'Nộp bài và chấm điểm?')) submitMockExam();
  } else if (action === 'end-mock' || action === 'cancel-mock') {
    if (action === 'cancel-mock' && !confirm('Hủy đề đang làm? Mọi câu trả lời của đề này sẽ mất.')) return;
    state.mock = null;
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
    delete ui.exShowSteps[id];
    location.hash = `#topic/${tid}`;
    render();
  } else if (action === 'reset-progress') {
    if (!confirm('Xóa toàn bộ tiến độ, câu đánh dấu, đề đang làm và lịch sử thi thử trên trình duyệt này? Không thể khôi phục.')) return;
    state = freshState();
    save();
    render();
    showToast('Đã xóa tiến độ trên trình duyệt này');
  }
});

document.addEventListener('input', e => {
  const exInput = e.target.closest('[data-ex-input]');
  if (exInput) {
    const id = exInput.dataset.exInput;
    const field = exInput.dataset.field;
    if (!ui.exValues[id]) ui.exValues[id] = {};
    ui.exValues[id][field] = exInput.value;
    return;
  }
  const mockInput = e.target.closest('[data-mock-field]');
  if (mockInput && state.mock && !state.mock.finished) {
    state.mock.items[state.mock.index].values[mockInput.dataset.mockField] = mockInput.value;
    save();
  }
});

document.addEventListener('keydown', e => {
  if (e.target.closest('input, textarea, select')) return;
  const route = currentRoute();
  if (route.view === 'topic' && ui.topicTab === 'theory') {
    const qs = topicQuestions(ui.topicId);
    const idx = ui.qIndexByTopic[ui.topicId] || 0;
    const q = qs[idx];
    if (!q) return;
    if (/^[1-7]$/.test(e.key)) {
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

window.addEventListener('hashchange', render);
applyTheme(currentTheme());
render();
