// Bloomfield Garden — garden state: plots, days, seasons, weather, pests,
// seeds, harvests and coins. Pure rules, no drawing and no input here.
import {
  CROPS, CROP_ORDER, SEASONS, SEASON_DAYS, TOTAL_DAYS, DAY_LENGTH_SEC,
  GRID_COLS, GRID_ROWS, GOAL_COINS, START_COINS, START_SEEDS,
  PEST_SPAWN_PER_DAY, PEST_EAT_PER_DAY, MARKET_JITTER, SEASON_BONUS,
} from './config.js';
import { makeRng, chance, range } from './random.js';

export function emptyPlot() {
  return {
    crop: null, growth: 0, moisture: 0, wilted: false, wiltDays: 0,
    dead: false, pest: false, pestDays: 0, sparkle: 0,
  };
}

export class GardenWorld {
  constructor(seed) {
    this.seed = seed || 7;
    this.rng = makeRng(this.seed);
    this.reset();
  }

  reset() {
    this.rng = makeRng(this.seed);
    this.plots = [];
    for (let i = 0; i < GRID_COLS * GRID_ROWS; i++) this.plots.push(emptyPlot());
    this.coins = START_COINS;
    this.earned = 0;
    this.day = 1;
    this.dayTime = 0; // seconds into the current day
    this.seeds = { ...START_SEEDS };
    this.harvest = { radish: 0, lettuce: 0, tomato: 0, sunflower: 0 };
    this.harvestedCount = 0;
    this.plantedCount = 0;
    this.squishedCount = 0;
    this.state = 'title'; // title | play | paused | summary | win | lose
    this.weather = 'sunny';
    this.market = {};
    this.messages = [];
    this.selectedTool = 'hand';
    this.selectedSeed = 'radish';
    this.nightReport = null;
    this.drought = false;
    this.rollWeather();
    this.rollMarket();
    this.log('Welcome to Bloomfield Garden! Plant seeds, water them, harvest and sell.');
  }

  season() {
    return SEASONS[Math.min(SEASONS.length - 1, Math.floor((this.day - 1) / SEASON_DAYS))];
  }

  seasonIndex() {
    return Math.min(SEASONS.length - 1, Math.floor((this.day - 1) / SEASON_DAYS));
  }

  dayProgress() {
    return Math.min(1, this.dayTime / DAY_LENGTH_SEC);
  }

  log(text) {
    this.messages.unshift(text);
    if (this.messages.length > 5) this.messages.pop();
  }

  rollWeather() {
    const s = this.season();
    if (this.drought) { this.weather = 'sunny'; return; }
    const r = this.rng();
    if (r < s.rainChance) this.weather = 'rain';
    else if (r < s.rainChance + 0.3) this.weather = 'cloudy';
    else this.weather = 'sunny';
  }

  rollMarket() {
    for (const id of CROP_ORDER) {
      this.market[id] = 1 + (this.rng() * 2 - 1) * MARKET_JITTER;
    }
  }

  sellPrice(cropId) {
    let price = CROPS[cropId].sellPrice * this.market[cropId];
    if (this.season().bonusCrop === cropId) price *= SEASON_BONUS;
    return Math.max(1, Math.round(price));
  }

  readyCount() {
    return this.plots.filter((p) => p.crop && p.growth >= 1 && !p.dead).length;
  }

  plantedCrops() {
    return this.plots.filter((p) => p.crop).length;
  }

  // ---- player actions, each returns true when it did something ----
  plant(plotIndex, cropId) {
    const plot = this.plots[plotIndex];
    if (!plot || plot.crop || plot.dead) return false;
    if ((this.seeds[cropId] || 0) <= 0) return false;
    this.seeds[cropId] -= 1;
    plot.crop = cropId;
    plot.growth = 0;
    plot.moisture = 0.4;
    plot.wilted = false;
    plot.wiltDays = 0;
    this.plantedCount += 1;
    this.log(`Planted ${CROPS[cropId].name}. Water it to help it grow!`);
    return true;
  }

  buySeed(cropId) {
    const price = CROPS[cropId].seedPrice;
    if (this.coins < price) return false;
    this.coins -= price;
    this.seeds[cropId] = (this.seeds[cropId] || 0) + 1;
    this.selectedSeed = cropId;
    this.selectedTool = 'seed';
    this.log(`Bought 1 ${CROPS[cropId].name} seed for ${price} coins.`);
    return true;
  }

  water(plotIndex) {
    const plot = this.plots[plotIndex];
    if (!plot || !plot.crop || plot.dead) return false;
    plot.moisture = 1;
    if (plot.wilted) {
      plot.wilted = false;
      plot.wiltDays = 0;
      this.log('A wilted plant perks up after a good drink!');
    }
    return true;
  }

  harvestPlot(plotIndex) {
    const plot = this.plots[plotIndex];
    if (!plot || !plot.crop || plot.growth < 1 || plot.dead) return false;
    const id = plot.crop;
    this.harvest[id] += 1;
    this.harvestedCount += 1;
    this.plots[plotIndex] = emptyPlot();
    this.plots[plotIndex].moisture = 0.3;
    this.log(`Harvested a ${CROPS[id].name}! Sell it from the basket.`);
    return true;
  }

