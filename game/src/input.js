// input.js — mouse + keyboard for THE CLOCKMAKER'S LAST KEY.
// Click a hotspot to use it; click an inventory item first, then a hotspot,
// to use the item there. Hovering a hotspot lights its outline and shows a
// tooltip. The cursor answers at once: pointer over anything usable.

import { HOTSPOTS, LAYOUT, eliasGeometry } from './config.js';
import { clickHotspot, selectItem, restart } from './world.js';

function pointInRect(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

function hotspotRect(state, id) {
  if (id === 'elias') return eliasGeometry(state.eliasPose).rect;
  return HOTSPOTS[id].rect;
}

export function hotspotAt(state, x, y) {
  for (const key of Object.keys(HOTSPOTS)) {
    if (pointInRect(x, y, hotspotRect(state, key))) return key;
  }
  return null;
}

function inventorySlotAt(state, x, y) {
  const b = LAYOUT.inventory;
  const slot = LAYOUT.invSlot;
  for (let i = 0; i < state.inventory.length; i++) {
    const sx = b.x + b.w - 30 - (state.inventory.length - i) * (slot + 14);
    const sy = b.y + (b.h - slot) / 2;
    if (pointInRect(x, y, { x: sx, y: sy, w: slot, h: slot })) return state.inventory[i];
  }
  return null;
}

export function attachInput(canvas, state, getHover, setHover) {
  function toGame(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * canvas.width,
      y: ((e.clientY - r.top) / r.height) * canvas.height,
    };
  }

  canvas.addEventListener('mousemove', (e) => {
    const p = toGame(e);
    const id = hotspotAt(state, p.x, p.y);
    setHover(id ? { id, mouse: p } : null);
    canvas.style.cursor = id || inventorySlotAt(state, p.x, p.y) ? 'pointer' : 'default';
  });

  canvas.addEventListener('mouseleave', () => setHover(null));

  canvas.addEventListener('click', (e) => {
    const p = toGame(e);
    if (state.phase === 'ending') return;
    const item = inventorySlotAt(state, p.x, p.y);
    if (item) {
      selectItem(state, item);
      return;
    }
    const id = hotspotAt(state, p.x, p.y);
    if (id) clickHotspot(state, id);
    else if (state.selected) selectItem(state, state.selected);
  });

  canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    state.selected = null;
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') state.selected = null;
    if (e.key === 'r' || e.key === 'R') {
      const fresh = restart();
      Object.keys(state).forEach((k) => delete state[k]);
      Object.assign(state, fresh);
    }
    const idx = ['1', '2', '3'].indexOf(e.key);
    if (idx >= 0 && state.inventory[idx]) selectItem(state, state.inventory[idx]);
  });
}
