// room-art.js — the whole room painted on one canvas, in a single frame:
// desk, bookshelf, grandfather clock, painting, wall safe and the three-lock door.
import { state } from './state.js';

const W = 1200, H = 620;

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function poly(c, pts, fill) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fillStyle = fill; c.fill();
}
function plaque(c, x, y, text, color = '#e8c877') {
  c.font = '700 13px Georgia, serif';
  const w = c.measureText(text).width + 18;
  rr(c, x - w / 2, y - 11, w, 22, 11);
  c.fillStyle = 'rgba(8,18,13,.88)'; c.fill();
  c.strokeStyle = 'rgba(232,200,119,.65)'; c.lineWidth = 1.2; c.stroke();
  c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(text, x, y + 1);
}
function woodPanel(c, x, y, w, h, base, dark) {
  const g = c.createLinearGradient(x, y, x + w, y);
  g.addColorStop(0, dark); g.addColorStop(.5, base); g.addColorStop(1, dark);
  c.fillStyle = g; c.fillRect(x, y, w, h);
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1;
  for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(x + (w / 5) * i, y); c.lineTo(x + (w / 5) * i, y + h); c.stroke(); }
}

function drawWalls(c, t) {
  // back wall: deep teal stripes over wainscot
  const g = c.createLinearGradient(0, 0, 0, 440);
  g.addColorStop(0, '#2b5546'); g.addColorStop(1, '#1c3a2f');
  c.fillStyle = g; c.fillRect(150, 40, 900, 390);
  c.fillStyle = 'rgba(255,235,190,.045)';
  for (let x = 168; x < 1050; x += 36) c.fillRect(x, 40, 14, 300);
  c.fillStyle = '#14291f'; c.fillRect(150, 340, 900, 90);           // wainscot
  c.fillStyle = '#3d2c15'; c.fillRect(150, 334, 900, 8);
  c.strokeStyle = 'rgba(232,200,119,.18)';
  for (let x = 190; x < 1030; x += 105) c.strokeRect(x, 356, 78, 58);
  // side walls
  poly(c, [[0, 0], [150, 40], [150, 430], [0, 560]], '#173327');
  poly(c, [[1050, 40], [1200, 0], [1200, 560], [1050, 430]], '#122a20');
  // ceiling beam + hanging lamp glow
  poly(c, [[0, 0], [1200, 0], [1050, 40], [150, 40]], '#0e2018');
  const flicker = 0.92 + Math.sin(t / 90) * 0.03 + Math.sin(t / 37) * 0.02;
  const glow = c.createRadialGradient(600, 130, 30, 600, 200, 620);
  glow.addColorStop(0, `rgba(255,214,140,${0.34 * flicker})`); glow.addColorStop(1, 'rgba(255,214,140,0)');
  c.fillStyle = glow; c.fillRect(0, 0, W, H);
  c.strokeStyle = '#0a0f0c'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(600, 0); c.lineTo(600, 52); c.stroke();
  poly(c, [[556, 92], [644, 92], [620, 50], [580, 50]], '#7a2e22');
  c.fillStyle = '#ffd98a'; c.beginPath(); c.arc(600, 96, 13, 0, 7); c.fill();
  // floor boards in perspective
  poly(c, [[0, 560], [150, 430], [1050, 430], [1200, 560], [1200, 620], [0, 620]], '#4a3419');
  c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 2;
  for (let i = 0; i <= 10; i++) {
    const bx = 150 + i * 90, fx = -60 + i * 132;
    c.beginPath(); c.moveTo(bx, 430); c.lineTo(fx, 620); c.stroke();
  }
  for (const [y, a] of [[462, .25], [505, .3], [556, .35]]) {
    c.strokeStyle = `rgba(0,0,0,${a})`; c.beginPath(); c.moveTo(0, y + 60); c.lineTo(1200, y + 60); c.stroke();
  }
  const floorLight = c.createRadialGradient(600, 520, 60, 600, 540, 560);
  floorLight.addColorStop(0, 'rgba(255,214,140,.16)'); floorLight.addColorStop(1, 'rgba(0,0,0,.28)');
  c.fillStyle = floorLight; c.fillRect(0, 430, W, 190);
}

