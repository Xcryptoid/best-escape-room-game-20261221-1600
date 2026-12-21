// Renderer: composes one frame — title bar with timer and lock tally, the room,
// any close-up overlay, the inventory bar, and the banner when a lock yields.

import { PALETTE, TITLE } from './config.js';
import { elapsedSeconds, formatClock, locksCleared } from './state.js';
import { drawInventoryBar } from './inventory.js';
import { drawOverlay } from './overlays.js';
import { drawRoom, fillRR, rr, text } from './room-art.js';

export const HINT_RECT = { x: 1052, y: 10, w: 96, h: 36 };
export const RESTART_RECT = { x: 1160, y: 10, w: 104, h: 36 };

function drawTopBar(ctx, state) {
  fillRR(ctx, 0, 0, 1280, 56, 0, '#0d1418');
  ctx.fillStyle = PALETTE.brass; ctx.fillRect(0, 54, 1280, 2);
  // Little lighthouse mark beside the title.
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath(); ctx.moveTo(24, 44); ctx.lineTo(30, 18); ctx.lineTo(42, 18); ctx.lineTo(48, 44); ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.rust; ctx.fillRect(28, 28, 16, 6);
  ctx.beginPath(); ctx.arc(36, 14, 5, 0, Math.PI * 2); ctx.fillStyle = '#ffd968'; ctx.fill();
  text(ctx, TITLE, 62, 29, 25, PALETTE.cream, 'left');
  text(ctx, 'escape before dawn', 404, 30, 14, 'rgba(220,230,238,0.65)', 'left', 'italic 600');
  // Lock tally: chain, keypad, iron.
  const locks = [
    ['CHAIN', state.flags.chainClear], ['KEYPAD', state.flags.keypadOpen], ['IRON', state.flags.doorOpen],
  ];
  locks.forEach(([name, open], i) => {
    const x = 556 + i * 104;
    fillRR(ctx, x, 10, 96, 36, 9, open ? '#173d28' : '#2a1d16');
    ctx.strokeStyle = open ? '#57c785' : PALETTE.rust; ctx.lineWidth = 2;
    rr(ctx, x, 10, 96, 36, 9); ctx.stroke();
    text(ctx, `${open ? '✓' : '🔒'} ${name}`, x + 48, 29, 13, open ? '#8fe3ae' : '#ffb08a', 'center', '700', 'ui-monospace, monospace');
  });
  text(ctx, `⏱ ${formatClock(elapsedSeconds(state))}`, 1036, 29, 17, PALETTE.cream, 'right', '700', 'ui-monospace, monospace');
  // Hint / restart buttons sit at the far right; timer text ends before them.
  fillRR(ctx, HINT_RECT.x, HINT_RECT.y, HINT_RECT.w, HINT_RECT.h, 9, '#24343f');
  text(ctx, '💡 HINT', HINT_RECT.x + HINT_RECT.w / 2, 29, 14, PALETTE.brassLight, 'center', '700', 'ui-monospace, monospace');
  fillRR(ctx, RESTART_RECT.x, RESTART_RECT.y, RESTART_RECT.w, RESTART_RECT.h, 9, '#24343f');
  text(ctx, '↺ RESTART', RESTART_RECT.x + RESTART_RECT.w / 2, 29, 14, PALETTE.cream, 'center', '700', 'ui-monospace, monospace');
}

function drawFlash(ctx, state, now) {
  if (!state.flash || now > state.flash.until) return;
  const remain = (state.flash.until - now) / 2600;
  ctx.save();
  ctx.globalAlpha = Math.min(1, remain * 3);
  ctx.font = '700 21px Georgia, serif';
  const w = ctx.measureText(state.flash.text).width + 56;
  fillRR(ctx, 640 - w / 2, 66, w, 46, 23, 'rgba(23,61,40,0.94)');
  ctx.strokeStyle = '#57c785'; ctx.lineWidth = 2.5;
  rr(ctx, 640 - w / 2, 66, w, 46, 23); ctx.stroke();
  text(ctx, state.flash.text, 640, 90, 21, '#c9f2d8');
  ctx.restore();
}

export function drawFrame(ctx, state, now) {
  ctx.save();
  if (now < state.shakeUntil) {
    const dx = Math.sin(now / 18) * 5;
    ctx.translate(dx, 0);
  }
  drawRoom(ctx, state, now);
  drawOverlay(ctx, state);
  drawInventoryBar(ctx, state);
  drawTopBar(ctx, state);
  drawFlash(ctx, state, now);
  ctx.restore();
}

export { locksCleared };
