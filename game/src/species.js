// The 12 original species of Tideglow Bay. Each carries its own silhouette shape,
// colours, size range, coin value, rarity and habitat weights per spot and time.

export const SPECIES = [
  { id: 'minnow', name: 'Silver Minnow', shape: 'slim', body: '#c8d6e2', fin: '#8fa8bc', belly: '#eef4fa',
    minKg: 0.05, maxKg: 0.3, value: 3, stars: 1, stamina: 0.5, surge: 0.5,
    spots: { pier: 10, mangrove: 6, reef: 4 }, times: { dawn: 3, midday: 4, dusk: 3, night: 1 }, baits: { worm: 3, shrimp: 1, glow: 0 } },
  { id: 'goby', name: 'Mud Goby', shape: 'round', body: '#8a7a52', fin: '#6e6040', belly: '#c9bc94',
    minKg: 0.1, maxKg: 0.6, value: 5, stars: 1, stamina: 0.7, surge: 0.6,
    spots: { pier: 6, mangrove: 10, reef: 2 }, times: { dawn: 3, midday: 3, dusk: 3, night: 2 }, baits: { worm: 3, shrimp: 1, glow: 0 } },
  { id: 'perch', name: 'Striped Perch', shape: 'perch', body: '#7ab648', fin: '#4e7d2e', belly: '#e8f2c8',
    minKg: 0.3, maxKg: 1.4, value: 9, stars: 2, stamina: 1.0, surge: 0.8,
    spots: { pier: 9, mangrove: 5, reef: 4 }, times: { dawn: 4, midday: 3, dusk: 4, night: 1 }, baits: { worm: 2, shrimp: 3, glow: 0 } },
  { id: 'carp', name: 'Golden Carp', shape: 'round', body: '#e8a83a', fin: '#c47d1e', belly: '#ffe9b0',
    minKg: 0.8, maxKg: 3.2, value: 16, stars: 2, stamina: 1.3, surge: 0.9,
    spots: { pier: 6, mangrove: 6, reef: 3 }, times: { dawn: 4, midday: 2, dusk: 4, night: 1 }, baits: { worm: 3, shrimp: 1, glow: 1 } },
  { id: 'snapper', name: 'Mangrove Snapper', shape: 'perch', body: '#d95f4a', fin: '#a83a28', belly: '#ffd9c4',
    minKg: 0.6, maxKg: 2.6, value: 18, stars: 3, stamina: 1.4, surge: 1.0,
    spots: { pier: 3, mangrove: 10, reef: 5 }, times: { dawn: 3, midday: 2, dusk: 4, night: 2 }, baits: { worm: 1, shrimp: 4, glow: 0 } },
  { id: 'catfish', name: 'Whisker Catfish', shape: 'cat', body: '#5a6e8a', fin: '#3c4c64', belly: '#c4d2e4',
    minKg: 1.0, maxKg: 4.5, value: 22, stars: 3, stamina: 1.7, surge: 1.0,
    spots: { pier: 2, mangrove: 10, reef: 3 }, times: { dawn: 2, midday: 1, dusk: 3, night: 4 }, baits: { worm: 3, shrimp: 2, glow: 0 } },
  { id: 'surgeon', name: 'Azure Surgeon', shape: 'flat', body: '#2a7ad9', fin: '#f2c94c', belly: '#bfe0ff',
    minKg: 0.4, maxKg: 1.6, value: 20, stars: 3, stamina: 1.2, surge: 1.1,
    spots: { pier: 1, mangrove: 2, reef: 10 }, times: { dawn: 3, midday: 4, dusk: 3, night: 0 }, baits: { worm: 1, shrimp: 3, glow: 1 } },
  { id: 'grouper', name: 'Reef Grouper', shape: 'round', body: '#7a4a6e', fin: '#55304c', belly: '#d9b8cf',
    minKg: 1.5, maxKg: 6.0, value: 34, stars: 4, stamina: 2.1, surge: 1.1,
    spots: { pier: 0, mangrove: 3, reef: 10 }, times: { dawn: 2, midday: 3, dusk: 3, night: 2 }, baits: { worm: 1, shrimp: 3, glow: 1 } },
  { id: 'koi', name: 'Moon Koi', shape: 'slim', body: '#f4f1e8', fin: '#e88aa0', belly: '#ffffff', spots2: '#e85a7a',
    minKg: 0.5, maxKg: 2.0, value: 30, stars: 4, stamina: 1.1, surge: 0.9,
    spots: { pier: 4, mangrove: 2, reef: 5 }, times: { dawn: 4, midday: 0, dusk: 3, night: 3 }, baits: { worm: 2, shrimp: 1, glow: 2 } },
  { id: 'eel', name: 'Lantern Eel', shape: 'eel', body: '#3a8a7a', fin: '#2a665a', belly: '#b8e8d8', glowSpots: '#ffe98a',
    minKg: 0.4, maxKg: 1.8, value: 36, stars: 4, stamina: 1.5, surge: 1.2,
    spots: { pier: 1, mangrove: 5, reef: 8 }, times: { dawn: 0, midday: 0, dusk: 2, night: 6 }, baits: { worm: 0, shrimp: 1, glow: 4 } },
  { id: 'ray', name: 'Spotted Ray', shape: 'ray', body: '#4a5a7a', fin: '#33405c', belly: '#d8e2f2', spots2: '#eef4ff',
    minKg: 2.0, maxKg: 8.0, value: 55, stars: 5, stamina: 2.4, surge: 1.2,
    spots: { pier: 0, mangrove: 2, reef: 7 }, times: { dawn: 1, midday: 2, dusk: 2, night: 2 }, baits: { worm: 0, shrimp: 3, glow: 1 } },
  { id: 'lanternfish', name: 'Golden Lanternfish', shape: 'lantern', body: '#f2b83a', fin: '#d98a1e', belly: '#fff3c4', glowSpots: '#fff7ae',
    minKg: 0.3, maxKg: 1.2, value: 120, stars: 5, stamina: 1.6, surge: 1.3,
    spots: { pier: 0, mangrove: 0, reef: 6 }, times: { dawn: 0, midday: 0, dusk: 0, night: 6 }, baits: { worm: 0, shrimp: 0, glow: 5 } },
];

export function speciesWeight(sp, spotId, timeId, baitId, castM) {
  let w = (sp.spots[spotId] || 0) * (sp.times[timeId] || 0);
  if (w <= 0) return 0;
  w *= 0.4 + (sp.baits[baitId] || 0) * 0.55;
  // Deep reef rarities need a long cast to reach their water.
  if (sp.stars >= 4 && castM < 13) w *= 0.35;
  if (sp.stars >= 5 && castM < 15) w *= 0.3;
  return w;
}

export function rollCatch(rng, sp) {
  const t = Math.pow(rng(), 1.6); // small fish are common, giants are earned
  const kg = sp.minKg + (sp.maxKg - sp.minKg) * t;
  const cm = Math.round(9 + kg * 14 + rng() * 4);
  const value = Math.max(1, Math.round(sp.value * (0.55 + kg / sp.maxKg)));
  return { speciesId: sp.id, kg: Math.round(kg * 100) / 100, cm, value };
}
