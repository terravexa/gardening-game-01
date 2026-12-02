// Sunpatch Garden — game state: fresh games, season forecasts and the
// demo presets the screenshots are taken from.
// One clear job: what a game is, at any moment, and how it starts.

import {
  CAN_MAX, COMPOST_PRICE, CROP_ORDER, CROPS, GRID_COLS, GRID_ROWS,
  SEASONS, START_COINS, START_SEEDS, WEATHER_TABLE,
} from './config.js';
import { mulberry32, pickInt, pickWeighted, shuffle } from './rng.js';

export function emptyPlot() {
  return {
    crop: null,        // crop id or null
    progress: 0,       // days of growth banked (float)
    moisture: 0,       // 0 dry, 1 moist, 2 soaked
    fertility: 2,      // 0..2; harvests wear it down, compost restores it
    weed: false,
    pop: 0,            // squash-and-stretch timer after an action
    sparkle: 0,        // mature-crop sparkle timer
  };
}

// A season's 14-day forecast, rolled once from the season seed so the
// calendar strip is stable and rain can be planned around.
export function makeForecast(seasonIndex, seed) {
  const rng = mulberry32(seed * 7919 + seasonIndex * 104729 + 13);
  const days = [];
  for (let i = 0; i < SEASONS[seasonIndex].days; i++) {
    days.push(pickWeighted(rng, WEATHER_TABLE));
  }
  return days;
}

export function newGame(seed = 20261201) {
  const plots = [];
  for (let i = 0; i < GRID_COLS * GRID_ROWS; i++) plots.push(emptyPlot());
  return {
    screen: 'title',
    seed,
    seasonIndex: 0,
    day: 1,
    coins: START_COINS,
    earnedThisSeason: 0,
    totalEarned: 0,
    harvests: 0,
    seeds: { ...START_SEEDS },
    basket: Object.fromEntries(CROP_ORDER.map((id) => [id, 0])),
    tool: 'plant',
    selectedSeed: 'radish',
    can: CAN_MAX,
    compost: 1,
    plots,
    forecast: makeForecast(0, seed),
    daySummary: null,
    seasonResult: null,
    message: 'Welcome to Sunpatch Garden! Pick a seed, then click a bed.',
    messageAt: 0,
    time: 0,
    hoverPlot: -1,
    keyCursor: 7, // keyboard cursor: middle bed
    muted: false,
    pausedFrom: null,
  };
}

export function seasonOf(state) {
  return SEASONS[state.seasonIndex];
}

export function weatherToday(state) {
  return state.forecast[state.day - 1];
}

export function starCrop(state) {
  return CROPS[seasonOf(state).star];
}

export function sellPrice(state, cropId) {
  const crop = CROPS[cropId];
  return cropId === seasonOf(state).star ? crop.sellPrice * 2 : crop.sellPrice;
}

export function basketValue(state) {
  let total = 0;
  for (const id of CROP_ORDER) total += state.basket[id] * sellPrice(state, id);
  return total;
}

export function stageOf(plot) {
  if (!plot.crop) return -1;
  const crop = CROPS[plot.crop];
  if (plot.progress >= crop.days) return 4;
  return Math.min(3, Math.floor((plot.progress / crop.days) * 4));
}

export function isMature(plot) {
  return plot.crop !== null && plot.progress >= CROPS[plot.crop].days;
}

// ---- demo presets: fixed, hand-arranged gardens for the screenshots ----
// These are real game states rendered by the game's own code, not mockups.

