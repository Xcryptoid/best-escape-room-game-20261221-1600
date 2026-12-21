// Room art: the whole lamp room drawn with layered canvas shapes — stone wall, storm
// window, the great Fresnel lens, tide painting, stopped clock, padlocked cabinet,
// dial safe, chain winch, keypad and the three-lock iron door, all in a single frame.
// State changes show in the art: cabinet ajar, chain slack, keypad green, safe open.

import { HOTSPOTS, PALETTE } from './config.js';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
export function fillRR(ctx, x, y, w, h, r, color) { rr(ctx, x, y, w, h, r); ctx.fillStyle = color; ctx.fill(); }
export function text(ctx, str, x, y, size, color, align = 'center', weight = '700', font = 'Georgia, serif') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function line(ctx, x1, y1, x2, y2, color, width = 2) {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
function circle(ctx, x, y, r, color) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill(); }
function shadow(ctx, x, y, w) {
  const g = ctx.createRadialGradient(x, y, 4, x, y, w / 2);
  g.addColorStop(0, 'rgba(0,0,0,0.45)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, w / 2, 14, 0, 0, Math.PI * 2); ctx.fill();
}

function drawWallAndFloor(ctx) {
  const wall = ctx.createLinearGradient(0, 56, 0, 648);
  wall.addColorStop(0, '#2c3e46'); wall.addColorStop(0.55, '#22333c'); wall.addColorStop(1, '#18262e');
  ctx.fillStyle = wall; ctx.fillRect(0, 56, 1280, 592);
  // Stone courses of the round tower wall.
  ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 2;
  for (let row = 0; row < 12; row++) {
    const y = 84 + row * 48;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke();
    const off = row % 2 ? 60 : 0;
    for (let x = off; x < 1280; x += 120) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 48); ctx.stroke(); }
  }
  // Warm pool of lamplight in the middle of the room.
  const glow = ctx.createRadialGradient(560, 420, 60, 560, 420, 640);
  glow.addColorStop(0, 'rgba(242,201,107,0.20)'); glow.addColorStop(1, 'rgba(242,201,107,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 56, 1280, 592);
  // Wooden floorboards running away from the viewer.
  const floor = ctx.createLinearGradient(0, 600, 0, 692);
  floor.addColorStop(0, '#4a3421'); floor.addColorStop(1, '#2e1f13');
  ctx.fillStyle = floor; ctx.fillRect(0, 600, 1280, 92);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  for (let i = 0; i <= 16; i++) line(ctx, i * 80, 692, 340 + i * 38, 600, 'rgba(0,0,0,0.35)', 2);
  line(ctx, 0, 600, 1280, 600, '#120b06', 4);
  // Worn rug with a faded compass rose.
  fillRR(ctx, 330, 612, 330, 52, 8, '#6e2f28');
  rr(ctx, 342, 618, 306, 40, 6); ctx.strokeStyle = '#c8a15a'; ctx.lineWidth = 2; ctx.stroke();
  circle(ctx, 495, 638, 15, 'none');
  ctx.strokeStyle = '#e8d9b0'; ctx.beginPath(); ctx.arc(495, 638, 14, 0, Math.PI * 2); ctx.stroke();
  line(ctx, 495, 624, 495, 652, '#e8d9b0', 2); line(ctx, 481, 638, 509, 638, '#e8d9b0', 2);
}

