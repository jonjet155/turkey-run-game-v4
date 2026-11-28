// main.js — THE TURKEY HEIST: game loop, screens and HUD.
// A 2D canvas auto-runner in plain JavaScript: Gus the turkey sprints
// through BARNYARD, KITCHEN and WOODS, jumps fences and hazards, hides in
// haystacks from a farmer who patrols, grows suspicious and chases, and
// must reach 1000 m before the FEAST CLOCK runs out. Title, caught and
// escaped screens, restart with R, WebAudio sounds, staged ?shot= states
// for the entry's screenshots.

import { GROUND_Y, TURKEY_X, VIEW_H, VIEW_W } from './config.js';
import { World, formatClock } from './world.js';
import { drawBackground, drawForeground, drawGround, drawParticles } from './backgrounds.js';
import {
  drawCorn, drawFarmer, drawFence, drawGravyBoat, drawHaystack,
  drawHotPan, drawKnife, drawOven, drawTurkey, drawVisionCone,
} from './entities.js';
import { clearQueues, consumeJump, consumeMute, consumeRestart, consumeStart, downHeld, initInput } from './input.js';
import { sfx, toggleMute, unlockAudio } from './audio.js';
import { applyShot } from './shots.js';
import {
  FONT_BIG, FONT_HUD, FONT_HUD_SMALL, FONT_MED, FONT_SMALL, FONT_TITLE,
  dramaticText, heart, hudPill, shoutText,
} from './draw.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot') || '';

const world = new World();
let screen = applyShot(world, shotName); // 'title' | 'playing' | 'escaped'
const frozenShot = shotName === 'farm' || shotName === 'kitchen' || shotName === 'end';
let titleTime = 0;
let endTime = 0;

initInput(canvas, () => unlockAudio());

function startRun() {
  world.reset();
  screen = 'playing';
  clearQueues();
  sfx.click();
}

function drawWorldScene() {
  const stage = world.stage().name;
  const scroll = world.distancePx;
  const time = world.time;
  drawBackground(ctx, stage, scroll, time);
  drawGround(ctx, stage, scroll, time);
  // The farmer's vision cone lies on the ground behind the turkey.
  const farmerX = TURKEY_X - world.farmerGap;
  if (farmerX > -80 && (world.farmerMode === 'suspicious' || world.farmerMode === 'chase')) {
    drawVisionCone(ctx, farmerX, GROUND_Y, world.farmerMode);
  }
  // Obstacles behind the turkey first, then the turkey, then the rest.
  const sorted = [...world.obstacles].sort((a, b) => world.screenX(a) - world.screenX(b));
  for (const ob of sorted) {
    const sx = world.screenX(ob);
    if (sx > TURKEY_X + 40 || sx < -260) continue;
    drawObstacle(ob, sx, time);
  }
  drawFarmerAt(farmerX, time);
  const hay = world.nearHaystack();
  drawTurkey(ctx, TURKEY_X, GROUND_Y, world.turkeyLift, world.runPhase, world.hidden);
  if (hay && world.hidden) {
    // The haystack he is hiding in draws over him.
    drawObstacle(hay, world.screenX(hay), time);
  }
  for (const ob of sorted) {
    const sx = world.screenX(ob);
    if (sx <= TURKEY_X + 40 || sx > VIEW_W + 260) continue;
    drawObstacle(ob, sx, time);
  }
  drawParticles(ctx, stage, time, 0, scroll);
  drawForeground(ctx, stage, scroll, time);
}

function drawObstacle(ob, sx, time) {
  if (ob.type === 'fence') drawFence(ctx, sx, GROUND_Y, ob.w);
  else if (ob.type === 'hay') drawHaystack(ctx, sx + ob.w / 2, GROUND_Y, 1);
  else if (ob.type === 'oven') drawOven(ctx, sx + ob.w / 2, GROUND_Y, time);
  else if (ob.type === 'knife') drawKnife(ctx, sx + 60, GROUND_Y - 16, 1, -0.28);
  else if (ob.type === 'pan') drawHotPan(ctx, sx + ob.w / 2, GROUND_Y, time, 1);
  else if (ob.type === 'corn') drawCorn(ctx, sx, GROUND_Y + (ob.yOff || -90), 1, Math.sin(time * 3 + ob.id) * 5);
  else if (ob.type === 'gravy') drawGravyBoat(ctx, sx, GROUND_Y + (ob.yOff || -70), 1, Math.sin(time * 3 + ob.id) * 5);
}

