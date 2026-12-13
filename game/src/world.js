// World state: the day, the angler's wallet and gear, the swimming fish, ripples and
// splash particles. Fishing rules live in fishing.js; this file keeps the scene alive.
import { FIELD, SPOTS, TIMES, RODS, BAITS, DAY_SECONDS, START_COINS } from './config.js';
import { SPECIES } from './species.js';
import { range } from './random.js';

export function createWorld(rng) {
  const state = {
    t: 0, day: 1, dayLeft: DAY_SECONDS, coins: START_COINS,
    spot: 0, time: 0, rod: 0, bait: 0,
    ownedRods: [true, false, false], ownedBaits: [true, false, false],
    phase: 'ready', // ready | charging | casting | waiting | bite | reel | caught | message | dayover
    charge: 0, castM: 0, aimX: 760,
    bobber: { x: 0, y: FIELD.waterY, dip: 0, active: false, flight: 0, fromX: 0, fromY: 0, toX: 0 },
    wait: { timer: 0, nibbles: 0, nextNibble: 0, species: null, fish: null },
    bite: { left: 0 },
    reel: { distance: 0, tension: 0, stamina: 1, redTime: 0, surgeT: 0, surging: false, species: null, tickT: 0 },
    caughtCard: null, message: '', messageT: 0,
    creel: [], dayLog: [], logbook: {}, catches: 0, earnedToday: 0, bestToday: null,
    fish: [], ripples: [], particles: [], bubbles: [],
    panel: null, // null | 'shop'
    paused: false, muted: false, lastCatchAt: 0,
  };

  function spawnAmbientFish() {
    state.fish.length = 0;
    const spot = SPOTS[state.spot]; const time = TIMES[state.time];
    const pool = SPECIES.filter((sp) => (sp.spots[spot.id] || 0) > 0 && (sp.times[time.id] || 0) > 0);
    for (let i = 0; i < 7; i++) {
      const sp = pool.length ? pool[Math.floor(rng() * pool.length)] : SPECIES[0];
      state.fish.push({
        species: sp, x: range(rng, 380, 1220), y: range(rng, FIELD.waterY + 46, FIELD.bottomY - 60),
        vx: range(rng, 14, 42) * (rng() < 0.5 ? -1 : 1), phase: rng() * 6.28, size: range(rng, 0.7, 1.25),
        mode: 'swim', tx: 0, ty: 0,
      });
    }
  }
  spawnAmbientFish();
  for (let i = 0; i < 26; i++) state.bubbles.push({ x: range(rng, 300, 1260), y: range(rng, FIELD.waterY + 20, FIELD.bottomY), r: range(rng, 1.5, 4), v: range(rng, 8, 26) });

  function splash(x, y, n, power) {
    for (let i = 0; i < n; i++) {
      state.particles.push({
        x, y, vx: range(rng, -70, 70) * (power || 1), vy: range(rng, -190, -40) * (power || 1),
        life: range(rng, 0.35, 0.8), t: 0, r: range(rng, 1.5, 3.6),
      });
    }
    state.ripples.push({ x, y: FIELD.waterY + 3, r: 4, t: 0, max: 46 * (power || 1) });
  }

  function stepAmbient(dt) {
    state.t += dt;
    for (const f of state.fish) {
      f.phase += dt * 6;
      if (f.mode === 'swim') {
        f.x += f.vx * dt;
        f.y += Math.sin(state.t * 1.3 + f.phase) * 6 * dt;
        if (f.x < 330) f.vx = Math.abs(f.vx);
        if (f.x > 1245) f.vx = -Math.abs(f.vx);
        f.y = Math.max(FIELD.waterY + 30, Math.min(FIELD.bottomY - 36, f.y));
      } else if (f.mode === 'approach' || f.mode === 'hooked') {
        const dx = f.tx - f.x; const dy = f.ty - f.y;
        const d = Math.hypot(dx, dy) || 1;
        const sp = f.mode === 'hooked' ? 0 : 150;
        if (sp > 0) { f.x += (dx / d) * Math.min(sp * dt, d); f.y += (dy / d) * Math.min(sp * dt, d); if (d > 4) f.vx = dx > 0 ? 30 : -30; }
      } else if (f.mode === 'flee') {
        f.x += f.vx * 6 * dt; f.y += 26 * dt;
        if (f.x < 300 || f.x > 1280) { f.mode = 'swim'; f.x = Math.max(340, Math.min(1230, f.x)); }
      }
    }
    for (let i = state.ripples.length - 1; i >= 0; i--) {
      const r = state.ripples[i]; r.t += dt; r.r = 4 + r.t * 62;
      if (r.r > r.max) state.ripples.splice(i, 1);
    }
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i]; p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt;
      if (p.t > p.life) state.particles.splice(i, 1);
    }
    for (const b of state.bubbles) {
      b.y -= b.v * dt; b.x += Math.sin(state.t * 2 + b.y * 0.05) * 4 * dt;
      if (b.y < FIELD.waterY + 8) { b.y = FIELD.bottomY - 6; b.x = range(rng, 300, 1260); }
    }
    if (state.bobber.active && state.phase === 'waiting') {
      state.bobber.y = FIELD.waterY + Math.sin(state.t * 2.4) * 2.2 + state.bobber.dip;
      state.bobber.dip *= Math.pow(0.02, dt);
    }
  }

  function creelWorth() { return state.creel.reduce((s, c) => s + c.value, 0); }
  function logbookCount() { return Object.keys(state.logbook).length; }

  function sellAll() {
    const worth = creelWorth();
    if (worth > 0) { state.coins += worth; state.earnedToday += worth; state.creel.length = 0; }
    return worth;
  }

  function endDay() {
    const worth = sellAll();
    state.phase = 'dayover';
    state.daySummary = { catches: state.catches, earned: state.earnedToday, soldAtClose: worth, best: state.bestToday, logbook: logbookCount() };
  }
  function nextDay() {
    state.day += 1; state.dayLeft = DAY_SECONDS; state.catches = 0; state.earnedToday = 0;
    state.bestToday = null; state.dayLog.length = 0; state.phase = 'ready'; state.panel = null;
    state.bobber.active = false; spawnAmbientFish();
  }
  function restartDay() {
    state.dayLeft = DAY_SECONDS; state.catches = 0; state.earnedToday = 0; state.bestToday = null;
    state.dayLog.length = 0; state.creel.length = 0; state.phase = 'ready'; state.panel = null;
    state.bobber.active = false; spawnAmbientFish();
  }
  function setSpot(i) { state.spot = i; if (state.phase === 'ready') spawnAmbientFish(); }
  function cycleTime() { state.time = (state.time + 1) % TIMES.length; if (state.phase === 'ready') spawnAmbientFish(); }

  return { state, rng, stepAmbient, splash, spawnAmbientFish, creelWorth, logbookCount, sellAll, endDay, nextDay, restartDay, setSpot, cycleTime,
    spot: () => SPOTS[state.spot], time: () => TIMES[state.time], rod: () => RODS[state.rod], bait: () => BAITS[state.bait] };
}
