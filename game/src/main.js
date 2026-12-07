// main.js — boots THE CLOCKMAKER'S LAST KEY: canvas setup, game loop,
// screenshot presets (?shot=start|drawer|wind|midnight&seed=1).

import { W, H } from './config.js';
import { newState, update } from './world.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { applyShot, shotFromUrl } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext('2d');

const state = newState();
const { shot } = shotFromUrl();
if (shot) applyShot(state, shot);

let hover = null;
attachInput(canvas, state, () => hover, (next) => { hover = next; });

function frame(now) {
  update(state, now);
  render(ctx, state, now, hover);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