function drawFarmerAt(x, time) {
  if (x < -160 || x > VIEW_W + 160) return;
  drawFarmer(ctx, x, GROUND_Y, world.farmerWalk, world.farmerMode);
  // "?" while suspicious, "!" while chasing — big, loud, above his hat.
  if (world.farmerMode === 'suspicious') {
    shoutText(ctx, '?', x + 6, GROUND_Y - 232, FONT_BIG, '#ffe27a');
  } else if (world.farmerMode === 'chase') {
    const pulse = 1 + Math.sin(time * 10) * 0.08;
    ctx.save();
    ctx.translate(x + 6, GROUND_Y - 232);
    ctx.scale(pulse, pulse);
    shoutText(ctx, '!', 0, 0, FONT_BIG, '#ff5a3c');
    ctx.restore();
  } else if (world.farmerMode === 'search') {
    shoutText(ctx, '...', x + 6, GROUND_Y - 226, FONT_MED, '#fff3d6');
  }
}

function drawWarnings() {
  // Big labels over near hazards so the danger reads at a glance.
  for (const ob of world.obstacles) {
    const sx = world.screenX(ob);
    if (sx < TURKEY_X + 80 || sx > TURKEY_X + 520) continue;
    if (ob.type === 'oven') shoutText(ctx, 'OVEN!', sx + 80, GROUND_Y - 250, FONT_MED, '#ff8a3c');
    else if (ob.type === 'knife') shoutText(ctx, 'KNIFE!', sx + 60, GROUND_Y - 110, FONT_MED, '#ff5a3c');
    else if (ob.type === 'pan') shoutText(ctx, 'HOT PAN!', sx + 65, GROUND_Y - 110, FONT_MED, '#ff8a3c');
  }
  // Floating score events.
  ctx.save();
  ctx.font = FONT_MED;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const e of world.events) {
    ctx.globalAlpha = Math.min(1, e.t * 1.6);
    shoutText(ctx, e.text, e.x, e.y - (1.1 - e.t) * 40, FONT_MED, e.color);
  }
  ctx.restore();
  // Hide prompt when Gus runs past a haystack.
  const hay = world.nearHaystack();
  if (hay && !world.hidden && world.turkeyOnGround) {
    const pulse = 0.75 + Math.sin(world.time * 6) * 0.25;
    ctx.save();
    ctx.globalAlpha = pulse;
    shoutText(ctx, 'HOLD ↓ TO HIDE!', TURKEY_X + 40, GROUND_Y - 210, FONT_SMALL, '#7dff8a');
    ctx.restore();
  }
  if (world.hidden) {
    shoutText(ctx, 'HIDDEN!', TURKEY_X + 40, GROUND_Y - 220, FONT_MED, '#7dff8a');
  }
}

function drawHUD() {
  const stage = world.stage();
  // Top-left: score pill.
  hudPill(ctx, 24, 20, 300, 56);
  ctx.save();
  ctx.font = FONT_HUD_SMALL;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f7b733';
  ctx.fillText('SCORE', 44, 48);
  ctx.font = FONT_HUD;
  ctx.fillStyle = '#ffffff';
  ctx.fillText(String(world.score).padStart(5, '0'), 130, 49);
  ctx.restore();
  // Top-center: stage + distance pill.
  hudPill(ctx, 440, 20, 400, 56);
  ctx.save();
  ctx.font = FONT_HUD;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`${stage.name}  •  ${Math.floor(world.meters)} m`, 640, 49);
  ctx.restore();
  // Top-right: FEAST CLOCK pill — red and pulsing under a minute.
  const low = world.clock < 60;
  const clockColor = low ? '#ff5a3c' : '#f7b733';
  hudPill(ctx, 956, 20, 300, 56, low ? '#ff5a3c' : '#f7b733');
  ctx.save();
  ctx.font = FONT_HUD_SMALL;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = clockColor;
  ctx.fillText('DINNER IN', 976, 48);
  ctx.font = FONT_HUD;
  ctx.fillStyle = '#ffffff';
  const pulse = low ? 1 + Math.sin(world.time * 8) * 0.06 : 1;
  ctx.translate(1120, 49);
  ctx.scale(pulse, pulse);
  ctx.textAlign = 'center';
  ctx.fillText(formatClock(world.clock), 0, 0);
  ctx.restore();
  // Hearts row + shield badge under the score.
  for (let i = 0; i < 3; i++) {
    heart(ctx, 52 + i * 40, 104, 30, i < world.hearts);
  }
  if (world.shield) {
    hudPill(ctx, 150, 84, 168, 40, '#9fd8ff');
    ctx.save();
    ctx.fillStyle = '#9fd8ff';
    ctx.beginPath();
    ctx.moveTo(172, 92);
    ctx.lineTo(184, 92);
    ctx.lineTo(184, 104);
    ctx.quadraticCurveTo(184, 114, 178, 118);
    ctx.quadraticCurveTo(172, 114, 172, 104);
    ctx.closePath();
    ctx.fill();
    ctx.font = FONT_HUD_SMALL;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SHIELD', 240, 105);
    ctx.restore();
  }
  // Farmer gap bar: how close the farmer is behind Gus.
  const gapFrac = Math.max(0, Math.min(1, world.farmerGap / 700));
  hudPill(ctx, 24, 140, 300, 40, '#e8702a');
  ctx.save();
  ctx.font = FONT_HUD_SMALL;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = world.farmerMode === 'chase' ? '#ff5a3c' : '#ffd34d';
  ctx.fillText(world.farmerMode === 'chase' ? 'FARMER! RUN!' : 'FARMER', 44, 161);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(150, 150, 150, 18);
  ctx.fillStyle = world.farmerMode === 'chase' ? '#ff5a3c' : world.farmerMode === 'suspicious' ? '#f7b733' : '#7dff8a';
  ctx.fillRect(150, 150, 150 * (1 - gapFrac), 18);
  ctx.restore();
  // Red flash after a hit.
  if (world.flash > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.4, world.flash);
    ctx.fillStyle = '#e8392e';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.restore();
  }
}

