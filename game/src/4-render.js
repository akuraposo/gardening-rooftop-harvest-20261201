// 4-render.js — every pixel is drawn in code: sky, skyline, rooftop beds,
// plants at five growth stages, the gardener holding her watering can,
// calendar, orders, crate, shop and toolbelt. No image files anywhere.

import {
  VIEW_W, VIEW_H, CROPS, CROP_LIST, TOTAL_DAYS, SEASON_NAME, WEATHERS,
  LAYOUT, bedRect, orderProgress,
} from './1-model.js';
import { orderIsReady } from './1-model.js';

const INK = '#20301f';
const PANEL = '#fdf8e7';
const PANEL_EDGE = '#c9a86a';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, weight = 'bold', align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

export function drawGame(ctx, state, ui) {
  if (state.screen === 'title') { drawTitle(ctx, state); return; }
  if (state.screen === 'over') { drawGameOver(ctx, state); return; }
  drawSky(ctx, state);
  drawSkyline(ctx);
  drawRooftop(ctx);
  drawBeds(ctx, state);
  drawGardener(ctx, state);
  drawBird(ctx, state);
  drawTopBar(ctx, state);
  drawCalendarPanel(ctx, state);
  drawOrdersPanel(ctx, state);
  drawCratePanel(ctx, state);
  drawShopPanel(ctx, state);
  drawToolbelt(ctx, state);
  drawToast(ctx, state);
  if (ui && ui.mouseIn) drawCursorCan(ctx, state, ui);
}

function drawSky(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, 420);
  if (state.weather === 'rain') { g.addColorStop(0, '#7fa3c4'); g.addColorStop(1, '#b9cdd9'); }
  else if (state.weather === 'heat') { g.addColorStop(0, '#ffd98a'); g.addColorStop(1, '#ffeec2'); }
  else { g.addColorStop(0, '#7ec3ea'); g.addColorStop(1, '#cdeeda'); }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, 420);
  // Sun
  ctx.fillStyle = state.weather === 'heat' ? '#ff9d00' : '#ffd94d';
  ctx.beginPath(); ctx.arc(1120, 88, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,217,77,0.35)';
  ctx.beginPath(); ctx.arc(1120, 88, 48, 0, Math.PI * 2); ctx.fill();
  // Clouds
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (const [cx, cy, s] of [[220, 90, 1], [520, 60, 0.8], [820, 110, 1.1]]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52 * s, 20 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34 * s, cy + 6, 36 * s, 16 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (state.weather === 'rain') {
    ctx.strokeStyle = 'rgba(70,110,160,0.5)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 40; i++) {
      const x = (i * 97) % VIEW_W;
      const y = (i * 53 + state.elapsed * 260) % 380;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 14); ctx.stroke();
    }
  }
  const tint = WEATHERS[state.weather].tint;
  if (tint) { ctx.fillStyle = tint; ctx.fillRect(0, 0, VIEW_W, 420); }
}

function drawSkyline(ctx) {
  const buildings = [
    [0, 300, 90, 190, '#8d99ae'], [95, 260, 110, 230, '#7b8aa0'], [210, 320, 80, 170, '#9aa5b1'],
    [295, 240, 120, 250, '#6c7a8d'], [420, 310, 90, 180, '#8d99ae'], [515, 270, 100, 220, '#7b8aa0'],
    [620, 330, 85, 160, '#9aa5b1'], [710, 250, 115, 240, '#6c7a8d'], [830, 300, 95, 190, '#8d99ae'],
    [930, 270, 105, 220, '#7b8aa0'], [1040, 320, 90, 170, '#9aa5b1'], [1135, 260, 145, 230, '#6c7a8d'],
  ];
  for (const [x, y, w, h, c] of buildings) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#ffe9a8';
    for (let wy = y + 18; wy < y + h - 12; wy += 30) {
      for (let wx = x + 12; wx < x + w - 14; wx += 26) {
        if (((wx * 7 + wy * 13) % 5) < 2) ctx.fillRect(wx, wy, 12, 16);
      }
    }
    // Water tower on two roofs
    if (x === 295 || x === 930) {
      ctx.fillStyle = '#5d4037';
      ctx.fillRect(x + w / 2 - 16, y - 34, 32, 34);
      ctx.beginPath(); ctx.moveTo(x + w / 2 - 20, y - 34); ctx.lineTo(x + w / 2, y - 52); ctx.lineTo(x + w / 2 + 20, y - 34); ctx.fill();
    }
  }
  // Rooftop floor
  ctx.fillStyle = '#a9805b';
  ctx.fillRect(0, 470, VIEW_W, 250);
  ctx.fillStyle = '#96704c';
  for (let x = 0; x < VIEW_W; x += 64) ctx.fillRect(x, 470, 2, 250);
  // Parapet edge
  ctx.fillStyle = '#7c5a3c';
  ctx.fillRect(0, 462, VIEW_W, 12);
}