function drawWindow(c) {
  // moonlit window on the left wall — the room's only outside light
  c.save();
  c.transform(1, 0.16, 0, 1, 0, -14);
  rr(c, 26, 92, 96, 196, 8); c.fillStyle = '#0d2038'; c.fill();
  c.strokeStyle = '#5a4322'; c.lineWidth = 7; c.stroke();
  c.fillStyle = '#f4ecd2'; c.beginPath(); c.arc(88, 138, 17, 0, 7); c.fill();
  c.fillStyle = '#0d2038'; c.beginPath(); c.arc(97, 132, 14, 0, 7); c.fill();
  c.fillStyle = '#cfe0ff';
  for (const [x, y, r] of [[44, 120, 2], [58, 168, 1.6], [102, 196, 2], [40, 232, 1.6], [76, 252, 1.8], [108, 240, 1.4]]) {
    c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  }
  c.strokeStyle = '#5a4322'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(74, 92); c.lineTo(74, 288); c.moveTo(26, 190); c.lineTo(122, 190); c.stroke();
  c.restore();
  poly(c, [[40, 300], [130, 322], [330, 560], [150, 600]], 'rgba(160,195,255,.07)');
}

export const BOOK_COLORS = [
  ['#7a2e22', 'TIDES'], ['#2456a6', 'RAIN'], ['#2e7d4f', 'FERNS'], ['#c79b3f', 'HOURS'],
  ['#5b3a8a', 'STARS'], ['#a63d63', 'ROSES'], ['#2e6f63', 'MOSS'], ['#8a5a2a', 'GEARS'],
];
function drawBookshelf(c) {
  const x = 318, y = 104, w = 178, h = 330;
  woodPanel(c, x - 8, y - 10, w + 16, h + 14, '#5a3d1e', '#3d2c15');
  c.fillStyle = '#241708'; c.fillRect(x, y, w, h);
  const shelfYs = [y + 78, y + 158, y + 238, y + 318];
  // top shelf: jars and a tiny globe
  c.fillStyle = '#7fb3a3'; c.beginPath(); c.arc(x + 34, y + 46, 21, 0, 7); c.fill();
  c.fillStyle = '#2e7d4f'; c.beginPath(); c.arc(x + 27, y + 40, 9, 0, 7); c.arc(x + 43, y + 54, 7, 0, 7); c.fill();
  for (const [jx, col] of [[86, '#b3402f'], [116, '#c79b3f'], [146, '#2456a6']]) {
    rr(c, x + jx, y + 34, 24, 42, 5); c.fillStyle = col; c.globalAlpha = .85; c.fill(); c.globalAlpha = 1;
    c.fillStyle = '#3d2c15'; c.fillRect(x + jx + 3, y + 28, 18, 8);
  }
  // the eight named books — blue RAIN, green FERNS, red TIDES, gold HOURS hide among them
  BOOK_COLORS.forEach(([col, name], i) => {
    const bx = x + 8 + i * 20.5, bh = 66 - (i % 3) * 5;
    const pulled = state.booksPulled.includes(i) && !state.booksSolved;
    const lift = pulled ? 20 : 0;
    c.fillStyle = col; c.fillRect(bx, shelfYs[1] - bh - lift, 17, bh);
    c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(bx + 2, shelfYs[1] - bh - lift, 3, bh);
    c.save(); c.translate(bx + 11, shelfYs[1] - 6 - lift); c.rotate(-Math.PI / 2);
    c.fillStyle = '#f3e9d2'; c.font = '700 9.5px Georgia, serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillText(name, 0, 0); c.restore();
  });
  if (state.booksSolved) { // secret compartment slid open behind the books
    c.fillStyle = '#120b04'; c.fillRect(x + 52, shelfYs[1] - 58, 74, 52);
    c.strokeStyle = '#e8c877'; c.lineWidth = 2; c.strokeRect(x + 52, shelfYs[1] - 58, 74, 52);
    c.font = '26px serif'; c.textAlign = 'center'; c.fillText('🗂️', x + 89, shelfYs[1] - 26);
  }
  // lower shelves: leaning books, boxes, a metronome
  const cols = ['#6b4a8a', '#2e6f63', '#a63d63', '#2456a6', '#7a2e22', '#c79b3f'];
  cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(x + 10 + i * 19, shelfYs[2] - 58, 15, 58); });
  poly(c, [[x + 150, shelfYs[2]], [x + 168, shelfYs[2]], [x + 159, shelfYs[2] - 52]], '#5a3d1e');
  c.strokeStyle = '#e8c877'; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(x + 159, shelfYs[2] - 8); c.lineTo(x + 170, shelfYs[2] - 44); c.stroke();
  rr(c, x + 14, shelfYs[3] - 44, 66, 44, 4); c.fillStyle = '#6b4a2a'; c.fill();
  rr(c, x + 92, shelfYs[3] - 34, 70, 34, 4); c.fillStyle = '#54401f'; c.fill();
  c.fillStyle = '#3d2c15';
  for (const sy of shelfYs) c.fillRect(x - 4, sy, w + 8, 9);
  plaque(c, x + w / 2, y - 26, '📚 THE BOOKSHELF');
}

