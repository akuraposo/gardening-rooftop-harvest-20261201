// 2-crops.js — planting, watering, growth, weather, birds and wilting.
// Growth only happens while soil is wet; rain waters for free, heat dries
// beds fast. A stage is 0 seed, 1 sprout, 2 young, 3 flowering, 4 ripe.

import { CROPS, TOTAL_DAYS, WEATHERS, bedRect, makeOrder } from './1-model.js';

export function plantCrop(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || bed.crop) return false;
  const seed = state.selectedSeed;
  if ((state.seeds[seed] ?? 0) <= 0) {
    setToast(state, `No ${CROPS[seed].name} seeds left — buy more in the Seed Shop!`);
    return false;
  }
  state.seeds[seed]--;
  bed.crop = seed;
  bed.growth = 0;
  bed.stage = 0;
  bed.water = 0.6;
  bed.wilted = false;
  setToast(state, `Planted ${CROPS[seed].name} — keep it watered!`);
  return true;
}

export function waterBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.crop) return false;
  if (bed.water >= 0.98) {
    setToast(state, 'This bed is already soaked.');
    return false;
  }
  bed.water = 1;
  bed.wilted = false;
  state.waterAnim = 0.7;
  state.waterTarget = bedIndex;
  return true;
}

export function harvestBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.crop || bed.stage < 4) return false;
  const crop = CROPS[bed.crop];
  state.harvest[bed.crop] = (state.harvest[bed.crop] ?? 0) + 1;
  state.totalHarvested++;
  const name = bed.crop;
  state.beds[bedIndex] = { crop: null, growth: 0, stage: 0, water: 0.35, wilted: false, bird: false };
  setToast(state, `Harvested a ${crop.name}! ${crop.sell} coins if sold, or use it for an order.`);
  return name;
}

// Advance growth for every planted bed. dt is seconds of game time.
export function advanceGrowth(state, dt) {
  const weather = WEATHERS[state.weather];
  for (const bed of state.beds) {
    if (!bed.crop) continue;
    const crop = CROPS[bed.crop];
    // Soil dries; rain keeps it wet.
    bed.water = Math.max(0, bed.water - weather.dryRate * dt);
    if (state.weather === 'rain') bed.water = 1;
    // Wet soil grows full speed; dry soil crawls and can wilt.
    const wet = bed.water > 0.15;
    const rate = (weather.growth * dt) / (crop.days * 16);
    bed.growth = Math.min(1, bed.growth + (wet ? rate : rate * 0.2));
    bed.stage = Math.min(4, Math.floor(bed.growth * 5));
    if (!wet && bed.stage < 4) bed.wilted = true;
    else if (wet) bed.wilted = false;
  }
  if (state.waterAnim > 0) state.waterAnim = Math.max(0, state.waterAnim - dt);
}

// Roll the next day's weather, weighted toward sun.
export function rollWeather() {
  const r = Math.random();
  if (r < 0.5) return 'sunny';
  if (r < 0.68) return 'cloud';
  if (r < 0.86) return 'rain';
  return 'heat';
}

// Birds: one may land on a planted bed and peck its growth down.
export function updateBird(state, dt) {
  if (state.bird) {
    state.bird.t += dt;
    const bed = state.beds[state.bird.bed];
    if (bed && bed.crop && bed.stage < 4) {
      bed.growth = Math.max(0, bed.growth - dt * 0.012);
      bed.stage = Math.min(4, Math.floor(bed.growth * 5));
    }
    if (state.bird.t > 9) {
      state.bird = null;
      state.birdTimer = 20 + Math.random() * 25;
    }
    return;
  }
  state.birdTimer -= dt;
  if (state.birdTimer <= 0) {
    const planted = state.beds.map((b, i) => (b.crop ? i : -1)).filter((i) => i >= 0);
    if (planted.length > 0) {
      const bed = planted[Math.floor(Math.random() * planted.length)];
      state.bird = { bed, t: 0 };
      setToast(state, 'A sparrow landed on your crops! Click it to shoo it away.');
    }
    state.birdTimer = 25 + Math.random() * 20;
  }
}

export function shooBird(state, x, y) {
  if (!state.bird) return false;
  const r = bedRect(state.bird.bed);
  const cx = r.x + r.w / 2;
  const cy = r.y + 34;
  const hit = Math.hypot(x - cx, y - cy) < 46;
  if (hit) {
    state.bird = null;
    state.birdTimer = 30 + Math.random() * 20;
    setToast(state, 'Shooed! The sparrow flew off.');
  }
  return hit;
}

// End the day: overnight growth, order deadlines, new weather, new orders.
export function advanceDay(state) {
  // Overnight the plants grow a little if the soil is wet.
  for (const bed of state.beds) {
    if (!bed.crop) continue;
    const crop = CROPS[bed.crop];
    if (bed.water > 0.2) bed.growth = Math.min(1, bed.growth + 1 / (crop.days * 4));
    bed.stage = Math.min(4, Math.floor(bed.growth * 5));
  }
  // Orders whose deadline passed fail.
  for (const order of state.orders) {
    if (!order.done && !order.failed && order.deadline < state.day + 1) {
      order.failed = true;
      state.ordersFailed++;
    }
  }
  state.orders = state.orders.filter((o) => !o.failed);
  while (state.orders.length < 3 && state.day + 1 <= TOTAL_DAYS) {
    state.orders.push(makeOrder(state, state.orders.length + 1));
  }
  state.day++;
  state.dayClock = 0;
  state.weather = rollWeather();
  if (state.day > TOTAL_DAYS) {
    state.screen = 'over';
  } else {
    setToast(state, `Day ${state.day} — ${WEATHERS[state.weather].name} today. ${state.orders.length} orders open.`);
  }
}

export function setToast(state, text) {
  state.toast = text;
  state.toastT = 0;
}
