// Boot: size the canvas to the window (keeping the room's 1280×800 frame), wire
// input, and run the draw loop. ?shot=cover|keypad|dial|win stages a fixed scene
// and paints it twice for screenshots; without it, the game simply plays.

import { VIEW } from './config.js';
import { createState } from './state.js';
import { drawFrame } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const ctx = canvas.getContext('2d');

let state = createState();
const shot = new URLSearchParams(window.location.search).get('shot');

function restart() {
  const fresh = createState();
  Object.assign(state, fresh);
  status.textContent = 'A new night at Gullrock. Three locks hold the door.';
}

if (shot) {
  stageShot(shot, state);
  let painted = 0;
  const paint = () => {
    drawFrame(ctx, state, performance.now());
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  };
  requestAnimationFrame(paint);
} else {
  attachInput(canvas, state, restart);
  status.textContent = 'The Last Lamp at Gullrock. Click the room to search it; three locks hold the door.';
  const frame = (now) => {
    drawFrame(ctx, state, now);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