function drawTitle(dt) {
  titleTime += dt;
  // The farm at golden hour behind the title, farmer mid-stride with his
  // cone sweeping back at the turkey and a "!" over his hat — never still.
  const stage = 'BARNYARD';
  drawBackground(ctx, stage, titleTime * 40, titleTime);
  drawGround(ctx, stage, titleTime * 40, titleTime);
  const farmerX = 1000 + Math.sin(titleTime * 0.9) * 26;
  drawVisionCone(ctx, farmerX, GROUND_Y, 'chase', -1);
  drawFarmer(ctx, farmerX, GROUND_Y, titleTime * 9, 'chase');
  const pulse = 1 + Math.sin(titleTime * 5) * 0.07;
  ctx.save();
  ctx.translate(farmerX + 6, GROUND_Y - 232);
  ctx.scale(pulse, pulse);
  shoutText(ctx, '!', 0, 0, FONT_BIG, '#ff5a3c');
  ctx.restore();
  // Gus, big and front-center-left, mid-run.
  drawTurkey(ctx, 330, GROUND_Y, 26 + Math.abs(Math.sin(titleTime * 4)) * 30, titleTime * 11, false, 1.25);
  drawHaystack(ctx, 150, GROUND_Y, 0.9);
  drawFence(ctx, 1120, GROUND_Y, 120);
  drawCorn(ctx, 560, GROUND_Y - 150, 1.1, Math.sin(titleTime * 3) * 6);
  drawCorn(ctx, 620, GROUND_Y - 150, 1.1, Math.sin(titleTime * 3 + 1) * 6);
  drawParticles(ctx, stage, titleTime, 0, titleTime * 40);
  drawForeground(ctx, stage, titleTime * 40, titleTime);
  // Title block: huge serif poster type with a warm gradient, over a soft
  // glow that fades at its edges — never a muddy slab over the sky.
  const band = ctx.createLinearGradient(0, 60, 0, 320);
  band.addColorStop(0, 'rgba(32,16,6,0)');
  band.addColorStop(0.22, 'rgba(32,16,6,0.28)');
  band.addColorStop(0.78, 'rgba(32,16,6,0.28)');
  band.addColorStop(1, 'rgba(32,16,6,0)');
  ctx.fillStyle = band;
  ctx.fillRect(0, 60, VIEW_W, 260);
  dramaticText(ctx, 'THE TURKEY', 640, 140, { font: FONT_TITLE, fillTop: '#fff3d6', fillBottom: '#f7b733' });
  dramaticText(ctx, 'HEIST', 640, 248, { font: '900 150px HeistSerif, Georgia, serif', fillTop: '#ffe27a', fillBottom: '#e8702a' });
  ctx.save();
  ctx.font = FONT_MED;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 7;
  ctx.strokeStyle = '#3a1c0a';
  ctx.strokeText('GUS MUST ESCAPE THANKSGIVING DINNER', 640, 322);
  ctx.fillStyle = '#fff3d6';
  ctx.fillText('GUS MUST ESCAPE THANKSGIVING DINNER', 640, 322);
  ctx.restore();
  // Start prompt, pulsing.
  const a = 0.65 + Math.sin(titleTime * 4) * 0.35;
  ctx.save();
  ctx.globalAlpha = a;
  dramaticText(ctx, 'PRESS SPACE OR CLICK TO START', 640, 700, {
    font: FONT_MED, fillTop: '#ffffff', fillBottom: '#ffd34d', outlineWidth: 7, shadowDy: 5,
  });
  ctx.restore();
  // Controls strip.
  hudPill(ctx, 290, 736, 700, 40);
  ctx.save();
  ctx.font = FONT_HUD_SMALL;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff3d6';
  ctx.fillText('SPACE jump   •   HOLD ↓ hide in hay   •   R restart   •   M mute', 640, 757);
  ctx.restore();
}

