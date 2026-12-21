// state.js — one mutable game state, the puzzle chain, and the hint ladder.
//
// The chain (every clue in plain sight):
//   rug note -> fern soil -> brass key -> desk drawer -> screwdriver + book note
//   -> pull RAIN/FERNS/TIDES/HOURS -> dial card (clock hour 9, minute numeral 7,
//      four moons in the painting) -> safe 9-7-4 -> iron key + winding crank
//   -> screwdriver opens clock panel -> crank winds clock -> painting falls,
//      1897 carved behind it -> keypad takes the year backwards (7981)
//   -> iron key turns, keypad opens, bolt slides -> out.

export const state = {
  started: false, escaped: false, startTime: 0, hintsUsed: 0, lastProgress: 0,
  rugNoteTaken: false, brassKeyTaken: false, drawerOpen: false,
  screwdriverTaken: false, bookNoteTaken: false,
  booksPulled: [], booksSolved: false, dialCardTaken: false,
  dials: [0, 0, 0], safeOpen: false, ironKeyTaken: false, crankTaken: false,
  clockPanelOpen: false, clockWound: false, paintingFallen: false,
  keyDone: false, keypadDone: false, boltDone: false,
  inventory: [], selected: null, soundOn: true,
};

export const ITEMS = {
  rugNote:    { icon: '✉️', name: 'Rug note',        readable: true },
  brassKey:   { icon: '🔑', name: 'Brass key' },
  screwdriver:{ icon: '🪛', name: 'Screwdriver' },
  bookNote:   { icon: '📄', name: 'Book note',       readable: true },
  dialCard:   { icon: '🗂️', name: 'Dial card',       readable: true },
  ironKey:    { icon: '🗝️', name: 'Iron door key' },
  crank:      { icon: '🌀', name: 'Winding crank' },
};

export const SAFE_CODE = [9, 7, 4];        // hour 9 · minute numeral 7 · four moons
export const KEYPAD_CODE = '7981';         // 1897 read backwards
export const BOOK_ORDER = [1, 2, 0, 3];    // RAIN(blue) FERNS(green) TIDES(red) HOURS(gold)

export function locksOpen() {
  return (state.keyDone ? 1 : 0) + (state.keypadDone ? 1 : 0) + (state.boltDone ? 1 : 0);
}

export function objective() {
  if (state.escaped) return 'You are out. The clock ticks on without you.';
  if (locksOpen() === 3) return 'All three locks are open — walk out!';
  if (state.keyDone || state.keypadDone) return 'One lock down. The door needs all three: iron key, keypad, bolt.';
  if (state.paintingFallen) return 'The painting hid a year. The keypad remembers it backwards.';
  if (state.clockWound) return 'The clock chimed and something fell. Look at the painting.';
  if (state.crankTaken) return 'Wind the clock — but its panel is screwed shut.';
  if (state.safeOpen) return 'Take everything from the safe.';
  if (state.dialCardTaken) return 'Open the wall safe: hour, numeral, moons.';
  if (state.booksSolved) return 'A compartment opened behind the books.';
  if (state.bookNoteTaken) return 'Pull the books in the order of rain.';
  if (state.drawerOpen) return 'Empty the drawer.';
  if (state.brassKeyTaken) return 'A brass key. Something here is padlocked…';
  if (state.rugNoteTaken) return '“First, feed the plant.” Check the fern.';
  return 'Find a way through the door. Start by looking around.';
}

export function hint() {
  if (!state.rugNoteTaken) return 'The rug’s corner is curled, bottom-left of the rug. Something white peeks out.';
  if (!state.brassKeyTaken) return 'The note says feed the plant. Dig in the fern’s soil, right side of the room.';
  if (!state.drawerOpen) return 'Select the brass key in your inventory, then click the desk drawer’s padlock.';
  if (!state.bookNoteTaken) return 'Take the screwdriver and the note from the open drawer.';
  if (!state.booksSolved) return 'The note: blue, green, red, gold — RAIN, FERNS, TIDES, HOURS. Click them in that order.';
  if (!state.dialCardTaken) return 'Take the dial card from the compartment behind the books.';
  if (!state.safeOpen) return 'Safe dials: the clock’s hour (9), the numeral its minute hand points at (7), the moons in the painting (4).';
  if (!state.crankTaken) return 'Take the iron key and the winding crank from the safe.';
  if (!state.clockPanelOpen) return 'Select the screwdriver, then click the grandfather clock to unscrew its panel.';
  if (!state.clockWound) return 'Select the winding crank, then click the clock. Wind it and listen.';
  if (!state.paintingFallen) return 'The chime shook the painting loose. Click it.';
  if (!state.keypadDone) return '1897 carved behind the painting; the door remembers the year backwards: 7-9-8-1 on the keypad.';
  if (!state.keyDone) return 'Select the iron door key, then click the door’s iron lock.';
  if (!state.boltDone) return 'Keypad and key are done. Click the door and slide the bolt.';
  return 'Walk out — click the door.';
}

export function resetState() {
  Object.assign(state, {
    started: true, escaped: false, startTime: performance.now(), hintsUsed: 0,
    lastProgress: performance.now(),
    rugNoteTaken: false, brassKeyTaken: false, drawerOpen: false,
    screwdriverTaken: false, bookNoteTaken: false,
    booksPulled: [], booksSolved: false, dialCardTaken: false,
    dials: [0, 0, 0], safeOpen: false, ironKeyTaken: false, crankTaken: false,
    clockPanelOpen: false, clockWound: false, paintingFallen: false,
    keyDone: false, keypadDone: false, boltDone: false,
    inventory: [], selected: null,
  });
}
