// render.js — every pixel Sunnypatch draws: beds, plants, HUD, inventory,
// season calendar. All art is code (canvas paths), so the game ships no
// image files and every screenshot is a render of this file.

import { CROPS, cropById, growthStage, isReady, STAGE_NAMES } from './crops.js';
import { BEDS, PLOTS_PER_BED, plotAt } from './garden.js';
import { seasonAt, dayInSeason, forecastFrom, WEATHER_LABEL, SEASONS } from './seasons.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;

const GARDEN_X = 24;
const GARDEN_Y = 84;
const PLOT_W = 122;
const PLOT_H = 128;
const PLOT_GAP_X = 8;
const PLOT_GAP_Y = 10;
const SIDE_X = 836;
const SIDE_W = 420;

export function plotRect(bed, slot) {
  return {
    x: GARDEN_X + slot * (PLOT_W + PLOT_GAP_X),
    y: GARDEN_Y + bed * (PLOT_H + PLOT_GAP_Y),
    w: PLOT_W,
    h: PLOT_H,
  };
}

export function plotAtPoint(x, y) {
  for (let bed = 0; bed < BEDS; bed++) {
    for (let slot = 0; slot < PLOTS_PER_BED; slot++) {
      const r = plotRect(bed, slot);
      if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return { bed, slot };
    }
  }
  return null;
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, weight = '600', align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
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

/** Draw one plant at growth stage 0..3, centred at (cx, baseY), height `h`. */
function drawPlant(ctx, crop, stage, cx, baseY, h, time, ready) {
  const sway = Math.sin(time / 700 + cx) * 1.5;
  if (stage === 0) {
    ctx.fillStyle = '#5b3a1e';
    ctx.beginPath();
    ctx.ellipse(cx, baseY - 4, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8d8a8';
    ctx.beginPath();
    ctx.arc(cx - 4, baseY - 6, 2.4, 0, Math.PI * 2);
    ctx.arc(cx + 4, baseY - 6, 2.4, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (stage === 1) {
    ctx.strokeStyle = crop.stem;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx + sway, baseY - h * 0.35);
    ctx.stroke();
    leaf(ctx, cx + sway, baseY - h * 0.3, 16, -0.6, crop.leaf);
    leaf(ctx, cx + sway, baseY - h * 0.3, 16, Math.PI + 0.6, crop.leaf);
    return;
  }
  const stemH = stage === 2 ? h * 0.62 : h * 0.8;
  ctx.strokeStyle = crop.stem;
  ctx.lineWidth = stage === 2 ? 4 : 5;
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.quadraticCurveTo(cx + sway, baseY - stemH * 0.6, cx + sway * 1.4, baseY - stemH);
  ctx.stroke();
  const topY = baseY - stemH;
  leaf(ctx, cx + sway * 0.7, baseY - stemH * 0.45, 22, -0.7, crop.leaf);
  leaf(ctx, cx + sway * 0.7, baseY - stemH * 0.45, 22, Math.PI + 0.7, crop.leaf);
  leaf(ctx, cx + sway, baseY - stemH * 0.75, 18, -0.4, crop.leaf);
  if (stage === 2) {
    ctx.fillStyle = '#fff8d6';
    ctx.beginPath();
    ctx.arc(cx + sway * 1.4, topY - 3, 4, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  drawFruit(ctx, crop, cx + sway * 1.4, topY - 8, ready, time);
}

function drawFruit(ctx, crop, x, y, ready, time) {
  const c = crop.fruit;
  ctx.fillStyle = c;
  switch (crop.fruitShape) {
    case 'round':
      ctx.beginPath();
      ctx.arc(x - 7, y, 8, 0, Math.PI * 2);
      ctx.arc(x + 7, y - 2, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.arc(x - 9, y - 3, 2.5, 0, Math.PI * 2);
      ctx.arc(x + 5, y - 5, 2.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'head':
      ctx.beginPath();
      ctx.arc(x, y, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#8bc34a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.stroke();
      break;
    case 'flower': {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ellipse(ctx, x + Math.cos(a) * 11, y + Math.sin(a) * 11, 6, 6, '#ffd94d');
      }
      ctx.fillStyle = '#7a4a12';
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'ear':
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(0.25);
      ellipse(ctx, 0, 0, 8, 15, c);
      ctx.strokeStyle = '#d9a400';
      ctx.lineWidth = 1.5;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 4, -12);
        ctx.lineTo(i * 4, 12);
        ctx.stroke();
      }
      ctx.restore();
      break;
    case 'pumpkin':
      ctx.beginPath();
      ctx.arc(x, y + 2, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c85f0e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y - 11);
      ctx.quadraticCurveTo(x - 3, y + 2, x, y + 15);
      ctx.moveTo(x, y - 11);
      ctx.quadraticCurveTo(x + 3, y + 2, x, y + 15);
      ctx.stroke();
      ctx.strokeStyle = crop.stem;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, y - 12);
      ctx.lineTo(x + 2, y - 18);
      ctx.stroke();
      break;
    case 'berry':
      ctx.beginPath();
      ctx.arc(x - 7, y + 3, 6, 0, Math.PI * 2);
      ctx.arc(x + 7, y + 3, 6, 0, Math.PI * 2);
      ctx.arc(x, y - 6, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath();
      ctx.arc(x - 9, y + 1, 2, 0, Math.PI * 2);
      ctx.arc(x + 5, y + 1, 2, 0, Math.PI * 2);
      ctx.arc(x - 2, y - 8, 2, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'root':
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(0.15);
      ctx.beginPath();
      ctx.moveTo(-6, -12);
      ctx.quadraticCurveTo(6, -12, 5, 2);
      ctx.quadraticCurveTo(3, 12, 0, 16);
      ctx.quadraticCurveTo(-3, 12, -5, 2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      leaf(ctx, x, y - 14, 14, -0.9, crop.leaf);
      leaf(ctx, x, y - 14, 14, Math.PI + 0.9, crop.leaf);
      break;
    default:
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.fill();
  }
  if (ready) {
    const tw = 0.5 + 0.5 * Math.sin(time / 180 + x);
    ctx.fillStyle = `rgba(255, 240, 120, ${0.55 + 0.4 * tw})`;
    for (const [dx, dy] of [[-16, -14], [16, -16], [18, 6]]) {
      ctx.beginPath();
      ctx.moveTo(x + dx, y + dy - 5);
      ctx.lineTo(x + dx + 2, y + dy);
      ctx.lineTo(x + dx + 5, y + dy);
      ctx.lineTo(x + dx + 2, y + dy + 2);
      ctx.lineTo(x + dx, y + dy + 5);
      ctx.lineTo(x + dx - 2, y + dy + 2);
      ctx.lineTo(x + dx - 5, y + dy);
      ctx.lineTo(x + dx - 2, y + dy);
      ctx.closePath();
      ctx.fill();
    }
  }
}

/** Watering can held at the cursor when the water tool is active. */
function drawWateringCan(ctx, x, y, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.fillStyle = '#4a90d9';
  rr(ctx, -16, -12, 30, 24, 6);
  ctx.fill();
  ctx.fillStyle = '#3570ad';
  rr(ctx, -16, -12, 30, 8, 6);
  ctx.fill();
  ctx.strokeStyle = '#3570ad';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(14, -6);
  ctx.lineTo(30, 4);
  ctx.stroke();
  ctx.fillStyle = '#6db3e8';
  ctx.beginPath();
  ctx.arc(31, 5, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3570ad';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(-18, 0, 9, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.restore();
}

function drawDroplets(ctx, x, y, time) {
  ctx.fillStyle = 'rgba(90, 170, 255, 0.85)';
  for (let i = 0; i < 5; i++) {
    const dy = ((time / 14 + i * 13) % 34);
    ctx.beginPath();
    ctx.arc(x + 26 + i * 4 - 8, y + 12 + dy, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

const TOOL_LABEL = { plant: 'Plant', water: 'Water', harvest: 'Harvest', compost: 'Compost' };
const TOOL_KEY = { plant: '1', water: '2', harvest: '3', compost: '4' };

export function drawGame(ctx, game, ui, time) {
  const season = seasonAt(game.day);
  const day = dayInSeason(game.day);

  // Sky
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, season.sky[0]);
  sky.addColorStop(1, season.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Sun / clouds / rain
  ctx.fillStyle = '#ffdf6b';
  ctx.beginPath();
  ctx.arc(1180, 34, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ellipse(ctx, 240 + Math.sin(time / 9000) * 20, 30, 46, 12, 'rgba(255,255,255,0.85)');
  ellipse(ctx, 620, 22, 36, 10, 'rgba(255,255,255,0.7)');
  if (game.weather === 'rainy') {
    ctx.strokeStyle = 'rgba(90,140,220,0.5)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 26; i++) {
      const rx = (i * 53 + (time / 9) % 60) % VIEW_W;
      const ry = (i * 97 + (time / 6) % 120) % 200;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 5, ry + 14);
      ctx.stroke();
    }
  }

  drawTopBar(ctx, game, season, day, ui);
  drawBeds(ctx, game, ui, time);
  drawSidebar(ctx, game, ui, season, day, time);
  drawToolbar(ctx, game, ui);
  drawLog(ctx, game);

  if (ui.titleVisible) drawTitleOverlay(ctx, game, season, time);
  if (ui.seasonPanel) drawSeasonPanel(ctx, game, ui.seasonPanel, time);

  // Watering can in hand follows the mouse over the garden.
  if (ui.tool === 'water' && ui.mouse && ui.mouseInGarden) {
    drawWateringCan(ctx, ui.mouse.x, ui.mouse.y - 14, 0.35);
    drawDroplets(ctx, ui.mouse.x, ui.mouse.y - 14, time);
  }
}

function drawTopBar(ctx, game, season, day, ui) {
  ctx.fillStyle = 'rgba(46, 74, 32, 0.92)';
  ctx.fillRect(0, 0, VIEW_W, 64);
  text(ctx, '🌻 SUNNYPATCH GARDEN', 24, 33, 20, '#ffe9a8', '800');
  text(ctx, `Day ${game.day}`, 320, 33, 20, '#ffffff', '700');
  ctx.fillStyle = season.tint;
  rr(ctx, 390, 14, 130, 36, 18);
  ctx.fill();
  text(ctx, `${season.name} · Day ${day}/10`, 455, 33, 17, '#ffffff', '700', 'center');
  text(ctx, `☀ ${WEATHER_LABEL[game.weather]}`, 560, 33, 17, '#eaf7ff', '600');
  text(ctx, `💰 $${game.coins}`, 830, 33, 22, '#ffd94d', '800');
  text(ctx, `🧺 ${Object.values(game.harvest).reduce((a, b) => a + b, 0)} harvested`, 950, 33, 16, '#ffffff', '600');
  text(ctx, game.muted ? '🔇 muted (M)' : '🔊 sound (M)', 1150, 33, 15, '#cfe8c0', '600');
  void ui;
}

function drawBeds(ctx, game, ui, time) {
  for (let bed = 0; bed < BEDS; bed++) {
    for (let slot = 0; slot < PLOTS_PER_BED; slot++) {
      const r = plotRect(bed, slot);
      const plot = plotAt(game, bed, slot);
      const hover = ui.hoverPlot && ui.hoverPlot.bed === bed && ui.hoverPlot.slot === slot;

      // Soil
      ctx.fillStyle = hover ? '#8a5a33' : '#7a4e2a';
      rr(ctx, r.x, r.y, r.w, r.h, 12);
      ctx.fill();
      ctx.fillStyle = plot.moisture > 35 ? '#5e3a1e' : '#6b4423';
      rr(ctx, r.x + 6, r.y + 6, r.w - 12, r.h - 12, 9);
      ctx.fill();
      // Furrows
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 2;
      for (let i = 1; i <= 3; i++) {
        ctx.beginPath();
        ctx.moveTo(r.x + 10, r.y + (r.h / 4) * i);
        ctx.lineTo(r.x + r.w - 10, r.y + (r.h / 4) * i);
        ctx.stroke();
      }

      if (plot.cropId) {
        const crop = cropById(plot.cropId);
        const stage = growthStage(crop, plot.grown);
        const ready = isReady(crop, plot.grown);
        if (ready) {
          const pulse = 0.25 + 0.12 * Math.sin(time / 300);
          ctx.fillStyle = `rgba(255, 220, 80, ${pulse})`;
          rr(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 11);
          ctx.fill();
        }
        drawPlant(ctx, crop, stage, r.x + r.w / 2, r.y + r.h - 30, 62, time, ready);
        text(ctx, crop.name, r.x + r.w / 2, r.y + 16, 13, '#ffe9a8', '700', 'center');
        if (ready) {
          ctx.fillStyle = '#2e7d32';
          rr(ctx, r.x + r.w / 2 - 30, r.y + r.h - 26, 60, 18, 9);
          ctx.fill();
          text(ctx, 'READY!', r.x + r.w / 2, r.y + r.h - 16, 12, '#ffffff', '800', 'center');
        } else {
          text(ctx, `${STAGE_NAMES[stage]} ${plot.grown}/${crop.days}d`, r.x + r.w / 2, r.y + r.h - 16, 11, '#e8d8b8', '600', 'center');
        }
      } else {
        text(ctx, 'empty bed', r.x + r.w / 2, r.y + r.h / 2 - 8, 13, 'rgba(255,235,200,0.55)', '600', 'center');
        text(ctx, 'click to plant', r.x + r.w / 2, r.y + r.h / 2 + 12, 11, 'rgba(255,235,200,0.4)', '600', 'center');
      }

      // Moisture bar (water carries between days) + fertility dots
      const mw = (r.w - 20) * (plot.moisture / 100);
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      rr(ctx, r.x + 10, r.y + r.h - 8, r.w - 20, 5, 2.5);
      ctx.fill();
      ctx.fillStyle = plot.moisture < 25 ? '#ff7043' : '#4db2ff';
      if (mw > 0) {
        rr(ctx, r.x + 10, r.y + r.h - 8, Math.max(5, mw), 5, 2.5);
        ctx.fill();
      }
      ctx.fillStyle = plot.fertility >= 70 ? '#8bc34a' : plot.fertility >= 40 ? '#ffb74d' : '#e57373';
      for (let d = 0; d < 3; d++) {
        ctx.beginPath();
        ctx.arc(r.x + r.w - 14 - d * 10, r.y + 30, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = d < Math.ceil(plot.fertility / 34) ? ctx.fillStyle : 'rgba(255,255,255,0.25)';
        ctx.fill();
      }
    }
  }
}

function drawSidebar(ctx, game, ui, season, day, time) {
  let y = GARDEN_Y;
  // ---- Season calendar ----
  ctx.fillStyle = 'rgba(255, 252, 240, 0.94)';
  rr(ctx, SIDE_X, y, SIDE_W, 168, 12);
  ctx.fill();
  ctx.strokeStyle = '#d8cfae';
  ctx.lineWidth = 1.5;
  rr(ctx, SIDE_X, y, SIDE_W, 168, 12);
  ctx.stroke();
  text(ctx, '📅 SEASON CALENDAR', SIDE_X + 14, y + 18, 15, '#4a3b1e', '800');
  text(ctx, `Year ${Math.floor((game.day - 1) / 40) + 1}`, SIDE_X + SIDE_W - 14, y + 18, 13, '#8a7a55', '600', 'right');
  const cellW = 32;
  const cellH = 24;
  const calX = SIDE_X + 14;
  const calY = y + 36;
  SEASONS.forEach((s, si) => {
    text(ctx, s.name.slice(0, 3), calX + 28, calY + si * (cellH + 4) + cellH / 2, 12, si === seasonAt(game.day) && s.id === season.id ? '#2e7d32' : '#8a7a55', '700', 'right');
    for (let d = 0; d < 10; d++) {
      const cx = calX + 36 + d * (cellW + 3);
      const cy = calY + si * (cellH + 4);
      const isCurrent = s.id === season.id && d + 1 === day;
      const isPast = si < SEASONS.indexOf(season) || (s.id === season.id && d + 1 < day);
      ctx.fillStyle = isCurrent ? '#ffd94d' : isPast ? '#d8e8c8' : '#ffffff';
      rr(ctx, cx, cy, cellW, cellH, 5);
      ctx.fill();
      ctx.strokeStyle = isCurrent ? '#c89b00' : '#cbbf9a';
      ctx.lineWidth = isCurrent ? 2 : 1;
      rr(ctx, cx, cy, cellW, cellH, 5);
      ctx.stroke();
      text(ctx, String(d + 1), cx + cellW / 2, cy + cellH / 2 + 1, 12, '#4a3b1e', isCurrent ? '800' : '600', 'center');
    }
  });
  const star = cropById(season.star);
  text(ctx, `⭐ ${season.name} star crop: ${star.name} sells 2× ($${star.sellPrice * 2})`, SIDE_X + 14, y + 148, 13, '#8a5a00', '700');
  void time;

  y += 180;
  // ---- Season goal ----
  ctx.fillStyle = 'rgba(255, 252, 240, 0.94)';
  rr(ctx, SIDE_X, y, SIDE_W, 56, 12);
  ctx.fill();
  const goalPct = Math.min(1, game.earnedThisSeason / season.goal);
  text(ctx, `${season.name} goal: earn $${game.earnedThisSeason} / $${season.goal}`, SIDE_X + 14, y + 12, 13, '#4a3b1e', '700');
  const fc = forecastFrom(game.day, 2);
  text(ctx, `Forecast: tomorrow ${fc[0]} · day after ${fc[1]}`, SIDE_X + 14, y + 29, 11, '#8a7a55', '600');
  ctx.fillStyle = '#e8e0c0';
  rr(ctx, SIDE_X + 14, y + 42, SIDE_W - 28, 8, 4);
  ctx.fill();
  ctx.fillStyle = goalPct >= 1 ? '#43a047' : '#ffb300';
  if (goalPct > 0) {
    rr(ctx, SIDE_X + 14, y + 42, Math.max(8, (SIDE_W - 28) * goalPct), 8, 4);
    ctx.fill();
  }

  y += 64;
  // ---- Seed & harvest inventory ----
  ctx.fillStyle = 'rgba(255, 252, 240, 0.94)';
  rr(ctx, SIDE_X, y, SIDE_W, 318, 12);
  ctx.fill();
  ctx.strokeStyle = '#d8cfae';
  ctx.lineWidth = 1.5;
  rr(ctx, SIDE_X, y, SIDE_W, 318, 12);
  ctx.stroke();
  text(ctx, '🌱 SEED INVENTORY — click a seed, then a bed', SIDE_X + 14, y + 18, 14, '#4a3b1e', '800');
  const cardW = (SIDE_W - 28 - 8) / 2;
  const cardH = 52;
  CROPS.forEach((crop, i) => {
    const cx = SIDE_X + 14 + (i % 2) * (cardW + 8);
    const cy = y + 34 + Math.floor(i / 2) * (cardH + 6);
    const owned = game.seeds[crop.id] ?? 0;
    const selected = ui.selectedSeed === crop.id;
    const isStar = season.star === crop.id;
    ctx.fillStyle = selected ? '#fff3c4' : '#ffffff';
    rr(ctx, cx, cy, cardW, cardH, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#e6a800' : '#d8cfae';
    ctx.lineWidth = selected ? 2.5 : 1;
    rr(ctx, cx, cy, cardW, cardH, 8);
    ctx.stroke();
    drawFruit(ctx, crop, cx + 20, cy + cardH / 2, false, 0);
    text(ctx, `${crop.name}${isStar ? ' ⭐' : ''}`, cx + 38, cy + 13, 13, '#3a2f1a', '700');
    text(ctx, `${crop.days}d · $${crop.sellPrice}${isStar ? ' x2' : ''}`, cx + 38, cy + 30, 11, '#8a7a55', '600');
    text(ctx, owned > 0 ? `x${owned}` : 'BUY', cx + cardW - 10, cy + 14, 13, owned > 0 ? '#2e7d32' : '#b3261e', '800', 'right');
    text(ctx, `seed $${crop.seedPrice}`, cx + cardW - 10, cy + 31, 10, '#b0a080', '600', 'right');
  });
  const hy = y + 34 + 4 * (cardH + 6) + 4;
  text(ctx, '🧺 HARVEST BASKET', SIDE_X + 14, hy + 4, 14, '#4a3b1e', '800');
  const entries = Object.entries(game.harvest);
  if (entries.length === 0) {
    text(ctx, 'Nothing harvested yet — ripe crops sell when you pick them.', SIDE_X + 14, hy + 24, 12, '#8a7a55', '600');
  } else {
    let hx = SIDE_X + 14;
    for (const [id, n] of entries) {
      const crop = cropById(id);
      drawFruit(ctx, crop, hx + 10, hy + 24, false, 0);
      text(ctx, `x${n}`, hx + 22, hy + 24, 12, '#3a2f1a', '700');
      hx += 62;
    }
    text(ctx, `Season harvest: ${game.harvestedThisSeason} crops · $${game.earnedThisSeason} earned`, SIDE_X + 14, hy + 44, 12, '#5a7d3a', '600');
  }
}

function drawToolbar(ctx, game, ui) {
  const y = 648;
  ctx.fillStyle = 'rgba(46, 74, 32, 0.92)';
  ctx.fillRect(0, y, VIEW_W, VIEW_H - y);
  const tools = ['plant', 'water', 'harvest', 'compost'];
  let x = 24;
  for (const t of tools) {
    const active = ui.tool === t;
    ctx.fillStyle = active ? '#ffd94d' : 'rgba(255,255,255,0.14)';
    rr(ctx, x, y + 10, 132, 44, 10);
    ctx.fill();
    text(ctx, `${TOOL_LABEL[t]}  [${TOOL_KEY[t]}]`, x + 16, y + 33, 15, active ? '#3a2f1a' : '#ffffff', '700');
    x += 142;
  }
  const seed = cropById(ui.selectedSeed);
  text(ctx, `Seed in hand: ${seed.name} (x${game.seeds[seed.id] ?? 0})`, x + 8, y + 33, 15, '#ffe9a8', '700');
  // End Day button
  const bx = VIEW_W - 220;
  ctx.fillStyle = '#ff8f00';
  rr(ctx, bx, y + 10, 196, 44, 10);
  ctx.fill();
  text(ctx, '🌙 END DAY  [Space]', bx + 98, y + 33, 16, '#ffffff', '800', 'center');
}

function drawLog(ctx, game) {
  const msg = game.log[0] ?? 'Welcome to Sunnypatch! Plant a seed, water it, harvest it, earn coins.';
  text(ctx, msg, 24, 640, 14, '#4a3b1e', '600');
}

function drawTitleOverlay(ctx, game, season, time) {
  ctx.fillStyle = 'rgba(30, 48, 20, 0.45)';
  ctx.fillRect(0, 64, VIEW_W, 190);
  text(ctx, 'SUNNYPATCH GARDEN', VIEW_W / 2, 130, 52, '#ffe9a8', '800', 'center');
  text(ctx, 'Grow it. Water it. Sell it. Beat the season.', VIEW_W / 2, 172, 20, '#ffffff', '600', 'center');
  const bob = Math.sin(time / 400) * 4;
  ctx.fillStyle = '#ffd94d';
  rr(ctx, VIEW_W / 2 - 150, 196 + bob, 300, 42, 21);
  ctx.fill();
  text(ctx, '▶  CLICK TO START PLANTING', VIEW_W / 2, 218 + bob, 17, '#3a2f1a', '800', 'center');
  void game;
  void season;
}

function drawSeasonPanel(ctx, game, panel, time) {
  ctx.fillStyle = 'rgba(20, 32, 14, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const w = 560;
  const h = 300;
  const x = (VIEW_W - w) / 2;
  const y = (VIEW_H - h) / 2;
  ctx.fillStyle = '#fffdf2';
  rr(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = '#d8cfae';
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 16);
  ctx.stroke();
  text(ctx, panel.title, x + w / 2, y + 40, 28, '#3a5a1e', '800', 'center');
  text(ctx, panel.lines[0], x + w / 2, y + 92, 17, '#4a3b1e', '600', 'center');
  text(ctx, panel.lines[1], x + w / 2, y + 122, 17, '#4a3b1e', '600', 'center');
  text(ctx, panel.lines[2], x + w / 2, y + 152, 17, '#8a5a00', '700', 'center');
  const bob = Math.sin(time / 400) * 3;
  ctx.fillStyle = '#43a047';
  rr(ctx, x + w / 2 - 130, y + 196 + bob, 260, 44, 22);
  ctx.fill();
  text(ctx, '▶  KEEP GARDENING', x + w / 2, y + 218 + bob, 16, '#ffffff', '800', 'center');
  void game;
}

/** Hit-testing for the sidebar seed cards, toolbar and top bar. */
export function seedCardRect(index) {
  const panelY = GARDEN_Y + 180 + 64;
  const cardW = (SIDE_W - 28 - 8) / 2;
  const cardH = 52;
  return {
    x: SIDE_X + 14 + (index % 2) * (cardW + 8),
    y: panelY + 34 + Math.floor(index / 2) * (cardH + 6),
    w: cardW,
    h: cardH,
  };
}

export function endDayRect() {
  return { x: VIEW_W - 220, y: 648 + 10, w: 196, h: 44 };
}

export function toolRect(index) {
  return { x: 24 + index * 142, y: 648 + 10, w: 132, h: 44 };
}

export function muteRect() {
  return { x: 1100, y: 8, w: 156, h: 48 };
}

export function inside(r, x, y) {
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}