function drawWindow(ctx, time) {
  const x = 52, y = 104, w = 196, h = 268;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 70); ctx.quadraticCurveTo(x + w / 2, y - 44, x + w, y + 70);
  ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.clip();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#0b2239'); sky.addColorStop(0.6, '#14384f'); sky.addColorStop(1, '#1d5a66');
  ctx.fillStyle = sky; ctx.fillRect(x, y - 40, w, h + 40);
  circle(ctx, x + 142, y + 52, 24, '#e9eef2'); circle(ctx, x + 132, y + 44, 20, '#0e2a44');
  for (let i = 0; i < 26; i++) circle(ctx, x + ((i * 67) % w), y + ((i * 41) % 150), 1.6, 'rgba(255,255,255,0.8)');
  // White-capped storm sea.
  for (let r = 0; r < 6; r++) {
    ctx.strokeStyle = r % 2 ? 'rgba(220,240,245,0.75)' : 'rgba(120,190,200,0.6)';
    ctx.lineWidth = 3; ctx.beginPath();
    for (let px = 0; px <= w; px += 8) {
      const py = y + 176 + r * 16 + Math.sin(px / 22 + r * 1.7 + time / 700) * 4;
      px === 0 ? ctx.moveTo(x + px, py) : ctx.lineTo(x + px, py);
    }
    ctx.stroke();
  }
  // Rain streaks on the glass.
  ctx.strokeStyle = 'rgba(200,225,240,0.35)'; ctx.lineWidth = 1.5;
  for (let i = 0; i < 22; i++) {
    const rx = x + ((i * 53 + Math.floor(time / 30)) % w);
    const ry = y + ((i * 97 + Math.floor(time / 12)) % h);
    line(ctx, rx, ry, rx - 5, ry + 16, 'rgba(200,225,240,0.35)', 1.5);
  }
  ctx.restore();
  ctx.strokeStyle = '#0d1418'; ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 70); ctx.quadraticCurveTo(x + w / 2, y - 44, x + w, y + 70);
  ctx.lineTo(x + w, y + h); ctx.stroke();
  line(ctx, x + w / 2, y + 8, x + w / 2, y + h, '#0d1418', 7);
  line(ctx, x, y + 150, x + w, y + 150, '#0d1418', 7);
  fillRR(ctx, x - 8, y + h, w + 16, 14, 4, '#3a2a1a');
}

function drawCoat(ctx, state) {
  line(ctx, 318, 178, 318, 210, '#0d1418', 5);
  circle(ctx, 318, 176, 7, PALETTE.brass);
  const g = ctx.createLinearGradient(272, 196, 364, 392);
  g.addColorStop(0, '#7a4a22'); g.addColorStop(1, '#4c2c13');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(292, 210); ctx.quadraticCurveTo(318, 192, 344, 210);
  ctx.lineTo(362, 392); ctx.quadraticCurveTo(318, 406, 274, 392); ctx.closePath(); ctx.fill();
  line(ctx, 318, 214, 318, 392, 'rgba(0,0,0,0.4)', 3);
  for (let i = 0; i < 4; i++) circle(ctx, 306, 248 + i * 36, 4, PALETTE.brassLight);
  fillRR(ctx, 282, 322, 34, 30, 4, 'rgba(0,0,0,0.25)');
  fillRR(ctx, 322, 322, 34, 30, 4, 'rgba(0,0,0,0.25)');
  // A brass glint in the pocket until the key is found.
  if (!state.flags.coatSearched) circle(ctx, 339, 330, 5, PALETTE.brassLight);
  fillRR(ctx, 272, 392, 92, 10, 4, '#241708');
}

function drawShelfAndCrates(ctx) {
  fillRR(ctx, 368, 262, 88, 10, 3, '#3a2a1a');
  const bottleCols = ['#2e6b5e', '#7a3b2e', '#31597a'];
  bottleCols.forEach((c, i) => {
    const bx = 378 + i * 28;
    fillRR(ctx, bx, 226, 18, 36, 5, c);
    fillRR(ctx, bx + 5, 214, 8, 14, 3, c);
    fillRR(ctx, bx + 3, 240, 12, 12, 2, PALETTE.paper);
  });
  // Oil crate beside the cabinet.
  fillRR(ctx, 276, 566, 86, 82, 4, '#5a4026');
  ctx.strokeStyle = '#33220f'; ctx.lineWidth = 3; rr(ctx, 276, 566, 86, 82, 4); ctx.stroke();
  line(ctx, 276, 566, 362, 648, '#33220f', 3); line(ctx, 362, 566, 276, 648, '#33220f', 3);
  text(ctx, 'OIL', 319, 607, 17, PALETTE.paper);
}