export function demoState(kind, seed = 20261201) {
  const s = newGame(seed);
  s.screen = 'playing';
  const rng = mulberry32(seed + 99);
  const setPlot = (i, crop, progress, moisture, fertility = 2) => {
    s.plots[i] = { ...emptyPlot(), crop, progress, moisture, fertility, sparkle: isMature({ crop, progress }) ? 1 : 0 };
  };
  if (kind === 'start') {
    // Early planting: a few beds sown, watering can in hand, first day.
    s.day = 1;
    s.tool = 'water';
    s.selectedSeed = 'lettuce';
    s.seeds = { radish: 2, lettuce: 3, tomato: 1, sunflower: 1, berry: 0, pumpkin: 0 };
    s.coins = 24;
    setPlot(0, 'radish', 0.2, 2);
    setPlot(1, 'radish', 0.0, 1);
    setPlot(5, 'lettuce', 0.4, 2);
    setPlot(6, 'lettuce', 0.0, 0);
    s.plots[11].weed = true;
    s.message = 'Seeds are in! Water each bed so they can grow.';
  } else if (kind === 'mid') {
    // Mid-season: beds at several growth stages, stocked inventory, can in hand.
    s.day = 6;
    s.tool = 'water';
    s.selectedSeed = 'tomato';
    s.seeds = { radish: 4, lettuce: 3, tomato: 2, sunflower: 2, berry: 1, pumpkin: 1 };
    s.basket = { radish: 3, lettuce: 2, tomato: 0, sunflower: 1, berry: 0, pumpkin: 0 };
    s.coins = 86;
    s.earnedThisSeason = 74;
    s.harvests = 6;
    s.compost = 2;
    setPlot(0, 'radish', 2.0, 2);       // mature
    setPlot(1, 'lettuce', 1.6, 1);      // budding
    setPlot(2, 'sunflower', 0.9, 2);    // growing
    setPlot(3, 'tomato', 2.2, 1);       // growing
    setPlot(4, 'berry', 1.2, 2);        // sprout/growing
    setPlot(5, 'pumpkin', 1.5, 1);
    setPlot(6, 'lettuce', 3.0, 2);      // mature
    setPlot(7, 'radish', 0.6, 0);
    setPlot(8, 'tomato', 3.4, 2);       // budding
    setPlot(9, 'sunflower', 3.0, 1);    // mature
    setPlot(10, 'berry', 2.8, 2);
    setPlot(11, 'pumpkin', 0.5, 1);
    setPlot(12, 'lettuce', 0.3, 2);
    s.plots[13].weed = true;
    s.message = 'Day 6 — the beds are humming. The star crop pays double!';
  } else if (kind === 'harvest') {
    // Harvest moment: several mature crops sparkling, a full basket.
    s.day = 9;
    s.tool = 'harvest';
    s.selectedSeed = 'pumpkin';
    s.seeds = { radish: 2, lettuce: 1, tomato: 2, sunflower: 1, berry: 1, pumpkin: 1 };
    s.basket = { radish: 6, lettuce: 4, tomato: 2, sunflower: 3, berry: 1, pumpkin: 0 };
    s.coins = 132;
    s.earnedThisSeason = 118;
    s.harvests = 16;
    s.compost = 1;
    setPlot(0, 'radish', 2.0, 1);
    setPlot(1, 'tomato', 4.0, 2);
    setPlot(2, 'sunflower', 3.0, 1);
    setPlot(3, 'pumpkin', 6.0, 2);
    setPlot(4, 'berry', 5.0, 1);
    setPlot(5, 'lettuce', 3.0, 2);
    setPlot(6, 'radish', 2.0, 0);
    setPlot(7, 'tomato', 1.8, 1);
    setPlot(8, 'sunflower', 1.2, 2);
    setPlot(9, 'lettuce', 1.1, 1);
    setPlot(10, 'berry', 2.2, 2);
    setPlot(12, 'pumpkin', 2.4, 1);
    s.message = 'So much ready at once — harvest before the day ends!';
  } else if (kind === 'dayend') {
    // Day-end summary over a living garden.
    s.day = 6;
    s.tool = 'water';
    s.seeds = { radish: 4, lettuce: 3, tomato: 2, sunflower: 2, berry: 1, pumpkin: 1 };
    s.basket = { radish: 3, lettuce: 2, tomato: 0, sunflower: 1, berry: 0, pumpkin: 0 };
    s.coins = 86;
    s.earnedThisSeason = 74;
    s.harvests = 6;
    setPlot(0, 'radish', 2.0, 2);
    setPlot(1, 'lettuce', 1.6, 1);
    setPlot(2, 'sunflower', 0.9, 2);
    setPlot(3, 'tomato', 2.2, 1);
    setPlot(6, 'lettuce', 3.0, 2);
    setPlot(8, 'tomato', 3.4, 2);
    setPlot(9, 'sunflower', 3.0, 1);
    s.daySummary = {
      day: 6,
      grew: 5,
      ready: 3,
      weeds: 1,
      weather: 'rain',
      earned: 12,
      note: 'Rain soaks every bed!',
    };
    s.screen = 'dayend';
    s.message = 'Day 6 done — see how the garden did.';
  }
  // Deterministic weeds for the preset kinds are set above; rng kept for
  // any future preset variation.
  void rng;
  return s;
}

export { COMPOST_PRICE, pickInt, shuffle };