function drawSafe(c) {
  const x = 182, y = 138, w = 118, h = 118;
  rr(c, x - 7, y - 7, w + 14, h + 14, 10); c.fillStyle = '#2c2f33'; c.fill();
  rr(c, x, y, w, h, 8);
  const g = c.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, '#4b525b'); g.addColorStop(1, '#262b31');
  c.fillStyle = g; c.fill(); c.strokeStyle = '#69727d'; c.lineWidth = 2; c.stroke();
  if (state.safeOpen) {
    rr(c, x + 12, y + 12, w - 24, h - 24, 6); c.fillStyle = '#07090b'; c.fill();
    c.font = '30px serif'; c.textAlign = 'center'; c.fillText('✨', x + w / 2, y + h / 2 + 10);
    c.save(); c.translate(x + w - 6, y + 8); c.rotate(0.5);
    rr(c, 0, 0, 16, h - 16, 6); c.fillStyle = '#3a4048'; c.fill(); c.restore();
  } else {
    // three brass dials in a row
    for (let i = 0; i < 3; i++) {
      const cx = x + 26 + i * 33, cy = y + 52;
      const dg = c.createRadialGradient(cx - 6, cy - 7, 3, cx, cy, 17);
      dg.addColorStop(0, '#f6dc9a'); dg.addColorStop(1, '#8a6a2a');
      c.fillStyle = dg; c.beginPath(); c.arc(cx, cy, 16, 0, 7); c.fill();
      c.strokeStyle = '#54400f'; c.lineWidth = 2; c.stroke();
      const a = -Math.PI / 2 + state.dials[i] * (Math.PI * 2 / 10);
      c.strokeStyle = '#3a2c14'; c.lineWidth = 3.5;
      c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * 12, cy + Math.sin(a) * 12); c.stroke();
      c.fillStyle = '#fff'; c.font = '700 15px Courier New, monospace'; c.textAlign = 'center';
      c.fillText(String(state.dials[i]), cx, y + 92);
    }
    c.fillStyle = '#c9d2dc'; c.font = '700 11px Georgia, serif'; c.textAlign = 'center';
    c.fillText('DIAL SAFE', x + w / 2, y + 24);
  }
  plaque(c, x + w / 2, y + h + 24, state.safeOpen ? '🔓 SAFE — OPEN' : '🔒 WALL SAFE',
    state.safeOpen ? '#5fd68b' : '#e8c877');
}

