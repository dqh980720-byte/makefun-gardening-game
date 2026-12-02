// Bloomfield Garden — entry point: canvas setup, game loop, day flow and
// the hooks that wire input to the world. No game rules live here.
import { CANVAS_W, CANVAS_H } from './config.js';
import { GardenWorld } from './world.js';
import { GardenRender } from './render.js';
import { GardenInput } from './input.js';
import { GardenAudio } from './audio.js';
import { applyShot, shotFromUrl } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const audio = new GardenAudio();
const world = new GardenWorld(7);
const render = new GardenRender(world);

function syncStatus() {
  status.textContent =
    `Bloomfield Garden — Day ${world.day} of 15, ${world.season().name}, ` +
    `${world.coins} coins, earned ${world.earned} of 250. State: ${world.state}.`;
}

const input = new GardenInput(world, audio, {
  onStart() {
    audio.ensure();
    audio.dayEnd();
    world.state = 'play';
    syncStatus();
  },
  onPause() {
    if (world.state === 'play') world.state = 'paused';
    else if (world.state === 'paused') world.state = 'play';
    syncStatus();
  },
  onRestart() {
    world.reset();
    world.state = 'play';
    audio.ensure();
    syncStatus();
  },
  onEndDay() {
    if (world.state !== 'play') return;
    world.dayTime = 60;
    world.endDay();
    audio.dayEnd();
    syncStatus();
  },
  onWake() {
    world.startNextDay();
    audio.dayEnd();
    syncStatus();
  },
});
input.attach(canvas);

// Keep the renderer's mute icon in step with the audio.
Object.defineProperty(world, 'audioMuted', {
  get() { return audio.muted; },
  configurable: true,
});

// A staged screenshot scene (?shot=day|water|harvest|night&seed=N) freezes
// the real game in a photogenic state for the camera.
const { shot, seed } = shotFromUrl();
if (shot) {
  applyShot(world, shot, seed);
  world.frozen = true;
} else {
  world.frozen = false;
}
syncStatus();

// Expose the live world for playtests and screenshots.
window.__bloomfield = { world, audio };
window.__shotReady = !!shot;

let last = performance.now();
let elapsed = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  elapsed += dt;
  if (!world.frozen) {
    const before = world.state;
    world.update(dt);
    if (before === 'play' && world.state === 'summary') audio.dayEnd();
    if (before === 'play' && world.state === 'win') audio.win();
    if (before === 'play' && world.state === 'lose') audio.lose();
    if (world.state !== before) syncStatus();
  }
  audio.update(dt, world.state === 'play');
  // Resize the canvas to its display size, then draw in 1280x720 space.
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / CANVAS_W, rect.height / CANVAS_H);
  ctx.setTransform(scale, 0, 0, scale, (rect.width - CANVAS_W * scale) / 2, (rect.height - CANVAS_H * scale) / 2);
  render.draw(ctx, elapsed, input.mouse, input.hoverPlot);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
