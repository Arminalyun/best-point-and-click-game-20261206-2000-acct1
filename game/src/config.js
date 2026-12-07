// config.js — palette, layout and hotspot geometry for THE CLOCKMAKER'S LAST KEY.
// One painted room, 1280x720. Scene y=0-520, dialogue y=536-624, inventory y=636-704.

export const W = 1280;
export const H = 720;
export const SCENE_H = 520;

export const PALETTE = {
  amber: '#F2B66D',
  gold: '#D88945',
  brass: '#C99A3C',
  walnut: '#51352E',
  walnutDark: '#3A2620',
  plum: '#332B3D',
  plumDark: '#241E2C',
  teal: '#42616A',
  tealDark: '#2E454D',
  parchment: '#F3E2C2',
  cream: '#F7EFD8',
  ink: '#241A12',
  velvet: '#5E1F24',
  lampGlow: 'rgba(242, 182, 109, 0.55)',
};

export const LAYOUT = {
  dialogue: { x: 20, y: 536, w: 1240, h: 88 },
  inventory: { x: 20, y: 636, w: 1240, h: 68 },
  invSlot: 48,
};

// Hotspot rectangles in scene coordinates. Each has a gold outline, a diamond
// marker and a short plaque label, visible WITHOUT hovering.
export const HOTSPOTS = {
  clock: {
    id: 'clock',
    name: 'Grandfather Clock',
    label: 'WIND',
    rect: { x: 940, y: 85, w: 180, h: 430 },
    marker: { x: 1030, y: 70 },
    plaque: { x: 985, y: 40 },
  },
  drawer: {
    id: 'drawer',
    name: 'Key Drawer',
    label: 'OPEN',
    rect: { x: 520, y: 370, w: 190, h: 105 },
    marker: { x: 615, y: 355 },
    plaque: { x: 575, y: 325 },
  },
  cat: {
    id: 'cat',
    name: 'Miso the Cat',
    label: 'WAKE',
    rect: { x: 755, y: 430, w: 145, h: 75 },
    marker: { x: 827, y: 415 },
    plaque: { x: 790, y: 385 },
  },
  elias: {
    id: 'elias',
    name: 'Elias',
    label: 'TALK',
    rect: { x: 220, y: 220, w: 230, h: 290 },
    marker: { x: 335, y: 205 },
    plaque: { x: 300, y: 175 },
  },
  window: {
    id: 'window',
    name: 'Window',
    label: 'LOOK',
    rect: { x: 30, y: 40, w: 150, h: 190 },
    marker: { x: 105, y: 25 },
    plaque: { x: 65, y: 0 },
  },
};

// Elias moves when he winds the clock: his hotspot follows him so the
// TALK target is always where the character stands.
export function eliasGeometry(pose) {
  if (pose === 'wind') {
    return {
      rect: { x: 790, y: 220, w: 220, h: 290 },
      marker: { x: 900, y: 205 },
      plaque: { x: 860, y: 175 },
    };
  }
  return {
    rect: HOTSPOTS.elias.rect,
    marker: HOTSPOTS.elias.marker,
    plaque: HOTSPOTS.elias.plaque,
  };
}
export const WALL_CLOCKS = [
  { x: 470, y: 95, r: 34, hands: [10, 2], roman: true },
  { x: 560, y: 70, r: 28, hands: [11, 5], roman: false },
  { x: 640, y: 98, r: 32, hands: [9, 6], roman: false },
  { x: 730, y: 68, r: 27, hands: [1, 7], roman: false },
  { x: 810, y: 96, r: 33, hands: [8, 4], roman: true },
  { x: 890, y: 72, r: 26, hands: [12, 3], roman: false },
];

export const ITEMS = {
  key: { id: 'key', name: 'Brass Key', blurb: 'Heavy, warm, cut for one lock.' },
  oil: { id: 'oil', name: 'Clock Oil', blurb: 'One drop frees a hundred gears.' },
  crank: { id: 'crank', name: 'Winding Crank', blurb: 'Fits the town clock — and only it.' },
};
