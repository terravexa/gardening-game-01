// Sunpatch Garden — tuning, crops, seasons and palette.
// One clear job: every number and name the rest of the game balances on.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

export const GRID_COLS = 5;
export const GRID_ROWS = 3;

// Every crop: its own look, schedule and payoff. Fast crops pay little and
// often; slow crops pay much more but tie a bed up for most of the season.
export const CROPS = {
  radish: {
    id: 'radish',
    name: 'Ruby Radish',
    days: 2,
    seedPrice: 3,
    sellPrice: 8,
    waterNeed: 1,
    blurb: 'Quick and crunchy. Ready in 2 days.',
    leaf: '#3f9e4d',
    fruit: '#d6336c',
  },
  lettuce: {
    id: 'lettuce',
    name: 'Moon Lettuce',
    days: 3,
    seedPrice: 5,
    sellPrice: 14,
    waterNeed: 1,
    blurb: 'Cool-weather leaves. Ready in 3 days.',
    leaf: '#7bc96f',
    fruit: '#a9e08a',
  },
  sunflower: {
    id: 'sunflower',
    name: 'Golden Sunflower',
    days: 3,
    seedPrice: 6,
    sellPrice: 16,
    waterNeed: 1,
    blurb: 'Bees visit at harvest: +4 coins.',
    leaf: '#4c8a3f',
    fruit: '#f2b705',
  },
  tomato: {
    id: 'tomato',
    name: 'Sun Tomato',
    days: 4,
    seedPrice: 8,
    sellPrice: 24,
    waterNeed: 2,
    blurb: 'Thirsty vines. Ready in 4 days.',
    leaf: '#2f7d32',
    fruit: '#e23b2e',
  },
  berry: {
    id: 'berry',
    name: 'Dewberry',
    days: 5,
    seedPrice: 12,
    sellPrice: 34,
    waterNeed: 1,
    blurb: 'A perennial bush: regrows after harvest.',
    leaf: '#357a38',
    fruit: '#7b4fd0',
  },
  pumpkin: {
    id: 'pumpkin',
    name: 'Harvest Pumpkin',
    days: 6,
    seedPrice: 15,
    sellPrice: 45,
    waterNeed: 2,
    blurb: 'Slow, heavy, worth it. Ready in 6 days.',
    leaf: '#3d8b40',
    fruit: '#ef7d1a',
  },
};

export const CROP_ORDER = ['radish', 'lettuce', 'sunflower', 'tomato', 'berry', 'pumpkin'];

// A season is 14 days. Its star crop sells for double, so the real choice
// each season is: quick coins now, or beds tied up in the star crop.
export const SEASONS = [
  {
    name: 'Spring',
    days: 14,
    goal: 150,
    star: 'lettuce',
    sky: '#bfe8ff',
    grass: '#8fce6e',
    accent: '#e88bb1',
  },
  {
    name: 'Summer',
    days: 14,
    goal: 320,
    star: 'tomato',
    sky: '#ffe9a8',
    grass: '#79c25f',
    accent: '#f2a007',
  },
  {
    name: 'Autumn',
    days: 14,
    goal: 520,
    star: 'pumpkin',
    sky: '#ffd9b0',
    grass: '#c9a35c',
    accent: '#d96c2c',
  },
];

export const WEATHER = {
  sunny: { name: 'Sunny', icon: '☀', grow: 1, dry: 1 },
  cloudy: { name: 'Cloudy', icon: '☁', grow: 1, dry: 1 },
  rain: { name: 'Rain', icon: '☂', grow: 1, dry: -2, note: 'Rain soaks every bed!' },
  heat: { name: 'Heatwave', icon: '♨', grow: 1, dry: 2, note: 'Heatwave! Beds dry out fast.' },
};

// Weighted weather roll per day (seeded, so a season forecast is stable).
export const WEATHER_TABLE = [
  ['sunny', 52],
  ['cloudy', 22],
  ['rain', 16],
  ['heat', 10],
];

export const CAN_MAX = 8; // watering-can charges; refills are free at the well
export const COMPOST_PRICE = 5;
export const START_COINS = 30;
export const START_SEEDS = { radish: 3, lettuce: 2, tomato: 1, sunflower: 0, berry: 0, pumpkin: 0 };
export const BEE_BONUS = 4; // extra coins when a sunflower is harvested
export const REGROW_FRACTION = 0.4; // dewberry regrows to this share of maturity

export const PALETTE = {
  panel: '#fff8e7',
  panelEdge: '#d9c49a',
  ink: '#3a2c1c',
  softInk: '#7a6a52',
  soil: '#6b4a2f',
  soilDry: '#8a6844',
  soilWet: '#4e3423',
  bedEdge: '#a67c52',
  gold: '#f2b705',
  green: '#4c8a3f',
  red: '#c0392b',
};