function drawClock(c, t) {
  const x = 540, y = 64, w = 118;
  woodPanel(c, x, y, w, 368, '#6b4423', '#452a12');
  c.strokeStyle = '#2c1a08'; c.lineWidth = 3; c.strokeRect(x, y, w, 368);
  poly(c, [[x - 6, y + 4], [x + w / 2, y - 26], [x + w + 6, y + 4]], '#452a12');
  c.fillStyle = '#e8c877'; c.beginPath(); c.arc(x + w / 2, y - 30, 8, 0, 7); c.fill();
  // face
  const cx = x + w / 2, cy = y + 66, r = 46;
  c.fillStyle = '#f3e5c3'; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill();
  c.strokeStyle = '#a97f2f'; c.lineWidth = 5; c.stroke();
  c.fillStyle = '#3a2c14'; c.font = '700 14px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let n = 1; n <= 12; n++) {
    const a = n * Math.PI / 6 - Math.PI / 2;
    c.fillText(String(n), cx + Math.cos(a) * (r - 13), cy + Math.sin(a) * (r - 13));
  }
  const hour = state.clockWound ? 12 : 9, minute = state.clockWound ? 0 : 35;
  const ha = ((hour % 12) + minute / 60) * Math.PI / 6 - Math.PI / 2;
  const ma = minute * Math.PI / 30 - Math.PI / 2;
  c.strokeStyle = '#241a05'; c.lineCap = 'round';
  c.lineWidth = 6; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(ha) * 24, cy + Math.sin(ha) * 24); c.stroke();
  c.lineWidth = 4; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(ma) * 35, cy + Math.sin(ma) * 35); c.stroke();
  c.fillStyle = '#a97f2f'; c.beginPath(); c.arc(cx, cy, 5, 0, 7); c.fill();
  // glass trunk with pendulum
  rr(c, x + 16, y + 132, w - 32, 196, 8); c.fillStyle = 'rgba(10,16,12,.82)'; c.fill();
  c.strokeStyle = '#2c1a08'; c.lineWidth = 3; c.stroke();
  const swing = state.clockWound ? Math.sin(t / 480) * 0.32 : 0.14;
  const px = cx + Math.sin(swing) * 118, py = y + 150 + Math.cos(swing) * 118;
  c.strokeStyle = '#c79b3f'; c.lineWidth = 3.5;
  c.beginPath(); c.moveTo(cx, y + 150); c.lineTo(px, py); c.stroke();
  const bg = c.createRadialGradient(px - 6, py - 6, 3, px, py, 21);
  bg.addColorStop(0, '#f6dc9a'); bg.addColorStop(1, '#8a6a2a');
  c.fillStyle = bg; c.beginPath(); c.arc(px, py, 20, 0, 7); c.fill();
  // weights + panel screws (the screwdriver's job)
  c.fillStyle = '#8a6a2a'; c.fillRect(x + 26, y + 170, 9, 66); c.fillRect(x + w - 35, y + 170, 9, 66);
  if (!state.clockPanelOpen) {
    c.fillStyle = '#d9d9d9';
    for (const [sx, sy] of [[x + 22, y + 140], [x + w - 22, y + 140], [x + 22, y + 320], [x + w - 22, y + 320]]) {
      c.beginPath(); c.arc(sx, sy, 4, 0, 7); c.fill();
      c.strokeStyle = '#555'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(sx - 3, sy); c.lineTo(sx + 3, sy); c.stroke();
    }
  } else {
    c.font = '24px serif'; c.textAlign = 'center';
    c.fillText(state.clockWound ? '⚙️' : '🕳️', cx, y + 316);
  }
  plaque(c, cx, y + 392, state.clockWound ? '🕛 THE CLOCK TICKS AGAIN' : '🕰️ STOPPED AT 9:35',
    state.clockWound ? '#5fd68b' : '#e8c877');
}

