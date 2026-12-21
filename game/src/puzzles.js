// puzzles.js — close-up panels for every lock and clue: drawer padlock, the
// book-order shelf, the three-dial safe, the door keypad, clock, painting, door.
import { state, SAFE_CODE, KEYPAD_CODE, BOOK_ORDER, locksOpen } from './state.js';
import { BOOK_COLORS } from './room-art.js';
import { addItem, hasItem } from './inventory.js';
import { sfx } from './audio.js';

let hooks = { toast: () => {}, progress: () => {}, refresh: () => {} };
export function initPuzzles(h) { hooks = h; }

const backdrop = () => document.getElementById('modal-backdrop');
export function openModal(title, html) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = html;
  backdrop().hidden = false;
}
export function closeModal() { backdrop().hidden = true; }
export function modalOpen() { return !backdrop().hidden; }

function takeButton(id, label, flag, message) {
  return `<button class="big-btn" data-take="${id}" data-flag="${flag}" data-msg="${message}">${label}</button>`;
}
function wireTakeButtons(root) {
  root.querySelectorAll('[data-take]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state[btn.dataset.flag] = true;
      addItem(btn.dataset.take);
      sfx.pickup();
      hooks.toast(btn.dataset.msg);
      hooks.progress();
      closeModal();
    });
  });
}

/* ---------------- readable clues ---------------- */
export function readClue(id) {
  sfx.paper();
  if (id === 'rugNote') {
    openModal('✉️ The rug note', `<div class="modal-text">
      A scrap in a careful hand, hidden under the rug's curled corner:
      <span class="clue">“Whoever wakes here: the door has three locks and the room keeps
      every answer in plain sight. <b>First, feed the plant.</b> — E.V.”</span>
      Feed the plant… or dig where it feeds.</div>`);
  } else if (id === 'bookNote') {
    openModal('📄 The drawer note', `<div class="modal-text">
      Folded under the screwdriver:
      <span class="clue">“The shelf remembers the order of rain:
      <b>blue, then green, then red, then gold.</b>
      Pull them so, and the shelf gives up what it hides.”</span></div>`);
  } else if (id === 'dialCard') {
    openModal('🗂️ The dial card', `<div class="modal-text">
      A brass-edged card from behind the books:
      <span class="clue">“For the safe, three numbers the room already shows you:
      <b>the hour the clock stopped</b>, <b>the numeral its minute hand points at</b>,
      and <b>the moons in the painting</b>.”</span>
      Clock, painting, safe — all in plain sight.</div>`);
  }
}

/* ---------------- desk drawer ---------------- */
export function openDrawer() {
  if (!state.drawerOpen) {
    openModal('🔒 The desk drawer', `<div class="modal-text">
      A heavy drawer with a <b>brass padlock</b> through its hasp. Something rattles inside
      when you shake it — tools, maybe. The lock wants a <b>brass key</b>.</div>
      ${hasItem('brassKey')
        ? '<button class="big-btn" id="drawer-unlock">🔑 Unlock with the brass key</button>'
        : '<p class="modal-text"><i>You have nothing that fits this lock yet.</i></p>'}`);
    const btn = document.getElementById('drawer-unlock');
    if (btn) btn.addEventListener('click', unlockDrawer);
    return;
  }
  const loot = [];
  if (!state.screwdriverTaken) loot.push(takeButton('screwdriver', '🪛 Take the screwdriver', 'screwdriverTaken',
    '🪛 <b>Screwdriver</b> taken. The clock’s panel is held by screws…'));
  if (!state.bookNoteTaken) loot.push(takeButton('bookNote', '📄 Take the note', 'bookNoteTaken',
    '📄 Note taken — “the order of rain”. Click it in your inventory to read.'));
  openModal('🔓 The open drawer', `<div class="modal-text">
    Inside: a <b>screwdriver</b>, a folded <b>note</b>, and the smell of machine oil.</div>
    ${loot.length ? loot.join('') : '<p class="modal-text"><i>Empty now, but for dust.</i></p>'}`);
  wireTakeButtons(document.getElementById('modal-body'));
}
export function unlockDrawer() {
  state.drawerOpen = true;
  sfx.unlock();
  hooks.toast('🔓 The padlock springs open. Inside: a <b>screwdriver</b> and a <b>note</b>.');
  hooks.progress();
  openDrawer();
}

