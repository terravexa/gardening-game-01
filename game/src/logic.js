// Sunpatch Garden — the rules: planting, watering, harvesting, compost,
// the shop, and what happens overnight when a day ends.
// One clear job: every state change the player (or the night) can cause.

import {
  BEE_BONUS, CAN_MAX, COMPOST_PRICE, CROP_ORDER, CROPS, GRID_COLS, GRID_ROWS,
  REGROW_FRACTION, SEASONS, WEATHER,
} from './config.js';
import { mulberry32, pickInt, shuffle } from './rng.js';
import { emptyPlot, isMature, makeForecast, seasonOf, sellPrice, stageOf } from './state.js';

export function setMessage(state, text) {
  state.message = text;
  state.messageAt = state.time;
}

export function plotAt(state, index) {
  return state.plots[index] ?? null;
}

// ---- player actions (each returns true when it did something) ----

export function plantSeed(state, index, fx) {
  const plot = plotAt(state, index);
  if (!plot) return false;
  const cropId = state.selectedSeed;
  const crop = CROPS[cropId];
  if (plot.weed) { setMessage(state, 'A weed is in the way — clear it with the trowel first.'); return false; }
  if (plot.crop) { setMessage(state, `${crop.name} is already growing here.`); return false; }
  if (state.seeds[cropId] <= 0) {
    setMessage(state, `No ${crop.name} seeds left — buy more from the seed shelf.`);
    return false;
  }
  state.seeds[cropId]--;
  plot.crop = cropId;
  plot.progress = 0;
  plot.pop = 0.35;
  if (fx) fx.plantAt(index);
  setMessage(state, `Planted ${crop.name}. Keep its soil moist and it will grow.`);
  return true;
}

export function waterPlot(state, index, fx) {
  const plot = plotAt(state, index);
  if (!plot) return false;
  if (state.can <= 0) {
    setMessage(state, 'The can is empty — refill it at the well (R).');
    return false;
  }
  if (!plot.crop && !plot.weed) {
    setMessage(state, 'Nothing planted here yet — water a bed with a crop.');
    return false;
  }
  if (plot.moisture >= 2) {
    setMessage(state, 'This bed is already soaked.');
    return false;
  }
  state.can--;
  plot.moisture = Math.min(2, plot.moisture + 1);
  plot.pop = 0.25;
  if (fx) fx.waterAt(index);
  setMessage(state, plot.crop ? `Watered the ${CROPS[plot.crop].name}.` : 'Watered the bed.');
  return true;
}

export function harvestPlot(state, index, fx) {
  const plot = plotAt(state, index);
  if (!plot || !plot.crop) return false;
  if (!isMature(plot)) {
    const crop = CROPS[plot.crop];
    const left = Math.max(0, crop.days - plot.progress);
    setMessage(state, `${crop.name} needs about ${left.toFixed(1)} more day${left > 1 ? 's' : ''}.`);
    return false;
  }
  const cropId = plot.crop;
  const crop = CROPS[cropId];
  let coins = sellPrice(state, cropId);
  if (cropId === 'sunflower') coins += BEE_BONUS;
  state.coins += coins;
  state.earnedThisSeason += coins;
  state.earnedToday = (state.earnedToday ?? 0) + coins;
  state.totalEarned += coins;
  state.harvests++;
  state.basket[cropId]++;
  plot.fertility = Math.max(0, plot.fertility - 1);
  if (fx) fx.harvestAt(index, coins);
  if (cropId === 'berry') {
    // Dewberry is perennial: it regrows instead of leaving an empty bed.
    plot.progress = crop.days * REGROW_FRACTION;
    plot.pop = 0.35;
    setMessage(state, `Harvested Dewberries for ${coins} coins — the bush regrows!`);
  } else {
    plot.crop = null;
    plot.progress = 0;
    setMessage(state, `Harvested ${crop.name} for ${coins} coins.`);
  }
  return true;
}

export function clearWeed(state, index, fx) {
  const plot = plotAt(state, index);
  if (!plot || !plot.weed) return false;
  plot.weed = false;
  plot.pop = 0.3;
  if (Math.random() < 0.4) {
    state.compost++;
    setMessage(state, 'Weed cleared — it made good compost! (+1 compost)');
  } else {
    setMessage(state, 'Weed cleared. The bed is ready to plant.');
  }
  if (fx) fx.weedAt(index);
  return true;
}

export function applyCompost(state, index, fx) {
  const plot = plotAt(state, index);
  if (!plot || !plot.crop) {
    setMessage(state, 'Compost feeds a growing crop — pick a planted bed.');
    return false;
  }
  if (state.compost <= 0) {
    setMessage(state, 'No compost left — buy some (5 coins).');
    return false;
  }
  state.compost--;
  plot.fertility = Math.min(2, plot.fertility + 1);
  plot.progress = Math.min(CROPS[plot.crop].days, plot.progress + 1);
  plot.pop = 0.4;
  if (fx) fx.compostAt(index);
  setMessage(state, `Compost fed the ${CROPS[plot.crop].name} — it jumps a day ahead!`);
  return true;
}

