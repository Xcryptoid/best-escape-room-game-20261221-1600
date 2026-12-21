// Close-up overlays: the keypad, the dial safe, the tide painting, the logbook and
// the dawn escape. Each is a brass-rimmed panel over the dimmed room, with its own
// clickable controls whose rectangles the input layer hit-tests.

import { PALETTE } from './config.js';
import { elapsedSeconds, formatClock } from './state.js';
import { drawItemIcon } from './inventory.js';
import { drawPaintingScene, fillRR, rr, text } from './room-art.js';

export const KEYPAD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
export function keypadKeyRect(i) {
  return { x: 556 + (i % 3) * 92, y: 364 + Math.floor(i / 3) * 68, w: 80, h: 56 };
}
export function dialControlRect(i, dir) { // dir: -1 up arrow, +1 down arrow
  return { x: 470 + i * 130, y: dir < 0 ? 356 : 492, w: 100, h: 30 };
}
export const TRY_SAFE_RECT = { x: 540, y: 560, w: 200, h: 52 };
export const CLOSE_RECT = { x: 846, y: 148, w: 44, h: 44 };
export const PLAY_AGAIN_RECT = { x: 520, y: 620, w: 240, h: 56 };

function panel(ctx, title, subtitle) {
  ctx.fillStyle = 'rgba(6,10,14,0.72)';
  ctx.fillRect(0, 56, 1280, 636);
  fillRR(ctx, 380, 132, 520, 528, 18, '#18242e');
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 3;
  rr(ctx, 380, 132, 520, 528, 18); ctx.stroke();
  text(ctx, title, 640, 176, 30, PALETTE.cream);
  text(ctx, subtitle, 640, 208, 16, PALETTE.brassLight, 'center', 'italic 600');
  fillRR(ctx, CLOSE_RECT.x, CLOSE_RECT.y, CLOSE_RECT.w, CLOSE_RECT.h, 10, '#2c3e46');
  text(ctx, '✕', CLOSE_RECT.x + 22, CLOSE_RECT.y + 23, 20, PALETTE.cream);
}

function drawKeypadOverlay(ctx, state) {
  panel(ctx, 'Keypad Lock', 'Four digits, hidden in plain sight in this room.');
  fillRR(ctx, 520, 244, 240, 64, 10, '#0d1418');
  ctx.strokeStyle = PALETTE.rust; ctx.lineWidth = 2.5; rr(ctx, 520, 244, 240, 64, 10); ctx.stroke();
  const shown = state.keypadEntry.padEnd(4, '·').split('').join(' ');
  text(ctx, shown, 640, 277, 38, '#ffb08a', 'center', '700', 'ui-monospace, monospace');
  text(ctx, 'gulls · boat · stars · waves', 640, 336, 16, 'rgba(220,230,238,0.75)', 'center', 'italic 600');
  KEYPAD_KEYS.forEach((key, i) => {
    const r = keypadKeyRect(i);
    fillRR(ctx, r.x, r.y, r.w, r.h, 12, key === 'C' || key === '⌫' ? '#3d2a20' : '#24343f');
    ctx.strokeStyle = 'rgba(242,201,107,0.5)'; ctx.lineWidth = 2; rr(ctx, r.x, r.y, r.w, r.h, 12); ctx.stroke();
    text(ctx, key, r.x + r.w / 2, r.y + r.h / 2 + 1, 28, PALETTE.cream, 'center', '700', 'ui-monospace, monospace');
  });
  text(ctx, 'Type digits on the keyboard, or click. Esc closes.', 640, 700 - 56, 14, 'rgba(220,230,238,0.6)');
}