/* ---------------- bookshelf ---------------- */
export function openBookshelf() {
  const seq = state.booksPulled.map((i) => `<span style="color:${BOOK_COLORS[i][0]}">●</span>`).join('');
  openModal('📚 The bookshelf', `<div class="modal-text">
    Eight named volumes. ${state.booksSolved
      ? 'The compartment behind them stands open.'
      : 'Four of them feel loose, as if they were made to be <b>pulled</b>.'}</div>
    <div class="book-row">${BOOK_COLORS.map(([col, name], i) =>
      `<button class="book ${state.booksPulled.includes(i) ? 'pulled' : ''}" data-book="${i}"
        style="background:${col};height:${118 - (i % 3) * 10}px" title="${name}">${name}</button>`).join('')}
    </div>
    <div class="book-seq">${seq || '<span style="font-size:14px;letter-spacing:0;color:#c9b995">pull the loose books in order…</span>'}</div>
    ${state.booksSolved && !state.dialCardTaken
      ? takeButton('dialCard', '🗂️ Take the dial card', 'dialCardTaken',
          '🗂️ <b>Dial card</b> taken — hour, numeral, moons. Read it in your inventory.')
      : ''}`);
  const body = document.getElementById('modal-body');
  wireTakeButtons(body);
  body.querySelectorAll('[data-book]').forEach((btn) => {
    btn.addEventListener('click', () => pullBook(Number(btn.dataset.book)));
  });
}
function pullBook(i) {
  if (state.booksSolved) { sfx.bookPull(); return; }
  sfx.bookPull();
  state.booksPulled.push(i);
  const step = state.booksPulled.length - 1;
  if (BOOK_ORDER[step] !== i) {
    state.booksPulled = [];
    sfx.locked();
    hooks.toast('📚 A dull <i>thunk</i> — wrong order. The books slide back. Think “order of rain”.');
    openBookshelf();
    return;
  }
  if (state.booksPulled.length === BOOK_ORDER.length) {
    state.booksSolved = true;
    sfx.clunk();
    hooks.toast('📚 <b>Click.</b> A compartment slides open behind the books — a <b>dial card</b> inside!');
    hooks.progress();
  }
  openBookshelf();
}

/* ---------------- wall safe: three dials ---------------- */
export function openSafe() {
  if (state.safeOpen) {
    const loot = [];
    if (!state.ironKeyTaken) loot.push(takeButton('ironKey', '🗝️ Take the iron door key', 'ironKeyTaken',
      '🗝️ <b>Iron door key</b> taken — one of the door’s three locks.'));
    if (!state.crankTaken) loot.push(takeButton('crank', '🌀 Take the winding crank', 'crankTaken',
      '🌀 <b>Winding crank</b> taken. The stopped clock is waiting for it.'));
    openModal('🔓 The open safe', `<div class="modal-text">
      Velvet-lined and smug: an <b>iron key</b> and a <b>winding crank</b>, side by side.</div>
      ${loot.length ? loot.join('') : '<p class="modal-text"><i>Empty. It has given up everything.</i></p>'}`);
    wireTakeButtons(document.getElementById('modal-body'));
    return;
  }
  openModal('🔒 The wall safe — three dials', `<div class="modal-text">
    Three brass dials, each 0–9. Click a dial to turn it.
    ${hasItem('dialCard')
      ? 'Your card says: <b>the hour the clock stopped</b>, <b>the numeral its minute hand points at</b>, <b>the moons in the painting</b>.'
      : 'No keyhole, no handle — only a combination the room must be hiding somewhere.'}</div>
    <div class="dial-row">${state.dials.map((d, i) => `
      <div class="dial-unit">
        <div class="dial" data-dial="${i}" role="button" tabindex="0" title="Turn dial ${i + 1}"
             style="transform:rotate(${d * 36}deg)"></div>
        <div class="dial-digit">${d}</div>
        <div class="dial-hint">dial ${i + 1} · click</div>
      </div>`).join('')}
    </div>
    <div style="text-align:center"><button class="big-btn" id="safe-try">Try the combination</button></div>`);
  const body = document.getElementById('modal-body');
  body.querySelectorAll('[data-dial]').forEach((dial) => {
    const turn = () => {
      const i = Number(dial.dataset.dial);
      state.dials[i] = (state.dials[i] + 1) % 10;
      sfx.dialTurn();
      openSafe();
    };
    dial.addEventListener('click', turn);
    dial.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); turn(); } });
  });
  document.getElementById('safe-try').addEventListener('click', trySafe);
}
function trySafe() {
  if (state.dials.every((d, i) => d === SAFE_CODE[i])) {
    state.safeOpen = true;
    sfx.unlock(); setTimeout(() => sfx.clunk(), 180);
    hooks.toast('🔓 <b>9 – 7 – 4.</b> The safe sighs open: an <b>iron key</b> and a <b>winding crank</b>!');
    hooks.progress();
    openSafe();
  } else {
    sfx.locked();
    hooks.toast('🔒 The dials spin back. Not that combination — the room shows the numbers somewhere.');
  }
}

