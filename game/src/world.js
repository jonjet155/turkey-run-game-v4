// world.js — the living game state: distance, score, hearts, shield, the
// FEAST CLOCK, the farmer's three-state AI, the obstacle spawner and every
// collision. The turkey runs at a fixed screen x while the world scrolls
// left; obstacles, corn and haystacks live in world coordinates and are
// projected to the screen each frame.

import {
  FEAST_START_S,
  FARMER,
  GOAL_M,
  GRAVITY,
  GROUND_Y,
  HEARTS_START,
  JUMP_V,
  METERS_PER_PX,
  RUN_SPEED,
  SCORE_CORN,
  SCORE_ESCAPE_BONUS,
  SCORE_HIDE,
  SCORE_METER,
  TURKEY_X,
  VIEW_W,
  stageAt,
} from './config.js';

let uid = 1;

function makeObstacle(type, worldX, extra = {}) {
  const base = { id: uid++, type, x: worldX, passed: false, hitDone: false, ...extra };
  if (type === 'fence') { base.w = 120; base.h = 74; }
  else if (type === 'oven') { base.w = 160; base.h = 196; }
  else if (type === 'knife') { base.w = 200; base.h = 40; base.yOff = 0; }
  else if (type === 'pan') { base.w = 130; base.h = 40; }
  else if (type === 'corn') { base.w = 34; base.h = 48; base.yOff = extra.yOff ?? -90; }
  else if (type === 'gravy') { base.w = 80; base.h = 44; base.yOff = -70; }
  else if (type === 'hay') { base.w = 160; base.h = 132; }
  return base;
}

export class World {
  constructor() {
    this.reset();
  }

  reset() {
    this.distancePx = 0; // world scrolled, in px
    this.meters = 0;
    this.score = 0;
    this.hearts = HEARTS_START;
    this.shield = false;
    this.clock = FEAST_START_S;
    this.time = 0;
    this.speed = RUN_SPEED;
    this.turkeyLift = 0; // px above the ground (jump height)
    this.turkeyVy = 0;
    this.turkeyOnGround = true;
    this.runPhase = 0;
    this.hidden = false;
    this.hideAwarded = false;
    this.invuln = 0; // seconds of post-hit mercy
    this.obstacles = [];
    this.nextSpawnAt = 700; // world px of the next spawn
    this.farmerGap = FARMER.startGap; // px behind the turkey
    this.farmerMode = 'patrol'; // patrol | suspicious | chase | search
    this.farmerTimer = 0;
    this.farmerWalk = 0;
    this.farmerSuspicion = 0;
    this.over = null; // null | 'caught' | 'escaped' | 'dinner'
    this.overReason = '';
    this.flash = 0; // red flash timer after a hit
    this.events = []; // floating +100 / +250 texts {x,y,text,t}
  }

  stage() {
    return stageAt(this.meters);
  }

  // ---- spawning ---------------------------------------------------------
  spawnPattern() {
    const stage = this.stage().name;
    const x = this.nextSpawnAt;
    const r = Math.random();
    if (stage === 'BARNYARD') {
      if (r < 0.34) {
        this.obstacles.push(makeObstacle('fence', x));
        this.obstacles.push(makeObstacle('corn', x + 90, { yOff: -150 }));
        this.obstacles.push(makeObstacle('corn', x + 150, { yOff: -170 }));
      } else if (r < 0.58) {
        this.obstacles.push(makeObstacle('hay', x));
        this.obstacles.push(makeObstacle('corn', x + 220));
      } else if (r < 0.8) {
        this.obstacles.push(makeObstacle('corn', x));
        this.obstacles.push(makeObstacle('corn', x + 70));
        this.obstacles.push(makeObstacle('corn', x + 140));
        this.obstacles.push(makeObstacle('fence', x + 260));
      } else {
        this.obstacles.push(makeObstacle('fence', x));
        this.obstacles.push(makeObstacle('fence', x + 320));
      }
    } else if (stage === 'KITCHEN') {
      if (r < 0.3) {
        this.obstacles.push(makeObstacle('oven', x));
      } else if (r < 0.55) {
        this.obstacles.push(makeObstacle('knife', x));
        this.obstacles.push(makeObstacle('corn', x + 240, { yOff: -160 }));
      } else if (r < 0.75) {
        this.obstacles.push(makeObstacle('pan', x));
        this.obstacles.push(makeObstacle('gravy', x + 260));
      } else {
        this.obstacles.push(makeObstacle('oven', x));
        this.obstacles.push(makeObstacle('knife', x + 330));
      }
    } else {
      // WOODS: fences and logs to leap, corn trails, one last haystack.
      if (r < 0.4) {
        this.obstacles.push(makeObstacle('fence', x));
        this.obstacles.push(makeObstacle('corn', x + 110, { yOff: -150 }));
        this.obstacles.push(makeObstacle('corn', x + 180, { yOff: -150 }));
      } else if (r < 0.65) {
        this.obstacles.push(makeObstacle('hay', x));
        this.obstacles.push(makeObstacle('corn', x + 230));
      } else if (r < 0.85) {
        this.obstacles.push(makeObstacle('corn', x));
        this.obstacles.push(makeObstacle('corn', x + 70));
        this.obstacles.push(makeObstacle('corn', x + 140));
        this.obstacles.push(makeObstacle('corn', x + 210));
      } else {
        this.obstacles.push(makeObstacle('fence', x));
        this.obstacles.push(makeObstacle('fence', x + 300));
      }
    }
    // Space the next pattern out; it tightens as the run goes on.
    const gap = Math.max(380, 720 - this.meters * 0.25);
    this.nextSpawnAt = x + gap + Math.random() * 220;
  }