export function refillCan(state) {
  if (state.can >= CAN_MAX) {
    setMessage(state, 'The can is already full.');
    return false;
  }
  state.can = CAN_MAX;
  setMessage(state, 'Can refilled at the well. Fresh water, free as rain.');
  return true;
}

export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (state.coins < crop.seedPrice) {
    setMessage(state, `Not enough coins for ${crop.name} seeds (${crop.seedPrice}c).`);
    return false;
  }
  state.coins -= crop.seedPrice;
  state.seeds[cropId]++;
  setMessage(state, `Bought a ${crop.name} seed for ${crop.seedPrice} coins.`);
  return true;
}

export function buyCompost(state) {
  if (state.coins < COMPOST_PRICE) {
    setMessage(state, `Compost costs ${COMPOST_PRICE} coins.`);
    return false;
  }
  state.coins -= COMPOST_PRICE;
  state.compost++;
  setMessage(state, 'Bought a bag of compost.');
  return true;
}

export function sellBasket(state) {
  // Selling is automatic at harvest in this game; the basket is the record.
  // Kept as an explicit step so the panel can show its value honestly.
  return state.basket;
}

// ---- the night: growth, drying, weeds, weather ----

export function endDay(state) {
  const season = seasonOf(state);
  const weather = WEATHER[state.forecast[state.day - 1]];
  const rng = mulberry32(state.seed * 31 + state.seasonIndex * 977 + state.day * 131);
  let grew = 0;
  let ready = 0;
  let thirsty = 0;
  for (const plot of state.plots) {
    if (!plot.crop) continue;
    const crop = CROPS[plot.crop];
    const before = stageOf(plot);
    if (weather.dry < 0) plot.moisture = 2; // rain soaks everything
    if (plot.moisture >= 1) {
      const rate = plot.fertility > 0 ? 1 : 0.5;
      plot.progress = Math.min(crop.days, plot.progress + rate);
      if (stageOf(plot) > before) {
        grew++;
        plot.pop = 0.5;
        plot.sparkle = isMature(plot) ? 1 : 0;
      }
    } else {
      thirsty++;
    }
    plot.moisture = Math.max(0, Math.min(2, plot.moisture - weather.dry));
    if (isMature(plot)) ready++;
  }
  // Weeds sprout overnight on empty beds.
  const empty = state.plots
    .map((p, i) => ({ p, i }))
    .filter(({ p }) => !p.crop && !p.weed)
    .map(({ i }) => i);
  const weedCount = pickInt(rng, 0, 2);
  const sprouted = shuffle(rng, empty).slice(0, Math.min(weedCount, empty.length));
  for (const i of sprouted) state.plots[i].weed = true;

  const earnedBefore = state.earnedToday ?? 0;
  const summary = {
    day: state.day,
    grew,
    ready,
    thirsty,
    weeds: sprouted.length,
    weather: state.day < season.days ? state.forecast[state.day] : null,
    earned: earnedBefore,
    note: weather.note ?? null,
  };
  state.earnedToday = 0;
  state.daySummary = summary;
  if (state.day >= season.days) {
    state.seasonResult = finishSeason(state);
    state.screen = 'seasonend';
  } else {
    state.day++;
    state.screen = 'dayend';
  }
  return summary;
}

function finishSeason(state) {
  const season = seasonOf(state);
  const won = state.earnedThisSeason >= season.goal;
  return {
    season: season.name,
    won,
    earned: state.earnedThisSeason,
    goal: season.goal,
    coins: state.coins,
    harvests: state.harvests,
    score: state.coins + state.totalEarned + state.harvests * 10,
  };
}

export function nextSeason(state) {
  state.seasonIndex = Math.min(SEASONS.length - 1, state.seasonIndex + 1);
  state.day = 1;
  state.earnedThisSeason = 0;
  state.forecast = makeForecast(state.seasonIndex, state.seed);
  state.seasonResult = null;
  state.daySummary = null;
  state.screen = 'playing';
  setMessage(state, `${seasonOf(state).name} begins! The star crop is ${CROPS[seasonOf(state).star].name} (2×).`);
}

export function retrySeason(state) {
  state.plots = [];
  for (let i = 0; i < GRID_COLS * GRID_ROWS; i++) state.plots.push(emptyPlot());
  state.day = 1;
  state.earnedThisSeason = 0;
  state.forecast = makeForecast(state.seasonIndex, state.seed + state.day);
  state.seasonResult = null;
  state.daySummary = null;
  state.screen = 'playing';
  setMessage(state, `A fresh ${seasonOf(state).name}. Same goal — a better plan.`);
}

export { CROP_ORDER };
