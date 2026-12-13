// Input: keyboard, mouse and touch unified. "Held" is Space / mouse / big touch button;
// presses and releases are queued as edges so a fast tap between frames is never lost.
// Pointer positions are converted to the 1280x720 logical field for panel taps and aiming.
import { FIELD, BUTTON } from './config.js';

const HELD_KEYS = new Set(['Space']);
const KEYMAP = {
  KeyP: 'pause', Escape: 'pause', KeyM: 'mute', KeyR: 'restart', KeyT: 'time', KeyB: 'shop',
  Digit1: 'spot0', Digit2: 'spot1', Digit3: 'spot2', Enter: 'confirm',
};

export function createInput(canvas, view) {
  let keyHeld = false;
  let pointerHeld = false;
  let pressEdge = false;
  let releaseEdge = false;
  let aimX = 760;
  const keys = [];
  const clicks = [];

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    const px = (event.clientX - rect.left) * (canvas.width / rect.width);
    const py = (event.clientY - rect.top) * (canvas.height / rect.height);
    return { x: (px - view.x) / view.scale, y: (py - view.y) / view.scale };
  }
  function inButton(p) {
    return p.x >= BUTTON.x && p.x <= BUTTON.x + BUTTON.w && p.y >= BUTTON.y && p.y <= BUTTON.y + BUTTON.h;
  }
  function setHeld(next, isPointer) {
    const was = keyHeld || pointerHeld;
    if (isPointer) pointerHeld = next; else keyHeld = next;
    const now = keyHeld || pointerHeld;
    if (now && !was) pressEdge = true;
    if (!now && was) releaseEdge = true;
  }

  window.addEventListener('keydown', (event) => {
    if (HELD_KEYS.has(event.code)) { if (!event.repeat) setHeld(true, false); event.preventDefault(); return; }
    const action = KEYMAP[event.code];
    if (action && !event.repeat) { keys.push(action); event.preventDefault(); }
  });
  window.addEventListener('keyup', (event) => {
    if (HELD_KEYS.has(event.code)) setHeld(false, false);
  });
  window.addEventListener('blur', () => { keyHeld = false; pointerHeld = false; });

  canvas.addEventListener('pointerdown', (event) => {
    const p = toLogical(event);
    aimX = p.x;
    clicks.push(p);
    if (inButton(p) || event.pointerType === 'mouse') setHeld(true, true);
    else setHeld(true, true);
    canvas.setPointerCapture && event.pointerId !== undefined && canvas.setPointerCapture(event.pointerId);
    event.preventDefault();
  });
  canvas.addEventListener('pointermove', (event) => {
    const p = toLogical(event);
    aimX = p.x;
  });
  canvas.addEventListener('pointerup', () => setHeld(false, true));
  canvas.addEventListener('pointercancel', () => setHeld(false, true));

  return {
    held() { return keyHeld || pointerHeld; },
    takePress() { const v = pressEdge; pressEdge = false; return v; },
    clearEdges() { pressEdge = false; releaseEdge = false; },
    takeRelease() { const v = releaseEdge; releaseEdge = false; return v; },
    aimX() { return aimX; },
    takeKeys() { return keys.splice(0, keys.length); },
    takeClicks() { return clicks.splice(0, clicks.length); },
  };
}