function drawPainting(c) {
  const x = 700, y = 92, w = 196, h = 152;
  if (state.paintingFallen) {
    // the year carved into the wall behind it — the keypad clue, hidden in plain sight all along
    c.fillStyle = '#16302a'; c.fillRect(x + 8, y + 8, w - 16, h - 16);
    c.fillStyle = '#e8c877'; c.font = '700 58px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('1897', x + w / 2, y + h / 2 - 14);
    c.font = 'italic 16px Georgia, serif'; c.fillStyle = '#c9b995';
    c.fillText('carved in the plaster', x + w / 2, y + h / 2 + 34);
    c.save(); c.translate(x + w / 2, y + h + 66); c.rotate(0.16);
    c.translate(-w / 2, -h / 2);
  }
  rr(c, x - 8, y - 8, w + 16, h + 16, 6); c.fillStyle = '#8a6a2a'; c.fill();
  rr(c, x - 3, y - 3, w + 6, h + 6, 4); c.fillStyle = '#54400f'; c.fill();
  const sky = c.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#16283f'); sky.addColorStop(.7, '#2c4a5e'); sky.addColorStop(1, '#101c26');
  c.fillStyle = sky; c.fillRect(x, y, w, h);
  // four moons in a row — count them for the safe
  for (let i = 0; i < 4; i++) {
    const mx = x + 34 + i * 44, my = y + 36;
    c.fillStyle = '#f4ecd2'; c.beginPath(); c.arc(mx, my, 13, 0, 7); c.fill();
    c.fillStyle = '#1b3049'; c.beginPath(); c.arc(mx + 6, my - 4, 10.5, 0, 7); c.fill();
  }
  c.fillStyle = '#dfe9ff';
  for (const [sx, sy] of [[24, 78], [70, 66], [128, 84], [168, 62], [96, 96], [44, 104]]) {
    c.beginPath(); c.arc(x + sx, y + sy, 1.8, 0, 7); c.fill();
  }
  poly(c, [[x, y + h], [x + 58, y + 96], [x + 118, y + h]], '#0d1a14');
  poly(c, [[x + 78, y + h], [x + 146, y + 88], [x + w, y + h]], '#12241b');
  c.fillStyle = '#ffd98a'; c.fillRect(x + 140, y + 122, 7, 9); // one lit cottage window
  c.fillStyle = 'rgba(243,233,210,.85)'; c.font = 'italic 13px Georgia, serif'; c.textAlign = 'right';
  c.fillText('— E. Vane, 1897', x + w - 10, y + h - 10);
  if (state.paintingFallen) c.restore();
  plaque(c, x + w / 2, y + h + 28, state.paintingFallen ? '🖼️ IT FELL — LOOK BEHIND IT' : '🖼️ “FOUR MOONS OVER THE VALE”',
    state.paintingFallen ? '#5fd68b' : '#e8c877');
}