function drawDialOverlay(ctx, state) {
  panel(ctx, 'Dial Safe', 'Three wheels. The keeper trusted the minute the storm hit.');
  // A small stopped clock reminding you where the numbers live.
  ctx.beginPath(); ctx.arc(640, 282, 40, 0, Math.PI * 2);
  ctx.fillStyle = '#e8d9b0'; ctx.fill();
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 5; ctx.stroke();
  const hourA = ((8 + 25 / 60) / 12) * Math.PI * 2, minA = (25 / 60) * Math.PI * 2;
  ctx.strokeStyle = '#101820'; ctx.lineCap = 'round';
  ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(640, 282);
  ctx.lineTo(640 + Math.sin(hourA) * 20, 282 - Math.cos(hourA) * 20); ctx.stroke();
  ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(640, 282);
  ctx.lineTo(640 + Math.sin(minA) * 30, 282 - Math.cos(minA) * 30); ctx.stroke();
  text(ctx, 'the stopped clock', 640, 340 - 4, 14, 'rgba(220,230,238,0.7)', 'center', 'italic 600');
  state.dials.forEach((digit, i) => {
    const up = dialControlRect(i, -1), down = dialControlRect(i, 1);
    const wx = 470 + i * 130;
    const active = state.activeDial === i;
    fillRR(ctx, up.x, up.y, up.w, up.h, 10, '#24343f');
    text(ctx, '▲', up.x + up.w / 2, up.y + 16, 20, PALETTE.brassLight);
    fillRR(ctx, wx, 416, 100, 76, 12, '#0d1418');
    ctx.strokeStyle = active ? PALETTE.brassLight : 'rgba(242,201,107,0.45)';
    ctx.lineWidth = active ? 3.5 : 2; rr(ctx, wx, 416, 100, 76, 12); ctx.stroke();
    text(ctx, String(digit), wx + 50, 455, 52, PALETTE.brassLight, 'center', '700', 'ui-monospace, monospace');
    fillRR(ctx, down.x, down.y, down.w, down.h, 10, '#24343f');
    text(ctx, '▼', down.x + down.w / 2, down.y + 16, 20, PALETTE.brassLight);
  });
  fillRR(ctx, TRY_SAFE_RECT.x, TRY_SAFE_RECT.y, TRY_SAFE_RECT.w, TRY_SAFE_RECT.h, 12, PALETTE.brass);
  text(ctx, 'TRY THE SAFE', 640, TRY_SAFE_RECT.y + 27, 20, '#241708');
  text(ctx, 'Arrow keys turn the lit wheel. Enter tries the safe.', 640, 640, 14, 'rgba(220,230,238,0.6)');
}

function drawPaintingOverlay(ctx) {
  panel(ctx, '“The Tide Comes In”', 'Painted by the keeper. Every detail placed on purpose.');
  fillRR(ctx, 424, 240, 432, 300, 8, '#8a6a2f');
  drawPaintingScene(ctx, 436, 252, 408, 276, true);
  text(ctx, 'Count them, left to right. The keypad is listening.', 640, 584, 18, PALETTE.cream, 'center', 'italic 600');
  text(ctx, 'Esc or ✕ to step back.', 640, 620, 14, 'rgba(220,230,238,0.6)');
}

function drawLogbookOverlay(ctx) {
  panel(ctx, 'The Keeper’s Logbook', 'Last entry, in a hurried hand.');
  fillRR(ctx, 436, 244, 408, 320, 8, PALETTE.paper);
  const lines = [
    'Storm rising. Door slammed and',
    'locked itself three ways — chain,',
    'keypad, iron. If you are reading',
    'this, I left you the way out:',
    '',
    '“Count the painting.',
    ' Trust the stopped clock.',
    ' The cabinet keeps the crank.”',
    '',
    'Keep the lamp burning. — E. Gull',
  ];
  lines.forEach((lineStr, i) => {
    text(ctx, lineStr, 640, 282 + i * 28, 19, '#3a2c18', 'center', i >= 5 && i <= 7 ? 'italic 700' : '600');
  });
  text(ctx, 'Esc or ✕ to close the book.', 640, 610, 14, 'rgba(220,230,238,0.6)');
}