export function drawPaintingScene(ctx, x, y, w, h, counted) {
  // The clue in plain sight: 4 gulls, 1 boat, 7 stars, 9 waves — countable in the art.
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#274b6b'); sky.addColorStop(0.62, '#7d94a6'); sky.addColorStop(0.63, '#1d5a66'); sky.addColorStop(1, '#14384f');
  ctx.fillStyle = sky; ctx.fillRect(x, y, w, h);
  const starPos = [[0.08, 0.14], [0.2, 0.3], [0.36, 0.1], [0.55, 0.22], [0.72, 0.1], [0.86, 0.26], [0.94, 0.12]];
  starPos.forEach(([sx, sy]) => {
    const px = x + sx * w, py = y + sy * h, r = Math.max(4, w * 0.016);
    ctx.fillStyle = '#ffe9a8'; ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, rad = i % 2 ? r * 0.45 : r;
      const vx = px + Math.cos(a) * rad, vy = py + Math.sin(a) * rad;
      i === 0 ? ctx.moveTo(vx, vy) : ctx.lineTo(vx, vy);
    }
    ctx.closePath(); ctx.fill();
  });
  // Four gulls.
  [[0.16, 0.42], [0.34, 0.36], [0.58, 0.44], [0.8, 0.38]].forEach(([gx, gy]) => {
    const px = x + gx * w, py = y + gy * h, s = w * 0.045;
    ctx.strokeStyle = '#f4f6f7'; ctx.lineWidth = Math.max(2, w * 0.008); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(px - s, py); ctx.quadraticCurveTo(px - s * 0.4, py - s * 0.7, px, py);
    ctx.quadraticCurveTo(px + s * 0.4, py - s * 0.7, px + s, py); ctx.stroke();
    circle(ctx, px, py + 2, Math.max(2, w * 0.008), '#f4f6f7');
  });
  // One boat with a white sail.
  const bx = x + w * 0.5, by = y + h * 0.66, bs = w * 0.16;
  ctx.fillStyle = '#f4e8cf';
  ctx.beginPath(); ctx.moveTo(bx, by - bs * 1.15); ctx.lineTo(bx, by); ctx.lineTo(bx + bs * 0.85, by); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d9c9a3';
  ctx.beginPath(); ctx.moveTo(bx - 4, by - bs * 0.9); ctx.lineTo(bx - 4, by); ctx.lineTo(bx - bs * 0.62, by); ctx.closePath(); ctx.fill();
  line(ctx, bx, by - bs * 1.25, bx, by + 4, '#33220f', Math.max(2, w * 0.01));
  ctx.fillStyle = '#6e2f28';
  ctx.beginPath(); ctx.moveTo(bx - bs * 0.85, by + 4); ctx.lineTo(bx + bs * 0.95, by + 4);
  ctx.lineTo(bx + bs * 0.6, by + bs * 0.42); ctx.lineTo(bx - bs * 0.5, by + bs * 0.42); ctx.closePath(); ctx.fill();
  // Nine wave crests along the bottom.
  ctx.strokeStyle = '#cfe8ec'; ctx.lineWidth = Math.max(2, w * 0.009);
  for (let i = 0; i < 9; i++) {
    const wx = x + (i + 0.5) * (w / 9), wy = y + h * (0.86 + (i % 2) * 0.05), wr = w / 22;
    ctx.beginPath(); ctx.arc(wx, wy, wr, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  }
  if (counted) {
    text(ctx, '4 gulls · 1 boat · 7 stars · 9 waves', x + w / 2, y + h - 12, Math.max(13, w * 0.045), '#ffe9a8');
  }
}

function drawPainting(ctx) {
  fillRR(ctx, 460, 110, 268, 184, 6, '#8a6a2f');
  fillRR(ctx, 468, 118, 252, 168, 3, '#5a4318');
  drawPaintingScene(ctx, 476, 126, 236, 152, false);
}

