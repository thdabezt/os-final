export const DECKS = {
  intro: [['01', 132]],
  process: [['02', 45]],
  ipc: [['03', 46]],
  threads: [['04', 35]],
  scheduling: [['05', 68]],
  sync: [['06', 58]],
  deadlocks: [['07', 62]],
  'main-memory': [['08', 57]],
  'virtual-memory': [['09', 46]],
  'file-system': [['10', 40], ['11', 24]],
  'storage-system': [['12', 27]],
  'io-systems': [['13', 34]],
};
export const DECK_LOCK = { salt: 'nRDK5CGapdU/cizf1JZfvw==', rounds: 600000 };

const KEY = 'os-final-deck-key';
const SHARED_KEY = 'os-9-13-k';
const opened = new Map();
const chosen = {};
let secret = null;

const bytes = text => Uint8Array.from(atob(text), c => c.charCodeAt(0));
const importKey = raw => crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);

export const deckTab = topicId => `Slide <span class="tab-count">${DECKS[topicId].reduce((sum, [, pages]) => sum + pages, 0)}</span>`;
export const renderDeck = topicId => `<div class="deck" data-deck="${topicId}"></div>`;

async function deriveKey(password) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password.trim()), 'PBKDF2', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(DECK_LOCK.salt), iterations: DECK_LOCK.rounds }, base, 256));
}

export async function unpackDeck(sealed, key) {
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: sealed.subarray(0, 12) }, key, sealed.subarray(12));
  const headSize = new DataView(plain).getUint32(0);
  const { width, height, sizes } = JSON.parse(new TextDecoder().decode(new Uint8Array(plain, 4, headSize)));
  let at = 4 + headSize;
  return { width, height, images: sizes.map(size => new Uint8Array(plain, (at += size) - size, size)) };
}

async function openDeck(file, key) {
  if (opened.has(file)) return;
  const response = await fetch(`./decks/${file}.bin`, { cache: 'no-cache' });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const { images, ...size } = await unpackDeck(new Uint8Array(await response.arrayBuffer()), key);
  opened.set(file, { ...size, urls: images.map(data => URL.createObjectURL(new Blob([data], { type: 'image/webp' }))) });
}

async function unlockWith(raw, file) {
  const key = await importKey(raw);
  await openDeck(file, key);
  secret = key;
  try { localStorage.setItem(KEY, btoa(String.fromCharCode(...raw))); } catch {}
}

async function unlockFromStorage(file) {
  for (const name of [KEY, SHARED_KEY]) {
    let saved = null;
    try { saved = localStorage.getItem(name); } catch {}
    if (!saved) continue;
    try {
      await unlockWith(bytes(saved), file);
      return true;
    } catch (error) {
      if (error.name !== 'OperationError') throw error;
    }
  }
  return false;
}

function showLock(box, L) {
  box.innerHTML = `<form class="card deck-lock">
    <h2>${L('Slide có khóa', 'These slides are locked')}</h2>
    <p>${L('Nhập mật khẩu một lần, thiết bị này sẽ nhớ.', 'Enter the password once and this device will remember it.')}</p>
    <div class="field-box">
      <label for="deck-pass">${L('Mật khẩu', 'Password')}</label>
      <input id="deck-pass" class="field-input" type="password" autocomplete="current-password" required>
    </div>
    <button class="btn btn-primary">${L('Mở slide', 'Open the slides')}</button>
    <p class="deck-error" role="alert"></p>
  </form>`;
  const form = box.querySelector('form');
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const button = form.querySelector('button');
    const message = form.querySelector('.deck-error');
    button.disabled = true;
    message.textContent = '';
    try {
      await unlockWith(await deriveKey(form.querySelector('input').value), box.dataset.file);
      mountDeck(box, L);
    } catch (error) {
      message.textContent = error.name === 'OperationError' ? L('Sai mật khẩu', 'Wrong password') : L('Không tải được slide. Kiểm tra mạng rồi thử lại.', 'Could not load the slides. Check your connection and try again.');
      button.disabled = false;
    }
  });
}

function showSlides(box, L, parts, file) {
  const { width, height, urls } = opened.get(file);
  const tabs = parts.length < 2 ? '' : `<div class="walk-tabs">${parts.map(([id, pages], i) => `<button type="button" class="walk-tab ${id === file ? 'active' : ''}" aria-pressed="${id === file}" data-part="${id}">${L('Phần', 'Part')} ${i + 1} <span class="mono">${pages}</span></button>`).join('')}</div>`;
  box.innerHTML = `${tabs}<div class="deck-bar">
      <label for="deck-page">${L('Slide', 'Slide')}</label>
      <input id="deck-page" class="field-input" type="number" inputmode="numeric" min="1" max="${urls.length}" value="1">
      <span class="mono">/ ${urls.length}</span>
      <button type="button" class="btn btn-secondary" data-step="-1">${L('Trước', 'Previous')}</button>
      <button type="button" class="btn btn-secondary" data-step="1">${L('Sau', 'Next')}</button>
    </div>
    <div class="deck-pages">${urls.map((url, i) => `<img src="${url}" width="${width}" height="${height}" alt="Slide ${i + 1}">`).join('')}</div>`;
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
    chosen[box.dataset.deck] = button.dataset.part;
    mountDeck(box, L);
  }));
  const watcher = new IntersectionObserver(entries => {
    const seen = entries.find(entry => entry.isIntersecting);
    if (window.innerHeight + window.scrollY < document.documentElement.scrollHeight - 2) goal = 0;
    if (seen && document.activeElement !== input) input.value = goal || pages.indexOf(seen.target) + 1;
  }, { rootMargin: '-40% 0px -60% 0px' });
  pages.forEach(page => watcher.observe(page));
}

export async function mountDeck(box, L) {
  const parts = DECKS[box.dataset.deck];
  const file = chosen[box.dataset.deck] ?? parts[0][0];
  box.dataset.file = file;
  if (!opened.has(file)) {
    box.innerHTML = `<div class="empty"><h3>${L('Đang tải slide…', 'Loading the slides…')}</h3></div>`;
    try {
      if (secret) await openDeck(file, secret);
      else if (!await unlockFromStorage(file)) return box.dataset.file === file && showLock(box, L);
    } catch {
      box.innerHTML = `<div class="empty"><h3>${L('Không tải được slide. Kiểm tra mạng rồi thử lại.', 'Could not load the slides. Check your connection and try again.')}</h3>
        <button type="button" class="btn btn-secondary">${L('Thử lại', 'Try again')}</button></div>`;
      box.querySelector('button').addEventListener('click', () => mountDeck(box, L));
      return;
    }
  }
  if (box.dataset.file === file) showSlides(box, L, parts, file);
}