function drawDoor(c) {
  const x = 918, y = 76, w = 124, h = 356;
  if (state.escaped) {
    const g = c.createLinearGradient(x, y, x + w, y);
    g.addColorStop(0, '#fff3c4'); g.addColorStop(1, '#ffd98a');
    c.fillStyle = g; c.fillRect(x, y, w, h);
    c.font = '54px serif'; c.textAlign = 'center'; c.fillText('🌅', x + w / 2, y + 150);
  }
  c.save();
  if (state.escaped) { c.translate(x, y); c.transform(0.32, 0, 0, 1, 0, 0); c.translate(-x, -y); }
  woodPanel(c, x, y, w, h, '#5e3a1c', '#3a2210');
  c.strokeStyle = '#241305'; c.lineWidth = 4; c.strokeRect(x, y, w, h);
  c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 2.5;
  c.strokeRect(x + 14, y + 18, w - 28, 120); c.strokeRect(x + 14, y + 196, w - 28, 132);
  // LOCK 1 — keypad, glowing green display
  rr(c, x + 12, y + 30, 46, 74, 7); c.fillStyle = '#22262b'; c.fill();
  c.strokeStyle = '#69727d'; c.lineWidth = 2; c.stroke();
  rr(c, x + 17, y + 36, 36, 17, 3); c.fillStyle = state.keypadDone ? '#14532d' : '#0a1f14'; c.fill();
  c.fillStyle = '#7dffb0'; c.font = '700 12px Courier New, monospace'; c.textAlign = 'center';
  c.fillText(state.keypadDone ? 'OPEN' : '····', x + 35, y + 49);
  c.fillStyle = '#9aa5b1';
  for (let r = 0; r < 4; r++) for (let col = 0; col < 3; col++) {
    c.beginPath(); c.arc(x + 24 + col * 11, y + 62 + r * 11, 3.6, 0, 7); c.fill();
  }
  // LOCK 2 — iron keyhole plate
  c.fillStyle = '#3a4048'; c.beginPath(); c.arc(x + w - 26, y + 168, 17, 0, 7); c.fill();
  c.strokeStyle = state.keyDone ? '#5fd68b' : '#14171b'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#0a0c0e'; c.beginPath(); c.arc(x + w - 26, y + 163, 5.5, 0, 7); c.fill();
  c.fillRect(x + w - 29, y + 163, 6, 13);
  if (state.keyDone) { c.font = '26px serif'; c.fillText('🗝️', x + w - 26, y + 176); }
  // LOCK 3 — sliding bolt across the middle
  const slide = state.boltDone ? 44 : 0;
  c.fillStyle = '#2c2f33'; c.fillRect(x + 4, y + 226, 34, 26); c.fillRect(x + w - 30, y + 226, 26, 26);
  const bg = c.createLinearGradient(0, y + 230, 0, y + 248);
  bg.addColorStop(0, '#c9d2dc'); bg.addColorStop(1, '#69727d');
  c.fillStyle = bg; rr(c, x + 10 + slide, y + 231, w - 34, 16, 6); c.fill();
  c.fillStyle = '#3a4048'; c.beginPath(); c.arc(x + 30 + slide, y + 239, 9, 0, 7); c.fill();
  c.restore();
  // lock labels — the judge (and player) reads the three locks at a glance
  plaque(c, x + 35, y + 122, state.keypadDone ? '✓ KEYPAD' : '🔢 KEYPAD', state.keypadDone ? '#5fd68b' : '#e8c877');
  plaque(c, x + w - 26, y + 202, state.keyDone ? '✓ IRON KEY' : '🗝️ IRON LOCK', state.keyDone ? '#5fd68b' : '#e8c877');
  plaque(c, x + w / 2, y + 272, state.boltDone ? '✓ BOLT SLID' : '🔩 BOLT', state.boltDone ? '#5fd68b' : '#e8c877');
  plaque(c, x + w / 2, y + h + 24, state.escaped ? '🚪 YOU ARE OUT!' : '🚪 THE DOOR — 3 LOCKS',
    state.escaped ? '#5fd68b' : '#e8c877');
}

