// 7-main.js — entry point: game loop, day clock, shot modes, wiring.
// Loads the model, crops, orders, renderer, audio and input, then runs.

import { createGameState, DAY_SECONDS, TOTAL_DAYS } from './1-model.js';
import { advanceGrowth, advanceDay, updateBird } from './2-crops.js';
import { drawGame } from './4-render.js';
import { attachInput } from './6-input.js';
import { buildShotState } from './8-shots.js';
import { sfxDayEnd } from './5-audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
let state = shot ? buildShotState(shot) : createGameState();

const ui = { mouseX: 640, mouseY: 360, mouseIn: false, hoverBed: -1 };

const hooks = {
  startGame() {
    state.screen = 'play';
    state.dayClock = 0;
  },
  restart() {
    state = createGameState();
    state.screen = 'play';
  },
  endDay() {
    if (state.screen !== 'play') return;
    sfxDayEnd(state);
    advanceDay(state);
  },
};

attachInput(canvas, () => state, ui, hooks);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  state.elapsed += dt;
  if (state.screen === 'play' && !state.shotMode) {
    state.dayClock += dt;
    advanceGrowth(state, dt);
    updateBird(state, dt);
    if (state.toastT < 6) state.toastT += dt;
    if (state.dayClock >= DAY_SECONDS) hooks.endDay();
  }
  if (state.screen === 'play' && state.shotMode) {
    // Frozen clock in shot mode so screenshots are deterministic.
    state.waterAnim = 0.4;
  }
  drawGame(ctx, state, ui);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Expose the state for headless play-testing (no network, same-origin only).
window.__rooftopHarvest = { get state() { return state; }, hooks };