/* ---------------- grandfather clock ---------------- */
export function openClock() {
  if (state.clockWound) {
    openModal('🕛 The grandfather clock', `<div class="modal-text">
      Ticking again, hands at twelve, pendulum swinging like a heartbeat.
      Whatever it was guarding, it has let go.</div>`);
    return;
  }
  if (!state.clockPanelOpen) {
    openModal('🕰️ The grandfather clock', `<div class="modal-text">
      Stopped at <b>9:35</b> — hour hand near the <b>9</b>, minute hand on the <b>7</b>.
      The glass trunk’s panel is held by four screws, and through the glass you can see
      an empty <b>winding socket</b> with nothing to turn it.</div>
      ${hasItem('screwdriver')
        ? '<button class="big-btn" id="clock-unscrew">🪛 Unscrew the panel</button>'
        : '<p class="modal-text"><i>You need a screwdriver for this panel.</i></p>'}`);
    const btn = document.getElementById('clock-unscrew');
    if (btn) btn.addEventListener('click', unscrewClock);
    return;
  }
  openModal('🕰️ The open clock', `<div class="modal-text">
    Panel off. Gears, dust, and the square <b>winding socket</b>, waiting for a crank.
    The hands still say <b>9:35</b>.</div>
    ${hasItem('crank')
      ? '<button class="big-btn" id="clock-wind">🌀 Fit the crank and wind</button>'
      : '<p class="modal-text"><i>Nothing here fits the socket. A crank must be locked away somewhere.</i></p>'}`);
  const btn = document.getElementById('clock-wind');
  if (btn) btn.addEventListener('click', windClock);
}
export function unscrewClock() {
  state.clockPanelOpen = true;
  sfx.screw();
  hooks.toast('🪛 Four screws out. The clock’s <b>winding socket</b> is bare — it wants a crank.');
  hooks.progress();
  openClock();
}
export function windClock() {
  state.clockWound = true;
  sfx.crank();
  setTimeout(() => sfx.chime(), 850);
  setTimeout(() => {
    state.paintingFallen = true;
    sfx.fall();
    hooks.toast('🔔 The clock <b>chimes twelve</b> — and the painting crashes down! Something is carved behind it…');
    hooks.progress();
    hooks.refresh();
  }, 2600);
  hooks.toast('🌀 The crank turns, gears catch, the pendulum swings…');
  hooks.progress();
  closeModal();
}

/* ---------------- painting ---------------- */
export function openPainting() {
  if (state.paintingFallen) {
    openModal('🖼️ Behind the painting', `<div class="modal-text">
      The fall revealed what the painting hid for a century: <b>1897</b>, carved deep
      into the plaster, and beneath it, scratched small:
      <span class="clue">“The door remembers the year <b>backwards</b>.”</span>
      The keypad, then. Four digits, reversed.</div>`);
    return;
  }
  openModal('🖼️ “Four Moons over the Vale”', `<div class="modal-text">
    A night valley under <b>four crescent moons</b> in a row — impossible, and clearly
    deliberate. One cottage window lit. Signed in the corner:
    <i>“— E. Vane, <b>1897</b>”</i>. The frame is heavier than it looks, and it hangs
    slightly crooked, as if something behind it wanted out.</div>`);
}