  // ---- farmer AI ----------------------------------------------------------
  updateFarmer(dt) {
    const t = this;
    t.farmerWalk += dt * (t.farmerMode === 'chase' ? 13 : 7);
    if (t.farmerMode === 'search') {
      // He walks up to the haystack, hunts, then gives up and trudges off.
      t.farmerGap = Math.max(180, t.farmerGap - 160 * dt);
      t.farmerTimer -= dt;
      if (t.farmerTimer <= 0) {
        t.farmerMode = 'patrol';
        t.farmerGap = FARMER.startGap + 260;
        t.farmerSuspicion = 0;
      }
      return;
    }
    if (t.hidden) return; // he cannot see a hidden turkey at all
    const closing = t.farmerMode === 'chase' ? FARMER.chaseSpeed : FARMER.patrolSpeed;
    // The gap grows when the turkey outruns him, shrinks when he is faster.
    t.farmerGap += (t.speed - closing) * dt;
    if (t.farmerMode === 'patrol' && t.farmerGap < FARMER.spotRange) {
      t.farmerMode = 'suspicious';
      t.farmerTimer = 1.0;
    } else if (t.farmerMode === 'suspicious') {
      t.farmerTimer -= dt;
      t.farmerGap -= 60 * dt; // he leans in, squinting
      if (t.farmerTimer <= 0) {
        t.farmerMode = 'chase';
      }
    } else if (t.farmerMode === 'chase') {
      if (t.farmerGap > 640) {
        t.farmerMode = 'patrol';
        t.farmerGap = Math.min(t.farmerGap, FARMER.startGap + 120);
      }
    }
    if (t.farmerGap < FARMER.catchRange && !t.hidden) {
      t.over = 'caught';
      t.overReason = 'The farmer grabbed Gus by the drumstick!';
    }
  }