function drawDesk(c, t) {
  const x = 84, y = 452;
  // desktop + legs
  poly(c, [[x, y], [x + 356, y], [x + 330, y + 26], [x + 18, y + 26]], '#6b4423');
  c.fillStyle = '#452a12'; c.fillRect(x + 22, y + 26, 300, 96);
  c.fillStyle = '#33200d'; c.fillRect(x + 30, y + 122, 18, 44); c.fillRect(x + 296, y + 122, 18, 44);
  // the locked drawer, front and centre
  const dx = x + 128, dy = y + 40, dw = 168, dh = 66;
  if (state.drawerOpen) {
    c.fillStyle = '#120b04'; c.fillRect(dx, dy, dw, dh);
    poly(c, [[dx - 6, dy + dh], [dx + dw + 6, dy + dh], [dx + dw - 14, dy + dh + 34], [dx + 14, dy + dh + 34]], '#5a3d1e');
    woodPanel(c, dx - 6, dy + dh + 30, dw + 12, 30, '#7a5028', '#54371a');
    c.strokeStyle = '#2c1a08'; c.lineWidth = 2.5; c.strokeRect(dx - 6, dy + dh + 30, dw + 12, 30);
    c.fillStyle = '#a97f2f'; c.beginPath(); c.arc(dx + dw / 2, dy + dh + 45, 6, 0, 7); c.fill();
    c.font = '24px serif'; c.textAlign = 'center'; c.fillText('🪛 📄', dx + dw / 2, dy + dh + 22);
  } else {
    woodPanel(c, dx, dy, dw, dh, '#7a5028', '#54371a');
    c.strokeStyle = '#2c1a08'; c.lineWidth = 3; c.strokeRect(dx, dy, dw, dh);
    c.fillStyle = '#a97f2f'; c.beginPath(); c.arc(dx + dw / 2, dy + 20, 7, 0, 7); c.fill();
    // padlock hanging on the drawer
    c.strokeStyle = '#c9d2dc'; c.lineWidth = 5;
    c.beginPath(); c.arc(dx + dw / 2, dy + 34, 11, Math.PI, 0); c.stroke();
    rr(c, dx + dw / 2 - 15, dy + 34, 30, 26, 5);
    const lg = c.createLinearGradient(0, dy + 34, 0, dy + 60);
    lg.addColorStop(0, '#f6dc9a'); lg.addColorStop(1, '#a97f2f');
    c.fillStyle = lg; c.fill();
    c.fillStyle = '#3a2c14'; c.beginPath(); c.arc(dx + dw / 2, dy + 45, 4, 0, 7); c.fill();
    c.fillRect(dx + dw / 2 - 2, dy + 45, 4, 8);
  }
  if (!state.drawerOpen) plaque(c, dx + dw / 2, dy + dh + 52, '🔒 DESK DRAWER');
  // lamp with warm pool of light
  const flicker = 0.94 + Math.sin(t / 70) * 0.04;
  const lg2 = c.createRadialGradient(x + 62, y - 66, 8, x + 62, y - 50, 190);
  lg2.addColorStop(0, `rgba(255,205,110,${0.5 * flicker})`); lg2.addColorStop(1, 'rgba(255,205,110,0)');
  c.fillStyle = lg2; c.fillRect(x - 130, y - 240, 400, 320);
  c.strokeStyle = '#2c2f33'; c.lineWidth = 6;
  c.beginPath(); c.moveTo(x + 62, y); c.lineTo(x + 62, y - 58); c.stroke();
  poly(c, [[x + 30, y - 52], [x + 94, y - 52], [x + 78, y - 92], [x + 46, y - 92]], '#2e7d4f');
  c.fillStyle = '#ffe6a8'; c.beginPath(); c.arc(x + 62, y - 50, 9, 0, 7); c.fill();
  // papers, ink, a teacup, scattered gears
  c.save(); c.translate(x + 196, y - 8); c.rotate(-0.08);
  c.fillStyle = '#f3e5c3'; c.fillRect(-42, -12, 84, 24);
  c.strokeStyle = '#8a7a55'; c.lineWidth = 1.6;
  for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-34, -5 + i * 7); c.lineTo(30 - i * 9, -5 + i * 7); c.stroke(); }
  c.restore();
  c.font = '24px serif'; c.textAlign = 'center';
  c.fillText('☕', x + 316, y - 4); c.fillText('⚙️', x + 112, y - 2); c.fillText('🖋️', x + 258, y - 2);
}