/* ---------------- the door: keypad + iron lock + bolt ---------------- */
let keypadEntry = '';
export function openKeypad(prefill = '') {
  keypadEntry = prefill;
  const display = (keypadEntry + '····').slice(0, 4).split('').join(' ');
  openModal('🔢 The door keypad', `<div class="modal-text" style="text-align:center">
    ${state.keypadDone
      ? 'The display glows green. This lock is done.'
      : 'Four digits. The room knows them — do you? <i>(number keys work too)</i>'}</div>
    <div class="keypad-shell" id="keypad-shell">
      <div class="keypad-display">${state.keypadDone ? 'OPEN' : display}</div>
      <div class="keypad-grid">
        ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button class="keypad-key" data-key="${n}">${n}</button>`).join('')}
        <button class="keypad-key wide" data-key="C">CLEAR</button>
        <button class="keypad-key" data-key="0">0</button>
        <button class="keypad-key wide" data-key="E">ENTER ↵</button>
      </div>
    </div>`);
  document.querySelectorAll('[data-key]').forEach((btn) => {
    btn.addEventListener('click', () => pressKeypad(btn.dataset.key));
  });
}
export function pressKeypad(key) {
  if (state.keypadDone) return;
  if (key === 'C') { keypadEntry = ''; sfx.click(); }
  else if (key === 'E') { submitKeypad(); return; }
  else if (/^[0-9]$/.test(key) && keypadEntry.length < 4) {
    keypadEntry += key;
    sfx.keypadKey();
    if (keypadEntry.length === 4) { openKeypad(keypadEntry); setTimeout(submitKeypad, 260); return; }
  }
  openKeypad(keypadEntry);
}
function submitKeypad() {
  if (keypadEntry === KEYPAD_CODE) {
    state.keypadDone = true;
    keypadEntry = '';
    sfx.keypadOk();
    hooks.toast(`🔢 <b>7-9-8-1.</b> Green light — the <b>keypad lock</b> releases! (${locksOpen()} of 3 locks open)`);
    hooks.progress();
    openKeypad();
    hooks.refresh();
  } else {
    sfx.keypadNo();
    const shell = document.getElementById('keypad-shell');
    if (shell) shell.classList.add('shake');
    hooks.toast('🔢 <b>Buzz.</b> Wrong code. A year, backwards…');
    keypadEntry = '';
    setTimeout(() => openKeypad(), 450);
  }
}

export function openDoor() {
  if (locksOpen() === 3) { hooks.escape(); return; }
  const row = (icon, name, sub, open, action) => `
    <div class="lock-row ${open ? 'open' : ''}">
      <span class="lock-ico">${icon}</span>
      <span class="lock-name">${name}<small>${sub}</small></span>
      ${action}
      <span class="lock-state">${open ? '✓ OPEN' : 'LOCKED'}</span>
    </div>`;
  openModal('🚪 The door — three locks', `<div class="modal-text">
    Oak, iron-bound, and smug about it. All three locks must open.</div>
    <div class="lock-list">
      ${row('🔢', 'Keypad lock', 'Four digits the room remembers', state.keypadDone,
        state.keypadDone ? '' : '<button class="big-btn" id="door-keypad">Use keypad</button>')}
      ${row('🗝️', 'Iron lock', 'A heavy keyhole; the key is somewhere in this room', state.keyDone,
        state.keyDone ? '' : (hasItem('ironKey')
          ? '<button class="big-btn" id="door-key">Turn the iron key</button>'
          : '<span class="dial-hint">no key yet</span>'))}
      ${row('🔩', 'Sliding bolt', state.keyDone && state.keypadDone
          ? 'It moves freely now' : 'It will not budge while the other locks hold', state.boltDone,
        state.boltDone ? '' : '<button class="big-btn" id="door-bolt">Slide the bolt</button>')}
    </div>`);
  const kp = document.getElementById('door-keypad');
  if (kp) kp.addEventListener('click', () => openKeypad());
  const ky = document.getElementById('door-key');
  if (ky) ky.addEventListener('click', turnIronKey);
  const bt = document.getElementById('door-bolt');
  if (bt) bt.addEventListener('click', slideBolt);
}
export function turnIronKey() {
  state.keyDone = true;
  sfx.unlock(); setTimeout(() => sfx.clunk(), 200);
  hooks.toast(`🗝️ The iron key turns with a deep <i>clunk</i> — <b>iron lock open!</b> (${locksOpen()} of 3)`);
  hooks.progress();
  openDoor();
  hooks.refresh();
}
export function slideBolt() {
  if (!(state.keyDone && state.keypadDone)) {
    sfx.locked();
    hooks.toast('🔩 The bolt strains but the other locks hold the door fast. Keypad and iron key first.');
    return;
  }
  state.boltDone = true;
  sfx.bolt();
  hooks.toast('🔩 The bolt slides home — <b>all three locks open!</b> Click the door and walk out!');
  hooks.progress();
  closeModal();
  hooks.refresh();
}
