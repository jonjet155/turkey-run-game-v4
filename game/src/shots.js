// shots.js — the staged states behind ?shot=cover|farm|kitchen|end.
// Screenshots are real renders of the game's own code: each shot freezes
// the world in a hand-placed moment (same numbers the brief stages) and
// the render loop draws it exactly as the live game would. Nothing here
// invents pixels — it only poses the world.

import { METERS_PER_PX } from './config.js';

function place(world, meters, score, clockS, hearts, shield) {
  world.distancePx = meters / METERS_PER_PX;
  world.meters = meters;
  world.score = score;
  world.clock = clockS;
  world.hearts = hearts;
  world.shield = shield;
  world.obstacles = [];
  world.events = [];
  world.time = 1.6; // a little shimmer already going (flames, steam, leaves)
  world.turkeyLift = 0;
  world.turkeyVy = 0;
  world.turkeyOnGround = true;
  world.hidden = false;
  world.invuln = 0;
  world.flash = 0;
  world.over = null;
  world.overReason = '';
}

// The farm hide: Gus tucked in the haystack, the farmer closing in with
// his cone up and a "?" over his head, HIDE! floating, corn just ahead.
export function shotFarm(world) {
  place(world, 312, 1250, 272, 3, false); // 04:32 on the FEAST CLOCK
  const d = world.distancePx;
  world.obstacles.push(
    { id: 901, type: 'hay', x: d - 80, w: 160, h: 132, passed: false, hitDone: false },
    { id: 902, type: 'corn', x: d + 330, w: 34, h: 48, yOff: -150, passed: false, hitDone: false },
    { id: 903, type: 'corn', x: d + 400, w: 34, h: 48, yOff: -170, passed: false, hitDone: false },
    { id: 904, type: 'fence', x: d + 560, w: 120, h: 74, passed: false, hitDone: false },
  );
  world.hidden = true;
  world.farmerMode = 'suspicious';
  world.farmerGap = 200;
  world.farmerTimer = 0.8;
  world.farmerWalk = 2.1;
  world.addEvent(470, 640 - 280, '+250', '#7dff8a');
  world.runPhase = 0.4;
}

// The kitchen gauntlet: oven roaring, carving knife sliding in, hot pan
// ahead, gravy-boat shield up, two hearts left, clock at 02:18.
export function shotKitchen(world) {
  place(world, 612, 3400, 138, 2, true); // 02:18 on the FEAST CLOCK
  const d = world.distancePx;
  world.obstacles.push(
    { id: 911, type: 'knife', x: d + 180, w: 200, h: 40, yOff: 0, passed: false, hitDone: false },
    { id: 912, type: 'oven', x: d + 430, w: 160, h: 196, passed: false, hitDone: false },
    { id: 913, type: 'corn', x: d + 640, w: 34, h: 48, yOff: -160, passed: false, hitDone: false },
    { id: 914, type: 'pan', x: d + 760, w: 130, h: 40, passed: false, hitDone: false },
  );
  world.farmerMode = 'patrol';
  world.farmerGap = 520;
  world.farmerWalk = 1.2;
  world.runPhase = 1.1;
}

// The escape: bright dawn woods, 1000 m, the final score on the board.
export function shotEnd(world) {
  place(world, 1000, 8750, 64, 3, false);
  world.over = 'escaped';
  world.overReason = 'Gus made it to the deep woods — FREE!';
  world.farmerMode = 'patrol';
  world.farmerGap = 900;
  world.runPhase = 0.2;
}

export function applyShot(world, name) {
  if (name === 'farm') { shotFarm(world); return 'playing'; }
  if (name === 'kitchen') { shotKitchen(world); return 'playing'; }
  if (name === 'end') { shotEnd(world); return 'escaped'; }
  return 'title'; // cover (and no ?shot): the title screen
}
