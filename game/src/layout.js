// Bloomfield Garden — screen geometry: every panel, bed and button rect.
// render.js draws here, input.js hit-tests here, so the two can never drift.
export const TOP_BAR = { x: 0, y: 0, w: 1280, h: 60 };
export const CALENDAR = { x: 8, y: 64, w: 1264, h: 26 };
export const LEFT_PANEL = { x: 8, y: 98, w: 188, h: 540 };
export const RIGHT_PANEL = { x: 1084, y: 98, w: 188, h: 540 };
export const GARDEN = { x: 212, y: 104, w: 856, h: 498 };
export const TOOLBAR = { x: 212, y: 612, w: 856, h: 52 };
export const GARDENER = { x: 212, y: 668, w: 120, h: 52 };

export const PLOT_GAP = 10;

export function plotRect(col, row) {
  const w = (GARDEN.w - PLOT_GAP * 5) / 6;
  const h = (GARDEN.h - PLOT_GAP * 3) / 4;
  return {
    x: GARDEN.x + col * (w + PLOT_GAP),
    y: GARDEN.y + row * (h + PLOT_GAP),
    w, h,
  };
}

export function plotAt(px, py) {
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 6; col++) {
      const r = plotRect(col, row);
      if (px >= r.x && px < r.x + r.w && py >= r.y && py < r.y + r.h) {
        return { index: row * 6 + col, col, row, rect: r };
      }
    }
  }
  return null;
}

export function seedCardRect(i) {
  return { x: LEFT_PANEL.x + 8, y: 128 + i * 122, w: LEFT_PANEL.w - 16, h: 114 };
}

export function toolButtonRect(i) {
  return { x: TOOLBAR.x + 8 + i * 118, y: TOOLBAR.y + 6, w: 110, h: 40 };
}

export function endDayButtonRect() {
  return { x: 1084, y: 10, w: 188, h: 40 };
}

export function sellButtonRect() {
  return { x: RIGHT_PANEL.x + 8, y: 336, w: RIGHT_PANEL.w - 16, h: 38 };
}

export function topButtonRect(i) {
  // Small round buttons in the top bar: pause, sound, help.
  return { x: 884 + i * 44, y: 12, w: 36, h: 36 };
}

export function inRect(px, py, r) {
  return px >= r.x && px < r.x + r.w && py >= r.y && py < r.y + r.h;
}

export function calendarCellRect(i) {
  const w = CALENDAR.w / 15;
  return { x: CALENDAR.x + i * w + 1, y: CALENDAR.y, w: w - 2, h: CALENDAR.h };
}
