// Sunpatch Garden — mouse and keyboard input.
// One clear job: turn clicks and keys into tool actions, and keep the
// hover/keyboard cursors honest about what they point at.

import { CROP_ORDER, GRID_COLS, GRID_ROWS } from './config.js';
import {
  LAYOUT, endDayRect, modalButtonRect, modalRect, muteRect, pauseRect,
  plotRect, pointInRect, seedBuyRect, seedRowRect, toolRect, wellRect,
} from './layout.js';
import {
  applyCompost, buyCompost, buySeed, clearWeed, endDay, harvestPlot,
  nextSeason, plantSeed, refillCan, retrySeason, setMessage, waterPlot,
} from './logic.js';
import { TOOLS } from './layout.js';

function canvasPoint(state, event, canvas) {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * 1280;
  const y = ((event.clientY - rect.top) / rect.height) * 720;
  return { x, y };
}

function plotIndexAt(state, x, y) {
  for (let i = 0; i < GRID_COLS * GRID_ROWS; i++) {
    if (pointInRect(x, y, plotRect(i))) return i;
  }
  return -1;
}

function applyToolToPlot(game, index) {
  const { state, sfx, fx } = game;
  const plot = state.plots[index];
  if (!plot) return;
  if (plot.weed) {
    if (clearWeed(state, index, fx)) sfx.weed();
    else sfx.error();
    return;
  }
  let done = false;
  if (state.tool === 'plant') done = plantSeed(state, index, fx);
  else if (state.tool === 'water') done = waterPlot(state, index, fx);
  else if (state.tool === 'harvest') done = harvestPlot(state, index, fx);
  else if (state.tool === 'compost') done = applyCompost(state, index, fx);
  if (done) {
    if (state.tool === 'plant') sfx.plant();
    else if (state.tool === 'water') sfx.water();
    else if (state.tool === 'harvest') { sfx.harvest(); sfx.coin(); }
    else if (state.tool === 'compost') sfx.plant();
  } else {
    sfx.error();
  }
}

function clickPlaying(game, x, y) {
  const { state, sfx } = game;
  if (pointInRect(x, y, muteRect())) { state.muted = sfx.toggleMute(); return; }
  if (pointInRect(x, y, pauseRect())) { state.pausedFrom = 'playing'; state.screen = 'paused'; sfx.click(); return; }
  if (pointInRect(x, y, endDayRect())) { confirmEndDay(game); return; }
  if (pointInRect(x, y, wellRect())) { if (refillCan(state)) sfx.water(); else sfx.error(); return; }
  for (let i = 0; i < TOOLS.length; i++) {
    if (pointInRect(x, y, toolRect(i))) {
      state.tool = TOOLS[i];
      sfx.click();
      setMessage(state, `Tool: ${state.tool}. ${state.tool === 'water' ? 'Click a bed to water it.' : state.tool === 'plant' ? 'Click a bed to plant the selected seed.' : state.tool === 'harvest' ? 'Click a ripe crop to pick it.' : 'Click a growing crop to feed it.'}`);
      return;
    }
  }
  for (let i = 0; i < CROP_ORDER.length; i++) {
    if (pointInRect(x, y, seedBuyRect(i))) {
      if (buySeed(state, CROP_ORDER[i])) sfx.buy(); else sfx.error();
      return;
    }
    if (pointInRect(x, y, seedRowRect(i))) {
      state.selectedSeed = CROP_ORDER[i];
      state.tool = 'plant';
      sfx.click();
      return;
    }
  }
  const index = plotIndexAt(state, x, y);
  if (index >= 0) {
    state.keyCursor = index;
    applyToolToPlot(game, index);
  }
}

function confirmEndDay(game) {
  const { state, sfx } = game;
  endDay(state);
  sfx.dayEnd();
  if (state.daySummary && state.daySummary.weather === 'rain') sfx.rain();
}

function clickModal(game, x, y, buttons) {
  const { state, sfx } = game;
  for (let i = 0; i < buttons.length; i++) {
    if (pointInRect(x, y, modalButtonRect(i))) {
      sfx.click();
      buttons[i]();
      return true;
    }
  }
  return false;
}

