// Bloomfield Garden — mouse and keyboard: clicks become tool actions,
// keys switch tools, buy seeds and control the day.
import { CROP_ORDER, TOOLS } from './config.js';
import {
  plotAt, seedCardRect, toolButtonRect, endDayButtonRect, sellButtonRect,
  topButtonRect, inRect,
} from './layout.js';

export class GardenInput {
  constructor(world, audio, hooks) {
    this.world = world;
    this.audio = audio;
    this.hooks = hooks; // { onStart, onPause, onRestart, onEndDay, onWake }
    this.mouse = { x: 0, y: 0, down: false };
    this.hoverPlot = -1;
  }

  attach(canvas) {
    canvas.addEventListener('mousemove', (e) => {
      const p = this.toGame(e, canvas);
      this.mouse.x = p.x;
      this.mouse.y = p.y;
      const hit = plotAt(p.x, p.y);
      this.hoverPlot = hit ? hit.index : -1;
    });
    canvas.addEventListener('mousedown', (e) => {
      this.audio.ensure();
      const p = this.toGame(e, canvas);
      this.mouse.x = p.x;
      this.mouse.y = p.y;
      this.mouse.down = true;
      this.click(p.x, p.y);
    });
    canvas.addEventListener('mouseup', () => { this.mouse.down = false; });
    canvas.addEventListener('mouseleave', () => { this.hoverPlot = -1; });
    window.addEventListener('keydown', (e) => this.key(e));
  }

  toGame(e, canvas) {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * 1280,
      y: ((e.clientY - r.top) / r.height) * 720,
    };
  }

  click(x, y) {
    const w = this.world;
    if (w.state === 'title') { this.hooks.onStart(); return; }
    if (w.state === 'summary') { this.hooks.onWake(); return; }
    if (w.state === 'win' || w.state === 'lose') { this.hooks.onRestart(); return; }
    if (w.state === 'paused') {
      // Any click while paused resumes, except the pause button itself.
      if (!inRect(x, y, topButtonRect(0))) this.hooks.onPause();
      return;
    }
    // Top-bar buttons: pause, sound, help.
    if (inRect(x, y, topButtonRect(0))) { this.hooks.onPause(); return; }
    if (inRect(x, y, topButtonRect(1))) { this.audio.toggleMute(); return; }
    if (inRect(x, y, topButtonRect(2))) { w.showHelp = !w.showHelp; return; }
    if (inRect(x, y, endDayButtonRect())) { this.hooks.onEndDay(); return; }
    if (inRect(x, y, sellButtonRect())) {
      const got = w.sellAll();
      if (got > 0) this.audio.coin(); else this.audio.error();
      return;
    }
    // Seed shop cards: click buys one seed and selects it.
    for (let i = 0; i < CROP_ORDER.length; i++) {
      if (inRect(x, y, seedCardRect(i))) {
        const id = CROP_ORDER[i];
        if (w.buySeed(id)) this.audio.buy(); else this.audio.error();
        return;
      }
    }
    // Toolbar: hand, can, shovel, then the four seed shortcuts.
    for (let i = 0; i < 3; i++) {
      if (inRect(x, y, toolButtonRect(i))) {
        w.selectedTool = ['hand', 'can', 'shovel'][i];
        this.audio.plant();
        return;
      }
    }
    for (let i = 0; i < 4; i++) {
      if (inRect(x, y, toolButtonRect(3 + i))) {
        w.selectedSeed = CROP_ORDER[i];
        w.selectedTool = 'seed';
        return;
      }
    }
    // A garden bed: the selected tool decides what happens.
    const hit = plotAt(x, y);
    if (hit) this.useToolOn(hit.index);
  }

  useToolOn(index) {
    const w = this.world;
    const plot = w.plots[index];
    if (!plot) return;
    // Aphids first: clicking a bugged bed squashes the pest, whatever the tool.
    if (plot.pest) {
      if (w.squishPest(index)) this.audio.squish();
      return;
    }
    const tool = w.selectedTool;
    if (tool === 'seed') {
      if (w.plant(index, w.selectedSeed)) this.audio.plant();
      else this.audio.error();
    } else if (tool === 'can') {
      if (w.water(index)) this.audio.water();
      else this.audio.error();
    } else if (tool === 'shovel') {
      if (w.clearPlot(index)) this.audio.shovel();
      else this.audio.error();
    } else {
      // Hand: harvest a ready crop, or nudge a dry one with a reminder.
      if (w.harvestPlot(index)) this.audio.harvest();
      else if (plot.crop && plot.moisture <= 0.15) {
        w.log('This plant is thirsty — water it with the can (W).');
        this.audio.error();
      } else this.audio.error();
    }
  }

  key(e) {
    const w = this.world;
    const k = e.key.toLowerCase();
    if (k === 'm') { this.audio.toggleMute(); return; }
    if (w.state === 'title' && (k === 'enter' || k === ' ')) { this.hooks.onStart(); return; }
    if ((w.state === 'win' || w.state === 'lose') && k === 'r') { this.hooks.onRestart(); return; }
    if (w.state === 'summary' && (k === 'enter' || k === ' ' || k === 'n')) { this.hooks.onWake(); return; }
    if (k === 'p' || k === 'escape') {
      if (w.state === 'play' || w.state === 'paused') this.hooks.onPause();
      return;
    }
    if (w.state !== 'play') return;
    if (k === 'r') { this.hooks.onRestart(); return; }
    if (k === 'n') { this.hooks.onEndDay(); return; }
    if (k === 'h') { w.selectedTool = 'hand'; return; }
    if (k === 'w' || k === '5') { w.selectedTool = 'can'; return; }
    if (k === 'x' || k === '6') { w.selectedTool = 'shovel'; return; }
    if (k === 'f') { w.showHelp = !w.showHelp; return; }
    const seedIndex = ['1', '2', '3', '4'].indexOf(k);
    if (seedIndex >= 0) {
      w.selectedSeed = CROP_ORDER[seedIndex];
      w.selectedTool = 'seed';
    }
  }
}
