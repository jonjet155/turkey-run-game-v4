// draw.js — the shared drawing helpers: dramatic display type, HUD pills,
// ground shadows and soft shapes. Every big label in the game goes through
// dramaticText so the title, warnings and end screens share one loud,
// poster-like voice: heavy black font, warm gradient fill, thick dark
// outline and a hard drop shadow that reads from across the room.

import { PALETTE } from './config.js';

export const FONT_TITLE = '900 118px HeistSerif, "Noto Serif Display", Georgia, serif';
export const FONT_BIG = '900 64px HeistSans, "Noto Sans", sans-serif';
export const FONT_MED = '900 40px HeistSans, "Noto Sans", sans-serif';
export const FONT_SMALL = '900 26px HeistSans, "Noto Sans", sans-serif';
export const FONT_HUD = '900 24px HeistSans, "Noto Sans", sans-serif';
export const FONT_HUD_SMALL = '700 19px HeistSans, "Noto Sans", sans-serif';

export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

// A soft contact shadow under a character or prop: the pseudo-3D anchor
// that sells height. Shrinks and fades as the thing rises off the ground.
export function groundShadow(ctx, x, groundY, w, liftPx) {
  const k = Math.max(0.25, 1 - liftPx / 340);
  ctx.save();
  ctx.globalAlpha = 0.32 * k;
  ctx.fillStyle = '#241203';
  ellipse(ctx, x, groundY + 8, w * 0.62 * k + 8, 11 * k + 3);
  ctx.restore();
}

// Dramatic display text: gradient fill, thick outline, drop shadow.
// `opts`: { font, fillTop, fillBottom, outline, shadow, align, skew, spacing }
export function dramaticText(ctx, text, x, y, opts = {}) {
  const {
    font = FONT_BIG,
    fillTop = '#ffe27a',
    fillBottom = '#f08c1e',
    outline = '#3a1c0a',
    outlineWidth = 9,
    shadow = 'rgba(58,28,10,0.55)',
    shadowDy = 7,
    align = 'center',
    skew = 0,
    tracking = 0,
  } = opts;
  ctx.save();
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  if (skew) ctx.transform(1, 0, skew, 1, 0, 0);
  const w = ctx.measureText(text).width + tracking;
  const grad = ctx.createLinearGradient(0, y - 34, 0, y + 34);
  grad.addColorStop(0, fillTop);
  grad.addColorStop(0.55, '#ffd34d');
  grad.addColorStop(1, fillBottom);
  // Drop shadow pass (drawn first, offset down).
  ctx.save();
  ctx.translate(0, shadowDy);
  ctx.fillStyle = shadow;
  ctx.fillText(text, x, y);
  ctx.restore();
  // Thick outline pass, then the gradient fill.
  ctx.lineJoin = 'round';
  ctx.strokeStyle = outline;
  ctx.lineWidth = outlineWidth;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = grad;
  ctx.fillText(text, x, y);
  // A thin hot highlight along the top edge of the letters.
  ctx.save();
  ctx.globalAlpha = 0.85;
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.strokeText(text, x, y - 1.5);
  ctx.restore();
  ctx.restore();
  return w;
}

// Small loud label with a dark outline only (for warnings over the scene).
export function shoutText(ctx, text, x, y, font, fill, outline = '#3a1c0a') {
  ctx.save();
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 8;
  ctx.strokeStyle = outline;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
  ctx.restore();
}

// A high-contrast HUD pill: dark translucent body, warm rim, white text.
export function hudPill(ctx, x, y, w, h, accent = PALETTE.gold) {
  ctx.save();
  rr(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = 'rgba(32,16,6,0.82)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = accent;
  ctx.stroke();
  ctx.restore();
}

export function heart(ctx, x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 20, size / 20);
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.bezierCurveTo(-11, -4, -6, -12, 0, -6);
  ctx.bezierCurveTo(6, -12, 11, -4, 0, 6);
  ctx.closePath();
  ctx.fillStyle = filled ? '#e8392e' : 'rgba(255,255,255,0.25)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#5b1408';
  ctx.stroke();
  ctx.restore();
}
