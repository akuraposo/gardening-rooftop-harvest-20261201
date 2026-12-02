// 8-shots.js — deterministic states for ?shot=start|play|over so screenshots
// are stable renders of the real game code, not staged pictures.

import { createGameState, makeOrder, CROPS } from './1-model.js';

function plantedBed(crop, growth, water = 0.85) {
  return { crop, growth, stage: Math.min(4, Math.floor(growth * 5)), water, wilted: false, bird: false };
}

export function buildShotState(mode) {
  if (mode === 'start') {
    const state = createGameState();
    state.shotMode = 'start';
    state.screen = 'title';
    state.elapsed = 1.2;
    return state;
  }
  if (mode === 'over') {
    const state = createGameState();
    state.shotMode = 'over';
    state.screen = 'over';
    state.day = 7;
    state.coins = 214;
    state.totalEarned = 248;
    state.totalHarvested = 19;
    state.ordersDone = 6;
    state.ordersFailed = 1;
    state.elapsed = 2;
    return state;
  }
  // play: a busy mid-week rooftop — beds at every growth stage, orders open,
  // watering can in the gardener's hand, seeds and harvest in the panels.
  const state = createGameState();
  state.shotMode = 'play';
  state.screen = 'play';
  state.day = 3;
  state.dayClock = 41;
  state.weather = 'sunny';
  state.coins = 86;
  state.seeds = { tomato: 2, lettuce: 4, carrot: 1, chili: 2, pumpkin: 1 };
  state.harvest = { tomato: 2, lettuce: 1, carrot: 0, chili: 1, pumpkin: 0 };
  state.beds = [
    plantedBed('tomato', 0.98),   // ripe
    plantedBed('lettuce', 0.45),  // young
    plantedBed('carrot', 0.72),   // flowering
    plantedBed('chili', 0.08),    // sprout
    plantedBed('pumpkin', 0.55),  // young-flowering
    { crop: null, growth: 0, stage: 0, water: 0.3, wilted: false, bird: false },
  ];
  state.beds[1].water = 0.25;
  state.beds[1].wilted = true;
  state.orders = [
    { id: 'shot-1', customer: 'Maya (cafe)', items: [{ crop: 'tomato', qty: 3, have: 0 }, { crop: 'lettuce', qty: 2, have: 0 }], deadline: 5, reward: 52, done: false, failed: false },
    { id: 'shot-2', customer: 'Pak Budi (warung)', items: [{ crop: 'chili', qty: 2, have: 0 }], deadline: 4, reward: 38, done: false, failed: false },
    { id: 'shot-3', customer: 'Sari (bakery)', items: [{ crop: 'pumpkin', qty: 1, have: 0 }, { crop: 'carrot', qty: 2, have: 0 }], deadline: 6, reward: 58, done: false, failed: false },
  ];
  state.tool = 'water';
  state.selectedSeed = 'tomato';
  state.waterAnim = 0.4;
  state.toast = 'Day 3 — Sunny! Water the thirsty lettuce.';
  state.totalEarned = 74;
  state.totalHarvested = 6;
  state.ordersDone = 2;
  state.elapsed = 3.5;
  return state;
}