function drawClock(ctx) {
  fillRR(ctx, 772, 104, 88, 148, 40, '#4c2c13');
  circle(ctx, 816, 152, 40, '#e8d9b0');
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(816, 152, 40, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    line(ctx, 816 + Math.sin(a) * 32, 152 - Math.cos(a) * 32, 816 + Math.sin(a) * 37, 152 - Math.cos(a) * 37, '#33220f', 2.5);
  }
  text(ctx, '12', 816, 124, 13, '#33220f'); text(ctx, '6', 816, 182, 13, '#33220f');
  // Stopped at 8:25 — hour hand just past 8, minute hand on 5.
  const hourA = ((8 + 25 / 60) / 12) * Math.PI * 2, minA = (25 / 60) * Math.PI * 2;
  line(ctx, 816, 152, 816 + Math.sin(hourA) * 20, 152 - Math.cos(hourA) * 20, '#101820', 5);
  line(ctx, 816, 152, 816 + Math.sin(minA) * 30, 152 - Math.cos(minA) * 30, '#101820', 3.5);
  circle(ctx, 816, 152, 4, PALETTE.rust);
  // Pendulum frozen mid-swing, glass door below.
  fillRR(ctx, 792, 200, 48, 44, 6, 'rgba(180,215,230,0.18)');
  line(ctx, 816, 202, 830, 232, PALETTE.brass, 3);
  circle(ctx, 832, 236, 8, PALETTE.brassLight);
}

function drawLens(ctx, time) {
  shadow(ctx, 554, 650, 330);
  // Pedestal and rotating base.
  fillRR(ctx, 478, 560, 152, 88, 6, '#23303a');
  fillRR(ctx, 462, 544, 184, 22, 6, '#31434f');
  for (let i = 0; i < 6; i++) circle(ctx, 486 + i * 28, 604, 5, PALETTE.brass);
  text(ctx, 'GULLROCK · 1897', 554, 632, 14, PALETTE.brassLight);
  // Light beams sweeping the room.
  const sway = Math.sin(time / 2600) * 26;
  const beam = ctx.createLinearGradient(554, 430, 60, 330 + sway);
  beam.addColorStop(0, 'rgba(255,225,150,0.30)'); beam.addColorStop(1, 'rgba(255,225,150,0)');
  ctx.fillStyle = beam;
  ctx.beginPath(); ctx.moveTo(554, 430); ctx.lineTo(40, 300 + sway); ctx.lineTo(40, 430 + sway); ctx.closePath(); ctx.fill();
  const beam2 = ctx.createLinearGradient(554, 430, 1020, 330 - sway);
  beam2.addColorStop(0, 'rgba(255,225,150,0.22)'); beam2.addColorStop(1, 'rgba(255,225,150,0)');
  ctx.fillStyle = beam2;
  ctx.beginPath(); ctx.moveTo(554, 430); ctx.lineTo(1024, 300 - sway); ctx.lineTo(1024, 430 - sway); ctx.closePath(); ctx.fill();
  // Fresnel lens: stacked prism rings around a bright core.
  const cx = 554, cy = 432;
  const halo = ctx.createRadialGradient(cx, cy, 10, cx, cy, 190);
  halo.addColorStop(0, 'rgba(255,230,160,0.55)'); halo.addColorStop(1, 'rgba(255,230,160,0)');
  ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(cx, cy, 190, 0, Math.PI * 2); ctx.fill();
  for (let ring = 5; ring >= 1; ring--) {
    const w = 52 + ring * 27, h = 34 + ring * 19;
    ctx.beginPath(); ctx.ellipse(cx, cy, w, h, 0, 0, Math.PI * 2);
    ctx.fillStyle = ring % 2 ? 'rgba(242,201,107,0.20)' : 'rgba(160,215,225,0.16)';
    ctx.fill();
    ctx.strokeStyle = ring % 2 ? 'rgba(242,201,107,0.75)' : 'rgba(190,230,238,0.65)';
    ctx.lineWidth = 3; ctx.stroke();
  }
  // Vertical prism ribs.
  ctx.strokeStyle = 'rgba(255,240,200,0.4)'; ctx.lineWidth = 2;
  for (let i = -4; i <= 4; i++) {
    ctx.beginPath(); ctx.ellipse(cx, cy, Math.abs(i) * 34 + 8, 128, 0, 0, Math.PI * 2); ctx.stroke();
  }
  const core = ctx.createRadialGradient(cx, cy, 2, cx, cy, 46);
  core.addColorStop(0, '#fffbe8'); core.addColorStop(0.55, '#ffd968'); core.addColorStop(1, 'rgba(255,180,60,0)');
  ctx.fillStyle = core; ctx.beginPath(); ctx.ellipse(cx, cy, 46, 62, 0, 0, Math.PI * 2); ctx.fill();
  fillRR(ctx, cx - 8, cy - 150, 16, 26, 4, '#31434f');
  fillRR(ctx, cx - 70, cy + 122, 140, 14, 5, '#31434f');
}

