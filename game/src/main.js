// main.js — wires the room together: hotspots, item use, timer, hints, victory.
import { state, objective, hint, locksOpen, resetState } from './state.js';
import { drawRoom } from './room-art.js';
import { addItem, renderInventory, setSelectHandler } from './inventory.js';
import * as P from './puzzles.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('room');
let toastTimer = null;

function toast(html, ms = 4200) {
  const el = document.getElementById('toast');
  el.innerHTML = html;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}
function progress() {
  state.lastProgress = performance.now();
  refreshHud();
}
function refreshHud() {
  document.getElementById('lock-count').textContent = `${locksOpen()} / 3`;
  document.getElementById('objective-text').textContent = objective();
  document.getElementById('hint-count').textContent = state.hintsUsed ? `(${state.hintsUsed})` : '';
  document.getElementById('hint-btn').classList.remove('pulse');
}
function fmtTime(ms) {
  const s = Math.floor(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

/* ---------------- hotspots over the painted room ---------------- */
// positions are % of the 1200x620 room frame
const HOTSPOTS = [
  { id: 'safe',     label: '🔒 Wall safe — 3 dials', x: 14.2, y: 20.5, w: 11.5, h: 21 },
  { id: 'books',    label: '📚 Bookshelf',           x: 25.8, y: 15.5, w: 16.2, h: 55 },
  { id: 'clock',    label: '🕰️ Grandfather clock',  x: 44.4, y: 6,    w: 11.2, h: 63 },
  { id: 'painting', label: '🖼️ The painting',       x: 57.6, y: 13.5, w: 17.6, h: 28 },
  { id: 'door',     label: '🚪 The door — 3 locks',  x: 75.8, y: 11.5, w: 11.6, h: 60 },
  { id: 'desk',     label: '🔒 Desk drawer',         x: 16.8, y: 77.5, w: 15.5, h: 15 },
  { id: 'rug',      label: '✉ Under the rug',        x: 30.5, y: 75.5, w: 8.5,  h: 10 },
  { id: 'fern',     label: '🪴 The fern',            x: 87.5, y: 68,   w: 9.5,  h: 26 },
  { id: 'cat',      label: '🐈 The cat',             x: 58.5, y: 87,   w: 7,    h: 9 },
];

function buildHotspots() {
  const wrap = document.getElementById('hotspots');
  wrap.innerHTML = '';
  for (const h of HOTSPOTS) {
    const btn = document.createElement('button');
    btn.className = 'hotspot';
    btn.style.cssText = `left:${h.x}%;top:${h.y}%;width:${h.w}%;height:${h.h}%`;
    btn.setAttribute('aria-label', h.label);
    btn.innerHTML = `<span class="tag">${h.label}</span>`;
    btn.addEventListener('click', () => onHotspot(h.id));
    wrap.appendChild(btn);
  }
}

function useSelectedOn(id) {
  const item = state.selected;
  if (!item) return false;
  const combos = {
    'brassKey:desk': () => { if (!state.drawerOpen) P.unlockDrawer(); else toast('🔓 The drawer is already open.'); },
    'screwdriver:clock': () => {
      if (!state.clockPanelOpen) P.unscrewClock();
      else toast('🪛 The panel is already off. The socket wants a crank.');
    },
    'crank:clock': () => {
      if (!state.clockPanelOpen) { sfx.locked(); toast('🌀 The crank has nowhere to go — the clock’s panel is screwed shut.'); }
      else if (!state.clockWound) P.windClock();
      else toast('🕛 It ticks happily already.');
    },
    'ironKey:door': () => { if (!state.keyDone) P.turnIronKey(); else toast('🗝️ The iron lock is already open.'); },
  };
  const fn = combos[`${item}:${id}`];
  if (fn) { state.selected = null; renderInventory(); fn(); return true; }
  sfx.locked();
  toast('🤔 That doesn’t belong there. Try somewhere it fits.');
  return true;
}

function onHotspot(id) {
  if (!state.started || state.escaped) return;
  if (useSelectedOn(id)) return;
  sfx.click();
  switch (id) {
    case 'safe': P.openSafe(); break;
    case 'books': P.openBookshelf(); break;
    case 'clock': P.openClock(); break;
    case 'painting': P.openPainting(); break;
    case 'door': P.openDoor(); break;
    case 'desk': P.openDrawer(); break;
    case 'rug':
      if (!state.rugNoteTaken) {
        state.rugNoteTaken = true;
        addItem('rugNote');
        sfx.paper();
        toast('✉️ A note under the rug: <b>“First, feed the plant.”</b> Click it in your inventory to read.');
        progress();
      } else toast('🧶 Just rug, and the cat’s opinion of you.');
      break;
    case 'fern':
      if (!state.brassKeyTaken) {
        state.brassKeyTaken = true;
        addItem('brassKey');
        sfx.pickup();
        toast('🔑 Buried in the fern’s soil: a <b>brass key</b>! The desk drawer is padlocked…');
        progress();
      } else toast('🪴 The fern has given up its secret. It looks pleased with itself.');
      break;
    case 'cat':
      sfx.click();
      toast('🐈 The cat opens one eye, judges your escape attempt, and goes back to sleep.');
      break;
  }
  refreshHud();
}

/* ---------------- victory ---------------- */
function escape() {
  state.escaped = true;
  const elapsed = performance.now() - state.startTime;
  sfx.escape();
  const minutes = elapsed / 60000;
  const stars = minutes < 6 && state.hintsUsed <= 1 ? 3 : minutes < 12 && state.hintsUsed <= 4 ? 2 : 1;
  P.openModal('🌅 You are out!', `
    <div class="stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
    <div class="modal-text" style="text-align:center">
      Dawn, birdsong, and the clock ticking behind you. The room kept every answer
      in plain sight — the stopped clock, the four moons, the year behind the painting —
      and you read it like a book. (The cat stays. It owns the place.)</div>
    <div class="victory-stats">
      <div class="hud-chip"><span class="hud-label">ESCAPE TIME</span><span>${fmtTime(elapsed)}</span></div>
      <div class="hud-chip"><span class="hud-label">HINTS USED</span><span>${state.hintsUsed}</span></div>
      <div class="hud-chip"><span class="hud-label">LOCKS OPENED</span><span>3 / 3</span></div>
    </div>
    <div style="text-align:center"><button class="big-btn" id="again-btn">↺ Play again</button></div>`);
  document.getElementById('again-btn').addEventListener('click', restart);
  refreshHud();
}

function restart() {
  resetState();
  P.closeModal();
  renderInventory();
  refreshHud();
  toast('🕰️ The room resets. The clock stops at 9:35. The cat does not move.');
}

/* ---------------- screenshot states (?shot=cover|keypad|safe|escape) ---------------- */
function applyShot(name) {
  document.getElementById('intro').hidden = true;
  resetState();
  state.startTime = performance.now() - 4 * 60 * 1000 - 37000;
  const give = (id, flag) => { state[flag] = true; addItem(id); };
  if (name === 'cover' || name === 'keypad' || name === 'safe' || name === 'escape') {
    give('rugNote', 'rugNoteTaken');
    give('brassKey', 'brassKeyTaken');
    state.drawerOpen = true;
    give('screwdriver', 'screwdriverTaken');
    give('bookNote', 'bookNoteTaken');
    state.booksSolved = true;
    give('dialCard', 'dialCardTaken');
  }
  if (name === 'cover') {
    state.dials = [9, 7, 0];
    toast('🗂️ Dial card: <b>hour · minute numeral · moons in the painting</b>', 60000);
  }
  if (name === 'safe') {
    state.dials = [9, 7, 0];
    P.openSafe();
  }
  if (name === 'keypad' || name === 'escape') {
    state.safeOpen = true;
    give('ironKey', 'ironKeyTaken');
    give('crank', 'crankTaken');
    state.clockPanelOpen = true;
    state.clockWound = true;
    state.paintingFallen = true;
    state.keyDone = true;
  }
  if (name === 'keypad') P.openKeypad('798');
  if (name === 'escape') {
    state.keypadDone = true;
    state.boltDone = true;
    escape();
  }
  renderInventory();
  refreshHud();
}

/* ---------------- boot ---------------- */
P.initPuzzles({ toast, progress, refresh: refreshHud, escape });
buildHotspots();
renderInventory();
refreshHud();
setSelectHandler((id, readable) => {
  if (readable) P.readClue(id);
  else if (id) toast(`🎒 Holding the <b>${id === 'brassKey' ? 'brass key' : 'item'}</b> — click where to use it.`, 2600);
});

document.getElementById('start-btn').addEventListener('click', () => {
  document.getElementById('intro').hidden = true;
  resetState();
  renderInventory();
  refreshHud();
  sfx.unlock();
  toast('🕰️ You wake on the rug. Three locks on the door — and a curled rug corner…', 5200);
});
document.getElementById('modal-close').addEventListener('click', P.closeModal);
document.getElementById('modal-backdrop').addEventListener('click', (e) => {
  if (e.target.id === 'modal-backdrop') P.closeModal();
});
document.getElementById('hint-btn').addEventListener('click', () => {
  if (!state.started || state.escaped) return;
  state.hintsUsed++;
  state.lastProgress = performance.now();
  sfx.click();
  toast(`💡 ${hint()}`, 7000);
  refreshHud();
});
document.getElementById('sound-btn').addEventListener('click', (e) => {
  state.soundOn = !state.soundOn;
  e.currentTarget.textContent = state.soundOn ? '🔊 Sound' : '🔇 Muted';
  if (state.soundOn) sfx.click();
});
document.getElementById('restart-btn').addEventListener('click', () => {
  if (state.started) restart();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { P.closeModal(); return; }
  const title = document.getElementById('modal-title').textContent;
  if (P.modalOpen() && title.includes('keypad')) {
    if (/^[0-9]$/.test(e.key)) P.pressKeypad(e.key);
    else if (e.key === 'Enter') P.pressKeypad('E');
    else if (e.key === 'Backspace') P.pressKeypad('C');
    return;
  }
  if (!state.started) return;
  if (e.key === 'h' || e.key === 'H') document.getElementById('hint-btn').click();
  if (e.key === 'm' || e.key === 'M') document.getElementById('sound-btn').click();
});

const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShot(shot);

let lastTickSecond = -1;
function frame(t) {
  drawRoom(canvas, t);
  if (state.started && !state.escaped) {
    const elapsed = performance.now() - state.startTime;
    document.getElementById('timer').textContent = fmtTime(elapsed);
    // a hint only once the room has stalled: pulse after 75 quiet seconds
    if (performance.now() - state.lastProgress > 75000) {
      document.getElementById('hint-btn').classList.add('pulse');
    }
    // the wound clock ticks once a second
    const sec = Math.floor(elapsed / 1000);
    if (state.clockWound && sec !== lastTickSecond) { lastTickSecond = sec; sfx.tick(); }
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
