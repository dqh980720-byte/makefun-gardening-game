// Bloomfield Garden — tuning data: crops, seasons, prices, timing.
// All numbers live here so the rest of the game reads one source of truth.
export const CANVAS_W = 1280;
export const CANVAS_H = 720;

export const GRID_COLS = 6;
export const GRID_ROWS = 4;
export const DAY_LENGTH_SEC = 60;
export const SEASON_DAYS = 5;
export const TOTAL_DAYS = 15;
export const GOAL_COINS = 250;
export const START_COINS = 30;

// A crop pays off on its own schedule: fast radishes fund the slow sunflowers.
export const CROPS = {
  radish: {
    id: 'radish', name: 'Radish', seedPrice: 3, sellPrice: 8, growDays: 2,
    color: '#e5533d', leaf: '#3f9e4d', blurb: 'Quick',
  },
  lettuce: {
    id: 'lettuce', name: 'Lettuce', seedPrice: 5, sellPrice: 14, growDays: 3,
    color: '#7dc242', leaf: '#4c8a2f', blurb: 'Steady',
  },
  tomato: {
    id: 'tomato', name: 'Tomato', seedPrice: 8, sellPrice: 22, growDays: 4,
    color: '#e23b2e', leaf: '#2f7d32', blurb: 'Autumn star',
  },
  sunflower: {
    id: 'sunflower', name: 'Sunflower', seedPrice: 12, sellPrice: 35, growDays: 5,
    color: '#f2b705', leaf: '#3e7d32', blurb: 'Summer star',
  },
};
export const CROP_ORDER = ['radish', 'lettuce', 'tomato', 'sunflower'];

export const SEASONS = [
  { id: 'spring', name: 'Spring', color: '#7dc242', rainChance: 0.35, drySpeed: 1.0, growthSpeed: 1.0, bonusCrop: null },
  { id: 'summer', name: 'Summer', color: '#f2a007', rainChance: 0.12, drySpeed: 1.6, growthSpeed: 1.1, bonusCrop: 'sunflower' },
  { id: 'autumn', name: 'Autumn', color: '#d97b29', rainChance: 0.25, drySpeed: 1.0, growthSpeed: 0.9, bonusCrop: 'tomato' },
];

// Season bonus: the season's favourite crop sells for 50% more.
export const SEASON_BONUS = 1.5;
export const PEST_SPAWN_PER_DAY = 0.16;
export const PEST_EAT_PER_DAY = 0.25;
export const MARKET_JITTER = 0.2;

export const TOOLS = {
  hand: { id: 'hand', name: 'Hand', key: 'H', blurb: 'Harvest ready crops' },
  can: { id: 'can', name: 'Watering Can', key: 'W', blurb: 'Water a bed' },
  shovel: { id: 'shovel', name: 'Shovel', key: 'X', blurb: 'Clear dead plants' },
};

export const START_SEEDS = { radish: 4, lettuce: 2, tomato: 1, sunflower: 0 };
