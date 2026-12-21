// Inventory bar: the found items as brass-rimmed slots along the bottom of the screen,
// each with a drawn icon and its name, plus the room's message log beside them.
// Clicking a slot (or pressing 1–4) holds the item up to use on a lock.

import { ITEMS, ITEM_ORDER, PALETTE } from './config.js';
import { has } from './state.js';
import { fillRR, rr, text } from './room-art.js';

export const SLOT = { x: 24, y: 716, w: 118, h: 72, gap: 12 };
export function slotRect(index) {
  return { x: SLOT.x + index * (SLOT.w + SLOT.gap), y: SLOT.y, w: SLOT.w, h: SLOT.h };
}

export function drawItemIcon(ctx, item, cx, cy, scale = 1) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(scale, scale);
  ctx.lineCap = 'round';
  if (item === 'brass-key' || item === 'iron-key') {
    const col = item === 'brass-key' ? PALETTE.brassLight : '#c8ccd2';
    ctx.strokeStyle = col; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(-16, 0, 11, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(30, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(20, 11); ctx.moveTo(30, 0); ctx.lineTo(30, 14); ctx.stroke();
  } else if (item === 'crank') {
    ctx.strokeStyle = '#c8ccd2'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(-24, 14); ctx.lineTo(2, -12); ctx.lineTo(24, -12); ctx.stroke();
    fillRR(ctx, 18, -26, 12, 30, 6, '#a06a34');
    ctx.beginPath(); ctx.arc(-24, 14, 8, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.brass; ctx.fill();
  } else if (item === 'log-page') {
    fillRR(ctx, -20, -24, 40, 48, 3, PALETTE.paper);
    ctx.strokeStyle = 'rgba(60,45,25,0.7)'; ctx.lineWidth = 2.5;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-13, -13 + i * 10); ctx.lineTo(13 - (i === 3 ? 10 : 0), -13 + i * 10); ctx.stroke(); }
    ctx.fillStyle = PALETTE.rust;
    ctx.beginPath(); ctx.moveTo(20, -24); ctx.lineTo(8, -24); ctx.lineTo(20, -12); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

export function drawInventoryBar(ctx, state) {
  fillRR(ctx, 0, 692, 1280, 108, 0, '#101820');
  ctx.fillStyle = PALETTE.brass; ctx.fillRect(0, 692, 1280, 3);
  text(ctx, 'INVENTORY — click an item, then click a lock', 24, 705, 12, PALETTE.brassLight, 'left', '700', 'ui-monospace, monospace');
  ITEM_ORDER.forEach((item, i) => {
    const r = slotRect(i);
    const owned = has(state, item);
    const selected = state.selected === item;
    fillRR(ctx, r.x, r.y + 4, r.w, r.h - 6, 10, selected ? '#3d3418' : '#1a2630');
    ctx.strokeStyle = selected ? PALETTE.brassLight : owned ? PALETTE.brass : 'rgba(160,175,185,0.35)';
    ctx.lineWidth = selected ? 3.5 : 2;
    rr(ctx, r.x, r.y + 4, r.w, r.h - 6, 10); ctx.stroke();
    if (owned) {
      drawItemIcon(ctx, item, r.x + r.w / 2, r.y + 30, 0.9);
      text(ctx, ITEMS[item].name, r.x + r.w / 2, r.y + 62, 14, PALETTE.cream);
      text(ctx, String(i + 1), r.x + 13, r.y + 17, 12, PALETTE.brassLight, 'center', '700', 'ui-monospace, monospace');
    } else {
      text(ctx, '?', r.x + r.w / 2, r.y + 32, 26, 'rgba(200,215,225,0.4)');
      text(ctx, 'not found yet', r.x + r.w / 2, r.y + 62, 12, 'rgba(200,215,225,0.45)');
    }
  });
  // Message log: what the room just told you, newest first.
  const lx = 560;
  text(ctx, 'KEEPER’S NOTES', lx, 705, 12, PALETTE.brassLight, 'left', '700', 'ui-monospace, monospace');
  wrapText(ctx, state.message, lx, 728, 696, 19, 16, PALETTE.cream);
  if (state.log[1]) wrapText(ctx, state.log[1], lx, 770, 696, 17, 13, 'rgba(220,230,238,0.55)');
}

export function wrapText(ctx, str, x, y, maxWidth, lineHeight, size, color) {
  ctx.font = `600 ${size}px Georgia, serif`;
  ctx.fillStyle = color; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const words = str.split(' ');
  let lineStr = '', ly = y;
  for (const word of words) {
    const trial = lineStr ? `${lineStr} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && lineStr) {
      ctx.fillText(lineStr, x, ly); ly += lineHeight; lineStr = word;
      if (ly > y + lineHeight * 2) break;
    } else lineStr = trial;
  }
  if (lineStr && ly <= y + lineHeight * 2) ctx.fillText(lineStr, x, ly);
}
