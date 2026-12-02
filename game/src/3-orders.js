// 3-orders.js — customer orders, the seed shop and selling the harvest.
// The core choice: quick cheap lettuce for small fast orders, or slow pricey
// pumpkin for the big payouts — plant what the deadlines reward.

import { CROPS, CROP_LIST, orderIsReady, orderProgress } from './1-model.js';
import { setToast } from './2-crops.js';

export function deliverOrder(state, orderIndex) {
  const order = state.orders[orderIndex];
  if (!order || order.done || order.failed) return false;
  if (!orderIsReady(order, state.harvest)) {
    setToast(state, 'Not enough produce in your crate for that order yet.');
    return false;
  }
  for (const it of order.items) state.harvest[it.crop] -= it.qty;
  order.done = true;
  state.coins += order.reward;
  state.totalEarned += order.reward;
  state.ordersDone++;
  state.orders = state.orders.filter((o) => !o.done);
  setToast(state, `${order.customer} paid ${order.reward} coins! Thank you!`);
  return true;
}

export function buySeed(state, cropKey) {
  const crop = CROPS[cropKey];
  if (!crop) return false;
  if (state.coins < crop.seedCost) {
    setToast(state, `Need ${crop.seedCost} coins for ${crop.name} seeds — sell produce first!`);
    return false;
  }
  state.coins -= crop.seedCost;
  state.seeds[cropKey] = (state.seeds[cropKey] ?? 0) + 1;
  state.selectedSeed = cropKey;
  state.tool = 'plant';
  setToast(state, `Bought 1 ${crop.name} seed for ${crop.seedCost} coins.`);
  return true;
}

export function sellAllHarvest(state) {
  let gain = 0;
  for (const crop of CROP_LIST) {
    gain += (state.harvest[crop.key] ?? 0) * crop.sell;
    state.harvest[crop.key] = 0;
  }
  if (gain <= 0) {
    setToast(state, 'Your harvest crate is empty — nothing to sell.');
    return 0;
  }
  state.coins += gain;
  state.totalEarned += gain;
  setToast(state, `Sold the whole crate for ${gain} coins at the street market!`);
  return gain;
}

export function orderCardText(order, harvest) {
  const p = orderProgress(order, harvest);
  return `${p.have}/${p.need} ready`;
}