function drawCabinet(ctx, state) {
  shadow(ctx, 165, 650, 240);
  fillRR(ctx, 58, 452, 214, 196, 6, '#3d2c18');
  fillRR(ctx, 68, 462, 194, 176, 4, '#543d20');
  if (state.flags.cabinetOpen) {
    fillRR(ctx, 78, 472, 120, 156, 4, '#1c130a');
    for (let i = 0; i < 3; i++) { fillRR(ctx, 90 + i * 36, 500, 24, 44, 5, ['#2e6b5e', '#7a3b2e', '#31597a'][i]); }
    fillRR(ctx, 84, 566, 108, 8, 3, '#6b4e28');
    // Door swung open toward the viewer.
    ctx.fillStyle = '#6b4e28';
    ctx.beginPath(); ctx.moveTo(198, 462); ctx.lineTo(262, 492); ctx.lineTo(262, 648); ctx.lineTo(198, 638); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#33220f'; ctx.lineWidth = 3; ctx.stroke();
    circle(ctx, 214, 552, 6, PALETTE.brass);
  } else {
    line(ctx, 165, 462, 165, 638, '#241708', 4);
    for (const px of [84, 180]) {
      rr(ctx, px, 478, 66, 132, 4); ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 3; ctx.stroke();
    }
    // The padlock, big enough to read across the room.
    ctx.strokeStyle = '#c8ccd2'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(165, 528, 21, Math.PI, 0); ctx.stroke();
    fillRR(ctx, 138, 528, 54, 48, 8, '#8a6a2f');
    fillRR(ctx, 138, 528, 54, 14, 8, PALETTE.brassLight);
    circle(ctx, 165, 548, 7, '#241708');
    fillRR(ctx, 162, 548, 6, 14, 3, '#241708');
  }
  text(ctx, 'TOOLS', 165, 478, 15, PALETTE.paper);
}

