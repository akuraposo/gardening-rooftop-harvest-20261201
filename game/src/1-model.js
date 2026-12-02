// 1-model.js — the whole game state: crops, beds, orders, calendar, coins.
// Rooftop Harvest: a city rooftop garden where you grow produce and fill
// customer orders before their deadlines. All original names and art.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const DAY_SECONDS = 75;
export const TOTAL_DAYS = 7;
export const SEASON_NAME = 'Spring';
export const BED_COUNT = 6;

// Crop catalogue: cost to buy one seed, sale value, days to ripen, palette.
export const CROPS = {
  tomato:  { key: 'tomato',  name: 'Tomato',  seedCost: 5,  sell: 12, days: 3, leaf: '#2f7d32', fruit: '#e23b2e', flower: '#ffd23e', label: '🍅' },
  lettuce: { key: 'lettuce', name: 'Lettuce', seedCost: 3,  sell: 8,  days: 2, leaf: '#7bc043', fruit: '#a8d94e', flower: '#e8f5c8', label: '🥬' },
  carrot:  { key: 'carrot',  name: 'Carrot',  seedCost: 4,  sell: 11, days: 4, leaf: '#3e8e41', fruit: '#ff7f2a', flower: '#ffffff', label: '🥕' },
  chili:   { key: 'chili',   name: 'Chili',   seedCost: 6,  sell: 16, days: 3, leaf: '#1f6b2a', fruit: '#c62828', flower: '#fff3b0', label: '🌶️' },
  pumpkin: { key: 'pumpkin', name: 'Pumpkin', seedCost: 10, sell: 30, days: 5, leaf: '#2e7d32', fruit: '#ff8c1a', flower: '#ffb74d', label: '🎃' },
};
export const CROP_LIST = [CROPS.tomato, CROPS.lettuce, CROPS.carrot, CROPS.chili, CROPS.pumpkin];

export const WEATHERS = {
  sunny: { name: 'Sunny', icon: '☀', dryRate: 0.055, growth: 1.0, tint: null },
  rain:  { name: 'Rain',  icon: '🌧', dryRate: 0.0,   growth: 1.25, tint: 'rgba(90,120,180,0.10)' },
  heat:  { name: 'Heatwave', icon: '🔥', dryRate: 0.11, growth: 0.85, tint: 'rgba(255,150,40,0.08)' },
  cloud: { name: 'Cloudy', icon: '☁', dryRate: 0.03, growth: 1.0, tint: null },
};

export const TOOL = { WATER: 'water', PLANT: 'plant', HARVEST: 'harvest' };

// Fixed screen layout (1280x720). Render and input share these rects.
export const LAYOUT = {
  topBar: { x: 0, y: 0, w: 1280, h: 56 },
  endDayBtn: { x: 1140, y: 10, w: 124, h: 36 },
  garden: { x: 16, y: 64, w: 812, h: 566 },
  bedW: 258, bedH: 224, bedGapX: 12, bedGapY: 14,
  bedOrigin: { x: 28, y: 76 },
  panel: { x: 844, y: 64, w: 420, h: 648 },
  calendar: { x: 844, y: 64, w: 420, h: 116 },
  orders: { x: 844, y: 188, w: 420, h: 252 },
  crate: { x: 844, y: 448, w: 420, h: 84 },
  shop: { x: 844, y: 540, w: 420, h: 172 },
  toolbelt: { x: 16, y: 640, w: 812, h: 72 },
  gardener: { x: 400, y: 470, w: 110, h: 165 },
};

export function bedRect(index) {
  const col = index % 3;
  const row = Math.floor(index / 3);
  return {
    x: LAYOUT.bedOrigin.x + col * (LAYOUT.bedW + LAYOUT.bedGapX),
    y: LAYOUT.bedOrigin.y + row * (LAYOUT.bedH + LAYOUT.bedGapY),
    w: LAYOUT.bedW, h: LAYOUT.bedH,
  };
}

export function emptyBed() {
  return { crop: null, growth: 0, stage: 0, water: 0.35, wilted: false, bird: false };
}

export function createGameState() {
  const state = {
    screen: 'title', // title | play | over
    day: 1,
    dayClock: 0, // seconds into the current day
    coins: 40,
    weather: 'sunny',
    beds: Array.from({ length: BED_COUNT }, () => emptyBed()),
    seeds: { tomato: 3, lettuce: 3, carrot: 2, chili: 0, pumpkin: 0 },
    harvest: { tomato: 0, lettuce: 0, carrot: 0, chili: 0, pumpkin: 0 },
    orders: [],
    tool: TOOL.WATER,
    selectedSeed: 'tomato',
    bird: null, // { bed, t }
    birdTimer: 26,
    toast: 'Welcome to Rooftop Harvest! Pick a seed, plant it, water it.',
    toastT: 0,
    totalEarned: 0,
    totalHarvested: 0,
    ordersDone: 0,
    ordersFailed: 0,
    waterAnim: 0, // seconds of watering splash left
    waterTarget: null,
    muted: false,
    shotMode: null, // 'start' | 'play' | 'over' when ?shot= is used
    elapsed: 0,
    paused: false,
  };
  state.orders = [makeOrder(state, 1), makeOrder(state, 2), makeOrder(state, 3)];
  return state;
}

// One customer order: a basket of crops, a deadline day, a coin reward.
export function makeOrder(state, slot) {
  const rng = Math.random;
  const nItems = 1 + Math.floor(rng() * 2);
  const items = [];
  const used = new Set();
  for (let i = 0; i < nItems; i++) {
    let crop = CROP_LIST[Math.floor(rng() * CROP_LIST.length)];
    if (used.has(crop.key) && CROP_LIST.length > 1) {
      crop = CROP_LIST[(CROP_LIST.indexOf(crop) + 1) % CROP_LIST.length];
    }
    used.add(crop.key);
    const qty = crop.key === 'pumpkin' ? 1 : 2 + Math.floor(rng() * 3);
    items.push({ crop: crop.key, qty, have: 0 });
  }
  const deadline = Math.min(TOTAL_DAYS, state.day + 1 + Math.floor(rng() * 3));
  const reward = items.reduce((s, it) => s + it.qty * CROPS[it.crop].sell, 0) + 6 + slot * 2;
  const customers = ['Maya (cafe)', 'Pak Budi (warung)', 'Lina (juice bar)', 'Rudi (market stall)', 'Sari (bakery)', 'Dewi (salad cart)'];
  return {
    id: `ord-${state.day}-${slot}-${Math.floor(rng() * 1e6)}`,
    customer: customers[Math.floor(rng() * customers.length)],
    items, deadline, reward, done: false, failed: false,
  };
}

export function orderIsReady(order, harvest) {
  return order.items.every((it) => harvest[it.crop] >= it.qty);
}

export function orderProgress(order, harvest) {
  const need = order.items.reduce((s, it) => s + it.qty, 0);
  const have = order.items.reduce((s, it) => s + Math.min(harvest[it.crop], it.qty), 0);
  return { have, need };
}
