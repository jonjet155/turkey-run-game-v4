// entities.js — every character and prop, drawn in code with shading and
// highlights so they read as solid, almost-3D figures: Gus the turkey
// (big, warm, detailed), the farmer (menacing, mid-stride, vision cone),
// the haystack to hide in, fences to jump, corn, the gravy-boat shield,
// and the kitchen hazards — oven with fire, carving knife, hot pan.

import { ellipse, groundShadow } from './draw.js';

// ---- Gus the turkey -----------------------------------------------------
// Drawn facing right, feet at (x, groundY), liftPx off the ground when
// jumping. `runPhase` drives the legs and bob; `hidden` tucks him into the
// haystack (only his tail and head peek out).

export function drawTurkey(ctx, x, groundY, liftPx, runPhase, hidden, s = 1) {
  const y = groundY - liftPx;
  const bob = Math.sin(runPhase * 2) * 3;
  groundShadow(ctx, x, groundY, 66 * s, liftPx);
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(s, s);
  if (hidden) {
    // Only the tail fan and the top of the head show above the hay.
    drawTailFan(ctx, -34, -58, 0.85);
    ctx.fillStyle = '#6b4423';
    ctx.beginPath();
    ctx.ellipse(6, -52, 20, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8392e';
    ctx.beginPath();
    ctx.ellipse(24, -40, 6, 10, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }
  // Tail fan behind the body.
  drawTailFan(ctx, -30, -46, 1);
  // Legs (running).
  const legSwing = Math.sin(runPhase) * 14;
  ctx.strokeStyle = '#e8702a';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -22);
  ctx.lineTo(-8 + legSwing, 0);
  ctx.moveTo(8, -22);
  ctx.lineTo(8 - legSwing, 0);
  ctx.stroke();
  ctx.fillStyle = '#e8702a';
  ellipse(ctx, -8 + legSwing, 0, 9, 4);
  ellipse(ctx, 8 - legSwing, 0, 9, 4);
  // Body: shaded brown oval with a cream belly.
  const bodyGrad = ctx.createLinearGradient(-40, -70, 40, 0);
  bodyGrad.addColorStop(0, '#8a5a28');
  bodyGrad.addColorStop(0.55, '#6b4423');
  bodyGrad.addColorStop(1, '#4e3016');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(0, -42, 44, 34, -0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c078';
  ctx.beginPath();
  ctx.ellipse(14, -30, 22, 18, -0.2, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = '#5b3a1e';
  ctx.beginPath();
  ctx.ellipse(-6, -44, 26, 16, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a4d24';
  ctx.beginPath();
  ctx.ellipse(-4, -46, 18, 10, -0.5, 0, Math.PI * 2);
  ctx.fill();
  // Neck and head.
  ctx.fillStyle = '#6b4423';
  ctx.beginPath();
  ctx.ellipse(30, -72, 12, 20, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a5a28';
  ctx.beginPath();
  ctx.arc(38, -92, 17, 0, Math.PI * 2);
  ctx.fill();
  // Wattle and snood.
  ctx.fillStyle = '#e8392e';
  ctx.beginPath();
  ctx.ellipse(44, -80, 6, 11, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(50, -100, 4, 8, 0.5, 0, Math.PI * 2);
  ctx.fill();
  // Beak.
  ctx.fillStyle = '#f7b733';
  ctx.beginPath();
  ctx.moveTo(52, -96);
  ctx.lineTo(68, -90);
  ctx.lineTo(52, -84);
  ctx.closePath();
  ctx.fill();
  // Determined eye with a white glint.
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(42, -96, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a0f08';
  ctx.beginPath();
  ctx.arc(44, -96, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTailFan(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const colors = ['#c94f16', '#e8702a', '#f7b733', '#4e7a2e', '#7a4d24'];
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate(i * 0.42);
    ctx.fillStyle = colors[i + 2];
    ctx.beginPath();
    ctx.ellipse(0, -34, 13, 38, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,243,214,0.85)';
    ctx.beginPath();
    ctx.ellipse(0, -58, 7, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// ---- The farmer ----------------------------------------------------------
// Menacing and mid-stride: one leg forward, pitchfork raised, eyes locked
// on the turkey. `mode` is 'patrol' | 'suspicious' | 'chase' | 'search'.
// Drawn facing right, feet at (x, groundY).

export function drawFarmer(ctx, x, groundY, walkPhase, mode) {
  const bob = Math.abs(Math.sin(walkPhase)) * 3;
  groundShadow(ctx, x, groundY, 60, 0);
  ctx.save();
  ctx.translate(x, groundY - bob);
  const stride = mode === 'chase' ? 22 : 13;
  const swing = Math.sin(walkPhase) * stride;
  // Legs: blue overalls, boots.
  ctx.strokeStyle = '#2e4a7a';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -58);
  ctx.lineTo(-6 + swing, -4);
  ctx.moveTo(6, -58);
  ctx.lineTo(6 - swing, -4);
  ctx.stroke();
  ctx.fillStyle = '#5b2d12';
  ellipse(ctx, -6 + swing, -4, 12, 6);
  ellipse(ctx, 6 - swing, -4, 12, 6);
  // Torso: red shirt, overalls bib, belly shading.
  const shirtGrad = ctx.createLinearGradient(-24, -130, 24, -50);
  shirtGrad.addColorStop(0, '#d9382a');
  shirtGrad.addColorStop(1, '#a31f14');
  ctx.fillStyle = shirtGrad;
  ctx.beginPath();
  ctx.ellipse(0, -92, 30, 40, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e4a7a';
  ctx.fillRect(-22, -118, 44, 44);
  ctx.fillStyle = '#f7b733';
  ctx.fillRect(-4, -96, 8, 8);
  // Arms: one pumping, one gripping the pitchfork.
  ctx.strokeStyle = '#d9382a';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-22, -108);
  ctx.lineTo(-38, -78 + Math.sin(walkPhase) * 8);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(22, -108);
  ctx.lineTo(40, -128);
  ctx.stroke();
  // Pitchfork, raised and catching the light.
  ctx.strokeStyle = '#8a8a8a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(40, -128);
  ctx.lineTo(66, -186);
  ctx.stroke();
  ctx.lineWidth = 4;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(66 + i * 8, -186);
    ctx.lineTo(66 + i * 10, -206);
    ctx.stroke();
  }
  // Head: beard, angry brows, straw hat with a red band.
  ctx.fillStyle = '#f0c8a0';
  ctx.beginPath();
  ctx.arc(4, -148, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e0d0';
  ctx.beginPath();
  ctx.ellipse(4, -132, 15, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // Eyes: narrowed, furious.
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(12, -152, 4.5, 0, Math.PI * 2);
  ctx.arc(0, -152, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a0f08';
  ctx.beginPath();
  ctx.arc(13, -152, 2.2, 0, Math.PI * 2);
  ctx.arc(1, -152, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3a1c0a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-3, -160);
  ctx.lineTo(4, -157);
  ctx.moveTo(9, -157);
  ctx.lineTo(16, -160);
  ctx.stroke();
  // Straw hat.
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath();
  ctx.ellipse(4, -162, 34, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(4, -166, 20, 12, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#c94f16';
  ctx.fillRect(-16, -168, 40, 7);
  ctx.restore();
}

// The farmer's vision cone: a wide, bright wedge of light sweeping ahead
// of him. `alert` tints it red when he is chasing. `dir` is 1 (looking
// right) or -1 (looking left, back at the turkey).
export function drawVisionCone(ctx, farmerX, groundY, mode, dir = 1) {
  const len = mode === 'chase' ? 620 : 470;
  const spread = mode === 'chase' ? 0.34 : 0.42;
  const baseY = groundY - 150;
  const tipX = farmerX + dir * len;
  ctx.save();
  const grad = ctx.createLinearGradient(farmerX, baseY, tipX, groundY);
  if (mode === 'chase') {
    grad.addColorStop(0, 'rgba(232,57,46,0.42)');
    grad.addColorStop(1, 'rgba(232,57,46,0.06)');
  } else {
    grad.addColorStop(0, 'rgba(255,226,122,0.38)');
    grad.addColorStop(1, 'rgba(255,226,122,0.05)');
  }
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(farmerX, baseY);
  ctx.lineTo(tipX, groundY - 150 + Math.tan(spread) * len * 0.55);
  ctx.lineTo(tipX, groundY);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = mode === 'chase' ? 'rgba(232,57,46,0.55)' : 'rgba(255,226,122,0.5)';
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(farmerX, baseY);
  ctx.lineTo(tipX, groundY - 150 + Math.tan(spread) * len * 0.55);
  ctx.moveTo(farmerX, baseY);
  ctx.lineTo(tipX, groundY);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

// ---- Haystack, fence, corn, gravy boat -----------------------------------

export function drawHaystack(ctx, x, groundY, s = 1) {
  groundShadow(ctx, x, groundY, 110, 0);
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(s, s);
  const g = ctx.createLinearGradient(0, -120, 0, 0);
  g.addColorStop(0, '#f0c45c');
  g.addColorStop(0.6, '#d9a441');
  g.addColorStop(1, '#a87c22');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-78, 0);
  ctx.quadraticCurveTo(-84, -84, -30, -108);
  ctx.quadraticCurveTo(0, -132, 30, -108);
  ctx.quadraticCurveTo(84, -84, 78, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a6420';
  ctx.lineWidth = 3;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 20, -108 + Math.abs(i) * 8);
    ctx.quadraticCurveTo(i * 22, -60, i * 18, -6);
    ctx.stroke();
  }
  ctx.strokeStyle = '#f7d47a';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    const hx = -60 + i * 17;
    ctx.beginPath();
    ctx.moveTo(hx, -40 - (i % 3) * 14);
    ctx.lineTo(hx + 8, -52 - (i % 3) * 14);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawFence(ctx, x, groundY, w = 120) {
  groundShadow(ctx, x + w / 2, groundY, w * 0.5, 0);
  ctx.save();
  ctx.translate(x, groundY);
  ctx.fillStyle = '#8a5a28';
  ctx.fillRect(0, -74, 10, 74);
  ctx.fillRect(w - 10, -74, 10, 74);
  ctx.fillStyle = '#a06a34';
  ctx.fillRect(-6, -68, w + 12, 10);
  ctx.fillRect(-6, -38, w + 12, 10);
  ctx.fillStyle = '#c98f4a';
  ctx.fillRect(-6, -68, w + 12, 4);
  ctx.restore();
}

export function drawCorn(ctx, x, y, s = 1, bob = 0) {
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(s, s);
  ctx.fillStyle = '#f7b733';
  ctx.beginPath();
  ctx.ellipse(0, 0, 16, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a020';
  for (let r = -2; r <= 2; r++) {
    for (let c = -1; c <= 1; c++) {
      ctx.beginPath();
      ctx.arc(c * 8, r * 9, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = '#4e7a2e';
  ctx.beginPath();
  ctx.ellipse(-12, 6, 8, 18, 0.5, 0, Math.PI * 2);
  ctx.ellipse(12, 6, 8, 18, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawGravyBoat(ctx, x, y, s = 1, bob = 0) {
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(s, s);
  // White ceramic boat with golden gravy, catching a highlight.
  ctx.fillStyle = '#fdf6e8';
  ctx.beginPath();
  ctx.moveTo(-30, -6);
  ctx.quadraticCurveTo(-34, 16, -12, 20);
  ctx.lineTo(18, 20);
  ctx.quadraticCurveTo(36, 14, 34, -10);
  ctx.quadraticCurveTo(20, 2, 0, 0);
  ctx.quadraticCurveTo(-18, -2, -30, -6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c9b896';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#c98f3f';
  ctx.beginPath();
  ctx.ellipse(2, -4, 24, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.beginPath();
  ctx.ellipse(-8, -6, 10, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  // Spout and handle.
  ctx.fillStyle = '#fdf6e8';
  ctx.beginPath();
  ctx.moveTo(30, -10);
  ctx.lineTo(44, -20);
  ctx.lineTo(40, -4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c9b896';
  ctx.beginPath();
  ctx.arc(-32, 4, 9, Math.PI * 0.4, Math.PI * 1.5);
  ctx.stroke();
  ctx.restore();
}

// ---- Kitchen hazards ------------------------------------------------------

export function drawOven(ctx, x, groundY, time) {
  groundShadow(ctx, x, groundY, 130, 0);
  ctx.save();
  ctx.translate(x, groundY);
  // Body with a brushed-steel gradient and a hot door window.
  const g = ctx.createLinearGradient(-80, -190, 80, 0);
  g.addColorStop(0, '#8a94a3');
  g.addColorStop(0.5, '#c9d2dc');
  g.addColorStop(1, '#6b7686');
  ctx.fillStyle = g;
  ctx.fillRect(-80, -196, 160, 196);
  ctx.strokeStyle = '#3a3f4a';
  ctx.lineWidth = 4;
  ctx.strokeRect(-80, -196, 160, 196);
  ctx.fillStyle = '#3a3f4a';
  ctx.fillRect(-80, -196, 160, 34);
  // Knobs.
  for (let i = -1; i <= 1; i++) {
    ctx.fillStyle = '#e8392e';
    ctx.beginPath();
    ctx.arc(i * 36, -179, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(i * 36 - 1, -188, 2, 8);
  }
  // Door window: roaring fire inside.
  ctx.fillStyle = '#1a0f08';
  ctx.fillRect(-62, -146, 124, 96);
  drawFire(ctx, 0, -56, 1.15, time);
  ctx.strokeStyle = '#8a8a8a';
  ctx.lineWidth = 5;
  ctx.strokeRect(-62, -146, 124, 96);
  // Handle bar.
  ctx.fillStyle = '#5b6b7a';
  ctx.fillRect(-70, -152, 140, 10);
  ctx.restore();
}

export function drawFire(ctx, x, y, s, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  for (let i = 0; i < 3; i++) {
    const flick = Math.sin(time * 9 + i * 2.2) * 6;
    const fs = 1 - i * 0.22;
    ctx.fillStyle = ['rgba(232,57,46,0.9)', 'rgba(247,140,30,0.9)', 'rgba(255,214,110,0.95)'][i];
    ctx.beginPath();
    ctx.moveTo(-26 * fs, 0);
    ctx.quadraticCurveTo(-30 * fs, -34 * fs + flick, -8 * fs, -52 * fs + flick);
    ctx.quadraticCurveTo(0, -72 * fs + flick, 8 * fs, -52 * fs + flick);
    ctx.quadraticCurveTo(30 * fs, -34 * fs + flick, 26 * fs, 0);
    ctx.closePath();
    ctx.fill();
  }
  // Embers rising.
  ctx.fillStyle = '#ffb347';
  for (let i = 0; i < 5; i++) {
    const ey = -((time * 40 + i * 23) % 70) - 10;
    const ex = Math.sin(time * 3 + i * 1.9) * 18;
    ctx.globalAlpha = 0.9 * (1 + ey / 80);
    ctx.beginPath();
    ctx.arc(ex, ey, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawKnife(ctx, x, y, s = 1, angle = -0.35) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(s, s);
  // Big carving knife, blade glinting, handle toward the turkey.
  const bladeGrad = ctx.createLinearGradient(-90, 0, 60, 0);
  bladeGrad.addColorStop(0, '#e8eef4');
  bladeGrad.addColorStop(0.5, '#b9c4d0');
  bladeGrad.addColorStop(1, '#7a8593');
  ctx.fillStyle = bladeGrad;
  ctx.beginPath();
  ctx.moveTo(-92, -10);
  ctx.lineTo(28, -12);
  ctx.quadraticCurveTo(62, -10, 66, 2);
  ctx.lineTo(28, 12);
  ctx.lineTo(-92, 10);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5b6b7a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.moveTo(-80, -7);
  ctx.lineTo(20, -9);
  ctx.lineTo(20, -4);
  ctx.lineTo(-80, -2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a1c0a';
  ctx.fillRect(-128, -13, 38, 26);
  ctx.fillStyle = '#5b2d12';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(-118 + i * 11, 0, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawHotPan(ctx, x, groundY, time, s = 1) {
  groundShadow(ctx, x, groundY, 90, 0);
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(s, s);
  // Frying pan, red-hot, sizzling.
  ctx.fillStyle = '#2e2e33';
  ctx.beginPath();
  ctx.ellipse(0, -16, 62, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8392e';
  ctx.beginPath();
  ctx.ellipse(0, -18, 52, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff7a3c';
  ctx.beginPath();
  ctx.ellipse(-8, -19, 30, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1a1a1a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(58, -16);
  ctx.lineTo(108, -30);
  ctx.stroke();
  // Sizzle sparks.
  ctx.fillStyle = '#ffe27a';
  for (let i = 0; i < 4; i++) {
    const sx = -40 + i * 26 + Math.sin(time * 7 + i) * 6;
    const sy = -30 - ((time * 50 + i * 31) % 26);
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
