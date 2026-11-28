// backgrounds.js — the real-looking backgrounds and the pseudo-3D depth.
// Three worlds, one canvas: BARNYARD (blue sky, sun, clouds, birds, barn,
// receding fence, hay, pumpkins), KITCHEN (window light shafts, tiled floor
// in perspective, counters, pots, plates, steam) and WOODS (dawn sky,
// layered pines in atmospheric haze, fog bands, god rays, drifting leaves).
// Depth is faked the honest way: 4 parallax layers, ground shadows, things
// shrinking toward the horizon, far layers paler than near ones, and a
// foreground fringe that overlaps the action at the bottom of the frame.

import { GROUND_Y, VIEW_H, VIEW_W } from './config.js';

// Deterministic 0..1 hash so props stay put as the world scrolls.
function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function cloud(ctx, x, y, s, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(x, y, 62 * s, 20 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 38 * s, y + 6 * s, 40 * s, 15 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 42 * s, y + 5 * s, 44 * s, 16 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function sun(ctx, x, y, r, core, glow) {
  const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 2.6);
  g.addColorStop(0, glow);
  g.addColorStop(1, 'rgba(255,220,120,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.45, 0, Math.PI * 2);
  ctx.fill();
}

function bird(ctx, x, y, s, flap) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  const w = Math.sin(flap) * 6;
  ctx.beginPath();
  ctx.moveTo(-12, 0);
  ctx.quadraticCurveTo(-5, -8 - w, 0, 0);
  ctx.quadraticCurveTo(5, -8 - w, 12, 0);
  ctx.stroke();
  ctx.restore();
}

function pineTree(ctx, x, baseY, h, color, alpha = 1, trunk = true) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  const w = h * 0.42;
  for (let i = 0; i < 3; i++) {
    const ty = baseY - h * (0.25 + i * 0.26);
    const tw = w * (1 - i * 0.26);
    ctx.beginPath();
    ctx.moveTo(x - tw / 2, ty + h * 0.22);
    ctx.lineTo(x, ty - h * 0.22);
    ctx.lineTo(x + tw / 2, ty + h * 0.22);
    ctx.closePath();
    ctx.fill();
  }
  if (trunk) {
    ctx.fillStyle = '#5b3a1e';
    ctx.fillRect(x - 5, baseY - h * 0.12, 10, h * 0.12);
  }
  ctx.restore();
}

function hayBale(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.ellipse(0, 0, 52, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a87c22';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, -4, 40, 20, 0, Math.PI, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, 4, 40, 20, 0, 0, Math.PI);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(168,124,34,0.7)';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 16, -22);
    ctx.lineTo(i * 14, 22);
    ctx.stroke();
  }
  ctx.restore();
}

function pumpkin(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#e8702a';
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d95f16';
  ctx.beginPath();
  ctx.ellipse(-9, 0, 10, 19, 0, 0, Math.PI * 2);
  ctx.ellipse(9, 0, 10, 19, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4e7a2e';
  ctx.fillRect(-3, -26, 6, 10);
  ctx.restore();
}

function barn(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#a63d1f';
  ctx.fillRect(-90, -110, 180, 110);
  ctx.beginPath();
  ctx.moveTo(-104, -110);
  ctx.lineTo(0, -168);
  ctx.lineTo(104, -110);
  ctx.closePath();
  ctx.fillStyle = '#7e2c14';
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.fillRect(-34, -72, 68, 72);
  ctx.strokeStyle = '#5b2d12';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-34, -72); ctx.lineTo(34, 0);
  ctx.moveTo(34, -72); ctx.lineTo(-34, 0);
  ctx.stroke();
  ctx.fillStyle = '#f7b733';
  ctx.fillRect(-14, -150, 28, 24);
  ctx.restore();
}

// ---- far skies ---------------------------------------------------------

