// Game state: what you carry, which locks have yielded, and what the room last told you.
// A plain object with small helpers, so puzzles.js can move it and render.js can read it.

export function createState() {
  return {
    startedAt: performance.now(),
    frozenElapsed: null, // set on escape so the win screen keeps the final time
    inventory: [], // item ids, in the order found
    selected: null, // item id currently held up to use, or null
    flags: {
      coatSearched: false, rugLifted: false, cabinetOpen: false, crankFitted: false,
      chainClear: false, keypadOpen: false, safeOpen: false, doorOpen: false, escaped: false,
    },
    overlay: null, // null | 'painting' | 'logbook' | 'keypad' | 'dial' | 'win'
    keypadEntry: '',
    dials: [0, 0, 0],
    activeDial: 0,
    message: 'The storm slammed the lamp-room door. Three locks hold it. Find a way out before dawn.',
    log: ['Door slammed shut — chain, keypad and iron lock all engaged.'],
    hintsUsed: 0,
    moves: 0,
    hover: null,
    shakeUntil: 0,
    flash: null, // { text, until } — a brief banner when a lock yields
  };
}

export function has(state, item) { return state.inventory.includes(item); }

export function give(state, item) {
  if (!has(state, item)) state.inventory.push(item);
}

export function say(state, message) {
  state.message = message;
  state.log.unshift(message);
  state.log = state.log.slice(0, 4);
}

export function locksCleared(state) {
  const f = state.flags;
  return (f.chainClear ? 1 : 0) + (f.keypadOpen ? 1 : 0) + (f.doorOpen ? 1 : 0);
}

export function elapsedSeconds(state, now = performance.now()) {
  if (state.frozenElapsed !== null) return state.frozenElapsed;
  return Math.max(0, (now - state.startedAt) / 1000);
}

export function formatClock(totalSeconds) {
  const s = Math.floor(totalSeconds);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