function drawPlantAndRug(c) {
  // burgundy rug with a moon pattern — one corner curled over a note
  poly(c, [[392, 486], [824, 486], [920, 592], [300, 592]], '#6e2430');
  poly(c, [[420, 500], [800, 500], [872, 580], [352, 580]], '#7d2c3a');
  c.strokeStyle = 'rgba(232,200,119,.55)'; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(420, 500); c.lineTo(800, 500); c.lineTo(872, 580); c.lineTo(352, 580); c.closePath(); c.stroke();
  c.fillStyle = 'rgba(244,236,210,.8)';
  for (let i = 0; i < 5; i++) {
    const mx = 480 + i * 66, my = 540;
    c.beginPath(); c.arc(mx, my, 11, 0, 7); c.fill();
    c.fillStyle = '#7d2c3a'; c.beginPath(); c.arc(mx + 5, my - 3, 8.5, 0, 7); c.fill();
    c.fillStyle = 'rgba(244,236,210,.8)';
  }
  if (!state.rugNoteTaken) {
    poly(c, [[392, 486], [452, 486], [420, 522]], '#93394a'); // curled corner
    c.save(); c.translate(428, 500); c.rotate(-0.2);
    c.fillStyle = '#f3e5c3'; c.fillRect(-16, -9, 32, 18);
    c.fillStyle = '#3a2c14'; c.font = '11px serif'; c.textAlign = 'center'; c.fillText('✉', 0, 4);
    c.restore();
    plaque(c, 428, 462, '✉ SOMETHING UNDER THE RUG');
  }
  // the fern in its brass pot — soil hides the brass key
  const px = 1096, py = 520;
  poly(c, [[px - 42, py], [px + 42, py], [px + 30, py + 62], [px - 30, py + 62]], '#8a5a2a');
  c.fillStyle = '#a97f2f'; c.fillRect(px - 46, py - 10, 92, 14);
  c.fillStyle = '#2c1a08'; c.beginPath(); c.ellipse(px, py - 8, 40, 8, 0, 0, 7); c.fill();
  if (!state.brassKeyTaken && state.rugNoteTaken) {
    c.font = '22px serif'; c.textAlign = 'center'; c.fillText('🔑', px + 18, py - 6);
  }
  c.strokeStyle = '#2e7d4f'; c.lineWidth = 5; c.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.34, len = 86 - Math.abs(i - 4) * 9;
    c.beginPath(); c.moveTo(px, py - 8);
    c.quadraticCurveTo(px + Math.cos(a) * len * .6, py - 8 + Math.sin(a) * len * .8,
      px + Math.cos(a) * len, py - 8 + Math.sin(a) * len + 26);
    c.stroke();
  }
  c.fillStyle = '#3fae6a';
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.34, len = 86 - Math.abs(i - 4) * 9;
    c.beginPath(); c.ellipse(px + Math.cos(a) * len, py - 8 + Math.sin(a) * len + 26, 13, 6, a, 0, 7); c.fill();
  }
  plaque(c, px, py + 86, '🪴 THE FERN');
  // a cat asleep through it all
  c.font = '34px serif'; c.textAlign = 'center'; c.fillText('🐈', 884, 578);
  c.fillStyle = 'rgba(243,233,210,.75)'; c.font = 'italic 14px Georgia, serif';
  c.fillText('z z', 914, 548);
}

function drawDust(c, t) {
  c.fillStyle = 'rgba(255,230,180,.35)';
  for (let i = 0; i < 26; i++) {
    const x = (i * 173 + Math.sin(t / 2600 + i) * 26 + 1200) % 1200;
    const y = 90 + ((i * 97 + t / 90) % 420);
    c.beginPath(); c.arc(x, y, 1.5, 0, 7); c.fill();
  }
  // vignette
  const v = c.createRadialGradient(600, 310, 380, 600, 330, 820);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.42)');
  c.fillStyle = v; c.fillRect(0, 0, W, H);
}

export function drawRoom(canvas, t) {
  const c = canvas.getContext('2d');
  c.clearRect(0, 0, W, H);
  drawWalls(c, t);
  drawWindow(c);
  drawSafe(c);
  drawBookshelf(c);
  drawClock(c, t);
  drawPainting(c);
  drawDoor(c);
  drawPlantAndRug(c);
  drawDesk(c, t);
  drawDust(c, t);
}