function drawDesk(ctx) {
  shadow(ctx, 822, 478, 220);
  fillRR(ctx, 728, 420, 188, 16, 4, '#543d20');
  fillRR(ctx, 740, 436, 16, 44, 3, '#3d2c18');
  fillRR(ctx, 888, 436, 16, 44, 3, '#3d2c18');
  // Open logbook.
  ctx.fillStyle = PALETTE.paper;
  ctx.beginPath(); ctx.moveTo(822, 392); ctx.quadraticCurveTo(782, 380, 752, 390);
  ctx.lineTo(752, 420); ctx.quadraticCurveTo(782, 412, 822, 422); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(822, 392); ctx.quadraticCurveTo(862, 380, 892, 390);
  ctx.lineTo(892, 420); ctx.quadraticCurveTo(862, 412, 822, 422); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(60,45,25,0.65)'; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    line(ctx, 762, 398 + i * 8, 812, 394 + i * 8, 'rgba(60,45,25,0.6)', 2);
    line(ctx, 832, 394 + i * 8, 882, 398 + i * 8, 'rgba(60,45,25,0.6)', 2);
  }
  // Oil lamp with a live flame.
  fillRR(ctx, 896, 398, 22, 22, 5, PALETTE.brass);
  const flame = ctx.createRadialGradient(907, 388, 1, 907, 388, 26);
  flame.addColorStop(0, 'rgba(255,240,190,0.95)'); flame.addColorStop(1, 'rgba(255,170,60,0)');
  ctx.fillStyle = flame; ctx.beginPath(); ctx.arc(907, 388, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffca6a';
  ctx.beginPath(); ctx.ellipse(907, 390, 5, 10, 0, 0, Math.PI * 2); ctx.fill();
  // Mug and spectacles.
  fillRR(ctx, 736, 400, 20, 20, 4, '#7a3b2e');
  ctx.strokeStyle = PALETTE.brassLight; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(872, 432, 9, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(894, 432, 9, 0, Math.PI * 2); ctx.stroke();
}

function drawSafe(ctx, state) {
  shadow(ctx, 816, 650, 210);
  fillRR(ctx, 728, 486, 176, 162, 10, '#1f2b33');
  fillRR(ctx, 740, 498, 152, 138, 8, '#2c3e46');
  if (state.flags.safeOpen) {
    fillRR(ctx, 752, 510, 104, 114, 6, '#0d1418');
    fillRR(ctx, 760, 596, 88, 20, 4, '#1d4e4a');
    ctx.fillStyle = '#3d2c18';
    ctx.beginPath(); ctx.moveTo(856, 498); ctx.lineTo(904, 522); ctx.lineTo(904, 648); ctx.lineTo(856, 636); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 3; ctx.stroke();
  } else {
    // Three number wheels and a brass dial ring.
    for (let i = 0; i < 3; i++) {
      const wx = 762 + i * 44;
      fillRR(ctx, wx, 516, 36, 48, 6, '#101820');
      text(ctx, String(state.dials[i]), wx + 18, 541, 30, PALETTE.brassLight, 'center', '700', 'ui-monospace, monospace');
    }
    ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(816, 602, 26, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5;
      line(ctx, 816 + Math.sin(a) * 20, 602 - Math.cos(a) * 20, 816 + Math.sin(a) * 26, 602 - Math.cos(a) * 26, PALETTE.brassLight, 2.5);
    }
    circle(ctx, 816, 602, 7, PALETTE.brassLight);
  }
  text(ctx, 'SAFE', 816, 506, 13, PALETTE.paper);
}

function drawKeypad(ctx, state) {
  fillRR(ctx, 938, 286, 76, 118, 8, '#141c22');
  ctx.strokeStyle = state.flags.keypadOpen ? '#57c785' : PALETTE.rust; ctx.lineWidth = 3;
  rr(ctx, 938, 286, 76, 118, 8); ctx.stroke();
  fillRR(ctx, 948, 296, 56, 24, 4, state.flags.keypadOpen ? '#173d28' : '#3d1d16');
  text(ctx, state.flags.keypadOpen ? 'OPEN' : '● ● ● ●', 976, 309, 13, state.flags.keypadOpen ? '#8fe3ae' : '#ff9d7a', 'center', '700', 'ui-monospace, monospace');
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
    const bx = 948 + c * 20, by = 328 + r * 18;
    fillRR(ctx, bx, by, 16, 14, 3, '#2c3e46');
    text(ctx, ['1','2','3','4','5','6','7','8','9','C','0','⌫'][r * 3 + c], bx + 8, by + 8, 10, PALETTE.cream, 'center', '700', 'ui-monospace, monospace');
  }
}

