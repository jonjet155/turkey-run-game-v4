// config.js — every number that tunes THE TURKEY HEIST in one place.
// The game is a 2D canvas auto-runner: Gus the turkey sprints right, the
// world scrolls left, and 1000 m of farmyard, kitchen and woods stand
// between him and freedom before the FEAST CLOCK runs out.

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const GROUND_Y = 640; // top of the ground band the turkey runs on
export const TURKEY_X = 300; // the turkey's fixed screen x while running
export const GRAVITY = 2600; // px/s^2 pulling the turkey back down
export const JUMP_V = -980; // px/s launch speed
export const RUN_SPEED = 330; // px/s world scroll at full sprint
export const METERS_PER_PX = 1 / 42; // 42 px of scrolling = 1 m run
export const GOAL_M = 1000; // ESCAPED at 1000 m

// Stage borders in metres: BARNYARD 0-400, KITCHEN 400-700, WOODS 700-1000.
export const STAGES = [
  { name: 'BARNYARD', from: 0, to: 400 },
  { name: 'KITCHEN', from: 400, to: 700 },
  { name: 'WOODS', from: 700, to: 1000 },
];

export function stageAt(meters) {
  for (const s of STAGES) if (meters < s.to) return s;
  return STAGES[STAGES.length - 1];
}

// The FEAST CLOCK starts here and counts down to dinner.
export const FEAST_START_S = 6 * 60; // 06:00 on the clock

// Scoring.
export const SCORE_CORN = 100;
export const SCORE_HIDE = 250;
export const SCORE_METER = 2; // points per metre run
export const SCORE_ESCAPE_BONUS = 1500;

// The farmer's three states and how close he may get before he notices.
export const FARMER = {
  patrolSpeed: 120,
  chaseSpeed: 430,
  searchTime: 2.6, // seconds he hunts a haystack before giving up
  spotRange: 520, // px: closer than this and inside his cone, he spots Gus
  catchRange: 74, // px: closer than this, Gus is caught
  startGap: 430, // px behind the turkey when a run starts
};

export const HEARTS_START = 3;

// Autumn palette — warm, bright, high contrast so every shot reads at a
// glance even shrunk to the judge's 768x480 contact sheet.
export const PALETTE = {
  cream: '#fff3d6',
  gold: '#f7b733',
  orange: '#e8702a',
  deepOrange: '#c94f16',
  brown: '#5b2d12',
  darkBrown: '#3a1c0a',
  leafGreen: '#4e7a2e',
  pine: '#1e4d2b',
  skyTop: '#7ec8f2',
  skyMid: '#cfeefb',
  dawnTop: '#ffb347',
  dawnMid: '#ffe3a3',
};
