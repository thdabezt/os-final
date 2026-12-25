export const DECKS = {
  intro: [['01', 132, 990]],
  process: [['02', 45, 990]],
  ipc: [['03', 46, 990]],
  threads: [['04', 35, 990]],
  scheduling: [['05', 68, 906]],
  sync: [['06', 58, 906]],
  deadlocks: [['07', 62, 990]],
  'main-memory': [['08', 57, 990]],
  'virtual-memory': [['09', 46, 960]],
  'file-system': [['10', 40, 990], ['11', 24, 990]],
  'storage-system': [['12', 27, 990]],
  'io-systems': [['13', 34, 990]],
};

const chosen = {};

export const deckTab = topicId => `Slide <span class="tab-count">${DECKS[topicId].reduce((sum, [, count]) => sum + count, 0)}</span>`;
export const renderDeck = topicId => `<div class="deck" data-deck="${topicId}"></div>`;
export const slidePath = (deck, number) => `decks/${deck}/${String(number).padStart(3, '0')}.webp`;

export function mountDeck(box, L) {
  const parts = DECKS[box.dataset.deck];
  const part = chosen[box.dataset.deck] ?? 0;
  const [deck, count, height] = parts[part];
  const tabs = parts.length < 2 ? '' : `<div class="walk-tabs">${parts.map(([, size], i) => `<button type="button" class="walk-tab ${i === part ? 'active' : ''}" aria-pressed="${i === part}" data-part="${i}">${L('Phần', 'Part')} ${i + 1} <span class="mono">${size}</span></button>`).join('')}</div>`;
  box.innerHTML = `${tabs}<div class="deck-bar">
      <label for="deck-page">Slide</label>
      <input id="deck-page" class="field-input" type="number" inputmode="numeric" min="1" max="${count}" value="1">
      <span class="mono">/ ${count}</span>
      <button type="button" class="btn btn-secondary" data-step="-1">${L('Trước', 'Previous')}</button>
      <button type="button" class="btn btn-secondary" data-step="1">${L('Sau', 'Next')}</button>
    </div>
    <div class="deck-pages">${Array.from({ length: count }, (_, i) => `<img loading="lazy" src="./${slidePath(deck, i + 1)}" width="1280" height="${height}" alt="Slide ${i + 1}">`).join('')}</div>`;
  const input = box.querySelector('#deck-page');
  const pages = [...box.querySelectorAll('.deck-pages img')];
  let goal = 0;
  const go = number => {
    if (!Number.isFinite(number)) return;
    const page = Math.min(Math.max(Math.round(number), 1), pages.length);
    input.value = goal = page;
    pages[page - 1].scrollIntoView({ block: 'start', behavior: 'instant' });
  };
  input.addEventListener('change', () => go(input.valueAsNumber));
  box.querySelectorAll('[data-step]').forEach(button => button.addEventListener('click', () => go(input.valueAsNumber + Number(button.dataset.step))));
  box.querySelectorAll('[data-part]').forEach(button => button.addEventListener('click', () => {
    chosen[box.dataset.deck] = Number(button.dataset.part);
    mountDeck(box, L);
  }));
  const watcher = new IntersectionObserver(entries => {
    const seen = entries.find(entry => entry.isIntersecting);
    if (window.innerHeight + window.scrollY < document.documentElement.scrollHeight - 2) goal = 0;
    if (seen && document.activeElement !== input) input.value = goal || pages.indexOf(seen.target) + 1;
  }, { rootMargin: '-40% 0px -60% 0px' });
  pages.forEach(page => watcher.observe(page));
}