function skyFarm(ctx, time) {
  const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  g.addColorStop(0, '#5fb2ee');
  g.addColorStop(0.55, '#a5dcf7');
  g.addColorStop(1, '#fdf0c0');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
  sun(ctx, 1060, 108, 46, '#ffdf6b', 'rgba(255,214,110,0.55)');
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 317 + time * 12) % 1500) - 110;
    cloud(ctx, cx, 70 + hash(i) * 90, 0.8 + hash(i + 9) * 0.7, 0.92);
  }
  for (let i = 0; i < 4; i++) {
    const bx = ((i * 430 + time * 46) % 1500) - 110;
    bird(ctx, bx, 150 + hash(i + 3) * 70, 0.9, time * 6 + i * 2);
  }
  // Rolling green hills on the horizon.
  ctx.fillStyle = '#8fbf6a';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y - 60);
  ctx.quadraticCurveTo(320, GROUND_Y - 150, 640, GROUND_Y - 70);
  ctx.quadraticCurveTo(960, GROUND_Y - 130, VIEW_W, GROUND_Y - 55);
  ctx.lineTo(VIEW_W, GROUND_Y);
  ctx.lineTo(0, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7cb35c';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y - 30);
  ctx.quadraticCurveTo(400, GROUND_Y - 95, 820, GROUND_Y - 38);
  ctx.quadraticCurveTo(1080, GROUND_Y - 70, VIEW_W, GROUND_Y - 28);
  ctx.lineTo(VIEW_W, GROUND_Y);
  ctx.lineTo(0, GROUND_Y);
  ctx.closePath();
  ctx.fill();
}