function drawWinOverlay(ctx, state) {
  // Dawn outside the door: gradient sky, calm sea, the lighthouse behind you.
  const sky = ctx.createLinearGradient(0, 56, 0, 692);
  sky.addColorStop(0, '#2c4a6b'); sky.addColorStop(0.45, '#c96f4a'); sky.addColorStop(0.72, '#f2c96b'); sky.addColorStop(1, '#1d5a66');
  ctx.fillStyle = sky; ctx.fillRect(0, 56, 1280, 636);
  ctx.beginPath(); ctx.arc(640, 470, 74, 0, Math.PI * 2); ctx.fillStyle = '#ffe9a8'; ctx.fill();
  ctx.fillStyle = '#17414f'; ctx.fillRect(0, 500, 1280, 192);
  ctx.strokeStyle = 'rgba(255,233,168,0.8)'; ctx.lineWidth = 3;
  for (let r = 0; r < 7; r++) {
    ctx.beginPath();
    for (let px = 0; px <= 1280; px += 16) {
      const py = 522 + r * 24 + Math.sin(px / 60 + r * 2) * 4;
      px === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  // The tower silhouette with its lamp still lit.
  ctx.fillStyle = '#101820';
  ctx.beginPath(); ctx.moveTo(120, 692); ctx.lineTo(152, 240); ctx.lineTo(216, 240); ctx.lineTo(248, 692); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f4e8cf';
  ctx.beginPath(); ctx.moveTo(132, 520); ctx.lineTo(140, 420); ctx.lineTo(228, 420); ctx.lineTo(236, 520); ctx.closePath(); ctx.fill();
  fillRR(ctx, 148, 188, 72, 54, 6, '#101820');
  ctx.beginPath(); ctx.arc(184, 215, 17, 0, Math.PI * 2); ctx.fillStyle = '#ffd968'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(138, 188); ctx.lineTo(184, 150); ctx.lineTo(230, 188); ctx.closePath();
  ctx.fillStyle = '#101820'; ctx.fill();
  // Four gulls heading home.
  ctx.strokeStyle = '#101820'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  [[270, 150], [330, 205], [985, 140], [1050, 195]].forEach(([gx, gy]) => {
    ctx.beginPath(); ctx.moveTo(gx - 22, gy); ctx.quadraticCurveTo(gx - 8, gy - 14, gx, gy);
    ctx.quadraticCurveTo(gx + 8, gy - 14, gx + 22, gy); ctx.stroke();
  });
  fillRR(ctx, 340, 108, 600, 250, 18, 'rgba(13,20,24,0.82)');
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 3; rr(ctx, 340, 108, 600, 250, 18); ctx.stroke();
  text(ctx, 'YOU ESCAPED GULLROCK', 640, 162, 40, PALETTE.brassLight);
  text(ctx, 'Chain, keypad and iron — all three locks beaten, lamp still burning.', 640, 206, 18, PALETTE.cream, 'center', 'italic 600');
  text(ctx, `Time ${formatClock(elapsedSeconds(state))}   ·   Moves ${state.moves}   ·   Hints ${state.hintsUsed}`, 640, 252, 22, PALETTE.cream, 'center', '700', 'ui-monospace, monospace');
  // The tools that got you out.
  state.inventory.forEach((item, i) => {
    const cx = 640 + (i - (state.inventory.length - 1) / 2) * 110;
    drawItemIcon(ctx, item, cx, 306, 0.95);
  });
  fillRR(ctx, PLAY_AGAIN_RECT.x, PLAY_AGAIN_RECT.y, PLAY_AGAIN_RECT.w, PLAY_AGAIN_RECT.h, 14, PALETTE.brass);
  text(ctx, 'PLAY AGAIN', 640, PLAY_AGAIN_RECT.y + 29, 22, '#241708');
}

export function drawOverlay(ctx, state) {
  if (!state.overlay) return;
  if (state.overlay === 'keypad') drawKeypadOverlay(ctx, state);
  else if (state.overlay === 'dial') drawDialOverlay(ctx, state);
  else if (state.overlay === 'painting') drawPaintingOverlay(ctx);
  else if (state.overlay === 'logbook') drawLogbookOverlay(ctx);
  else if (state.overlay === 'win') drawWinOverlay(ctx, state);
}