function drawEnd(dt) {
  endTime += dt;
  const escaped = world.over === 'escaped';
  const stage = escaped ? 'WOODS' : 'BARNYARD';
  drawBackground(ctx, stage, endTime * 20, endTime + 3);
  drawGround(ctx, stage, endTime * 20, endTime + 3);
  if (escaped) {
    // Gus celebrates off to the right, clear of the centered text.
    drawTurkey(ctx, 1040, GROUND_Y, 20 + Math.abs(Math.sin(endTime * 3)) * 26, endTime * 9, false);
    drawParticles(ctx, stage, endTime, 0, endTime * 20);
  } else {
    // The farmer stands over a very sorry, very caught turkey — both off
    // to the sides, clear of the centered text.
    drawFarmer(ctx, 950, GROUND_Y, 0.6, 'patrol');
    drawTurkey(ctx, 330, GROUND_Y, 0, 0, false);
    ctx.save();
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = '#1a0f08';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.restore();
  }
  drawForeground(ctx, stage, endTime * 20, endTime + 3);
  // End banner: a soft glow that fades at its edges, never a muddy slab.
  const eband = ctx.createLinearGradient(0, 150, 0, 450);
  eband.addColorStop(0, 'rgba(32,16,6,0)');
  eband.addColorStop(0.22, 'rgba(32,16,6,0.34)');
  eband.addColorStop(0.78, 'rgba(32,16,6,0.34)');
  eband.addColorStop(1, 'rgba(32,16,6,0)');
  ctx.fillStyle = eband;
  ctx.fillRect(0, 150, VIEW_W, 300);
  if (escaped) {
    dramaticText(ctx, 'ESCAPED!', 640, 230, { font: '900 150px HeistSerif, Georgia, serif', fillTop: '#fff3d6', fillBottom: '#7dff8a' });
    dramaticText(ctx, 'GUS IS FREE!', 640, 330, { font: FONT_BIG, fillTop: '#ffffff', fillBottom: '#ffd34d' });
  } else if (world.over === 'dinner') {
    dramaticText(ctx, 'DINNER IS SERVED!', 640, 230, { font: '900 110px HeistSerif, Georgia, serif', fillTop: '#ffe27a', fillBottom: '#e8392e' });
    dramaticText(ctx, 'THE CLOCK RAN OUT', 640, 330, { font: FONT_BIG, fillTop: '#ffffff', fillBottom: '#ffd34d' });
  } else {
    dramaticText(ctx, 'CAUGHT!', 640, 230, { font: '900 150px HeistSerif, Georgia, serif', fillTop: '#ffe27a', fillBottom: '#e8392e' });
    dramaticText(ctx, world.overReason.toUpperCase(), 640, 330, { font: FONT_MED, fillTop: '#ffffff', fillBottom: '#ffd34d' });
  }
  // Final score board.
  hudPill(ctx, 440, 380, 400, 56);
  ctx.save();
  ctx.font = FONT_HUD;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`SCORE  ${world.score}   •   ${Math.floor(world.meters)} m`, 640, 409);
  ctx.restore();
  const a = 0.65 + Math.sin(endTime * 4) * 0.35;
  ctx.save();
  ctx.globalAlpha = a;
  dramaticText(ctx, 'PRESS R TO RUN AGAIN', 640, 500, {
    font: FONT_MED, fillTop: '#ffffff', fillBottom: '#ffd34d', outlineWidth: 7, shadowDy: 5,
  });
  ctx.restore();
}

// ---- main loop -------------------------------------------------------------

let last = performance.now();
let fontsReady = false;

document.fonts.ready.then(() => { fontsReady = true; });

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
  last = now;
  if (consumeMute()) {
    const m = toggleMute();
    if (!m) sfx.click();
  }
  if (screen === 'title') {
    if (consumeStart() || consumeJump()) startRun();
    drawTitle(dt);
  } else if (screen === 'playing') {
    if (!frozenShot) {
      world.update(dt, { jump: consumeJump(), down: downHeld() }, sfx);
    } else {
      world.time += dt; // flames, steam and leaves keep shimmering
      consumeJump();
      consumeStart();
    }
    drawWorldScene();
    drawWarnings();
    drawHUD();
    if (world.over) {
      if (world.over === 'escaped') sfx.win();
      else sfx.lose();
      screen = world.over === 'escaped' ? 'escaped' : 'caught';
      endTime = 0;
    }
  } else {
    // caught / escaped / dinner end screens.
    if (consumeRestart() || consumeStart() || consumeJump()) startRun();
    drawEnd(dt);
  }
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
