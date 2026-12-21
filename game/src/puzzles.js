// Puzzle logic: what happens when each hotspot, item and lock control is used.
// The chain of the room: coat → brass key → cabinet → crank → winch chain;
// painting counts → keypad; stopped clock → dial safe → iron key → door.

import { DIAL_CODE, HINTS, ITEMS, KEYPAD_CODE } from './config.js';
import { give, has, locksCleared, say } from './state.js';
import { sfx } from './audio.js';

function flash(state, text) { state.flash = { text, until: performance.now() + 2600 }; }
function denied(state, text) { say(state, text); sfx.denied(); state.shakeUntil = performance.now() + 300; }

export function useHotspot(state, id) {
  if (state.flags.escaped) return;
  state.moves += 1;
  const f = state.flags;
  const held = state.selected;

  switch (id) {
    case 'coat':
      if (!f.coatSearched) {
        f.coatSearched = true; give(state, 'brass-key'); sfx.pickup();
        say(state, 'In the coat pocket: a BRASS KEY, still warm. Something small and padlocked, then.');
      } else say(state, 'The coat smells of salt and lamp oil. Nothing else in the pockets.');
      break;
    case 'rug':
      if (!f.rugLifted) {
        f.rugLifted = true; give(state, 'log-page'); sfx.pickup();
        say(state, 'Under the rug, a TORN LOG PAGE: "Count the painting. Trust the stopped clock."');
      } else say(state, 'Dust, grit, and the outline of the page you took.');
      break;
    case 'cabinet':
      if (f.cabinetOpen) { say(state, 'The cabinet stands open: oil cans, rags, and an empty crank-shaped space.'); break; }
      if (held === 'brass-key' || has(state, 'brass-key')) {
        f.cabinetOpen = true; give(state, 'crank'); state.selected = null; sfx.unlock(); flash(state, 'PADLOCK OPEN — WINCH CRANK FOUND');
        say(state, 'The brass key turns. Inside the cabinet: a heavy WINCH CRANK with a wooden grip.');
      } else denied(state, 'A fat padlock guards the tool cabinet. It wants a small brass key.');
      break;
    case 'winch':
      if (f.chainClear) { say(state, 'The chain hangs slack in its trough. One lock down.'); break; }
      if (!f.crankFitted) {
        if (held === 'crank' || has(state, 'crank')) {
          f.crankFitted = true; state.selected = null; sfx.clunk();
          say(state, 'The crank seats into the winch with a clunk. Turn it again to wind the chain away.');
        } else denied(state, 'A chain winch with its crank missing. The door chain runs through it.');
      } else {
        f.chainClear = true; sfx.chain(); setTimeout(() => sfx.unlock(), 450);
        flash(state, 'LOCK 1 OF 3 CLEAR — CHAIN WOUND AWAY');
        say(state, 'You heave the crank round. Link by link, the door chain rattles into its trough.');
      }
      break;
    case 'painting':
      state.overlay = 'painting'; sfx.click();
      say(state, 'The tide painting: gulls, a boat, stars and waves — painted with unusual care.');
      break;
    case 'clock':
      sfx.click();
      say(state, 'The wall clock stopped at 8:25, the minute the storm hit. Its hands have not moved since.');
      break;
    case 'desk':
      state.overlay = 'logbook'; sfx.click();
      say(state, 'The keeper’s logbook lies open at the last entry.');
      break;
    case 'window':
      sfx.click();
      say(state, 'Rain hammers the glass. Below, the sea is white to the horizon. No way out that way.');
      break;
    case 'lens':
      sfx.click();
      say(state, 'The great Fresnel lens turns slowly, throwing its beam over the storm. It must keep burning.');
      break;
    case 'keypad':
      if (f.keypadOpen) { say(state, 'The keypad glows green. The electronic bolt is drawn back.'); break; }
      state.overlay = 'keypad'; state.keypadEntry = ''; sfx.click();
      say(state, 'A four-digit keypad lock. Somewhere in this room, the keeper left the number in plain sight.');
      break;
    case 'safe':
      if (f.safeOpen) { say(state, 'The dial safe hangs open and empty.'); break; }
      state.overlay = 'dial'; sfx.click();
      say(state, 'A three-wheel dial safe in the pedestal. The keeper trusted one moment in time.');
      break;
    case 'door': {
      const missing = [];
      if (!f.chainClear) missing.push('the chain');
      if (!f.keypadOpen) missing.push('the keypad bolt');
      if (!f.doorOpen) missing.push(has(state, 'iron-key') ? 'the iron lock — use your key' : 'the iron lock');
      if (missing.length === 0) { escape(state); break; }
      if (held === 'iron-key' && !f.doorOpen) {
        f.doorOpen = true; state.selected = null; sfx.unlock();
        flash(state, `LOCK ${locksCleared(state)} OF 3 CLEAR — IRON LOCK TURNED`);
        say(state, missing.length > 1
          ? 'The iron key turns with a deep thunk. The door still holds by ' + missing.filter((m) => !m.startsWith('the iron')).join(' and ') + '.'
          : 'The iron key turns with a deep thunk. Click the door — you are getting out.');
        break;
      }
      if (has(state, 'iron-key') && !f.doorOpen && missing.length === 1) {
        f.doorOpen = true; sfx.unlock(); escape(state); break;
      }
      denied(state, `The iron door will not move. Still holding it: ${missing.join(', ')}.`);
      break;
    }
    default:
      say(state, 'Nothing there but storm-light and dust.');
  }
  if (f.chainClear && f.keypadOpen && f.doorOpen && !f.escaped) escape(state);
}

