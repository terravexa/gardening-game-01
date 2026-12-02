// Sunpatch Garden — boot and the game loop.
// One clear job: start the game, run the frame loop, wire input to logic,
// and expose a small test hook (window.__sunpatch) for automated play-tests.

import { CANVAS_H, CANVAS_W } from './config.js';
import { SoundEngine } from './audio.js';
import { canvasPoint, handleClick, handleKey, handleMouseMove } from './input.js';
import { plotCenter } from './layout.js';
import { Particles } from './particles.js';
import { render } from './render.js';
import { demoState, isMature, newGame } from './state.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? 20261201) || 20261201;
const shot = params.get('shot');
const state = shot ? demoState(shot, seed) : newGame(seed);
state.time = 0;
if (shot) state.muted = true;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const sfx = new SoundEngine();
const particles = new Particles();

// Visual feedback for each action, at the bed it happened on.
const fx = {
  plantAt(index) {
    const c = plotCenter(index);
    particles.burst(c.x, c.y + 20, { colors: ['#7bc96f', '#a9e08a', '#5da244'], count: 12 });
  },
  waterAt(index) {
    const c = plotCenter(index);
    particles.droplets(c.x, c.y);
  },
  harvestAt(index, coins) {
    const c = plotCenter(index);
    particles.burst(c.x, c.y, { colors: ['#f2b705', '#fff3a0', '#e88bb1'], count: 18, speed: 120 });
    particles.sparkles(c.x, c.y - 20);
    particles.floater(c.x, c.y - 30, `+${coins}c`, '#8a6d00');
  },
  weedAt(index) {
    const c = plotCenter(index);
    particles.burst(c.x, c.y, { colors: ['#5da244', '#7bc96f'], count: 10 });
  },
  compostAt(index) {
    const c = plotCenter(index);
    particles.burst(c.x, c.y, { colors: ['#8a6844', '#a9e08a', '#f2b705'], count: 14 });
    particles.floater(c.x, c.y - 30, '+1 day', '#2f7d32');
  },
};

const game = { state, sfx, fx, canvas };

canvas.addEventListener('mousemove', (event) => {
  const p = canvasPoint(state, event, canvas);
  handleMouseMove(game, p.x, p.y);
});
canvas.addEventListener('mousedown', (event) => {
  const p = canvasPoint(state, event, canvas);
  state.mouseDownAt = state.time;
  handleClick(game, p.x, p.y);
});
canvas.addEventListener('mouseleave', () => {
  state.mouse = null;
  state.hoverPlot = -1;
});
window.addEventListener('keydown', (event) => {
  if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) event.preventDefault();
  handleKey(game, event.key);
});
document.getElementById('start-btn')?.addEventListener('click', () => {
  if (state.screen === 'title') {
    state.screen = 'playing';
    sfx.ensure();
    sfx.click();
  }
});

// ---- frame loop ----
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;
  for (const plot of state.plots) {
    if (plot.pop > 0) plot.pop = Math.max(0, plot.pop - dt);
    if (plot.sparkle > 0) plot.sparkle = Math.max(0, plot.sparkle - dt * 0.5);
  }
  particles.update(dt);
  render(ctx, state, particles);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---- test hook: read-only state plus the same actions the UI calls ----
window.__sunpatch = {
  version: 'sunpatch-1.0.0',
  get state() { return state; },
  get screen() { return state.screen; },
  plotCount: state.plots.length,
  matureCount() { return state.plots.filter((p) => isMature(p)).length; },
  click(x, y) { handleClick(game, x, y); },
  key(k) { handleKey(game, k); },
  move(x, y) { handleMouseMove(game, x, y); },
};
