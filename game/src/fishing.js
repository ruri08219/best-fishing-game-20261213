// Fishing rules: charge and cast, the waiting game of nibbles and the bite window,
// then the tension reel fight. Reading the water beats mashing: press too early and
// the fish spooks; hold through a surge in the red and the line snaps.
import { FIELD, ANGLER, CAST, REEL } from './config.js';
import { SPECIES, speciesWeight, rollCatch } from './species.js';
import { range, pickWeighted } from './random.js';

export function createFishing(world, audio, announce) {
  const s = world.state;
  const rng = world.rng;

  function message(text, seconds) { s.message = text; s.messageT = seconds || 2.2; announce(text); }
  function castTargetX(power01) {
    const rod = world.rod();
    const m = CAST.minM + (CAST.maxM * rod.power - CAST.minM) * power01;
    const aimBias = Math.max(-60, Math.min(60, (s.aimX - 760) * 0.12));
    return { m, x: Math.min(1230, ANGLER.rodTipX + m * 52 + aimBias) };
  }

  function startCharge() { s.phase = 'charging'; s.charge = 0; }
  function releaseCast() {
    const { m, x } = castTargetX(s.charge);
    s.castM = Math.round(m * 10) / 10;
    s.phase = 'casting';
    s.bobber.active = true; s.bobber.flight = 0;
    s.bobber.fromX = ANGLER.rodTipX; s.bobber.fromY = ANGLER.rodTipY;
    s.bobber.toX = x; s.bobber.x = ANGLER.rodTipX; s.bobber.y = ANGLER.rodTipY;
    audio.cast();
  }
  function landBobber() {
    s.phase = 'waiting';
    s.bobber.y = FIELD.waterY; s.bobber.dip = 0;
    world.splash(s.bobber.x, FIELD.waterY, 14, 0.8);
    audio.splash(false);
    const spot = world.spot(); const time = world.time(); const bait = world.bait();
    const sp = pickWeighted(rng, SPECIES, (x) => speciesWeight(x, spot.id, time.id, bait.id, s.castM));
    let biteRate = spot.bite * time.bite;
    if (world.rod().id === 'lantern' && time.id === 'night') biteRate *= 1.3;
    const waitTotal = range(rng, 2.2, 5.2) / biteRate;
    s.wait.timer = waitTotal;
    s.wait.nibbles = 1 + Math.floor(rng() * 3);
    s.wait.nextNibble = waitTotal * range(rng, 0.3, 0.55);
    s.wait.species = sp;
    // Send a fish of that species toward the bobber.
    let fish = s.fish.find((f) => f.species.id === sp.id && f.mode === 'swim');
    if (!fish) { fish = s.fish[0]; fish.species = sp; }
    fish.mode = 'approach';
    fish.tx = s.bobber.x - 14; fish.ty = FIELD.waterY + 34;
    s.wait.fish = fish;
    message(`Cast ${s.castM.toFixed(1)} m at ${spot.name}. Watch the bobber…`, 2.6);
  }
  function spook(reason) {
    if (s.wait.fish) { s.wait.fish.mode = 'flee'; s.wait.fish.vx = s.wait.fish.x < s.bobber.x ? -60 : 60; }
    s.bobber.active = false;
    s.phase = 'message'; s.messageT = 1.6;
    message(reason, 1.6);
  }
  function startBite() {
    s.phase = 'bite';
    s.bite.left = world.rod().hookWindow;
    s.bobber.dip = 20;
    world.splash(s.bobber.x, FIELD.waterY, 18, 1.0);
    audio.bite();
    announce('Bite! Press now to set the hook.');
  }
  function hookFish() {
    const sp = s.wait.species;
    s.phase = 'reel';
    s.reel.species = sp;
    s.reel.distance = s.castM;
    s.reel.tension = 0.32;
    s.reel.stamina = 1;
    s.reel.redTime = 0; s.reel.surgeT = range(rng, 0.8, 1.4); s.reel.surging = false; s.reel.tickT = 0;
    if (s.wait.fish) { s.wait.fish.mode = 'hooked'; s.wait.fish.species = sp; }
    audio.hook();
    message(`Hooked! Hold to reel — release when the line runs RED.`, 2.4);
  }
  function landCatch() {
    const sp = s.reel.species;
    const c = rollCatch(rng, sp);
    c.species = sp;
    const isNew = !s.logbook[sp.id];
    if (isNew || c.kg > s.logbook[sp.id].kg) s.logbook[sp.id] = { kg: c.kg, cm: c.cm, count: (s.logbook[sp.id]?.count || 0) + 1 };
    else s.logbook[sp.id].count += 1;
    s.creel.push(c); s.dayLog.push(c); s.catches += 1;
    if (!s.bestToday || c.value > s.bestToday.value) s.bestToday = c;
    s.caughtCard = { ...c, isNew };
    s.phase = 'caught';
    s.lastCatchAt = s.t;
    s.bobber.active = false;
    if (s.wait.fish) { s.wait.fish.mode = 'swim'; s.wait.fish.x = range(rng, 500, 1100); s.wait.fish.y = range(rng, FIELD.waterY + 80, FIELD.bottomY - 60); }
    world.splash(ANGLER.rodTipX + 40, FIELD.waterY, 26, 1.2);
    audio.thud(); audio.chime(sp.stars);
    announce(`Caught ${sp.name}, ${c.kg} kilograms, worth ${c.value} coins. Catches today: ${s.catches}.`);
  }
  function snapLine() {
    s.bobber.active = false;
    if (s.wait.fish) { s.wait.fish.mode = 'flee'; s.wait.fish.vx = 70; }
    s.phase = 'message'; s.messageT = 1.8;
    audio.snap();
    message('SNAP! The line broke in the red. Release during surges.', 1.8);
  }

  function step(dt, input) {
    if (s.messageT > 0) s.messageT -= dt;
    if (s.phase === 'dayover' || s.paused || s.panel) return;
    if (s.phase !== 'message') {
      s.dayLeft -= dt;
      if (s.dayLeft <= 0) { s.dayLeft = 0; world.endDay(); message('Day over!', 3); return; }
    }
    const pressed = input.takePress();
    const released = input.takeRelease();
    const held = input.held();
    s.aimX = input.aimX();

    if (s.phase === 'ready') {
      if (pressed) startCharge();
    } else if (s.phase === 'charging') {
      s.charge = Math.min(1, s.charge + dt / CAST.chargeTime);
      if (released || !held) releaseCast();
    } else if (s.phase === 'casting') {
      s.bobber.flight += dt / CAST.flightTime;
      const f = Math.min(1, s.bobber.flight);
      s.bobber.x = s.bobber.fromX + (s.bobber.toX - s.bobber.fromX) * f;
      s.bobber.y = s.bobber.fromY + (FIELD.waterY - s.bobber.fromY) * f - Math.sin(f * Math.PI) * 90;
      if (f >= 1) landBobber();
    } else if (s.phase === 'waiting') {
      if (pressed) { spook('Too early — the fish spooked. Wait for the big dip and the !'); return; }
      s.wait.timer -= dt;
      if (s.wait.nibbles > 0) {
        s.wait.nextNibble -= dt;
        if (s.wait.nextNibble <= 0) {
          s.wait.nibbles -= 1;
          s.bobber.dip = 7;
          world.splash(s.bobber.x, FIELD.waterY, 4, 0.45);
          audio.nibble();
          s.wait.nextNibble = Math.max(0.35, s.wait.timer * range(rng, 0.25, 0.5));
        }
      }
      if (s.wait.timer <= 0) startBite();
    } else if (s.phase === 'bite') {
      s.bobber.y = FIELD.waterY + 16 + Math.sin(s.t * 30) * 2;
      if (pressed) { hookFish(); return; }
      s.bite.left -= dt;
      if (s.bite.left <= 0) spook('Too slow — it spat the hook. Press the instant the ! shows.');
    } else if (s.phase === 'reel') {
      const r = s.reel; const sp = r.species;
      r.surgeT -= dt;
      if (r.surgeT <= 0) { r.surging = !r.surging; r.surgeT = r.surging ? range(rng, 0.55, 0.9) : range(rng, 0.9, 1.6); if (r.surging) world.splash(hookedX(), FIELD.waterY, 10, 0.9); }
      const rod = world.rod(); const spot = world.spot();
      if (held) {
        const tired = r.stamina <= 0;
        r.distance -= (tired ? REEL.tiredSpeed : REEL.speed) * dt;
        const surgeMul = r.surging ? 1 + sp.surge * 0.9 : 1;
        r.tension += REEL.tensionRise * surgeMul * rod.control * spot.tension * (tired ? 0.55 : 1) * dt;
        if (r.tension < 0.66 && r.stamina > 0) r.stamina = Math.max(0, r.stamina - dt * 0.16 / sp.stamina);
        r.tickT -= dt; if (r.tickT <= 0) { audio.reelTick(); r.tickT = 0.09; }
      } else {
        r.tension -= REEL.tensionFall * dt;
        r.distance += REEL.drift * (r.surging ? 1.5 : 0.7) * dt;
        if (r.stamina < 1) r.stamina = Math.min(1, r.stamina + dt * 0.02);
      }
      r.tension = Math.max(0.05, Math.min(1.05, r.tension));
      if (r.tension >= 0.98) { r.redTime += dt; if (r.redTime > REEL.snapAfter) { snapLine(); return; } }
      else r.redTime = Math.max(0, r.redTime - dt * 2);
      r.distance = Math.min(s.castM + 2, r.distance);
      if (s.wait.fish) {
        const fx = hookedX();
        s.wait.fish.x = fx;
        s.wait.fish.y = FIELD.waterY + 26 + Math.min(120, r.distance * 7) + Math.sin(s.t * (r.surging ? 14 : 6)) * 5;
        s.wait.fish.vx = -30;
      }
      if (r.distance <= 0.4) landCatch();
    } else if (s.phase === 'caught') {
      if (pressed || s.t - s.lastCatchAt > 4) { s.phase = 'ready'; s.caughtCard = null; }
    } else if (s.phase === 'message') {
      if (s.messageT <= 0) s.phase = 'ready';
    }
  }
  function hookedX() {
    const r = s.reel;
    const frac = Math.max(0, Math.min(1, r.distance / Math.max(1, s.castM)));
    return ANGLER.rodTipX + 60 + (s.bobber.x - ANGLER.rodTipX - 60) * frac;
  }
  return { step, hookedX, message };
}
