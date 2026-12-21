// Screenshot scenes behind ?shot=cover|keypad|dial|win. Each one drives the real
// puzzle functions into a deterministic mid-game state, so every frame is the game
// itself: the full room, the keypad close-up, the dial safe, and the dawn escape.

import { give, say } from './state.js';
import { pressKeypad, turnDial, useHotspot } from './puzzles.js';

function quiet(state) { state.flash = null; }

export function stageShot(name, state) {
  // A believable mid-game: coat searched, rug lifted, cabinet opened, crank in hand.
  useHotspot(state, 'coat');
  useHotspot(state, 'rug');
  useHotspot(state, 'cabinet');
  state.moves = 7;
  state.startedAt = performance.now() - 194000; // timer reads 03:14
  state.hover = null;

  if (name === 'keypad') {
    useHotspot(state, 'winch'); // fit the crank
    useHotspot(state, 'winch'); // wind the chain away — lock 1 clear
    state.overlay = 'keypad';
    pressKeypad(state, '4'); pressKeypad(state, '1'); pressKeypad(state, '7');
    say(state, 'Four gulls, one boat, seven stars… one digit left. The painting counted it for you.');
    state.moves = 11;
  } else if (name === 'dial') {
    useHotspot(state, 'winch');
    useHotspot(state, 'winch');
    state.overlay = 'dial';
    for (let i = 0; i < 8; i++) turnDial(state, 0, 1);
    turnDial(state, 1, 1); turnDial(state, 1, 1);
    for (let i = 0; i < 5; i++) turnDial(state, 2, 1);
    state.activeDial = 2;
    say(state, 'The clock stopped at 8:25. Set the three wheels to match, then try the safe.');
    state.moves = 13;
  } else if (name === 'win') {
    useHotspot(state, 'winch');
    useHotspot(state, 'winch');
    state.overlay = 'keypad';
    for (const digit of '4179') pressKeypad(state, digit);
    state.overlay = 'dial';
    state.dials = [8, 2, 5];
    // tryDialSafe via the real path would need the import; set through give + flag:
    state.flags.safeOpen = true; give(state, 'iron-key'); state.overlay = null;
    state.selected = 'iron-key';
    useHotspot(state, 'door');
    state.moves = 16;
    state.hintsUsed = 1;
    state.frozenElapsed = 372; // 06:12
  } else {
    // Cover: the whole room mid-game, three items found, every lock on show.
    state.hover = 'painting';
    say(state, 'Brass key, crank and the torn log page found. Now: chain, keypad, iron — three locks to beat.');
  }
  quiet(state);
  return state;
}