function drawWinch(ctx, state) {
  shadow(ctx, 972, 586, 120);
  fillRR(ctx, 934, 500, 76, 80, 8, '#23303a');
  circle(ctx, 972, 516, 30, '#31434f');
  ctx.strokeStyle = '#8a929c'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(972, 516, 22, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(972, 516, 13, 0, Math.PI * 2); ctx.stroke();
  if (state.flags.crankFitted || state.flags.chainClear) {
    line(ctx, 972, 516, 1006, 486, '#c8ccd2', 7);
    fillRR(ctx, 1000, 468, 13, 30, 6, '#8a5a2e');
  } else {
    circle(ctx, 972, 516, 8, '#101820');
    text(ctx, 'NO CRANK', 972, 566, 12, '#ff9d7a');
  }
  text(ctx, 'WINCH', 972, 490, 12, PALETTE.paper);
}

function drawDoor(ctx, state) {
  const x = 1028, y = 128, w = 204, h = 520;
  shadow(ctx, x + w / 2, 654, 230);
  // Stone arch.
  ctx.fillStyle = '#31434f';
  ctx.beginPath();
  ctx.moveTo(x - 14, y + h); ctx.lineTo(x - 14, y + 80);
  ctx.quadraticCurveTo(x + w / 2, y - 62, x + w + 14, y + 80);
  ctx.lineTo(x + w + 14, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y + 84);
  ctx.quadraticCurveTo(x + w / 2, y - 40, x, y + 84); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
  const iron = ctx.createLinearGradient(x, y, x + w, y);
  iron.addColorStop(0, '#2b3942'); iron.addColorStop(0.5, '#3d505c'); iron.addColorStop(1, '#22303a');
  ctx.fillStyle = state.flags.escaped ? '#ffe9b8' : iron;
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 84);
  ctx.quadraticCurveTo(x + w / 2, y - 40, x + w, y + 84); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
  if (!state.flags.escaped) {
    // Riveted iron bands and a barred peep window.
    for (const by of [240, 380, 520]) {
      fillRR(ctx, x + 6, by, w - 12, 26, 4, 'rgba(0,0,0,0.28)');
      for (let i = 0; i < 6; i++) circle(ctx, x + 24 + i * 32, by + 13, 4.5, '#9fb2bd');
    }
    fillRR(ctx, x + 62, y + 58, 80, 62, 30, '#0d2233');
    for (let i = 0; i < 4; i++) line(ctx, x + 78 + i * 16, y + 62, x + 78 + i * 16, y + 116, '#5a6b75', 5);
    // Big ring handle and iron keyhole plate.
    ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(x + 150, 428, 24, 0, Math.PI * 2); ctx.stroke();
    circle(ctx, x + 150, 402, 9, PALETTE.brass);
    fillRR(ctx, x + 34, 404, 44, 66, 8, state.flags.doorOpen ? '#57c785' : '#8a6a2f');
    circle(ctx, x + 56, 430, 8, '#101820');
    fillRR(ctx, x + 52, 430, 8, 20, 4, '#101820');
    text(ctx, state.flags.doorOpen ? 'TURNED' : 'IRON LOCK', x + 56, 486, 11, PALETTE.paper);
    // The chain across the door, until the winch winds it away.
    if (!state.flags.chainClear) {
      ctx.strokeStyle = '#c8ccd2'; ctx.lineWidth = 6;
      for (let i = 0; i < 9; i++) {
        const cxp = x + 16 + i * 22, cyp = 332 + Math.sin(i / 8 * Math.PI) * 20;
        ctx.beginPath(); ctx.ellipse(cxp, cyp, 13, 8, i % 2 ? 0.5 : -0.5, 0, Math.PI * 2); ctx.stroke();
      }
      fillRR(ctx, x + 84, 344, 36, 34, 6, '#8a6a2f');
      circle(ctx, x + 102, 360, 6, '#241708');
    } else {
      text(ctx, 'CHAIN CLEAR ✓', x + w / 2, 340, 15, '#8fe3ae');
    }
    if (state.flags.keypadOpen) text(ctx, 'KEYPAD BOLT CLEAR ✓', x + w / 2, 300, 14, '#8fe3ae');
  }
}

