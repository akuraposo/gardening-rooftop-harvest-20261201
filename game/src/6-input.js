// 6-input.js — mouse and keyboard: click beds, buttons, seeds, shop and bird.
// Hit-testing reuses the same layout rects the renderer draws, so what you
// see is what you can click.

import { CROPS, CROP_LIST, LAYOUT, TOOL, bedRect } from './1-model.js';
import { plantCrop, waterBed, harvestBed, shooBird } from './2-crops.js';
import { deliverOrder, buySeed, sellAllHarvest } from './3-orders.js';
import { sfxPlant, sfxWater, sfxHarvest, sfxCoin, sfxError, sfxBird, ensureAudio } from './5-audio.js';

export function canvasPos(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

function inside(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function bedAt(x, y) {
  for (let i = 0; i < 6; i++) if (inside(x, y, bedRect(i))) return i;
  return -1;
}

// Button rects shared with the renderer: orders, crate, shop, toolbelt.
export function orderDeliverRect(index) {
  const p = LAYOUT.orders;
  return { x: p.x + p.w - 110, y: p.y + 40 + index * 70 + 34, w: 92, h: 24 };
}
export function sellAllRect() {
  const p = LAYOUT.crate;
  return { x: p.x + p.w - 128, y: p.y + 42, w: 116, h: 30 };
}
export function shopRowRect(index) {
  const p = LAYOUT.shop;
  return { x: p.x + 10, y: p.y + 42 + index * 28, w: p.w - 20, h: 24 };
}
export function toolRect(kind) {
  const p = LAYOUT.toolbelt;
  if (kind === 'water') return { x: p.x + 12, y: p.y + 30, w: 150, h: 34 };
  if (kind === 'harvest') return { x: p.x + 170, y: p.y + 30, w: 130, h: 34 };
  return null;
}
export function seedSlotRect(index) {
  const p = LAYOUT.toolbelt;
  return { x: p.x + 316 + index * 84, y: p.y + 30, w: 78, h: 34 };
}

export function attachInput(canvas, getState, ui, hooks) {
  canvas.addEventListener('mousemove', (e) => {
    const pos = canvasPos(canvas, e);
    ui.mouseX = pos.x;
    ui.mouseY = pos.y;
    ui.mouseIn = true;
    ui.hoverBed = bedAt(pos.x, pos.y);
  });
  canvas.addEventListener('mouseleave', () => { ui.mouseIn = false; ui.hoverBed = -1; });

  canvas.addEventListener('click', (e) => {
    const state = getState();
    ensureAudio(state);
    const pos = canvasPos(canvas, e);
    handleClick(state, ui, pos.x, pos.y, hooks);
  });

  window.addEventListener('keydown', (e) => {
    const state = getState();
    if (state.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) { hooks.startGame(); return; }
    if (state.screen === 'over' && (e.key === 'r' || e.key === 'R' || e.key === 'Enter')) { hooks.restart(); return; }
    if (state.screen !== 'play') return;
    if (e.key === '1') { state.tool = TOOL.WATER; }
    else if (e.key === 'h' || e.key === 'H') { state.tool = TOOL.HARVEST; }
    else if (e.key === ' ') { e.preventDefault(); hooks.endDay(); }
    else if (e.key >= '2' && e.key <= '6') {
      const crop = CROP_LIST[Number(e.key) - 2];
      if (crop) { state.selectedSeed = crop.key; state.tool = TOOL.PLANT; }
    }
  });
}

export function handleClick(state, ui, x, y, hooks) {
  if (state.screen === 'title') { hooks.startGame(); return; }
  if (state.screen === 'over') { hooks.restart(); return; }

  // End Day button
  if (inside(x, y, LAYOUT.endDayBtn)) { hooks.endDay(); return; }

  // Bird first — it sits on a bed.
  if (state.bird && shooBird(state, x, y)) { sfxBird(state); return; }

  // Orders: deliver buttons
  for (let i = 0; i < state.orders.length; i++) {
    if (inside(x, y, orderDeliverRect(i))) {
      if (deliverOrder(state, i)) sfxCoin(state); else sfxError(state);
      return;
    }
  }
  // Crate: sell all
  if (inside(x, y, sellAllRect())) {
    if (sellAllHarvest(state) > 0) sfxCoin(state);
    return;
  }
  // Shop rows
  for (let i = 0; i < CROP_LIST.length; i++) {
    if (inside(x, y, shopRowRect(i))) {
      if (buySeed(state, CROP_LIST[i].key)) sfxCoin(state); else sfxError(state);
      return;
    }
  }
  // Toolbelt
  if (inside(x, y, toolRect('water'))) { state.tool = TOOL.WATER; return; }
  if (inside(x, y, toolRect('harvest'))) { state.tool = TOOL.HARVEST; return; }
  for (let i = 0; i < CROP_LIST.length; i++) {
    if (inside(x, y, seedSlotRect(i))) {
      state.selectedSeed = CROP_LIST[i].key;
      state.tool = TOOL.PLANT;
      return;
    }
  }

  // Beds: plant / water / harvest by current tool.
  const bed = bedAt(x, y);
  if (bed >= 0) {
    if (state.tool === TOOL.PLANT) {
      if (plantCrop(state, bed)) sfxPlant(state); else sfxError(state);
    } else if (state.tool === TOOL.WATER) {
      if (waterBed(state, bed)) sfxWater(state); else sfxError(state);
    } else if (state.tool === TOOL.HARVEST) {
      if (harvestBed(state, bed)) sfxHarvest(state); else sfxError(state);
    }
    return;
  }
}
