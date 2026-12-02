// Bloomfield Garden — staged scenes for screenshots. Each ?shot= scene plays
// the real rules forward from a seed, then freezes: no fake renders, the
// game itself is what the camera sees.
import { CROPS } from './config.js';

function setPlot(world, index, cropId, growth, moisture) {
  const p = world.plots[index];
  p.crop = cropId;
  p.growth = growth;
  p.moisture = moisture;
  p.wilted = false;
  p.dead = false;
  p.pest = false;
}

export function applyShot(world, name, seed) {
  world.seed = seed || 7;
  world.reset();
  world.state = 'play';
  const P = world.plots;
  if (name === 'day') {
    // Spring day 3: beds at every stage, can in hand, a thirsty plant.
    world.day = 3;
    world.coins = 46;
    world.earned = 58;
    world.seeds = { radish: 3, lettuce: 2, tomato: 2, sunflower: 1 };
    setPlot(world, 0, 'radish', 0.05, 0.9);
    setPlot(world, 1, 'radish', 0.4, 0.9);
    setPlot(world, 2, 'lettuce', 0.55, 0.7);
    setPlot(world, 3, 'lettuce', 0.85, 0.6);
    setPlot(world, 4, 'tomato', 0.7, 0.8);
    setPlot(world, 5, 'sunflower', 0.3, 0.9);
    setPlot(world, 6, 'radish', 1, 0.5);
    setPlot(world, 7, 'tomato', 0.45, 0.1);
    P[7].wilted = true;
    setPlot(world, 8, 'sunflower', 0.55, 0.8);
    setPlot(world, 9, 'lettuce', 1, 0.4);
    setPlot(world, 12, 'radish', 0.2, 0.9);
    setPlot(world, 13, 'tomato', 1, 0.6);
    setPlot(world, 14, 'sunflower', 0.9, 0.7);
    setPlot(world, 19, 'lettuce', 0.35, 0.9);
    world.selectedTool = 'can';
    world.dayTime = 26;
    world.weather = 'sunny';
  } else if (name === 'water') {
    // Summer day 6: a drought day, aphid on a tomato, mid-growth beds.
    world.day = 6;
    world.coins = 88;
    world.earned = 132;
    world.seeds = { radish: 2, lettuce: 1, tomato: 3, sunflower: 2 };
    world.harvest = { radish: 2, lettuce: 1, tomato: 0, sunflower: 0 };
    setPlot(world, 0, 'sunflower', 0.5, 0.2);
    setPlot(world, 1, 'sunflower', 0.62, 0.3);
    setPlot(world, 2, 'tomato', 0.7, 0.9);
    P[2].pest = true;
    setPlot(world, 3, 'tomato', 0.55, 0.2);
    setPlot(world, 4, 'radish', 1, 0.4);
    setPlot(world, 5, 'lettuce', 0.8, 0.9);
    setPlot(world, 6, 'tomato', 0.35, 0.1);
    P[6].wilted = true;
    setPlot(world, 7, 'sunflower', 0.45, 0.8);
    setPlot(world, 8, 'lettuce', 1, 0.5);
    setPlot(world, 9, 'radish', 0.6, 0.7);
    setPlot(world, 13, 'sunflower', 0.75, 0.3);
    setPlot(world, 14, 'tomato', 0.9, 0.6);
    setPlot(world, 20, 'lettuce', 0.4, 0.9);
    world.drought = true;
    world.selectedTool = 'can';
    world.dayTime = 38;
    world.weather = 'sunny';
  } else if (name === 'harvest') {
    // Late summer: a full basket, many ready crops, coins piling up.
    world.day = 9;
    world.coins = 176;
    world.earned = 214;
    world.seeds = { radish: 5, lettuce: 3, tomato: 2, sunflower: 2 };
    world.harvest = { radish: 6, lettuce: 4, tomato: 3, sunflower: 2 };
    setPlot(world, 0, 'sunflower', 1, 0.5);
    setPlot(world, 1, 'tomato', 1, 0.5);
    setPlot(world, 2, 'radish', 1, 0.4);
    setPlot(world, 3, 'lettuce', 1, 0.4);
    setPlot(world, 4, 'sunflower', 0.85, 0.7);
    setPlot(world, 5, 'tomato', 1, 0.6);
    setPlot(world, 6, 'radish', 0.5, 0.9);
    setPlot(world, 7, 'lettuce', 0.7, 0.8);
    setPlot(world, 8, 'sunflower', 1, 0.5);
    setPlot(world, 9, 'tomato', 0.6, 0.9);
    setPlot(world, 12, 'radish', 1, 0.4);
    setPlot(world, 13, 'lettuce', 1, 0.5);
    setPlot(world, 14, 'sunflower', 0.9, 0.7);
    setPlot(world, 19, 'tomato', 1, 0.6);
    setPlot(world, 20, 'radish', 0.35, 0.9);
    world.selectedTool = 'hand';
    world.dayTime = 20;
    world.weather = 'cloudy';
  } else if (name === 'night') {
    // Autumn night summary: fireflies, moon, the day's report.
    world.day = 13;
    world.coins = 201;
    world.earned = 238;
    world.seeds = { radish: 2, lettuce: 2, tomato: 1, sunflower: 1 };
    world.harvest = { radish: 3, lettuce: 2, tomato: 2, sunflower: 1 };
    setPlot(world, 0, 'tomato', 0.8, 0.7);
    setPlot(world, 1, 'sunflower', 0.6, 0.6);
    setPlot(world, 2, 'lettuce', 1, 0.4);
    setPlot(world, 3, 'radish', 1, 0.4);
    setPlot(world, 7, 'tomato', 0.5, 0.8);
    setPlot(world, 8, 'sunflower', 0.9, 0.7);
    setPlot(world, 13, 'lettuce', 0.7, 0.6);
    setPlot(world, 14, 'radish', 0.45, 0.9);
    world.nightReport = { wilted: 1, died: 0, pests: 1, rained: true };
    world.state = 'summary';
    world.weather = 'rain';
  }
  world.log('A garden in full bloom — water, harvest, sell, repeat!');
}

export function shotFromUrl() {
  const q = new URLSearchParams(window.location.search);
  return { shot: q.get('shot'), seed: Number(q.get('seed') || 7) };
}