export function handleClick(game, x, y) {
  const { state, sfx } = game;
  if (state.screen === 'title') {
    state.screen = 'playing';
    sfx.ensure();
    sfx.click();
    return;
  }
  if (state.screen === 'playing') { clickPlaying(game, x, y); return; }
  if (state.screen === 'paused') {
    if (clickModal(game, x, y, [() => { state.screen = state.pausedFrom ?? 'playing'; }])) return;
    return;
  }
  if (state.screen === 'help') {
    clickModal(game, x, y, [() => { state.screen = state.pausedFrom ?? 'playing'; }]);
    return;
  }
  if (state.screen === 'dayend') {
    clickModal(game, x, y, [() => { state.screen = 'playing'; sfx.click(); }]);
    return;
  }
  if (state.screen === 'seasonend') {
    const r = state.seasonResult;
    if (r.won && state.seasonIndex < 2) {
      clickModal(game, x, y, [() => nextSeason(state), () => retrySeason(state)]);
    } else {
      clickModal(game, x, y, [() => retrySeason(state), () => { state.screen = 'title'; }]);
    }
  }
}

export function handleMouseMove(game, x, y) {
  const { state } = game;
  state.mouse = { x, y };
  if (state.screen === 'playing') state.hoverPlot = plotIndexAt(state, x, y);
  else state.hoverPlot = -1;
}

export function handleKey(game, key) {
  const { state, sfx } = game;
  const k = key.toLowerCase();
  if (state.screen === 'title') {
    if (k === 'enter' || k === ' ') { state.screen = 'playing'; sfx.ensure(); sfx.click(); }
    return;
  }
  if (state.screen === 'dayend') {
    if (k === 'enter' || k === ' ') { state.screen = 'playing'; sfx.click(); }
    return;
  }
  if (state.screen === 'seasonend') {
    const r = state.seasonResult;
    if (k === 'enter' || k === ' ') {
      if (r.won && state.seasonIndex < 2) nextSeason(state); else retrySeason(state);
      sfx.click();
    } else if (k === 'r') { retrySeason(state); sfx.click(); }
    else if (k === 't') { state.screen = 'title'; sfx.click(); }
    return;
  }
  if (state.screen === 'help') {
    if (k === 'h' || k === 'escape' || k === 'enter') { state.screen = state.pausedFrom ?? 'playing'; sfx.click(); }
    return;
  }
  if (state.screen === 'paused') {
    if (k === 'p' || k === 'escape' || k === 'enter') { state.screen = state.pausedFrom ?? 'playing'; sfx.click(); }
    else if (k === 'r') { retrySeason(state); sfx.click(); }
    else if (k === 't') { state.screen = 'title'; sfx.click(); }
    return;
  }
  // Playing.
  if (k >= '1' && k <= '6') {
    state.selectedSeed = CROP_ORDER[Number(k) - 1];
    state.tool = 'plant';
    sfx.click();
    return;
  }
  if (k === 'q') { state.tool = 'plant'; sfx.click(); return; }
  if (k === 'w') { state.tool = 'water'; sfx.click(); return; }
  if (k === 'e') { state.tool = 'harvest'; sfx.click(); return; }
  if (k === 'f') { state.tool = 'compost'; sfx.click(); return; }
  if (k === 'r') { if (refillCan(state)) sfx.water(); else sfx.error(); return; }
  if (k === 'b') { if (buyCompost(state)) sfx.buy(); else sfx.error(); return; }
  if (k === 'm') { state.muted = sfx.toggleMute(); return; }
  if (k === 'p' || k === 'escape') { state.pausedFrom = 'playing'; state.screen = 'paused'; sfx.click(); return; }
  if (k === 'h') { state.pausedFrom = 'playing'; state.screen = 'help'; sfx.click(); return; }
  if (k === ' ') { confirmEndDay(game); return; }
  if (k === 'enter') { applyToolToPlot(game, state.keyCursor); return; }
  if (k.startsWith('arrow')) {
    const col = state.keyCursor % GRID_COLS;
    const row = Math.floor(state.keyCursor / GRID_COLS);
    let nc = col;
    let nr = row;
    if (k === 'arrowleft') nc = Math.max(0, col - 1);
    if (k === 'arrowright') nc = Math.min(GRID_COLS - 1, col + 1);
    if (k === 'arrowup') nr = Math.max(0, row - 1);
    if (k === 'arrowdown') nr = Math.min(GRID_ROWS - 1, row + 1);
    state.keyCursor = nr * GRID_COLS + nc;
    state.hoverPlot = -1;
    sfx.click();
  }
}

export { canvasPoint };
