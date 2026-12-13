// Deterministic screenshot staging (?shot=reel|bite|catch|spot&seed=N). Each scene sets a
// real mid-game state — coins, logbook progress, catches — so the frame shows the whole game.
import { FIELD } from './config.js';
import { SPECIES } from './species.js';

function fillProgress(world, caughtIds, coins, catches, dayLeft) {
  const s = world.state;
  s.coins = coins; s.catches = catches; s.dayLeft = dayLeft;
  for (const id of caughtIds) {
    const sp = SPECIES.find((x) => x.id === id);
    s.logbook[id] = { kg: Math.round((sp.minKg + sp.maxKg) * 40) / 100, cm: 30, count: 2 };
  }
  s.creel = caughtIds.slice(0, 3).map((id) => {
    const sp = SPECIES.find((x) => x.id === id);
    return { speciesId: id, species: sp, kg: 1.2, cm: 32, value: sp.value };
  });
  s.dayLog = [...s.creel];
  s.earnedToday = 64;
}
function placeFish(world, list) {
  const s = world.state;
  s.fish.length = 0;
  for (const [id, x, y, vx, size] of list) {
    s.fish.push({ species: SPECIES.find((v) => v.id === id), x, y, vx, phase: x * 0.01, size: size || 1, mode: 'swim', tx: 0, ty: 0 });
  }
}

export function stageShot(name, world) {
  const s = world.state;
  s.t = 12.5;
  if (name === 'bite') {
    s.spot = 0; s.time = 0; // dawn pier
    fillProgress(world, ['minnow', 'perch', 'goby'], 86, 4, 128);
    placeFish(world, [['perch', 820, 372, 30, 1.1], ['minnow', 660, 430, -25, 0.8], ['carp', 1010, 500, -20, 1.2], ['goby', 520, 540, 18, 0.9], ['perch', 1120, 410, -28, 1]]);
    world.spawnAmbientFish; // (ambient replaced below for a composed frame)
    s.fish = s.fish.slice(0, 5);
    s.phase = 'bite'; s.bite.left = 0.5; s.castM = 11.4;
    s.bobber.active = true; s.bobber.x = 836; s.bobber.y = FIELD.waterY + 15; s.bobber.dip = 18;
    s.wait.fish = s.fish[0]; s.fish[0].mode = 'approach'; s.fish[0].tx = 822; s.fish[0].ty = FIELD.waterY + 34;
    s.message = 'The bobber plunged — press NOW to set the hook!'; s.messageT = 9;
    world.splash(836, FIELD.waterY, 16, 1);
    return;
  }
  if (name === 'catch') {
    s.spot = 2; s.time = 2; // dusk reef
    fillProgress(world, ['minnow', 'perch', 'carp', 'snapper', 'surgeon', 'koi'], 214, 8, 74);
    placeFish(world, [['surgeon', 980, 420, -26, 1.1], ['koi', 700, 500, 22, 1], ['grouper', 1120, 540, -16, 1.3], ['minnow', 560, 400, 30, 0.8]]);
    const koi = SPECIES.find((x) => x.id === 'koi');
    s.phase = 'caught'; s.lastCatchAt = s.t - 0.35;
    s.caughtCard = { speciesId: 'koi', species: koi, kg: 1.84, cm: 38, value: 41, isNew: true };
    s.message = 'Moon Koi landed! Open SHOP + LOG to sell the creel.'; s.messageT = 9;
    world.splash(390, FIELD.waterY, 18, 1.1);
    return;
  }
  if (name === 'spot') {
    s.spot = 2; s.time = 3; // night reef
    s.rod = 2; s.bait = 2; s.ownedRods = [true, true, true]; s.ownedBaits = [true, true, true];
    fillProgress(world, ['minnow', 'perch', 'carp', 'snapper', 'catfish', 'surgeon', 'koi', 'eel'], 326, 11, 52);
    placeFish(world, [['eel', 760, 460, 20, 1.2], ['lanternfish', 1040, 520, -18, 1], ['ray', 900, 580, -14, 1.2], ['koi', 620, 420, 24, 1]]);
    s.phase = 'ready'; s.panel = 'shop';
    s.message = 'Night at Lantern Reef: glow lure, lantern eel water.'; s.messageT = 9;
    return;
  }
  // default: reel — the cover. Dusk pier, mid-fight with a Golden Carp.
  s.spot = 0; s.time = 2; s.rod = 1; s.ownedRods = [true, true, false];
  fillProgress(world, ['minnow', 'goby', 'perch', 'carp', 'snapper', 'catfish', 'koi'], 245, 9, 96);
  placeFish(world, [['carp', 690, 352, -30, 1.4], ['perch', 980, 440, -24, 1], ['snapper', 560, 520, 20, 1.1], ['minnow', 1120, 390, -30, 0.8], ['koi', 860, 560, 18, 1]]);
  s.phase = 'reel'; s.castM = 14.2;
  s.bobber.active = true; s.bobber.x = 1050; s.bobber.y = FIELD.waterY;
  const carp = SPECIES.find((x) => x.id === 'carp');
  s.reel.species = carp; s.reel.distance = 6.4; s.reel.tension = 0.74; s.reel.stamina = 0.42; s.reel.surging = true;
  s.wait.fish = s.fish[0]; s.fish[0].mode = 'hooked'; s.fish[0].x = 690; s.fish[0].y = 392;
  s.message = 'SURGE! Golden Carp on the line — ease off before the red snaps it!'; s.messageT = 9;
  world.splash(690, FIELD.waterY, 20, 1.15);
  world.splash(730, FIELD.waterY, 10, 0.8);
  // spread the splash mid-flight and open the ripples so the still frame reads as a struggle
  s.particles.forEach((p, i) => { p.x += (i % 7 - 3) * 13; p.y -= 14 + (i % 5) * 11; p.r += 0.8; });
  s.ripples.forEach((r, i) => { r.t = 0.35 + i * 0.22; r.r = 26 + i * 16; });
}
