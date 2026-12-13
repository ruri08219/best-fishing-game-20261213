// Tideglow Bay tuning: field geometry, spots, times of day, gear and palettes.
// Every number the game rules use lives here so the other files stay about behaviour.

export const FIELD = { width: 1280, height: 720, hudH: 62, waterY: 306, bottomY: 648 };
export const STEP = 1 / 60;
export const DAY_SECONDS = 180;
export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

export const ANGLER = { x: 168, dockY: 306, rodBaseX: 196, rodBaseY: 238, rodTipX: 332, rodTipY: 196 };

export const SPOTS = [
  { id: 'pier', name: 'Wooden Pier', short: 'PIER', bite: 1.0, tension: 1.0, depth: 1.0,
    blurb: 'Calm water. Perch and minnows all day.' },
  { id: 'mangrove', name: 'Mangrove Roots', short: 'MANGROVE', bite: 0.92, tension: 1.12, depth: 0.9,
    blurb: 'Roots snag the line (+tension). Catfish country.' },
  { id: 'reef', name: 'Lantern Reef', short: 'REEF', bite: 0.82, tension: 1.05, depth: 1.25,
    blurb: 'Deep reef. Rare fish, long casts pay off.' },
];

export const TIMES = [
  { id: 'dawn', name: 'Dawn', bite: 1.25, sky: ['#2e4a7a', '#e88a5a', '#ffd9a0'], water: ['#2a6a8a', '#123c56'],
    sun: { x: 1010, y: 236, r: 34, color: '#ffb36b' }, glow: 0.35, stars: 0 },
  { id: 'midday', name: 'Midday', bite: 0.95, sky: ['#3a9ad9', '#8fd0f2', '#dff6ff'], water: ['#2e9ec4', '#14607f'],
    sun: { x: 640, y: 120, r: 30, color: '#fff3b0' }, glow: 0.0, stars: 0 },
  { id: 'dusk', name: 'Dusk', bite: 1.3, sky: ['#3b2a63', '#c44a6e', '#ffb36b'], water: ['#3a5a8a', '#16294d'],
    sun: { x: 240, y: 252, r: 38, color: '#ff8a5a' }, glow: 0.7, stars: 12 },
  { id: 'night', name: 'Night', bite: 1.05, sky: ['#060d24', '#12244d', '#1d3a5f'], water: ['#14405e', '#081c30'],
    sun: { x: 1050, y: 110, r: 24, color: '#f4f1d8' }, glow: 1.0, stars: 90 },
];

export const RODS = [
  { id: 'bamboo', name: 'Bamboo Rod', price: 0, power: 1.0, control: 1.0, hookWindow: 0.62, color: '#c9a35f',
    blurb: 'Trusty starter. Casts 8–16 m.' },
  { id: 'carbon', name: 'Carbon Rod', price: 120, power: 1.28, control: 0.82, hookWindow: 0.72, color: '#3a4152',
    blurb: 'Farther casts, calmer tension.' },
  { id: 'lantern', name: 'Lantern Rod', price: 300, power: 1.5, control: 0.68, hookWindow: 0.85, color: '#7a4a2a',
    blurb: 'Longest cast. Night bites come faster.' },
];

export const BAITS = [
  { id: 'worm', name: 'Worm', price: 0, color: '#e88aa0', blurb: 'Everything nibbles a worm.' },
  { id: 'shrimp', name: 'Shrimp', price: 40, color: '#ffb36b', blurb: 'Snapper and perch love shrimp.' },
  { id: 'glow', name: 'Glow Lure', price: 90, color: '#aef29a', blurb: 'Night and rare fish chase the glow.' },
];

export const CAST = { minM: 7, maxM: 16, chargeTime: 1.1, flightTime: 0.75 };
export const REEL = { speed: 2.6, tiredSpeed: 4.2, tensionRise: 0.55, tensionFall: 0.85, drift: 0.55, snapAfter: 0.4 };
export const START_COINS = 30;
export const BUTTON = { x: 1032, y: 656, w: 224, h: 52 };
