// Input: mouse clicks on hotspots, inventory slots and overlay controls, plus
// keyboard shortcuts (1–4 items, H hint, R restart, Esc close, digits on the keypad,
// arrows on the dial safe, Tab cycles hotspots, Enter activates the lit one).

import { HOTSPOTS, ITEM_ORDER } from './config.js';
import { has } from './state.js';
import { slotRect } from './inventory.js';
import {
  CLOSE_RECT, KEYPAD_KEYS, PLAY_AGAIN_RECT, TRY_SAFE_RECT, dialControlRect, keypadKeyRect,
} from './overlays.js';
import {
  describeItem, nextHint, pressKeypad, tryDialSafe, turnDial, useHotspot,
} from './puzzles.js';
import { HINT_RECT, RESTART_RECT } from './render.js';
import { sfx } from './audio.js';

function inside(x, y, r) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }

export function attachInput(canvas, state, restart) {
  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const { x, y } = toCanvas(event);
    const spot = state.overlay ? null : HOTSPOTS.find((s) => inside(x, y, s));
    state.hover = spot ? spot.id : null;
    canvas.style.cursor = spot || y > 692 || y < 56 ? 'pointer' : 'default';
  });

  canvas.addEventListener('click', (event) => {
    const { x, y } = toCanvas(event);
    sfx.click();
    if (inside(x, y, HINT_RECT)) { nextHint(state); return; }
    if (inside(x, y, RESTART_RECT)) { restart(); return; }
    if (state.overlay === 'win') {
      if (inside(x, y, PLAY_AGAIN_RECT)) restart();
      return;
    }
    if (state.overlay) {
      if (inside(x, y, CLOSE_RECT)) { state.overlay = null; return; }
      if (state.overlay === 'keypad') {
        const i = KEYPAD_KEYS.findIndex((_, k) => inside(x, y, keypadKeyRect(k)));
        if (i >= 0) pressKeypad(state, KEYPAD_KEYS[i]);
      } else if (state.overlay === 'dial') {
        for (let d = 0; d < 3; d++) {
          if (inside(x, y, dialControlRect(d, -1))) turnDial(state, d, 1);
          if (inside(x, y, dialControlRect(d, 1))) turnDial(state, d, -1);
        }
        if (inside(x, y, TRY_SAFE_RECT)) tryDialSafe(state);
      }
      return;
    }
    const slot = ITEM_ORDER.findIndex((item, i) => has(state, item) && inside(x, y, slotRect(i)));
    if (slot >= 0) { describeItem(state, ITEM_ORDER[slot]); return; }
    const spot = HOTSPOTS.find((s) => inside(x, y, s));
    if (spot) useHotspot(state, spot.id);
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key;
    if (key === 'Escape' && state.overlay && state.overlay !== 'win') { state.overlay = null; return; }
    if (state.overlay === 'keypad') {
      if (/^[0-9]$/.test(key)) pressKeypad(state, key);
      else if (key === 'Backspace') pressKeypad(state, '⌫');
      return;
    }
    if (state.overlay === 'dial') {
      if (key === 'ArrowLeft') state.activeDial = (state.activeDial + 2) % 3;
      else if (key === 'ArrowRight') state.activeDial = (state.activeDial + 1) % 3;
      else if (key === 'ArrowUp') turnDial(state, state.activeDial, 1);
      else if (key === 'ArrowDown') turnDial(state, state.activeDial, -1);
      else if (key === 'Enter') tryDialSafe(state);
      return;
    }
    if (state.overlay === 'win') {
      if (key === 'Enter' || key.toLowerCase() === 'r') restart();
      return;
    }
    if (state.overlay) return;
    if (['1', '2', '3', '4'].includes(key)) {
      const item = ITEM_ORDER[Number(key) - 1];
      if (has(state, item)) describeItem(state, item);
    } else if (key.toLowerCase() === 'h') nextHint(state);
    else if (key.toLowerCase() === 'r') restart();
    else if (key === 'Tab') {
      event.preventDefault();
      const ids = HOTSPOTS.map((s) => s.id);
      const next = ids[(ids.indexOf(state.hover) + 1) % ids.length];
      state.hover = next;
    } else if (key === 'Enter' && state.hover) useHotspot(state, state.hover);
  });
}