// Small brass pills naming each lock and clue, so the room reads in one glance.
const LABEL_POS = {
  painting: [594, 96], clock: [816, 86], window: [150, 86], coat: [318, 416],
  cabinet: [165, 434], lens: [428, 316], safe: [816, 668], desk: [822, 336],
  keypad: [976, 268], winch: [972, 434], door: [1130, 92], rug: [398, 598],
};
function drawLabels(ctx, state, time) {
  for (const spot of HOTSPOTS) {
    const [lx, ly] = LABEL_POS[spot.id];
    ctx.font = '700 12px ui-monospace, monospace';
    const w = ctx.measureText(spot.id === 'cabinet' && state.flags.cabinetOpen ? 'TOOL CABINET · OPEN' : spot.label).width + 18;
    const hovered = state.hover === spot.id;
    fillRR(ctx, lx - w / 2, ly - 11, w, 22, 11, hovered ? PALETTE.brass : 'rgba(10,16,20,0.78)');
    ctx.strokeStyle = 'rgba(242,201,107,0.65)'; ctx.lineWidth = 1.5;
    rr(ctx, lx - w / 2, ly - 11, w, 22, 11); ctx.stroke();
    const label = spot.id === 'cabinet' && state.flags.cabinetOpen ? 'TOOL CABINET · OPEN' : spot.label;
    text(ctx, label, lx, ly + 1, 12, hovered ? '#241708' : PALETTE.brassLight, 'center', '700', 'ui-monospace, monospace');
    if (hovered) {
      ctx.strokeStyle = PALETTE.brassLight; ctx.lineWidth = 2.5; ctx.setLineDash([7, 6]);
      rr(ctx, spot.x, spot.y, spot.w, spot.h, 10); ctx.stroke(); ctx.setLineDash([]);
    }
  }
  // Gentle sparkle on the next unsearched hiding places.
  const pulse = 3 + Math.sin(time / 320) * 1.6;
  if (!state.flags.coatSearched) circle(ctx, 339, 330, pulse, 'rgba(255,233,168,0.9)');
  if (!state.flags.rugLifted) circle(ctx, 640, 630, pulse, 'rgba(255,233,168,0.9)');
}

export function drawRoom(ctx, state, time) {
  drawWallAndFloor(ctx);
  drawWindow(ctx, time);
  drawCoat(ctx, state);
  drawShelfAndCrates(ctx);
  drawPainting(ctx);
  drawClock(ctx);
  drawDesk(ctx);
  drawLens(ctx, time);
  drawCabinet(ctx, state);
  drawSafe(ctx, state);
  drawKeypad(ctx, state);
  drawWinch(ctx, state);
  drawDoor(ctx, state);
  drawHangingLantern(ctx, time);
  drawLabels(ctx, state, time);
  // Vignette to keep the unease at the edges.
  const v = ctx.createRadialGradient(640, 400, 420, 640, 400, 860);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = v; ctx.fillRect(0, 56, 1280, 636);
}

// A spare oil lantern swinging gently from a ceiling hook in the corner —
// the keeper's backup light, and a reminder that the lamp must never go out.
export function drawHangingLantern(ctx, time) {
  const sway = Math.sin(time / 1400) * 7;
  const hx = 905, hy = 56;
  const lx = hx + sway, ly = 150;
  ctx.strokeStyle = '#0d1418'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(lx, ly - 34); ctx.stroke();
  ctx.beginPath(); ctx.arc(lx, ly - 30, 8, Math.PI, 0); ctx.stroke();
  const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 62);
  glow.addColorStop(0, 'rgba(255,214,120,0.5)');
  glow.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(lx, ly, 62, 0, Math.PI * 2); ctx.fill();
  fillRR(ctx, lx - 16, ly - 26, 32, 10, 4, '#31434f');
  fillRR(ctx, lx - 13, ly - 16, 26, 34, 5, 'rgba(255,226,160,0.9)');
  ctx.fillStyle = '#ff9d3c';
  ctx.beginPath(); ctx.ellipse(lx, ly + 2, 5, 11, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#31434f'; ctx.lineWidth = 2.5;
  for (const dx of [-13, 0, 13]) {
    ctx.beginPath(); ctx.moveTo(lx + dx, ly - 16); ctx.lineTo(lx + dx, ly + 18); ctx.stroke();
  }
  fillRR(ctx, lx - 17, ly + 18, 34, 9, 4, '#31434f');
}
