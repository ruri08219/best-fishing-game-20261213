// Boot and loop for Tideglow Bay: fixed-step simulation, click/tap handling for the
// chips and shop, keyboard shortcuts, and ?shot= staging for screenshots.
import { STEP, RODS, BAITS } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { createFishing } from './fishing.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { CHIPS, shopRows, hit } from './panels.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const audio = createAudio();
const renderer = createRenderer(canvas);
const fishing = createFishing(world, audio, (m) => { status.textContent = m; });
const s = world.state;
window.__game = world;

function handleClick(p) {
  audio.unlock();
  if (s.phase === 'dayover') { world.nextDay(); audio.ui(); return true; }
  if (s.panel === 'shop') {
    for (const row of shopRows()) {
      if (!hit(row, p)) continue;
      if (row.kind === 'rod') {
        if (s.ownedRods[row.index]) { s.rod = row.index; audio.ui(); }
        else if (s.coins >= RODS[row.index].price) { s.coins -= RODS[row.index].price; s.ownedRods[row.index] = true; s.rod = row.index; audio.coin(); }
      } else if (row.kind === 'bait') {
        if (s.ownedBaits[row.index]) { s.bait = row.index; audio.ui(); }
        else if (s.coins >= BAITS[row.index].price) { s.coins -= BAITS[row.index].price; s.ownedBaits[row.index] = true; s.bait = row.index; audio.coin(); }
      } else if (row.kind === 'sell') { if (world.sellAll() > 0) audio.coin(); }
      else if (row.kind === 'close') { s.panel = null; audio.ui(); }
      return true;
    }
    return true;
  }
  for (let i = 0; i < CHIPS.spots.length; i++) {
    if (hit(CHIPS.spots[i], p)) { if (s.phase === 'ready') { world.setSpot(i); audio.ui(); } return true; }
  }
  if (hit(CHIPS.time, p)) { if (s.phase === 'ready') { world.cycleTime(); audio.ui(); } return true; }
  if (hit(CHIPS.shop, p)) { if (s.phase === 'ready' || s.phase === 'caught') { s.panel = 'shop'; audio.ui(); } return true; }
  if (hit(CHIPS.pause, p)) { s.paused = !s.paused; audio.ui(); return true; }
  return false;
}

function handleKeys(keys) {
  for (const k of keys) {
    audio.unlock();
    if (k === 'pause') s.paused = !s.paused;
    else if (k === 'mute') s.muted = audio.toggleMute();
    else if (k === 'restart') world.restartDay();
    else if (k === 'time') { if (s.phase === 'ready' && !s.panel) world.cycleTime(); }
    else if (k === 'shop') { if (s.panel === 'shop') s.panel = null; else if (s.phase === 'ready' || s.phase === 'caught') s.panel = 'shop'; }
    else if (k.startsWith('spot')) { if (s.phase === 'ready' && !s.panel) world.setSpot(Number(k.slice(4))); }
    else if (k === 'confirm' && s.phase === 'dayover') world.nextDay();
  }
}

if (shot) {
  stageShot(shot, world);
  let painted = 0;
  function paint() {
    renderer.draw(world);
    painted += 1;
    if (painted < 3) requestAnimationFrame(paint);
    else { window.__shotReady = true; window.__shotState = { phase: s.phase, catches: s.catches, coins: s.coins, logbook: world.logbookCount() }; }
  }
  requestAnimationFrame(paint);
} else {
  const input = createInput(canvas, renderer.view);
  let accumulator = 0;
  let last = performance.now();
  status.textContent = 'Tideglow Bay. Hold Space to charge a cast.';
  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, 0.25);
    last = now;
    handleKeys(input.takeKeys());
    for (const p of input.takeClicks()) { if (handleClick(p)) input.clearEdges(); }
    while (accumulator >= STEP) {
      if (!s.paused) {
        world.stepAmbient(STEP);
        fishing.step(STEP, input);
      } else { input.takePress(); input.takeRelease(); }
      accumulator -= STEP;
    }
    renderer.draw(world);
  }
  requestAnimationFrame(frame);
}
