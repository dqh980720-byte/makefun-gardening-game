// Bloomfield Garden — all drawing: sky, beds, plants at every growth stage,
// the gardener with her watering can, HUD, calendar and overlays.
import { CROPS, CROP_ORDER, SEASONS, TOTAL_DAYS, GOAL_COINS, TOOLS } from './config.js';
import {
  TOP_BAR, CALENDAR, LEFT_PANEL, RIGHT_PANEL, GARDEN, TOOLBAR, GARDENER,
  plotRect, seedCardRect, toolButtonRect, endDayButtonRect, sellButtonRect,
  topButtonRect, calendarCellRect,
} from './layout.js';

const FONT = '14px system-ui, sans-serif';
const TITLE_FONT = 'bold 26px Georgia, serif';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export class GardenRender {
  constructor(world) {
    this.world = world;
  }

  draw(ctx, t, mouse, hoverPlot) {
    const w = this.world;
    this.drawSky(ctx, t);
    this.drawTopBar(ctx, t);
    this.drawCalendar(ctx);
    this.drawSeedShop(ctx);
    this.drawBasket(ctx);
    this.drawGarden(ctx, t, hoverPlot);
    this.drawToolbar(ctx);
    this.drawGardener(ctx, t);
    if (w.state === 'title') this.drawTitle(ctx, t);
    else if (w.state === 'paused') this.drawPaused(ctx);
    else if (w.state === 'summary') this.drawSummary(ctx, t);
    else if (w.state === 'win') this.drawEnd(ctx, true);
    else if (w.state === 'lose') this.drawEnd(ctx, false);
    if (w.showHelp && w.state === 'play') this.drawHelp(ctx);
    if (w.state === 'play') this.drawToolCursor(ctx, mouse);
    if (w.weather === 'rain' && w.state === 'play') this.drawRain(ctx, t);
  }

  drawSky(ctx, t) {
    const w = this.world;
    const g = ctx.createLinearGradient(0, 0, 0, 720);
    if (w.state === 'summary') {
      g.addColorStop(0, '#1d2b4d');
      g.addColorStop(1, '#0e1830');
    } else {
      const dusk = Math.max(0, (w.dayProgress() - 0.75) * 4);
      g.addColorStop(0, dusk > 0 ? '#f7b267' : '#bfe8ff');
      g.addColorStop(0.6, dusk > 0 ? '#e88ca0' : '#e8f7d8');
      g.addColorStop(1, '#cfe8a8');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 720);
    // Soft hills behind the garden.
    ctx.fillStyle = w.state === 'summary' ? '#16233d' : '#9ccb6f';
    ctx.beginPath();
    ctx.moveTo(0, 640);
    ctx.quadraticCurveTo(320, 580, 640, 630);
    ctx.quadraticCurveTo(960, 680, 1280, 610);
    ctx.lineTo(1280, 720);
    ctx.lineTo(0, 720);
    ctx.closePath();
    ctx.fill();
    if (w.state === 'summary') this.drawFireflies(ctx, t);
  }

  drawFireflies(ctx, t) {
    for (let i = 0; i < 24; i++) {
      const x = (i * 173 + Math.sin(t * 0.7 + i) * 30 + 1280) % 1280;
      const y = 120 + ((i * 97) % 480) + Math.cos(t * 0.5 + i * 2) * 12;
      const a = 0.35 + 0.4 * Math.abs(Math.sin(t * 1.4 + i));
      ctx.fillStyle = `rgba(255, 240, 140, ${a})`;
      ellipse(ctx, x, y, 3, 3);
    }
    ctx.fillStyle = '#fdf6d8';
    ellipse(ctx, 1150, 90, 26, 26);
    ctx.fillStyle = '#e8dd9e';
    ellipse(ctx, 1142, 84, 6, 6);
    ellipse(ctx, 1158, 96, 4, 4);
  }

  drawRain(ctx, t) {
    ctx.strokeStyle = 'rgba(120, 160, 220, 0.55)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 40; i++) {
      const x = (i * 67 + t * 220) % 1280;
      const y = (i * 131 + t * 520) % 720;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 6, y + 16);
      ctx.stroke();
    }
  }

  drawTopBar(ctx, t) {
    const w = this.world;
    ctx.fillStyle = 'rgba(255, 251, 235, 0.94)';
    ctx.fillRect(TOP_BAR.x, TOP_BAR.y, TOP_BAR.w, TOP_BAR.h);
    ctx.fillStyle = '#2e5d23';
    ctx.font = TITLE_FONT;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('🌻 Bloomfield Garden', 14, 32);
    // Coins and goal.
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillStyle = '#8a6d00';
    ctx.fillText(`🪙 ${w.coins}`, 300, 32);
    ctx.font = FONT;
    ctx.fillStyle = '#5a4632';
    ctx.fillText(`earned ${w.earned} / ${GOAL_COINS} goal`, 380, 33);
    // Goal progress bar.
    ctx.fillStyle = '#e0d6bd';
    roundRect(ctx, 520, 24, 130, 12, 6);
    ctx.fill();
    ctx.fillStyle = '#f2b705';
    roundRect(ctx, 520, 24, 130 * Math.min(1, w.earned / GOAL_COINS), 12, 6);
    ctx.fill();
    // Day, season, weather and the sun dial.
    const season = w.season();
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillStyle = season.color;
    ctx.fillText(`Day ${Math.min(w.day, TOTAL_DAYS)} / ${TOTAL_DAYS} · ${season.name}`, 668, 24);
    ctx.font = FONT;
    ctx.fillStyle = '#5a4632';
    const weatherIcon = w.weather === 'rain' ? '🌧 Rain' : w.weather === 'cloudy' ? '☁ Cloudy' : '☀ Sunny';
    ctx.fillText(`${weatherIcon}${w.drought ? ' · 🏜 Drought!' : ''}`, 668, 46);
    // Sun dial: the sun travels across a small arc as the day passes.
    ctx.strokeStyle = '#c9b98a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(858, 34, 13, Math.PI, 0);
    ctx.stroke();
    const sunA = Math.PI - w.dayProgress() * Math.PI;
    ctx.fillStyle = '#f2a007';
    ellipse(ctx, 858 + Math.cos(sunA) * 13, 34 - Math.sin(sunA) * 13, 5, 5);
    // Top buttons.
    const labels = ['⏸', w.audioMuted ? '🔇' : '🔊', '?'];
    for (let i = 0; i < 3; i++) {
      const r = topButtonRect(i);
      ctx.fillStyle = '#fff8e1';
      roundRect(ctx, r.x, r.y, r.w, r.h, 8);
      ctx.fill();
      ctx.strokeStyle = '#c9b98a';
      ctx.stroke();
      ctx.fillStyle = '#5a4632';
      ctx.font = 'bold 16px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(labels[i], r.x + r.w / 2, r.y + r.h / 2 + 1);
    }
    ctx.textAlign = 'left';
    // End Day button.
    const eb = endDayButtonRect();
    ctx.fillStyle = '#2e5d23';
    roundRect(ctx, eb.x, eb.y, eb.w, eb.h, 10);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🌙 End Day  (N)', eb.x + eb.w / 2, eb.y + eb.h / 2 + 1);
    ctx.textAlign = 'left';
  }

  drawCalendar(ctx) {
    const w = this.world;
    ctx.fillStyle = 'rgba(255, 251, 235, 0.85)';
    roundRect(ctx, CALENDAR.x - 2, CALENDAR.y - 2, CALENDAR.w + 4, CALENDAR.h + 4, 8);
    ctx.fill();
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let d = 1; d <= TOTAL_DAYS; d++) {
      const r = calendarCellRect(d - 1);
      const s = SEASONS[Math.floor((d - 1) / 5)];
      ctx.fillStyle = s.color;
      ctx.globalAlpha = d < w.day ? 0.45 : 1;
      roundRect(ctx, r.x, r.y + 2, r.w, r.h - 4, 5);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#fff';
      ctx.fillText(`${d}`, r.x + r.w / 2, r.y + r.h / 2 + 1);
      if (d === Math.min(w.day, TOTAL_DAYS)) {
        ctx.strokeStyle = '#2e5d23';
        ctx.lineWidth = 2;
        roundRect(ctx, r.x - 1, r.y + 1, r.w + 2, r.h - 2, 6);
        ctx.stroke();
      }
    }
    ctx.textAlign = 'left';
  }

  drawSeedShop(ctx) {
    const w = this.world;
    ctx.fillStyle = 'rgba(255, 251, 235, 0.94)';
    roundRect(ctx, LEFT_PANEL.x, LEFT_PANEL.y, LEFT_PANEL.w, LEFT_PANEL.h, 12);
    ctx.fill();
    ctx.fillStyle = '#2e5d23';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('🌱 Seed Shop', LEFT_PANEL.x + 10, LEFT_PANEL.y + 18);
    for (let i = 0; i < CROP_ORDER.length; i++) {
      const id = CROP_ORDER[i];
      const crop = CROPS[id];
      const r = seedCardRect(i);
      const selected = w.selectedTool === 'seed' && w.selectedSeed === id;
      ctx.fillStyle = selected ? '#fff3c4' : '#fff';
      roundRect(ctx, r.x, r.y, r.w, r.h, 10);
      ctx.fill();
      ctx.strokeStyle = selected ? '#f2b705' : '#ddd2b8';
      ctx.lineWidth = selected ? 3 : 1;
      ctx.stroke();
      // Mini plant portrait.
      this.drawPlantIcon(ctx, r.x + 26, r.y + 30, id, 4);
      ctx.fillStyle = '#2e3d1e';
      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.fillText(crop.name, r.x + 52, r.y + 20);
      ctx.font = '13px system-ui, sans-serif';
      ctx.fillStyle = '#5a4632';
      ctx.fillText(`${crop.blurb} · ${crop.growDays}d`, r.x + 52, r.y + 40);
      ctx.font = FONT;
      ctx.fillText(`Seed 🪙${crop.seedPrice} · Sell 🪙${w.sellPrice(id)}`, r.x + 12, r.y + 66);
      ctx.fillStyle = '#2e5d23';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.fillText(`Owned: ${w.seeds[id] || 0} · key ${i + 1}`, r.x + 12, r.y + 88);
      if (w.season().bonusCrop === id) {
        ctx.fillStyle = '#d97b29';
        ctx.fillText('★ Season bonus +50%!', r.x + 12, r.y + 106);
      }
    }
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillStyle = '#7a6a4f';
  }

  drawBasket(ctx) {
    const w = this.world;
    ctx.fillStyle = 'rgba(255, 251, 235, 0.94)';
    roundRect(ctx, RIGHT_PANEL.x, RIGHT_PANEL.y, RIGHT_PANEL.w, RIGHT_PANEL.h, 12);
    ctx.fill();
    ctx.fillStyle = '#2e5d23';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('🧺 Harvest Basket', RIGHT_PANEL.x + 10, RIGHT_PANEL.y + 18);
    let y = RIGHT_PANEL.y + 48;
    for (const id of CROP_ORDER) {
      const crop = CROPS[id];
      this.drawPlantIcon(ctx, RIGHT_PANEL.x + 26, y + 8, id, 4);
      ctx.fillStyle = '#2e3d1e';
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.fillText(`${crop.name} × ${w.harvest[id]}`, RIGHT_PANEL.x + 48, y + 6);
      ctx.font = FONT;
      ctx.fillStyle = '#5a4632';
      ctx.fillText(`sells 🪙${w.sellPrice(id)} each`, RIGHT_PANEL.x + 48, y + 24);
      y += 44;
    }
    const sb = sellButtonRect();
    ctx.fillStyle = '#d97b29';
    roundRect(ctx, sb.x, sb.y, sb.w, sb.h, 10);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('💰 Sell All Harvest', sb.x + sb.w / 2, sb.y + sb.h / 2 + 1);
    ctx.textAlign = 'left';
    // Garden log.
    ctx.fillStyle = '#2e5d23';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText('📖 Garden Log', RIGHT_PANEL.x + 10, sb.y + 64);
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillStyle = '#5a4632';
    let ly = sb.y + 86;
    for (const msg of w.messages) {
      this.wrapText(ctx, msg, RIGHT_PANEL.x + 10, ly, RIGHT_PANEL.w - 20, 15);
      ly += 30;
    }
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillStyle = '#7a6a4f';
    ctx.fillText(`Planted ${w.plantedCount} · Harvested ${w.harvestedCount}`, RIGHT_PANEL.x + 10, RIGHT_PANEL.y + 516);
    ctx.fillText(`Aphids squished: ${w.squishedCount}`, RIGHT_PANEL.x + 10, RIGHT_PANEL.y + 532);
  }

  wrapText(ctx, text, x, y, maxW, lineH) {
    const words = text.split(' ');
    let line = '';
    let yy = y;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, x, yy);
        line = word;
        yy += lineH;
      } else line = test;
    }
    ctx.fillText(line, x, yy);
  }

  drawGarden(ctx, t, hoverPlot) {
    const w = this.world;
    // Fence around the beds.
    ctx.fillStyle = 'rgba(255, 251, 235, 0.5)';
    roundRect(ctx, GARDEN.x - 8, GARDEN.y - 8, GARDEN.w + 16, GARDEN.h + 16, 14);
    ctx.fill();
    ctx.strokeStyle = '#a9805a';
    ctx.lineWidth = 3;
    ctx.stroke();
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 6; col++) {
        const index = row * 6 + col;
        const r = plotRect(col, row);
        this.drawPlot(ctx, t, r, w.plots[index], index === hoverPlot);
      }
    }
  }

  drawPlot(ctx, t, r, plot, hovered) {
    // Soil: dark and damp when watered, pale and cracked when dry.
    const moist = plot.moisture;
    ctx.fillStyle = moist > 0.5 ? '#5d3a1e' : moist > 0.15 ? '#7a5230' : '#a67c52';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    roundRect(ctx, r.x + 4, r.y + r.h - 16, r.w - 8, 10, 5);
    ctx.fill();
    if (moist <= 0.15 && plot.crop) {
      ctx.strokeStyle = 'rgba(60, 35, 10, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(r.x + 14, r.y + 18);
      ctx.lineTo(r.x + 30, r.y + 30);
      ctx.moveTo(r.x + r.w - 20, r.y + 14);
      ctx.lineTo(r.x + r.w - 34, r.y + 28);
      ctx.stroke();
    }
    if (hovered) {
      ctx.strokeStyle = '#f2b705';
      ctx.lineWidth = 3;
      roundRect(ctx, r.x, r.y, r.w, r.h, 10);
      ctx.stroke();
    }
    if (plot.crop) this.drawPlant(ctx, t, r, plot);
    if (plot.pest) this.drawPest(ctx, t, r);
    if (plot.dead) {
      ctx.fillStyle = 'rgba(40, 30, 20, 0.55)';
      roundRect(ctx, r.x, r.y, r.w, r.h, 10);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🥀 Withered — shovel it', r.x + r.w / 2, r.y + r.h - 8);
      ctx.textAlign = 'left';
    } else if (plot.crop && plot.wilted) {
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('💧 Thirsty!', r.x + r.w / 2, r.y + r.h - 8);
      ctx.textAlign = 'left';
    } else if (plot.crop && plot.growth >= 1) {
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✦ Ready to harvest!', r.x + r.w / 2, r.y + r.h - 8);
      ctx.textAlign = 'left';
    }
  }

  drawPlant(ctx, t, r, plot) {
    const cx = r.x + r.w / 2;
    const baseY = r.y + r.h - 22;
    const stage = this.world.stageOf(plot);
    const crop = CROPS[plot.crop];
    if (plot.dead) {
      ctx.strokeStyle = '#6b5a44';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, baseY);
      ctx.lineTo(cx - 8, baseY - 26);
      ctx.moveTo(cx, baseY);
      ctx.lineTo(cx + 9, baseY - 22);
      ctx.stroke();
      return;
    }
    const wilt = plot.wilted ? 0.45 : 1;
    if (stage === 0) {
      ctx.fillStyle = '#3a2a18';
      for (const [dx, dy] of [[-14, -4], [0, -8], [14, -4]]) {
        ellipse(ctx, cx + dx, baseY + dy, 3, 2);
      }
      return;
    }
    if (stage === 1) {
      ctx.save();
      ctx.globalAlpha = wilt;
      leaf(ctx, cx, baseY, 22, -0.7, crop.leaf);
      leaf(ctx, cx, baseY, 22, -2.4, crop.leaf);
      ctx.restore();
      return;
    }
    // Stages 2–4 share a stem; the crop decides the top.
    const height = stage === 2 ? 34 : stage === 3 ? 48 : 58;
    ctx.save();
    ctx.globalAlpha = wilt;
    ctx.strokeStyle = plot.wilted ? '#8a7a55' : '#2f7d32';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.quadraticCurveTo(cx + 4, baseY - height / 2, cx, baseY - height);
    ctx.stroke();
    leaf(ctx, cx, baseY - height * 0.45, 26, -0.6, crop.leaf);
    leaf(ctx, cx, baseY - height * 0.6, 26, -2.5, crop.leaf);
    if (plot.crop === 'radish') {
      if (stage >= 3) {
        ctx.fillStyle = crop.color;
        ellipse(ctx, cx - 10, baseY - 6, 9, 8);
        ellipse(ctx, cx + 10, baseY - 6, 9, 8);
      }
      leaf(ctx, cx, baseY - height, 24, -1.2, '#3f9e4d');
      leaf(ctx, cx, baseY - height, 24, -1.9, '#3f9e4d');
    } else if (plot.crop === 'lettuce') {
      ctx.fillStyle = '#7dc242';
      ellipse(ctx, cx, baseY - height + 8, 20, 14);
      ctx.fillStyle = '#a8d94a';
      ellipse(ctx, cx, baseY - height + 4, 13, 9);
    } else if (plot.crop === 'tomato') {
      if (stage >= 3) {
        ctx.fillStyle = crop.color;
        ellipse(ctx, cx - 12, baseY - height + 6, 7, 7);
        ellipse(ctx, cx + 11, baseY - height + 12, 7, 7);
        if (stage === 4) ellipse(ctx, cx, baseY - height - 2, 8, 8);
      } else {
        ctx.fillStyle = '#f2d06b';
        ellipse(ctx, cx, baseY - height, 5, 5);
      }
    } else if (plot.crop === 'sunflower') {
      const hy = baseY - height;
      ctx.fillStyle = '#8a5a2b';
      ellipse(ctx, cx, hy, 13, 13);
      ctx.fillStyle = crop.color;
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 + t * 0.05;
        ellipse(ctx, cx + Math.cos(a) * 15, hy + Math.sin(a) * 15, 6, 4);
      }
      ctx.fillStyle = '#6b4423';
      ellipse(ctx, cx, hy, 8, 8);
    }
    ctx.restore();
    // Ready crops sparkle.
    if (stage === 4) {
      const tw = 0.5 + 0.5 * Math.sin(t * 4 + plot.sparkle * 3);
      ctx.fillStyle = `rgba(255, 240, 120, ${0.4 + 0.4 * tw})`;
      for (const [dx, dy] of [[-24, -44], [22, -52], [0, -64]]) {
        ctx.save();
        ctx.translate(cx + dx, baseY + dy);
        ctx.rotate(t);
        ctx.fillRect(-2, -6, 4, 12);
        ctx.fillRect(-6, -2, 12, 4);
        ctx.restore();
      }
    }
  }

  drawPlantIcon(ctx, x, y, cropId, stage) {
    const fake = { crop: cropId, growth: stage >= 4 ? 1 : stage / 4, moisture: 1, wilted: false, dead: false, pest: false, sparkle: 0 };
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(0.55, 0.55);
    this.drawPlant(ctx, 0, { x: -26, y: -26, w: 52, h: 52 }, fake);
    ctx.restore();
  }

  drawPest(ctx, t, r) {
    const cx = r.x + r.w / 2 + Math.sin(t * 6) * 8;
    const cy = r.y + 26;
    ctx.fillStyle = '#2f7d32';
    ellipse(ctx, cx, cy, 9, 6);
    ctx.fillStyle = '#1d4d1f';
    ellipse(ctx, cx - 6, cy, 3, 3);
    ctx.strokeStyle = '#1d4d1f';
    ctx.lineWidth = 1.5;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + i * 5, cy + 4);
      ctx.lineTo(cx + i * 7, cy + 10);
      ctx.stroke();
    }
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🐛 Click to squash!', cx, r.y + 14);
    ctx.textAlign = 'left';
  }

  drawToolbar(ctx) {
    const w = this.world;
    ctx.fillStyle = 'rgba(255, 251, 235, 0.94)';
    roundRect(ctx, TOOLBAR.x, TOOLBAR.y, TOOLBAR.w, TOOLBAR.h, 12);
    ctx.fill();
    const tools = [
      { id: 'hand', icon: '✋', label: 'Hand (H)' },
      { id: 'can', icon: '🚿', label: 'Can (W)' },
      { id: 'shovel', icon: '⛏', label: 'Shovel (X)' },
    ];
    for (let i = 0; i < tools.length; i++) {
      const r = toolButtonRect(i);
      const selected = w.selectedTool === tools[i].id;
      ctx.fillStyle = selected ? '#2e5d23' : '#fff';
      roundRect(ctx, r.x, r.y, r.w, r.h, 9);
      ctx.fill();
      ctx.strokeStyle = selected ? '#2e5d23' : '#ddd2b8';
      ctx.stroke();
      ctx.fillStyle = selected ? '#fff' : '#2e3d1e';
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${tools[i].icon} ${tools[i].label}`, r.x + r.w / 2, r.y + r.h / 2 + 5);
    }
    for (let i = 0; i < 4; i++) {
      const id = CROP_ORDER[i];
      const r = toolButtonRect(3 + i);
      const selected = w.selectedTool === 'seed' && w.selectedSeed === id;
      ctx.fillStyle = selected ? CROPS[id].color : '#fff';
      roundRect(ctx, r.x, r.y, r.w, r.h, 9);
      ctx.fill();
      ctx.strokeStyle = selected ? CROPS[id].color : '#ddd2b8';
      ctx.stroke();
      ctx.fillStyle = selected ? '#fff' : '#2e3d1e';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`🌱 ${CROPS[id].name} ×${w.seeds[id] || 0}`, r.x + r.w / 2, r.y + r.h / 2 + 5);
    }
    ctx.textAlign = 'left';
  }

  drawGardener(ctx, t) {
    // Mia, the gardener, stands at the garden gate holding her watering can.
    const x = GARDENER.x + 30;
    const y = GARDENER.y + 46;
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(x - 12, y - 26, 24, 26); // overalls
    ctx.fillStyle = '#f2b705';
    ctx.fillRect(x - 12, y - 34, 24, 10); // shirt
    ctx.fillStyle = '#ffdbac';
    ellipse(ctx, x, y - 42, 9, 9); // head
    ctx.fillStyle = '#8a5a2b';
    ellipse(ctx, x, y - 48, 10, 5); // hair
    ctx.fillStyle = '#e23b2e';
    ellipse(ctx, x, y - 52, 11, 4); // sun hat
    // Arm + watering can in hand.
    ctx.strokeStyle = '#ffdbac';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + 10, y - 30);
    ctx.lineTo(x + 26, y - 22);
    ctx.stroke();
    this.drawCan(ctx, x + 34, y - 26, 1);
    ctx.fillStyle = '#5a4632';
    ctx.font = '12px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Mia the gardener — her can never runs dry.', GARDENER.x + 108, GARDENER.y + 22);
    ctx.fillText('Click a bed to use the selected tool · P pause · R restart', GARDENER.x + 108, GARDENER.y + 40);
  }

  drawCan(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#3f8fbf';
    roundRect(ctx, -12, -10, 22, 16, 4);
    ctx.fill();
    ctx.strokeStyle = '#2f6f9f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(10, -4);
    ctx.lineTo(22, -12);
    ctx.stroke();
    ctx.fillStyle = '#7dc4e8';
    ellipse(ctx, 24, -13, 4, 3);
    ctx.beginPath();
    ctx.moveTo(-12, -8);
    ctx.quadraticCurveTo(-22, -8, -20, 2);
    ctx.stroke();
    ctx.restore();
  }

  drawToolCursor(ctx, mouse) {
    const w = this.world;
    if (w.selectedTool === 'can') {
      this.drawCan(ctx, mouse.x + 14, mouse.y - 6, 1.4);
      ctx.fillStyle = '#7dc4e8';
      ellipse(ctx, mouse.x + 34, mouse.y + 8, 2, 4);
      ellipse(ctx, mouse.x + 28, mouse.y + 14, 2, 4);
    } else if (w.selectedTool === 'seed') {
      const crop = CROPS[w.selectedSeed];
      ctx.fillStyle = crop.color;
      roundRect(ctx, mouse.x + 6, mouse.y - 8, 18, 22, 3);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.fillText('🌱', mouse.x + 8, mouse.y + 8);
    }
  }

  dim(ctx, alpha) {
    ctx.fillStyle = `rgba(20, 35, 20, ${alpha})`;
    ctx.fillRect(0, 0, 1280, 720);
  }

  panel(ctx, x, y, w, h) {
    ctx.fillStyle = 'rgba(255, 251, 235, 0.97)';
    roundRect(ctx, x, y, w, h, 16);
    ctx.fill();
    ctx.strokeStyle = '#c9b98a';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  drawTitle(ctx, t) {
    this.dim(ctx, 0.45);
    this.panel(ctx, 340, 130, 600, 440);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#2e5d23';
    ctx.font = 'bold 44px Georgia, serif';
    ctx.fillText('🌻 Bloomfield Garden', 640, 200);
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillStyle = '#5a4632';
    ctx.fillText('Grow a garden, beat the seasons, earn 250 coins in 15 days.', 640, 240);
    ctx.fillText('Plant seeds · water every bed · squash aphids · harvest & sell.', 640, 268);
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText('Radishes are quick, sunflowers pay best in summer,', 640, 310);
    ctx.fillText('tomatoes love autumn — and dry beds wilt by nightfall.', 640, 334);
    ctx.fillStyle = '#2e5d23';
    ctx.font = 'bold 20px system-ui, sans-serif';
    const pulse = 0.7 + 0.3 * Math.sin(t * 3);
    ctx.globalAlpha = pulse;
    ctx.fillText('▶  Click anywhere to start gardening', 640, 400);
    ctx.globalAlpha = 1;
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillStyle = '#7a6a4f';
    ctx.fillText('Mouse + keyboard · 1–4 seeds · W water · H harvest · N end day · P pause', 640, 440);
    ctx.fillText('All art drawn in code · all sounds synthesised · plays fully offline', 640, 466);
    ctx.fillText('An original game by the Bloomfield team', 640, 520);
    ctx.textAlign = 'left';
  }

  drawPaused(ctx) {
    this.dim(ctx, 0.5);
    this.panel(ctx, 440, 260, 400, 180);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#2e5d23';
    ctx.font = 'bold 32px Georgia, serif';
    ctx.fillText('Paused', 640, 320);
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillStyle = '#5a4632';
    ctx.fillText('The garden waits for you.', 640, 356);
    ctx.fillText('Click anywhere or press P to keep gardening.', 640, 384);
    ctx.textAlign = 'left';
  }

  drawSummary(ctx, t) {
    this.dim(ctx, 0.55);
    this.panel(ctx, 380, 150, 520, 400);
    const w = this.world;
    const r = w.nightReport || { wilted: 0, died: 0, pests: 0, rained: false };
    ctx.textAlign = 'center';
    ctx.fillStyle = '#2e5d23';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillText(`🌙 Night of Day ${w.day - 1}`, 640, 210);
    ctx.font = '17px system-ui, sans-serif';
    ctx.fillStyle = '#5a4632';
    ctx.textAlign = 'left';
    let y = 258;
    const lines = [];
    if (r.rained) lines.push('🌧 Rain fell — every bed is soaked and happy.');
    if (r.wilted) lines.push(`🥀 ${r.wilted} plant${r.wilted > 1 ? 's' : ''} wilted in dry soil — water them at dawn.`);
    if (r.died) lines.push(`💀 ${r.died} plant${r.died > 1 ? 's' : ''} did not make it. Clear with the shovel.`);
    if (r.pests) lines.push(`🐛 ${r.pests} aphid${r.pests > 1 ? 's' : ''} nibbled your crops overnight.`);
    if (w.drought) lines.push('🏜 A drought is coming tomorrow — water early and often!');
    if (lines.length === 0) lines.push('✨ A quiet night. The garden rests under the stars.');
    for (const line of lines) {
      this.wrapText(ctx, line, 420, y, 440, 20);
      y += 42;
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = '#2e5d23';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillText(`Day ${w.day} of ${TOTAL_DAYS} · ${w.season().name} · ${w.coins} coins · earned ${w.earned}/${GOAL_COINS}`, 640, 460);
    const pulse = 0.7 + 0.3 * Math.sin(t * 3);
    ctx.globalAlpha = pulse;
    ctx.fillText('▶  Click to start the new day', 640, 510);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
  }

  drawEnd(ctx, won) {
    this.dim(ctx, 0.55);
    this.panel(ctx, 340, 140, 600, 420);
    const w = this.world;
    ctx.textAlign = 'center';
    ctx.fillStyle = won ? '#2e5d23' : '#7a3b1e';
    ctx.font = 'bold 40px Georgia, serif';
    ctx.fillText(won ? '🏆 Master Gardener!' : '🌧 The season ends…', 640, 210);
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillStyle = '#5a4632';
    ctx.fillText(
      won
        ? `You earned ${w.earned} coins in ${TOTAL_DAYS} days — the garden blooms!`
        : `You earned ${w.earned} of the ${GOAL_COINS}-coin goal. The beds will wait for spring.`,
      640, 256,
    );
    ctx.fillText(`Planted ${w.plantedCount} · Harvested ${w.harvestedCount} · Aphids squished ${w.squishedCount}`, 640, 292);
    ctx.fillText(`Coins in hand: ${w.coins}`, 640, 322);
    ctx.fillStyle = '#2e5d23';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText('Press R or click to play again', 640, 400);
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillStyle = '#7a6a4f';
    ctx.fillText('Tip: sunflowers in summer and tomatoes in autumn pay the season bonus.', 640, 440);
    ctx.fillText('Keep beds watered every day — a dry dusk wilts, two dry dusks kill.', 640, 466);
    ctx.textAlign = 'left';
  }

  drawHelp(ctx) {
    this.dim(ctx, 0.45);
    this.panel(ctx, 360, 120, 560, 460);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#2e5d23';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.fillText('How to garden', 400, 170);
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillStyle = '#5a4632';
    const lines = [
      '1–4  Select a seed (or click a card in the Seed Shop to buy one).',
      'Click a bed  Plant the selected seed in an empty bed.',
      'W / 🚿  Water a bed. Plants only grow in damp soil.',
      'H / ✋  Harvest a glowing, ready crop into your basket.',
      'X / ⛏  Shovel away a withered plant to free its bed.',
      '🐛  Click an aphid to squash it before it eats a growth stage.',
      '💰  Sell All turns your basket into coins at the daily market price.',
      'N / 🌙  End the day early. Dry beds wilt at dusk; two dry dusks kill.',
      '🌦  Rain waters every bed for free. Summer brings droughts.',
      '🏆  Earn 250 coins within 15 days (Spring → Summer → Autumn) to win.',
      '',
      'P pause · M mute · R restart · F close this help',
    ];
    let y = 205;
    for (const line of lines) {
      ctx.fillText(line, 400, y);
      y += 28;
    }
  }
}