  clearPlot(plotIndex) {
    const plot = this.plots[plotIndex];
    if (!plot || (!plot.dead && !plot.crop)) return false;
    if (plot.crop && !plot.dead) return false; // shovel only clears dead plants
    this.plots[plotIndex] = emptyPlot();
    this.log('Cleared the bed. Ready for new seeds.');
    return true;
  }

  squishPest(plotIndex) {
    const plot = this.plots[plotIndex];
    if (!plot || !plot.pest) return false;
    plot.pest = false;
    plot.pestDays = 0;
    this.squishedCount += 1;
    this.log('Squished an aphid! The plant is safe.');
    return true;
  }

  sellAll() {
    let total = 0;
    let count = 0;
    for (const id of CROP_ORDER) {
      const n = this.harvest[id];
      if (n > 0) {
        total += n * this.sellPrice(id);
        count += n;
        this.harvest[id] = 0;
      }
    }
    if (count === 0) return 0;
    this.coins += total;
    this.earned += total;
    this.log(`Sold ${count} crops for ${total} coins!`);
    return total;
  }

  // ---- simulation ----
  update(dt) {
    if (this.state !== 'play') return;
    this.dayTime += dt;
    const season = this.season();
    for (const plot of this.plots) {
      if (!plot.crop || plot.dead) continue;
      // Soil dries out; rain keeps everything wet.
      if (this.weather === 'rain') plot.moisture = 1;
      else plot.moisture = Math.max(0, plot.moisture - (dt / 28) * season.drySpeed * (this.drought ? 1.8 : 1));
      // Growth needs water; a wilted plant stalls until watered.
      if (plot.moisture > 0.15 && !plot.wilted) {
        const rate = season.growthSpeed / (CROPS[plot.crop].growDays * DAY_LENGTH_SEC);
        plot.growth = Math.min(1, plot.growth + rate * dt);
      }
      if (plot.growth >= 1) plot.sparkle = (plot.sparkle || 0) + dt;
    }
    if (this.dayTime >= DAY_LENGTH_SEC) this.endDay();
  }

  endDay() {
    const report = { harvestedToday: 0, wilted: 0, died: 0, pests: 0, rained: this.weather === 'rain' };
    for (const plot of this.plots) {
      if (!plot.crop) continue;
      if (plot.dead) continue;
      // A dry bed at dusk wilts its plant; two dry dusks kill it.
      if (plot.moisture <= 0.15 && this.weather !== 'rain') {
        plot.wilted = true;
        plot.wiltDays += 1;
        report.wilted += 1;
        if (plot.wiltDays >= 2) {
          plot.dead = true;
          plot.wilted = false;
          report.died += 1;
        }
      } else {
        plot.wilted = false;
        plot.wiltDays = 0;
      }
      // Aphids chew a stage off each night they stay.
      if (plot.pest) {
        plot.pestDays += 1;
        plot.growth = Math.max(0, plot.growth - PEST_EAT_PER_DAY);
        report.pests += 1;
        if (plot.pestDays >= 2) {
          plot.crop = null;
          plot.growth = 0;
          plot.pest = false;
          plot.pestDays = 0;
          report.died += 1;
        }
      }
    }
    // New aphids arrive overnight, more in summer.
    const spawnChance = PEST_SPAWN_PER_DAY * (this.season().id === 'summer' ? 1.6 : 1);
    for (const plot of this.plots) {
      if (plot.crop && !plot.dead && !plot.pest && chance(this.rng, spawnChance)) {
        plot.pest = true;
        plot.pestDays = 0;
      }
    }
    // A summer drought can strike for the next day.
    this.drought = this.season().id === 'summer' && chance(this.rng, 0.25);
    this.day += 1;
    this.dayTime = 0;
    this.rollWeather();
    this.rollMarket();
    this.nightReport = report;
    if (this.day > TOTAL_DAYS) {
      this.state = this.earned >= GOAL_COINS ? 'win' : 'lose';
      return;
    }
    this.state = 'summary';
    const bits = [];
    if (report.rained) bits.push('Rain watered every bed');
    if (report.wilted) bits.push(`${report.wilted} plant${report.wilted > 1 ? 's' : ''} wilted`);
    if (report.died) bits.push(`${report.died} plant${report.died > 1 ? 's' : ''} lost`);
    if (report.pests) bits.push(`${report.pests} aphid${report.pests > 1 ? 's' : ''} nibbling`);
    if (this.drought) bits.push('Drought tomorrow — water early!');
    this.log(bits.length ? `Night falls: ${bits.join(' · ')}.` : 'A quiet night. The garden rests.');
  }

  startNextDay() {
    if (this.state === 'summary') this.state = 'play';
  }

  stageOf(plot) {
    if (!plot.crop) return -1;
    if (plot.dead) return 9;
    if (plot.growth >= 1) return 4;
    if (plot.growth >= 0.66) return 3;
    if (plot.growth >= 0.33) return 2;
    if (plot.growth > 0) return 1;
    return 0;
  }
}