function drawRooftop(ctx) {
  // Clothesline with bunting over the garden corner
  ctx.strokeStyle = '#5d4037';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(16, 66); ctx.quadraticCurveTo(180, 92, 340, 68); ctx.stroke();
  const flags = ['#e23b2e', '#ffd23e', '#2f7d32', '#4a90d9', '#ff7f2a'];
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    const x = 16 + t * 324;
    const y = 66 + Math.sin(t * Math.PI) * 22;
    ctx.fillStyle = flags[i % flags.length];
    ctx.beginPath(); ctx.moveTo(x - 9, y); ctx.lineTo(x + 9, y); ctx.lineTo(x, y + 16); ctx.fill();
  }
}

function drawBeds(ctx, state) {
  for (let i = 0; i < state.beds.length; i++) {
    const bed = state.beds[i];
    const r = bedRect(i);
    // Wooden planter box
    ctx.fillStyle = '#8b5a2b';
    rr(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 10);
    ctx.fill();
    ctx.fillStyle = '#a06a35';
    rr(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    // Soil
    const soil = bed.water > 0.4 ? '#4a3220' : '#6b4a2f';
    ctx.fillStyle = soil;
    rr(ctx, r.x + 10, r.y + 12, r.w - 20, r.h - 24, 8);
    ctx.fill();
    // Moisture dots
    ctx.fillStyle = bed.water > 0.4 ? '#3d6fb4' : '#8a6a45';
    for (let d = 0; d < 6; d++) {
      ctx.beginPath();
      ctx.arc(r.x + 26 + d * 38, r.y + r.h - 22, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    // Water meter on the bed edge
    ctx.fillStyle = '#2c2417';
    ctx.fillRect(r.x + 10, r.y + r.h - 12, r.w - 20, 5);
    ctx.fillStyle = '#4aa3df';
    ctx.fillRect(r.x + 10, r.y + r.h - 12, (r.w - 20) * bed.water, 5);
    if (bed.crop) {
      const cx = r.x + r.w / 2;
      const cy = r.y + r.h / 2 + 8;
      drawPlant(ctx, cx, cy, 1.3, CROPS[bed.crop], bed.stage, bed.wilted);
      text(ctx, CROPS[bed.crop].name, r.x + 14, r.y + 30, 15, '#fff', 'bold');
      const stageNames = ['Seed', 'Sprout', 'Young', 'Flowering', 'RIPE!'];
      text(ctx, stageNames[bed.stage], r.x + r.w - 14, r.y + 30, 14, bed.stage === 4 ? '#ffd23e' : '#e8e0c8', 'bold', 'right');
      if (bed.stage === 4) {
        ctx.fillStyle = 'rgba(255,210,62,0.9)';
        rr(ctx, r.x + r.w / 2 - 52, r.y + r.h - 42, 104, 22, 11);
        ctx.fill();
        text(ctx, '✂ HARVEST', r.x + r.w / 2, r.y + r.h - 26, 13, INK, 'bold', 'center');
      }
    } else {
      text(ctx, '+ empty bed — plant a seed!', r.x + r.w / 2, r.y + r.h / 2, 15, '#d8c9a8', 'bold', 'center');
      text(ctx, '💧 water: ' + Math.round(bed.water * 100) + '%', r.x + r.w / 2, r.y + r.h / 2 + 24, 13, '#b9a684');
    }
    if (bed.wilted && bed.crop) {
      text(ctx, '🥀 THIRSTY!', r.x + r.w / 2, r.y + 52, 14, '#ffb74d', 'bold', 'center');
    }
  }
}

export function drawPlant(ctx, x, y, s, crop, stage, wilted) {
  const leaf = wilted ? '#8a9a4b' : crop.leaf;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (stage === 0) {
    ctx.fillStyle = '#d9c08a';
    for (const [dx, dy] of [[-14, 6], [0, -2], [14, 8]]) {
      ctx.beginPath(); ctx.arc(dx, dy, 4, 0, Math.PI * 2); ctx.fill();
    }
  } else if (stage === 1) {
    ctx.strokeStyle = leaf; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 10); ctx.lineTo(0, -8); ctx.stroke();
    ctx.fillStyle = leaf;
    ctx.beginPath(); ctx.ellipse(-10, -8, 11, 6, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(10, -8, 11, 6, 0.5, 0, Math.PI * 2); ctx.fill();
  } else if (stage === 2) {
    ctx.strokeStyle = leaf; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 12); ctx.quadraticCurveTo(4, -10, 0, -26); ctx.stroke();
    ctx.fillStyle = leaf;
    for (const [lx, ly, r] of [[-18, -6, 0.6], [18, -6, -0.6], [-12, -22, 0.4], [12, -22, -0.4]]) {
      ctx.beginPath(); ctx.ellipse(lx, ly, 15, 7, r, 0, Math.PI * 2); ctx.fill();
    }
  } else if (stage === 3) {
    ctx.strokeStyle = leaf; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(0, 14); ctx.quadraticCurveTo(6, -16, 0, -40); ctx.stroke();
    ctx.fillStyle = leaf;
    for (const [lx, ly] of [[-26, -8], [26, -8], [-20, -30], [20, -30], [0, -18]]) {
      ctx.beginPath(); ctx.ellipse(lx, ly, 19, 9, lx > 0 ? -0.5 : 0.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = crop.flower;
    for (const [fx, fy] of [[-12, -42], [12, -42], [0, -52]]) {
      ctx.beginPath(); ctx.arc(fx, fy, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(fx, fy, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = crop.flower;
    }
  } else {
    // Ripe: full plant plus the recognisable fruit.
    ctx.strokeStyle = leaf; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(0, 14); ctx.quadraticCurveTo(8, -20, 0, -48); ctx.stroke();
    ctx.fillStyle = leaf;
    for (const [lx, ly] of [[-30, -10], [30, -10], [-24, -36], [24, -36]]) {
      ctx.beginPath(); ctx.ellipse(lx, ly, 22, 10, lx > 0 ? -0.5 : 0.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = crop.fruit;
    if (crop.key === 'lettuce') {
      ctx.beginPath(); ctx.arc(0, -30, 26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c8ec7a';
      ctx.beginPath(); ctx.arc(-6, -36, 16, 0, Math.PI * 2); ctx.fill();
    } else if (crop.key === 'carrot') {
      for (const [fx, fy] of [[-16, -46], [4, -52], [20, -44]]) {
        ctx.beginPath(); ctx.ellipse(fx, fy, 7, 13, 0.3, 0, Math.PI * 2); ctx.fill();
      }
    } else if (crop.key === 'pumpkin') {
      ctx.beginPath(); ctx.ellipse(0, -34, 34, 26, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#d96a00'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, -34, 20, 26, 0, 0, Math.PI * 2); ctx.stroke();
    } else if (crop.key === 'chili') {
      for (const [fx, fy, r] of [[-18, -44, 0.5], [2, -50, -0.2], [20, -42, 0.9]]) {
        ctx.save(); ctx.translate(fx, fy); ctx.rotate(r);
        ctx.beginPath(); ctx.ellipse(0, 0, 5, 13, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    } else {
      for (const [fx, fy] of [[-18, -44], [6, -50], [22, -42]]) {
        ctx.beginPath(); ctx.arc(fx, fy, 11, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.beginPath(); ctx.arc(fx - 3, fy - 4, 3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = crop.fruit;
      }
    }
  }
  ctx.restore();
}

// The gardener, Mia, standing in the garden holding her watering can.
function drawGardener(ctx, state) {
  const g = LAYOUT.gardener;
  const x = g.x, y = g.y; // top-left of figure box
  ctx.save();
  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath(); ctx.ellipse(x + 55, y + 158, 46, 8, 0, 0, Math.PI * 2); ctx.fill();
  // Legs + boots
  ctx.fillStyle = '#3e5c8a';
  ctx.fillRect(x + 38, y + 108, 14, 42);
  ctx.fillRect(x + 58, y + 108, 14, 42);
  ctx.fillStyle = '#5d4037';
  ctx.fillRect(x + 34, y + 146, 20, 10);
  ctx.fillRect(x + 56, y + 146, 20, 10);
  // Apron dress
  ctx.fillStyle = '#2f7d32';
  ctx.beginPath(); ctx.moveTo(x + 30, y + 62); ctx.lineTo(x + 80, y + 62); ctx.lineTo(x + 88, y + 112); ctx.lineTo(x + 22, y + 112); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fdf8e7';
  ctx.fillRect(x + 40, y + 66, 30, 40);
  // Arms: right arm reaches to the watering can
  ctx.strokeStyle = '#f2c89b'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 34, y + 70); ctx.lineTo(x + 16, y + 96); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 76, y + 70); ctx.lineTo(x + 96, y + 92); ctx.stroke();
  // Head + straw hat
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath(); ctx.arc(x + 55, y + 42, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5d4037';
  ctx.beginPath(); ctx.arc(x + 47, y + 40, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 63, y + 40, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x + 55, y + 48, 7, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath(); ctx.ellipse(x + 55, y + 26, 34, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 55, y + 24, 18, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#c62828';
  ctx.fillRect(x + 38, y + 20, 34, 5);
  // The watering can, in her hand
  drawWateringCan(ctx, x + 96, y + 88, 1);
  // Water droplets while watering
  if (state.waterAnim > 0) {
    ctx.fillStyle = '#4aa3df';
    for (let i = 0; i < 8; i++) {
      const dx = 118 + i * 7 + Math.sin(state.elapsed * 9 + i) * 4;
      const dy = 108 + ((i * 13 + state.elapsed * 160) % 60);
      ctx.beginPath(); ctx.arc(x + dx, y + dy, 3, 0, Math.PI * 2); ctx.fill();
    }
  }
  text(ctx, 'Mia 💧', x + 108, y + 34, 13, '#fdf8e7', 'bold');
  ctx.restore();
}

function drawWateringCan(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // Body
  ctx.fillStyle = '#3d8bfd';
  rr(ctx, -16, -8, 34, 26, 6); ctx.fill();
  ctx.fillStyle = '#2f6fd0';
  rr(ctx, -16, 10, 34, 8, 4); ctx.fill();
  // Spout + rose head
  ctx.strokeStyle = '#2f6fd0'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(16, 4); ctx.lineTo(38, -12); ctx.stroke();
  ctx.fillStyle = '#7db4ff';
  ctx.beginPath(); ctx.arc(40, -14, 7, 0, Math.PI * 2); ctx.fill();
  // Handle
  ctx.strokeStyle = '#2f6fd0'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(-18, 2, 12, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
  // Water drops on the rose
  ctx.fillStyle = '#bfe3ff';
  ctx.beginPath(); ctx.arc(44, -6, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(38, -4, 2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawBird(ctx, state) {
  if (!state.bird) return;
  const r = bedRect(state.bird.bed);
  const cx = r.x + r.w / 2;
  const cy = r.y + 34 + Math.sin(state.elapsed * 6) * 3;
  ctx.fillStyle = '#5d6d7e';
  ctx.beginPath(); ctx.ellipse(cx, cy, 16, 11, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + 13, cy - 8, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f39c12';
  ctx.beginPath(); ctx.moveTo(cx + 20, cy - 8); ctx.lineTo(cx + 28, cy - 5); ctx.lineTo(cx + 20, cy - 3); ctx.fill();
  ctx.fillStyle = '#2c3e50';
  ctx.beginPath(); ctx.arc(cx + 15, cy - 10, 2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e23b2e';
  rr(ctx, cx - 46, cy - 26, 92, 20, 10); ctx.fill();
  text(ctx, 'Click the bird!', cx, cy - 12, 12, '#fff', 'bold', 'center');
}

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = PANEL;
  rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = PANEL_EDGE; ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 10); ctx.stroke();
  if (title) {
    ctx.fillStyle = '#2f7d32';
    rr(ctx, x, y, w, 30, 10); ctx.fill();
    ctx.fillStyle = '#2f7d32';
    ctx.fillRect(x, y + 20, w, 10);
    text(ctx, title, x + 12, y + 21, 16, '#fff', 'bold');
  }
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = '#22401f';
  ctx.fillRect(0, 0, VIEW_W, 56);
  ctx.fillStyle = '#2f7d32';
  ctx.fillRect(0, 52, VIEW_W, 4);
  text(ctx, '🌱 ROOFTOP HARVEST', 18, 36, 26, '#fff', 'bold');
  text(ctx, '🪙 ' + state.coins + ' coins', 400, 36, 22, '#ffd23e', 'bold');
  const w = WEATHERS[state.weather];
  text(ctx, `${w.icon} ${w.name}`, 620, 36, 20, '#fff', 'bold');
  text(ctx, `Day ${state.day} / ${TOTAL_DAYS}`, 790, 36, 20, '#fff', 'bold');
  // Day progress bar
  ctx.fillStyle = '#12300f';
  rr(ctx, 920, 20, 190, 14, 7); ctx.fill();
  ctx.fillStyle = '#ffd23e';
  const frac = state.shotMode ? 0.55 : Math.min(1, state.dayClock / 75);
  rr(ctx, 920, 20, 190 * frac, 14, 7); ctx.fill();
  text(ctx, 'daylight', 1015, 50, 11, '#cfe3cf', 'bold', 'center');
  // End Day button
  const b = LAYOUT.endDayBtn;
  ctx.fillStyle = '#e23b2e';
  rr(ctx, b.x, b.y, b.w, b.h, 8); ctx.fill();
  text(ctx, '🌙 End Day', b.x + b.w / 2, b.y + 24, 16, '#fff', 'bold', 'center');
}

function drawCalendarPanel(ctx, state) {
  const p = LAYOUT.calendar;
  panel(ctx, p.x, p.y, p.w, p.h, `📅 ${SEASON_NAME.toUpperCase()} — SEASON CALENDAR`);
  const boxW = 52, boxH = 52, gap = 6;
  const startX = p.x + 12;
  const y = p.y + 44;
  for (let d = 1; d <= TOTAL_DAYS; d++) {
    const x = startX + (d - 1) * (boxW + gap);
    const isToday = d === state.day;
    const isPast = d < state.day;
    const hasDeadline = state.orders.some((o) => o.deadline === d && !o.done);
    ctx.fillStyle = isToday ? '#ffd23e' : isPast ? '#d8e6c8' : '#fff';
    rr(ctx, x, y, boxW, boxH, 8); ctx.fill();
    ctx.strokeStyle = isToday ? '#c62828' : '#9db38a'; ctx.lineWidth = isToday ? 3 : 1.5;
    rr(ctx, x, y, boxW, boxH, 8); ctx.stroke();
    text(ctx, 'Day', x + boxW / 2, y + 17, 11, '#5d6d4a', 'bold', 'center');
    text(ctx, String(d), x + boxW / 2, y + 38, 20, isToday ? '#c62828' : INK, 'bold', 'center');
    if (hasDeadline) {
      ctx.fillStyle = '#e23b2e';
      ctx.beginPath(); ctx.arc(x + boxW - 8, y + 8, 6, 0, Math.PI * 2); ctx.fill();
      text(ctx, '!', x + boxW - 8, y + 12, 11, '#fff', 'bold', 'center');
    }
    if (isPast) text(ctx, '✓', x + boxW - 10, y + 48, 13, '#2f7d32', 'bold', 'center');
  }
  text(ctx, '● red dot = an order is due that day', p.x + 12, p.y + 108, 12, '#6b7a5a');
}

function drawOrdersPanel(ctx, state) {
  const p = LAYOUT.orders;
  panel(ctx, p.x, p.y, p.w, p.h, '🧺 CUSTOMER ORDERS — deliver on time!');
  if (state.orders.length === 0) {
    text(ctx, 'No open orders — new customers arrive tomorrow.', p.x + 16, p.y + 70, 15, '#6b7a5a');
    return;
  }
  let y = p.y + 40;
  state.orders.slice(0, 3).forEach((order, idx) => {
    const ready = orderIsReady(order, state.harvest);
    const prog = orderProgress(order, state.harvest);
    ctx.fillStyle = ready ? '#e6f4d8' : '#fff';
    rr(ctx, p.x + 10, y, p.w - 20, 62, 8); ctx.fill();
    ctx.strokeStyle = ready ? '#2f7d32' : '#d8cbb0'; ctx.lineWidth = 1.5;
    rr(ctx, p.x + 10, y, p.w - 20, 62, 8); ctx.stroke();
    text(ctx, `👤 ${order.customer}`, p.x + 20, y + 20, 15, INK, 'bold');
    text(ctx, `Due Day ${order.deadline}  •  🪙 ${order.reward}`, p.x + p.w - 20, y + 20, 14, order.deadline <= state.day ? '#c62828' : '#6b7a5a', 'bold', 'right');
    const items = order.items.map((it) => `${CROPS[it.crop].label} ${CROPS[it.crop].name} ${Math.min(state.harvest[it.crop], it.qty)}/${it.qty}`).join('   ');
    text(ctx, items, p.x + 20, y + 42, 14, INK);
    // Progress bar
    ctx.fillStyle = '#e0d6bd';
    rr(ctx, p.x + 20, y + 50, 210, 8, 4); ctx.fill();
    ctx.fillStyle = ready ? '#2f7d32' : '#7bc043';
    rr(ctx, p.x + 20, y + 50, 210 * (prog.have / prog.need), 8, 4); ctx.fill();
    // Deliver button
    ctx.fillStyle = ready ? '#2f7d32' : '#b9b09a';
    rr(ctx, p.x + p.w - 110, y + 34, 92, 24, 6); ctx.fill();
    text(ctx, ready ? '✓ DELIVER' : 'DELIVER', p.x + p.w - 64, y + 51, 13, '#fff', 'bold', 'center');
    y += 70;
  });
}

function drawCratePanel(ctx, state) {
  const p = LAYOUT.crate;
  panel(ctx, p.x, p.y, p.w, p.h, '🧺 HARVEST CRATE — what you picked');
  let x = p.x + 14;
  for (const crop of CROP_LIST) {
    text(ctx, crop.label, x, p.y + 66, 24, INK, 'bold');
    text(ctx, '×' + state.harvest[crop.key], x + 26, p.y + 64, 16, INK, 'bold');
    x += 62;
  }
  const total = CROP_LIST.reduce((s, c) => s + state.harvest[c.key] * c.sell, 0);
  ctx.fillStyle = total > 0 ? '#e67e22' : '#b9b09a';
  rr(ctx, p.x + p.w - 128, p.y + 42, 116, 30, 8); ctx.fill();
  text(ctx, `Sell all (${total}c)`, p.x + p.w - 70, p.y + 62, 14, '#fff', 'bold', 'center');
}

function drawShopPanel(ctx, state) {
  const p = LAYOUT.shop;
  panel(ctx, p.x, p.y, p.w, p.h, '🌱 SEED SHOP — click to buy 1 seed');
  let y = p.y + 42;
  for (const crop of CROP_LIST) {
    const afford = state.coins >= crop.seedCost;
    ctx.fillStyle = afford ? '#fff' : '#f0ead8';
    rr(ctx, p.x + 10, y, p.w - 20, 24, 6); ctx.fill();
    ctx.strokeStyle = '#d8cbb0';
    rr(ctx, p.x + 10, y, p.w - 20, 24, 6); ctx.stroke();
    text(ctx, `${crop.label} ${crop.name} — ${crop.days}d to ripen, sells ${crop.sell}c`, p.x + 20, y + 17, 14, INK);
    text(ctx, `🪙 ${crop.seedCost}  •  own ${state.seeds[crop.key]}`, p.x + p.w - 20, y + 17, 13, afford ? '#2f7d32' : '#c62828', 'bold', 'right');
    y += 28;
  }
}

function drawToolbelt(ctx, state) {
  const p = LAYOUT.toolbelt;
  ctx.fillStyle = 'rgba(20,40,20,0.85)';
  rr(ctx, p.x, p.y, p.w, p.h, 10); ctx.fill();
  text(ctx, 'TOOLS', p.x + 12, p.y + 22, 13, '#cfe3cf', 'bold');
  // Watering can tool
  drawToolButton(ctx, p.x + 12, p.y + 30, 150, 34, state.tool === 'water', '💧 Watering can [1]');
  drawToolButton(ctx, p.x + 170, p.y + 30, 130, 34, state.tool === 'harvest', '🧺 Harvest [H]');
  // Seed slots
  let x = p.x + 316;
  text(ctx, 'SEEDS', x, p.y + 22, 13, '#cfe3cf', 'bold');
  CROP_LIST.forEach((crop, i) => {
    const sel = state.tool === 'plant' && state.selectedSeed === crop.key;
    ctx.fillStyle = sel ? '#ffd23e' : '#fdf8e7';
    rr(ctx, x, p.y + 30, 78, 34, 8); ctx.fill();
    ctx.strokeStyle = sel ? '#c62828' : '#9db38a'; ctx.lineWidth = sel ? 3 : 1.5;
    rr(ctx, x, p.y + 30, 78, 34, 8); ctx.stroke();
    text(ctx, `${crop.label} ×${state.seeds[crop.key]}`, x + 39, p.y + 53, 14, INK, 'bold', 'center');
    x += 84;
  });
}

function drawToolButton(ctx, x, y, w, h, active, label) {
  ctx.fillStyle = active ? '#ffd23e' : '#fdf8e7';
  rr(ctx, x, y, w, h, 8); ctx.fill();
  ctx.strokeStyle = active ? '#c62828' : '#9db38a'; ctx.lineWidth = active ? 3 : 1.5;
  rr(ctx, x, y, w, h, 8); ctx.stroke();
  text(ctx, label, x + w / 2, y + 23, 14, INK, 'bold', 'center');
}

function drawToast(ctx, state) {
  if (!state.toast) return;
  // Short toast pill in the free strip below the beds, left of the gardener.
  let msg = state.toast;
  if (msg.length > 46) msg = msg.slice(0, 45) + '…';
  ctx.fillStyle = 'rgba(20,40,20,0.88)';
  const w = 24 + msg.length * 7.2;
  rr(ctx, 24, 586, Math.min(360, w), 30, 15); ctx.fill();
  text(ctx, msg, 38, 606, 14, '#fff');
}

function drawCursorCan(ctx, state, ui) {
  const mx = ui.mouseX, my = ui.mouseY;
  if (state.tool === 'water') {
    drawWateringCan(ctx, mx + 8, my + 6, 0.85);
  } else if (state.tool === 'harvest') {
    text(ctx, '🧺', mx - 12, my + 10, 26, INK);
  } else {
    const crop = CROPS[state.selectedSeed];
    text(ctx, crop.label, mx - 12, my + 10, 26, INK);
  }
  // Hover highlight on beds
  if (ui.hoverBed >= 0 && state.screen === 'play') {
    const r = bedRect(ui.hoverBed);
    ctx.strokeStyle = 'rgba(255,210,62,0.9)';
    ctx.lineWidth = 4;
    rr(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 10); ctx.stroke();
  }
}

function drawTitle(ctx, state) {
  drawSky(ctx, state);
  drawSkyline(ctx);
  ctx.fillStyle = 'rgba(20,40,20,0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Title card
  ctx.fillStyle = '#fdf8e7';
  rr(ctx, 240, 110, 800, 420, 18); ctx.fill();
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 3;
  rr(ctx, 240, 110, 800, 420, 18); ctx.stroke();
  text(ctx, '🌱 ROOFTOP HARVEST 🌱', 640, 190, 52, '#2f7d32', 'bold', 'center');
  text(ctx, 'A city rooftop gardening game', 640, 228, 24, '#5d6d4a', 'bold', 'center');
  // Mini garden strip: five crops at five stages
  const stages = [0, 1, 2, 3, 4];
  stages.forEach((st, i) => {
    const cx = 340 + i * 140;
    ctx.fillStyle = '#4a3220';
    rr(ctx, cx - 55, 300, 110, 70, 8); ctx.fill();
    drawPlant(ctx, cx, 350, 0.9, CROP_LIST[i], st, false);
    text(ctx, ['Seed', 'Sprout', 'Young', 'Flower', 'RIPE!'][st], cx, 396, 15, INK, 'bold', 'center');
  });
  text(ctx, 'Plant seeds • Water them • Harvest • Fill customer orders before the deadline', 640, 440, 18, INK, 'bold', 'center');
  text(ctx, 'Fast lettuce pays quick, slow pumpkin pays big. Rain waters for free —', 640, 468, 16, '#5d6d4a', 'bold', 'center');
  text(ctx, 'heat dries your beds, and sparrows will peck your crops!', 640, 492, 16, '#5d6d4a', 'bold', 'center');
  text(ctx, '▶  CLICK TO START  ◀', 640, 528, 24, '#2f7d32', 'bold', 'center');
  text(ctx, 'Mouse + keyboard  •  7 days of Spring  •  No account, no network — just gardening', 640, 566, 14, '#e8e0c8', 'bold', 'center');
  text(ctx, 'Mia the gardener is waiting with her watering can 💧', 640, 592, 15, '#fdf8e7', 'bold', 'center');
}

function drawGameOver(ctx, state) {
  drawSky(ctx, state);
  drawSkyline(ctx);
  ctx.fillStyle = 'rgba(20,40,20,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#fdf8e7';
  rr(ctx, 290, 90, 700, 500, 18); ctx.fill();
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 3;
  rr(ctx, 290, 90, 700, 500, 18); ctx.stroke();
  text(ctx, '🌇 END OF THE WEEK', 640, 160, 40, '#2f7d32', 'bold', 'center');
  text(ctx, 'Spring week is over — the rooftop rests.', 640, 196, 20, '#5d6d4a', 'bold', 'center');
  const rows = [
    ['🪙 Coins earned', String(state.totalEarned)],
    ['🌱 Crops harvested', String(state.totalHarvested)],
    ['🧺 Orders delivered', `${state.ordersDone}  (missed ${state.ordersFailed})`],
    ['💰 Final coins', String(state.coins)],
  ];
  let y = 260;
  for (const [k, v] of rows) {
    text(ctx, k, 360, y, 22, INK, 'bold');
    text(ctx, v, 920, y, 22, '#2f7d32', 'bold', 'right');
    y += 48;
  }
  const verdict = state.totalEarned >= 200 ? '🏆 Rooftop Legend! The whole street eats from your garden.'
    : state.totalEarned >= 120 ? '🌟 Star Gardener! The cafe wants you back next week.'
    : state.totalEarned >= 60 ? '🌿 Fine harvest — a few more orders and you are a pro.'
    : '🌱 A quiet week — plant earlier and water often next time!';
  text(ctx, verdict, 640, 480, 19, '#c62828', 'bold', 'center');
  text(ctx, 'Press R or click to play again', 640, 540, 18, '#5d6d4a', 'bold', 'center');
}