export function pressKeypad(state, key) {
  if (key === 'C') { state.keypadEntry = ''; sfx.click(); return; }
  if (key === '⌫') { state.keypadEntry = state.keypadEntry.slice(0, -1); sfx.click(); return; }
  if (state.keypadEntry.length >= 4) return;
  state.keypadEntry += key; sfx.keyBeep();
  if (state.keypadEntry.length === 4) {
    if (state.keypadEntry === KEYPAD_CODE) {
      state.flags.keypadOpen = true; state.overlay = null; sfx.unlock();
      flash(state, `LOCK ${locksCleared(state)} OF 3 CLEAR — KEYPAD BOLT DRAWN`);
      say(state, 'Four green lights. Somewhere inside the door, the electronic bolt slides back.');
      if (state.flags.chainClear && state.flags.doorOpen) escape(state);
    } else {
      denied(state, 'The keypad buzzes red and clears. Count the painting again.');
      state.keypadEntry = '';
    }
  }
}

export function turnDial(state, index, delta) {
  state.activeDial = index;
  state.dials[index] = (state.dials[index] + delta + 10) % 10;
  sfx.dialTick();
}

export function tryDialSafe(state) {
  if (state.dials.every((d, i) => d === DIAL_CODE[i])) {
    state.flags.safeOpen = true; give(state, 'iron-key'); state.overlay = null; sfx.unlock();
    flash(state, 'DIAL SAFE OPEN — IRON DOOR KEY FOUND');
    say(state, '8… 2… 5. The safe sighs open. Inside, on green felt: the IRON DOOR KEY.');
  } else denied(state, 'The dials turn, but the safe stays shut. Trust the stopped clock.');
}

export function nextHint(state) {
  const f = state.flags;
  let step = 0;
  if (has(state, 'brass-key') || f.cabinetOpen) step = 1;
  if (has(state, 'crank') || f.crankFitted) step = 2;
  if (f.chainClear) step = 3;
  if (f.keypadOpen) step = 4;
  if (f.safeOpen) step = 5;
  state.hintsUsed += 1;
  say(state, `Hint: ${HINTS[Math.min(step, HINTS.length - 1)]}`);
  sfx.click();
}

export function describeItem(state, item) {
  state.selected = state.selected === item ? null : item;
  say(state, state.selected ? `${ITEMS[item].name} in hand. ${ITEMS[item].blurb} Click where to use it.` : `${ITEMS[item].name} put away.`);
  sfx.click();
}

function escape(state) {
  state.flags.escaped = true;
  state.overlay = 'win';
  state.frozenElapsed = (performance.now() - state.startedAt) / 1000;
  sfx.escape();
  say(state, 'Dawn, salt air, and the lamp still burning behind you. You escaped Gullrock.');
}