function skyKitchen(ctx, time) {
  // Warm interior wall, sunlit window left, hanging lamp right.
  const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  g.addColorStop(0, '#e8b06a');
  g.addColorStop(0.6, '#f3cf9a');
  g.addColorStop(1, '#e0a55e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
  // Window with bright daylight and a light shaft across the room.
  ctx.save();
  ctx.fillStyle = '#7ec8f2';
  ctx.fillRect(120, 90, 260, 240);
  ctx.fillStyle = '#cfeefb';
  ctx.fillRect(132, 102, 236, 216);
  sun(ctx, 300, 170, 34, '#ffdf6b', 'rgba(255,214,110,0.5)');
  cloud(ctx, 210, 250, 0.7, 0.95);
  cloud(ctx, 330, 290, 0.55, 0.95);
  ctx.strokeStyle = '#8a5a28';
  ctx.lineWidth = 10;
  ctx.strokeRect(120, 90, 260, 240);
  ctx.beginPath();
  ctx.moveTo(250, 90); ctx.lineTo(250, 330);
  ctx.moveTo(120, 210); ctx.lineTo(380, 210);
  ctx.stroke();
  const shaft = ctx.createLinearGradient(120, 330, 700, GROUND_Y);
  shaft.addColorStop(0, 'rgba(255,246,200,0.5)');
  shaft.addColorStop(1, 'rgba(255,246,200,0)');
  ctx.fillStyle = shaft;
  ctx.beginPath();
  ctx.moveTo(130, 330); ctx.lineTo(380, 330);
  ctx.lineTo(760, GROUND_Y); ctx.lineTo(430, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // Hanging lamp: a thick cord and a wide shade, glowing warm.
  ctx.strokeStyle = '#5b2d12';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(980, 0); ctx.lineTo(980, 78);
  ctx.stroke();
  ctx.fillStyle = '#c94f16';
  ctx.beginPath();
  ctx.moveTo(928, 78); ctx.lineTo(1032, 78); ctx.lineTo(1008, 134); ctx.lineTo(952, 134);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffe27a';
  ctx.beginPath();
  ctx.ellipse(980, 134, 28, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  const lg = ctx.createRadialGradient(980, 150, 8, 980, 150, 190);
  lg.addColorStop(0, 'rgba(255,224,140,0.5)');
  lg.addColorStop(1, 'rgba(255,224,140,0)');
  ctx.fillStyle = lg;
  ctx.fillRect(790, 0, 380, 420);
  // Framed picture + wall clock.
  ctx.fillStyle = '#fff3d6';
  ctx.fillRect(560, 110, 130, 96);
  ctx.strokeStyle = '#8a5a28';
  ctx.lineWidth = 6;
  ctx.strokeRect(560, 110, 130, 96);
  ctx.fillStyle = '#e8702a';
  ctx.beginPath();
  ctx.arc(625, 158, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4e7a2e';
  ctx.fillRect(618, 132, 14, 14);
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath();
  ctx.arc(1150, 150, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5b2d12';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(1150, 150); ctx.lineTo(1150, 122);
  ctx.moveTo(1150, 150); ctx.lineTo(1172, 158);
  ctx.stroke();
}

function skyWoods(ctx, time) {
  // Dawn: amber horizon, soft pink band, pale blue top, low sun, god rays.
  const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  g.addColorStop(0, '#8fc3ee');
  g.addColorStop(0.45, '#ffd9a0');
  g.addColorStop(0.75, '#ffb347');
  g.addColorStop(1, '#ffe9b8');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
  sun(ctx, 640, 470, 58, '#fff0a8', 'rgba(255,220,130,0.6)');
  // God rays fanning from the low sun.
  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = '#fff6c8';
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(640, 470);
    ctx.lineTo(640 + i * 130 - 26, 0);
    ctx.lineTo(640 + i * 130 + 26, 0);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  // Far pine ridge, hazed pale; nearer ridge darker — atmospheric depth.
  // The hazed ridge carries no trunks: bare triangles read as far forest.
  for (let i = 0; i < 26; i++) {
    const x = i * 52 + hash(i + 40) * 30;
    pineTree(ctx, x, GROUND_Y - 58, 150 + hash(i) * 90, '#7fae8e', 0.55, false);
  }
  for (let i = 0; i < 18; i++) {
    const x = i * 76 + hash(i + 80) * 40;
    pineTree(ctx, x, GROUND_Y - 30, 200 + hash(i + 5) * 110, '#3f7a4e', 0.8, false);
  }
  // Fog bands drifting over the clearing — wide, flat, barely there.
  ctx.save();
  for (let i = 0; i < 3; i++) {
    const fx = ((time * 22 + i * 520) % 1700) - 220;
    ctx.globalAlpha = 0.09;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(fx, GROUND_Y - 96 - i * 26, 380, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// ---- mid layers: props that scroll with parallax ----------------------

function midFarm(ctx, scroll) {
  // Barn far left of the run, fence posts shrinking to the horizon.
  const barnX = 420 - (scroll * 0.25) % 2600;
  if (barnX > -260 && barnX < VIEW_W + 260) barn(ctx, barnX, GROUND_Y - 8, 1.05);
  // Receding fence: posts get smaller and closer together toward the back.
  ctx.fillStyle = '#8a5a28';
  for (let i = 0; i < 14; i++) {
    const sx = 60 + i * 92 - ((scroll * 0.55) % 92);
    const depth = 0.75 + (i % 4) * 0.08;
    ctx.fillRect(sx, GROUND_Y - 96 * depth, 10, 96 * depth);
  }
  ctx.fillStyle = '#a06a34';
  ctx.fillRect(0, GROUND_Y - 78, VIEW_W, 8);
  ctx.fillRect(0, GROUND_Y - 46, VIEW_W, 8);
  // Hay bales and pumpkins dotted along the field.
  for (let i = 0; i < 6; i++) {
    const wx = i * 560 + hash(i + 21) * 200;
    const sx = wx - (scroll * 0.7) % 3360;
    const x = sx < -120 ? sx + 3360 : sx;
    if (x > -140 && x < VIEW_W + 140) {
      hayBale(ctx, x, GROUND_Y - 18, 0.9 + hash(i + 7) * 0.35);
      pumpkin(ctx, x + 96, GROUND_Y - 6, 0.85);
      pumpkin(ctx, x + 128, GROUND_Y - 4, 0.6);
    }
  }
}

function midKitchen(ctx, scroll) {
  // Back counter with pots, plates and a fruit bowl; a rug on the tiles.
  ctx.fillStyle = '#7e4a22';
  ctx.fillRect(0, GROUND_Y - 168, VIEW_W, 26);
  ctx.fillStyle = '#a06a34';
  ctx.fillRect(0, GROUND_Y - 172, VIEW_W, 8);
  // Pots and pans on the counter.
  for (let i = 0; i < 5; i++) {
    const px = 150 + i * 240 - ((scroll * 0.35) % 240);
    ctx.fillStyle = i % 2 ? '#5b6b7a' : '#c94f16';
    ctx.beginPath();
    ctx.arc(px, GROUND_Y - 172, 34, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(px - 40, GROUND_Y - 176, 80, 6);
    ctx.fillStyle = '#f7b733';
    ctx.beginPath();
    ctx.arc(px + 90, GROUND_Y - 178, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8702a';
    ctx.beginPath();
    ctx.arc(px + 90, GROUND_Y - 178, 14, 0, Math.PI * 2);
    ctx.fill();
  }
  // Plates on a wooden wall shelf.
  ctx.fillStyle = '#8a5a28';
  ctx.fillRect(640, GROUND_Y - 214, 560, 12);
  ctx.fillStyle = '#a06a34';
  ctx.fillRect(640, GROUND_Y - 214, 560, 4);
  ctx.fillStyle = '#fff3d6';
  for (let i = 0; i < 4; i++) {
    const px = 700 + i * 130 - ((scroll * 0.3) % 130);
    ctx.beginPath();
    ctx.ellipse(px, GROUND_Y - 250, 34, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  // Hanging ladles and spatulas — bowls at the end, never bare hooks.
  ctx.strokeStyle = '#5b6b7a';
  ctx.lineWidth = 5;
  for (let i = 0; i < 3; i++) {
    const ux = 1080 + i * 60;
    ctx.beginPath();
    ctx.moveTo(ux, 300);
    ctx.lineTo(ux, 372);
    ctx.stroke();
    ctx.fillStyle = '#8a94a3';
    ctx.beginPath();
    ctx.arc(ux, 388, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5b6b7a';
    ctx.beginPath();
    ctx.arc(ux, 388, 9, 0, Math.PI * 2);
    ctx.fill();
  }
}

function midWoods(ctx, scroll, time) {
  // Mid pines, a fallen log, mushrooms, ferns — brighter than the ridge.
  for (let i = 0; i < 8; i++) {
    const wx = i * 420 + hash(i + 61) * 160;
    const sx = wx - (scroll * 0.6) % 3360;
    const x = sx < -160 ? sx + 3360 : sx;
    if (x > -180 && x < VIEW_W + 180) {
      pineTree(ctx, x, GROUND_Y - 6, 260 + hash(i + 3) * 120, '#2c6b3a', 0.95, false);
    }
  }
  // Fallen log with mushrooms.
  const lx = 900 - ((scroll * 0.6) % 1800);
  ctx.fillStyle = '#6b4423';
  ctx.beginPath();
  ctx.ellipse(lx, GROUND_Y - 14, 150, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a5a28';
  ctx.beginPath();
  ctx.ellipse(lx - 140, GROUND_Y - 14, 22, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8392e';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(lx - 60 + i * 55, GROUND_Y - 42, 12, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.fillRect(lx - 64 + i * 55, GROUND_Y - 42, 8, 10);
    ctx.fillStyle = '#e8392e';
  }
  // Fireflies drifting in the dawn light.
  ctx.save();
  for (let i = 0; i < 10; i++) {
    const fx = (hash(i + 91) * VIEW_W + Math.sin(time * 0.7 + i * 2.1) * 40 + 1280) % 1280;
    const fy = 300 + hash(i + 17) * 220 + Math.cos(time * 0.9 + i) * 18;
    ctx.globalAlpha = 0.35 + 0.3 * Math.sin(time * 2 + i * 1.7);
    ctx.fillStyle = '#ffe27a';
    ctx.beginPath();
    ctx.arc(fx, fy, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// ---- ground ------------------------------------------------------------

function groundFarm(ctx, scroll, time) {
  const g = ctx.createLinearGradient(0, GROUND_Y, 0, VIEW_H);
  g.addColorStop(0, '#c98f3f');
  g.addColorStop(0.25, '#a8762e');
  g.addColorStop(1, '#7c5420');
  ctx.fillStyle = g;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  // Dirt path with pebbles and straw flecks.
  ctx.fillStyle = '#d9ab5e';
  ctx.fillRect(0, GROUND_Y, VIEW_W, 26);
  for (let i = 0; i < 40; i++) {
    const wx = i * 173 + hash(i + 5) * 90;
    const sx = wx - (scroll % 1730) * 1;
    const x = ((sx % 1730) + 1730) % 1730 - 200;
    ctx.fillStyle = hash(i) > 0.5 ? '#8a5f28' : '#e8c078';
    ctx.beginPath();
    ctx.ellipse(x, GROUND_Y + 34 + hash(i + 2) * 110, 7 + hash(i) * 8, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Grass tufts along the top edge.
  ctx.strokeStyle = '#4e7a2e';
  ctx.lineWidth = 3;
  for (let i = 0; i < 46; i++) {
    const x = i * 29 - ((scroll * 1.0) % 29);
    const hgt = 12 + hash(i + 31) * 14;
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y + 2);
    ctx.lineTo(x - 4, GROUND_Y - hgt);
    ctx.moveTo(x + 5, GROUND_Y + 2);
    ctx.lineTo(x + 8, GROUND_Y - hgt * 0.8);
    ctx.stroke();
  }
}

function groundKitchen(ctx, scroll) {
  // Checkerboard tiles in gentle perspective: rows shrink a little toward
  // the back wall, grout lines staying readable, never a zigzag.
  const rows = 5;
  for (let r = 0; r < rows; r++) {
    const y0 = GROUND_Y + (r * r * 5) + r * 24;
    const y1 = GROUND_Y + ((r + 1) * (r + 1) * 5) + (r + 1) * 24;
    const tileW = 168 - r * 14;
    const off = (scroll * (0.6 + r * 0.12)) % tileW;
    for (let c = -2; c < 11; c++) {
      const x = c * tileW - off;
      ctx.fillStyle = (c + r) % 2 === 0 ? '#f3e2c2' : '#c96f3a';
      ctx.beginPath();
      ctx.moveTo(x, y0);
      ctx.lineTo(x + tileW, y0);
      ctx.lineTo(x + tileW + 3, y1);
      ctx.lineTo(x + 3, y1);
      ctx.closePath();
      ctx.fill();
    }
  }
  // Warm rug under the run.
  ctx.fillStyle = '#a63d1f';
  ctx.fillRect(0, GROUND_Y + 96, VIEW_W, 44);
  ctx.fillStyle = '#f7b733';
  ctx.fillRect(0, GROUND_Y + 96, VIEW_W, 6);
  ctx.fillRect(0, GROUND_Y + 134, VIEW_W, 6);
  ctx.fillStyle = '#fff3d6';
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.arc(80 + i * 160, GROUND_Y + 118, 9, 0, Math.PI * 2);
    ctx.fill();
  }
}

function groundWoods(ctx, scroll, time) {
  const g = ctx.createLinearGradient(0, GROUND_Y, 0, VIEW_H);
  g.addColorStop(0, '#7ba24a');
  g.addColorStop(0.4, '#5d8438');
  g.addColorStop(1, '#3c5c22');
  ctx.fillStyle = g;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  // Mossy path and scattered leaves.
  ctx.fillStyle = '#8fae5e';
  ctx.beginPath();
  ctx.ellipse(640, GROUND_Y + 80, 700, 42, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 26; i++) {
    const wx = i * 211 + hash(i + 77) * 120;
    const x = ((wx - scroll) % 1400 + 1400) % 1400 - 60;
    ctx.save();
    ctx.translate(x, GROUND_Y + 30 + hash(i + 4) * 120);
    ctx.rotate(hash(i) * 3);
    ctx.fillStyle = ['#e8702a', '#f7b733', '#c94f16'][i % 3];
    ctx.beginPath();
    ctx.ellipse(0, 0, 10, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Ferns along the top edge.
  ctx.strokeStyle = '#2c6b3a';
  ctx.lineWidth = 4;
  for (let i = 0; i < 30; i++) {
    const x = i * 44 - ((scroll * 1.0) % 44);
    const hgt = 18 + hash(i + 55) * 22;
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y + 2);
    ctx.quadraticCurveTo(x - 10, GROUND_Y - hgt, x - 18, GROUND_Y - hgt - 6);
    ctx.moveTo(x, GROUND_Y + 2);
    ctx.quadraticCurveTo(x + 10, GROUND_Y - hgt, x + 18, GROUND_Y - hgt - 6);
    ctx.stroke();
  }
}

// ---- foreground fringe (drawn over the entities) -----------------------

export function drawForeground(ctx, stage, scroll, time) {
  ctx.save();
  if (stage === 'BARNYARD') {
    // Tall grass blades sweeping in from the bottom corners.
    ctx.strokeStyle = '#3f6b24';
    ctx.lineWidth = 5;
    for (let i = 0; i < 16; i++) {
      const x = i * 84 - ((scroll * 1.15) % 84);
      const hgt = 34 + hash(i + 101) * 40;
      ctx.beginPath();
      ctx.moveTo(x, VIEW_H);
      ctx.quadraticCurveTo(x - 12, VIEW_H - hgt, x - 24, VIEW_H - hgt - 10);
      ctx.stroke();
    }
  } else if (stage === 'KITCHEN') {
    // Table edge at the very bottom, with a spoon and a crumb or two.
    ctx.fillStyle = '#5b3a1e';
    ctx.fillRect(0, VIEW_H - 26, VIEW_W, 26);
    ctx.fillStyle = '#8a5a28';
    ctx.fillRect(0, VIEW_H - 26, VIEW_W, 5);
    ctx.fillStyle = '#c9c9c9';
    ctx.beginPath();
    ctx.ellipse(1120, VIEW_H - 12, 34, 8, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(1148, VIEW_H - 16, 60, 7);
  } else {
    // Fern fronds and a sunlit branch overhead in the woods.
    ctx.strokeStyle = '#244d1e';
    ctx.lineWidth = 6;
    for (let i = 0; i < 12; i++) {
      const x = i * 110 - ((scroll * 1.15) % 110);
      ctx.beginPath();
      ctx.moveTo(x, VIEW_H);
      ctx.quadraticCurveTo(x + 16, VIEW_H - 60, x + 34, VIEW_H - 96);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// ---- particles ----------------------------------------------------------

export function drawParticles(ctx, stage, time, dt, scroll) {
  ctx.save();
  if (stage === 'BARNYARD') {
    // Dust motes kicked up in the sunlight.
    for (let i = 0; i < 22; i++) {
      const x = (hash(i + 201) * VIEW_W + time * (14 + hash(i) * 20) + scroll * 0.2) % VIEW_W;
      const y = GROUND_Y - 20 - hash(i + 8) * 180 + Math.sin(time + i) * 8;
      ctx.globalAlpha = 0.25 + 0.2 * Math.sin(time * 2 + i);
      ctx.fillStyle = '#fff3d6';
      ctx.beginPath();
      ctx.arc(x, y, 2.5 + hash(i + 3) * 2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage === 'KITCHEN') {
    // Steam curls rising from the pots on the counter.
    for (let i = 0; i < 12; i++) {
      const px = 150 + (i % 5) * 240 + Math.sin(time * 1.4 + i * 2) * 14;
      const py = GROUND_Y - 190 - ((time * 34 + i * 47) % 150);
      ctx.globalAlpha = 0.28 * (1 - (GROUND_Y - 190 - py) / 150);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(px, py, 9 + ((time * 10 + i * 13) % 8), 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Leaves drifting down through the dawn light.
    for (let i = 0; i < 18; i++) {
      const x = (hash(i + 301) * VIEW_W + Math.sin(time * 0.6 + i) * 60 + time * 12) % VIEW_W;
      const y = (hash(i + 17) * 500 + time * (26 + hash(i) * 22)) % 560 + 40;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(time * 1.2 + i);
      ctx.globalAlpha = 0.75;
      ctx.fillStyle = ['#e8702a', '#f7b733', '#c94f16'][i % 3];
      ctx.beginPath();
      ctx.ellipse(0, 0, 9, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();
}

// ---- main entry points ---------------------------------------------------

export function drawBackground(ctx, stage, scroll, time) {
  if (stage === 'KITCHEN') {
    skyKitchen(ctx, time);
    midKitchen(ctx, scroll);
  } else if (stage === 'WOODS') {
    skyWoods(ctx, time);
    midWoods(ctx, scroll, time);
  } else {
    skyFarm(ctx, time);
    midFarm(ctx, scroll);
  }
}

export function drawGround(ctx, stage, scroll, time) {
  if (stage === 'KITCHEN') groundKitchen(ctx, scroll);
  else if (stage === 'WOODS') groundWoods(ctx, scroll, time);
  else groundFarm(ctx, scroll, time);
}
