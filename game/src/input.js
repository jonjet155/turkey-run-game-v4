// input.js — keyboard (and click) input for THE TURKEY HEIST.
// SPACE / ArrowUp / W: jump. Hold ArrowDown / S: hide in a haystack.
// R: restart. Enter / click: start. M: mute. One shared state object so the
// game loop reads edges (pressed this frame) and holds separately.

const keys = new Set();
let jumpQueued = false;
let startQueued = false;
let restartQueued = false;
let muteQueued = false;

function isJumpKey(code) {
  return code === 'Space' || code === 'ArrowUp' || code === 'KeyW';
}
function isDownKey(code) {
  return code === 'ArrowDown' || code === 'KeyS';
}

export function initInput(canvas, onFirstGesture) {
  window.addEventListener('keydown', (e) => {
    if (isJumpKey(e.code) || isDownKey(e.code)) e.preventDefault();
    if (e.repeat) return;
    keys.add(e.code);
    if (isJumpKey(e.code)) jumpQueued = true;
    if (e.code === 'Enter') startQueued = true;
    if (e.code === 'KeyR') restartQueued = true;
    if (e.code === 'KeyM') muteQueued = true;
    if (onFirstGesture) onFirstGesture();
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  window.addEventListener('blur', () => keys.clear());
  canvas.addEventListener('pointerdown', () => {
    startQueued = true;
    if (onFirstGesture) onFirstGesture();
  });
}

export function downHeld() {
  return keys.has('ArrowDown') || keys.has('KeyS');
}

export function consumeJump() {
  const q = jumpQueued;
  jumpQueued = false;
  return q;
}

export function consumeStart() {
  const q = startQueued;
  startQueued = false;
  return q;
}

export function consumeRestart() {
  const q = restartQueued;
  restartQueued = false;
  return q;
}

export function consumeMute() {
  const q = muteQueued;
  muteQueued = false;
  return q;
}

export function clearQueues() {
  jumpQueued = false;
  startQueued = false;
  restartQueued = false;
  muteQueued = false;
}
