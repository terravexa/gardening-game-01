// Sunpatch Garden — screen geometry: every rectangle the game draws and
// clicks, in one place, so render and input can never disagree.

import { GRID_COLS, GRID_ROWS } from './config.js';

export const LAYOUT = {
  topBar: { x: 0, y: 0, w: 1280, h: 56 },
  calendar: { x: 16, y: 62, w: 1248, h: 38 },
  panel: { x: 16, y: 108, w: 232, h: 596 },
  garden: { x: 264, y: 108, w: 1000, h: 492 },
  bottomBar: { x: 264, y: 608, w: 1000, h: 96 },
};

export function plotRect(index) {
  const col = index % GRID_COLS;
  const row = Math.floor(index / GRID_COLS);
  const w = 186;
  const h = 148;
  const gapX = 14;
  const gapY = 14;
  const x = LAYOUT.garden.x + 8 + col * (w + gapX);
  const y = LAYOUT.garden.y + 8 + row * (h + gapY);
  return { x, y, w, h };
}

export function plotCenter(index) {
  const r = plotRect(index);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

export const TOOLS = ['plant', 'water', 'harvest', 'compost'];

export function toolRect(i) {
  return { x: LAYOUT.panel.x + 8, y: 136 + i * 52, w: LAYOUT.panel.w - 16, h: 46 };
}

export function seedRowRect(i) {
  return { x: LAYOUT.panel.x + 8, y: 372 + i * 40, w: LAYOUT.panel.w - 16, h: 36 };
}

export function seedBuyRect(i) {
  const r = seedRowRect(i);
  return { x: r.x + r.w - 52, y: r.y + 4, w: 46, h: 28 };
}

export function endDayRect() {
  return { x: 1064, y: 624, w: 200, h: 60 };
}

export function pauseRect() {
  return { x: 1216, y: 10, w: 52, h: 36 };
}

export function muteRect() {
  return { x: 1156, y: 10, w: 52, h: 36 };
}

export function wellRect() {
  return { x: LAYOUT.panel.x + 8, y: 678, w: LAYOUT.panel.w - 16, h: 26 };
}

export function modalRect() {
  return { x: 360, y: 150, w: 560, h: 420 };
}

export function modalButtonRect(i) {
  const m = modalRect();
  return { x: m.x + 40 + i * 250, y: m.y + m.h - 74, w: 230, h: 52 };
}

export function pointInRect(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}