  // ---- main update --------------------------------------------------------
  update(dt, input, sfx) {
    if (this.over) return;
    this.time += dt;
    this.clock -= dt;
    if (this.clock <= 0) {
      this.clock = 0;
      this.over = 'dinner';
      this.overReason = 'DINNER IS SERVED — the clock ran out!';
      return;
    }
    const stageName = this.stage().name;
    const stageIdx = stageName === 'KITCHEN' ? 1 : stageName === 'WOODS' ? 2 : 0;
    this.speed = RUN_SPEED + stageIdx * 28;

    // Jump.
    if (input.jump && this.turkeyOnGround && !this.hidden) {
      this.turkeyVy = JUMP_V;
      this.turkeyOnGround = false;
      sfx.jump();
    }
    if (!this.turkeyOnGround) {
      this.turkeyVy += GRAVITY * dt;
      this.turkeyLift -= this.turkeyVy * dt;
      if (this.turkeyLift <= 0) {
        this.turkeyLift = 0;
        this.turkeyVy = 0;
        this.turkeyOnGround = true;
      }
    }

    // Scroll the world and bank the metres — unless Gus is hiding in a
    // haystack, in which case the world waits (the clock does not).
    if (!this.hidden) {
      this.distancePx += this.speed * dt;
      const prevMeters = this.meters;
      this.meters = this.distancePx * METERS_PER_PX;
      this.score += Math.floor(this.meters - prevMeters) * SCORE_METER;
      this.runPhase += dt * (this.turkeyOnGround ? 11 : 4);
    }
    if (this.invuln > 0) this.invuln -= dt;
    if (this.flash > 0) this.flash -= dt;

    // Spawn ahead.
    while (this.nextSpawnAt < this.distancePx + VIEW_W + 320) this.spawnPattern();

    // Hide in a haystack: hold DOWN while overlapping one.
    const hay = this.nearHaystack();
    if (input.down && hay && this.turkeyOnGround) {
      if (!this.hidden) {
        this.hidden = true;
        this.hideAwarded = false;
        sfx.hide();
      }
    } else if (this.hidden && (!input.down || !hay)) {
      this.hidden = false;
    }
    if (this.hidden && !this.hideAwarded && this.farmerMode !== 'search') {
      // He saw the haystack rustle: he comes to search it.
      this.hideAwarded = true;
      this.score += SCORE_HIDE;
      this.addEvent(TURKEY_X, GROUND_Y - 190, '+250 HIDE!', '#7dff8a');
      this.farmerMode = 'search';
      this.farmerTimer = FARMER.searchTime;
      sfx.found();
    }

    this.updateFarmer(dt);
    if (this.over) return;

    // Collisions, in screen space.
    const tb = this.turkeyBox();
    for (const ob of this.obstacles) {
      const sx = this.screenX(ob);
      if (sx < -260 || sx > VIEW_W + 260) continue;
      const obBox = this.obstacleBox(ob, sx);
      if (ob.type === 'corn' || ob.type === 'gravy') {
        if (!ob.hitDone && boxesOverlap(tb, obBox)) {
          ob.hitDone = true;
          if (ob.type === 'corn') {
            this.score += SCORE_CORN;
            this.addEvent(sx, GROUND_Y - 200, '+100', '#ffe27a');
            sfx.corn();
          } else {
            this.shield = true;
            this.addEvent(sx, GROUND_Y - 200, 'SHIELD!', '#9fd8ff');
            sfx.shield();
          }
        }
        continue;
      }
      if (ob.type === 'hay') continue; // haystacks never hurt
      if (!ob.hitDone && boxesOverlap(tb, obBox) && this.invuln <= 0 && !this.hidden) {
        ob.hitDone = true;
        if (this.shield) {
          this.shield = false;
          this.invuln = 1.4;
          this.addEvent(TURKEY_X, GROUND_Y - 210, 'SHIELD SAVED YOU!', '#9fd8ff');
          sfx.shieldBreak();
        } else {
          this.hearts -= 1;
          this.invuln = 1.6;
          this.flash = 0.5;
          sfx.hit();
          if (this.hearts <= 0) {
            this.over = 'caught';
            this.overReason = 'Gus tripped one time too many!';
          }
        }
      }
    }

    // Drop obstacles far behind.
    this.obstacles = this.obstacles.filter((ob) => this.screenX(ob) > -320);
    for (const e of this.events) e.t -= dt;
    this.events = this.events.filter((e) => e.t > 0);

    if (this.meters >= GOAL_M) {
      this.meters = GOAL_M;
      this.score += SCORE_ESCAPE_BONUS;
      this.over = 'escaped';
      this.overReason = 'Gus made it to the deep woods — FREE!';
    }
  }

  addEvent(x, y, text, color) {
    this.events.push({ x, y, text, color, t: 1.1 });
  }

  screenX(ob) {
    return TURKEY_X + (ob.x - this.distancePx);
  }

  turkeyBox() {
    return {
      x: TURKEY_X - 34,
      y: GROUND_Y - this.turkeyLift - 108,
      w: 78,
      h: 108,
    };
  }

  obstacleBox(ob, sx) {
    if (ob.type === 'knife') {
      return { x: sx - 40, y: GROUND_Y - 30, w: ob.w * 0.8, h: 30 };
    }
    if (ob.type === 'corn' || ob.type === 'gravy') {
      return { x: sx - 20, y: GROUND_Y + (ob.yOff || -90) - 24, w: 44, h: 52 };
    }
    return { x: sx, y: GROUND_Y - ob.h, w: ob.w, h: ob.h };
  }

  nearHaystack() {
    for (const ob of this.obstacles) {
      if (ob.type !== 'hay') continue;
      const sx = this.screenX(ob);
      if (sx < TURKEY_X + 60 && sx + ob.w > TURKEY_X - 60) return ob;
    }
    return null;
  }
}

export function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}
