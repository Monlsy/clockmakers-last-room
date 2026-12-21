// inventory.js — the found-items bar along the bottom: select, then use.
import { state, ITEMS } from './state.js';
import { sfx } from './audio.js';

let onSelect = () => {};
export function setSelectHandler(fn) { onSelect = fn; }

export function addItem(id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
  renderInventory();
}
export function removeItem(id) {
  state.inventory = state.inventory.filter((i) => i !== id);
  if (state.selected === id) state.selected = null;
  renderInventory();
}
export function hasItem(id) { return state.inventory.includes(id); }

export function renderInventory() {
  const bar = document.getElementById('inventory');
  bar.innerHTML = '';
  const slots = Math.max(6, state.inventory.length);
  for (let i = 0; i < slots; i++) {
    const id = state.inventory[i];
    if (!id) {
      const empty = document.createElement('div');
      empty.className = 'inv-slot';
      empty.innerHTML = '<span class="inv-icon" style="opacity:.25">·</span><span>empty</span>';
      bar.appendChild(empty);
      continue;
    }
    const item = ITEMS[id];
    const btn = document.createElement('button');
    btn.className = 'inv-slot' + (state.selected === id ? ' selected' : '');
    btn.title = item.readable ? `Read the ${item.name}` : `Select the ${item.name}, then click where to use it`;
    btn.innerHTML = `<span class="inv-icon">${item.icon}</span><span class="inv-name">${item.name}</span>`;
    btn.addEventListener('click', () => {
      sfx.click();
      if (item.readable) { onSelect(id, true); return; }
      state.selected = state.selected === id ? null : id;
      renderInventory();
      onSelect(state.selected, false);
    });
    bar.appendChild(btn);
  }
  const note = document.getElementById('selected-note');
  if (state.selected) {
    note.innerHTML = `Holding the <b>${ITEMS[state.selected].name}</b> — now click where to use it.`;
  } else if (state.inventory.length) {
    note.textContent = 'Click an item to hold it, or a note to read it again.';
  } else {
    note.textContent = 'Nothing found yet — explore the room.';
  }
}
