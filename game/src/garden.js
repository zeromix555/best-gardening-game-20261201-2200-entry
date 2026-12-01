// garden.js — the garden itself: beds, plots, soil and the day cycle.
//
// Water and soil carry between days: a plot's moisture only falls when its
// crop drinks, fertility only falls when you harvest, and rain waters the
// whole garden for free. A thirsty crop stalls; a dry bed grows nothing.

import { cropById, isReady } from './crops.js';
import { rollWeather, seasonAt, starCropIdAt, makeRng } from './seasons.js';

export const BEDS = 4;
export const PLOTS_PER_BED = 6;
export const PLOT_COUNT = BEDS * PLOTS_PER_BED;

export const MOISTURE_MAX = 100;
export const WATER_PER_CAN = 45;
export const DRINK_PER_DAY = 25;
export const FERTILITY_MAX = 100;
export const FERTILITY_PER_HARVEST = 25;
export const COMPOST_COST = 3;
export const COMPOST_RESTORE = 60;

export function newPlot() {
  return {
    cropId: null,
    grown: 0,
    moisture: 55,
    fertility: 80,
    justWatered: 0,
    justPlanted: 0,
    justHarvested: 0,
  };
}

export function newGarden() {
  return {
    day: 1,
    coins: 40,
    weather: 'sunny',
    plots: Array.from({ length: PLOT_COUNT }, () => newPlot()),
    seeds: { radish: 4, lettuce: 3, sunflower: 2, tomato: 2, corn: 1, pumpkin: 1, frostberry: 1, carrot: 2 },
    harvest: {},
    earnedThisSeason: 0,
    harvestedThisSeason: 0,
    seasonBest: 0,
    log: [],
    muted: false,
  };
}

export function plotAt(garden, bed, slot) {
  return garden.plots[bed * PLOTS_PER_BED + slot];
}

export function seasonOf(garden) {
  return seasonAt(garden.day);
}

export function log(garden, text) {
  garden.log.unshift(text);
  if (garden.log.length > 5) garden.log.length = 5;
}

export function canPlant(garden, plot, cropId) {
  if (plot.cropId) return { ok: false, why: 'Plot is already planted' };
  if ((garden.seeds[cropId] ?? 0) <= 0) return { ok: false, why: 'No seeds — buy more first' };
  return { ok: true };
}

export function plantSeed(garden, plot, cropId) {
  const check = canPlant(garden, plot, cropId);
  if (!check.ok) return check;
  garden.seeds[cropId] -= 1;
  plot.cropId = cropId;
  plot.grown = 0;
  plot.justPlanted = 1;
  log(garden, `Planted ${cropById(cropId).name}.`);
  return { ok: true };
}

export function waterPlot(garden, plot) {
  plot.moisture = Math.min(MOISTURE_MAX, plot.moisture + WATER_PER_CAN);
  plot.justWatered = 1;
  return { ok: true };
}

export function harvestPlot(garden, plot) {
  if (!plot.cropId) return { ok: false, why: 'Nothing planted here' };
  const crop = cropById(plot.cropId);
  if (!isReady(crop, plot.grown)) return { ok: false, why: `${crop.name} is not ready yet` };
  const star = starCropIdAt(garden.day) === crop.id;
  const bountiful = plot.fertility >= 70;
  let price = crop.sellPrice * (star ? 2 : 1) * (bountiful ? 2 : 1);
  price = Math.round(price);
  garden.coins += price;
  garden.earnedThisSeason += price;
  garden.harvestedThisSeason += 1;
  garden.harvest[crop.id] = (garden.harvest[crop.id] ?? 0) + 1;
  plot.fertility = Math.max(0, plot.fertility - FERTILITY_PER_HARVEST);
  plot.cropId = null;
  plot.grown = 0;
  plot.justHarvested = 1;
  const tags = [star ? 'STAR x2' : null, bountiful ? 'BOUNTIFUL x2' : null].filter(Boolean).join(' ');
  log(garden, `Harvested ${crop.name} +$${price}${tags ? ' ' + tags : ''}.`);
  return { ok: true, price, star, bountiful };
}

export function compostPlot(garden, plot) {
  if (garden.coins < COMPOST_COST) return { ok: false, why: 'Not enough coins for compost' };
  if (plot.fertility >= FERTILITY_MAX) return { ok: false, why: 'Soil is already rich' };
  garden.coins -= COMPOST_COST;
  plot.fertility = Math.min(FERTILITY_MAX, plot.fertility + COMPOST_RESTORE);
  log(garden, `Composted a bed (+${COMPOST_RESTORE} fertility).`);
  return { ok: true };
}

export function buySeeds(garden, cropId, count) {
  const crop = cropById(cropId);
  const cost = crop.seedPrice * count;
  if (garden.coins < cost) return { ok: false, why: 'Not enough coins' };
  garden.coins -= cost;
  garden.seeds[cropId] = (garden.seeds[cropId] ?? 0) + count;
  log(garden, `Bought ${count}x ${crop.name} seeds (-$${cost}).`);
  return { ok: true };
}

/** End the day: crops drink and grow, weather rolls, season may turn. */
export function endDay(garden) {
  const rng = makeRng(garden.day * 2654435761);
  const grown = [];
  const stalled = [];
  for (const plot of garden.plots) {
    plot.justWatered = 0;
    plot.justPlanted = 0;
    plot.justHarvested = 0;
    if (!plot.cropId) continue;
    const crop = cropById(plot.cropId);
    const need = DRINK_PER_DAY * crop.waterNeed;
    if (plot.moisture >= need) {
      plot.moisture = Math.max(0, plot.moisture - need);
      plot.grown += 1;
      grown.push(crop.name);
    } else {
      plot.moisture = 0;
      stalled.push(crop.name);
    }
  }
  garden.day += 1;
  const prevSeason = seasonAt(garden.day - 1);
  const season = seasonAt(garden.day);
  garden.weather = rollWeather(rng);
  if (garden.weather === 'rainy') {
    for (const plot of garden.plots) {
      plot.moisture = Math.min(MOISTURE_MAX, plot.moisture + 60);
    }
  }
  if (season.id !== prevSeason.id) {
    const met = garden.earnedThisSeason >= prevSeason.goal;
    garden.seasonBest = Math.max(garden.seasonBest, garden.earnedThisSeason);
    log(garden, `${prevSeason.name} ended: earned $${garden.earnedThisSeason} of $${prevSeason.goal} goal${met ? ' — GOAL MET!' : ''}.`);
    garden.earnedThisSeason = 0;
    garden.harvestedThisSeason = 0;
  }
  if (grown.length > 0) log(garden, `Day ${garden.day}: ${grown.length} crop${grown.length > 1 ? 's' : ''} grew.`);
  if (stalled.length > 0) log(garden, `${stalled.length} thirsty crop${stalled.length > 1 ? 's' : ''} stalled — water them!`);
  if (garden.weather === 'rainy') log(garden, 'Rain watered every bed for free.');
  return { grown: grown.length, stalled: stalled.length, seasonChanged: season.id !== prevSeason.id };
}

export function readyCount(garden) {
  let n = 0;
  for (const plot of garden.plots) {
    if (plot.cropId && isReady(cropById(plot.cropId), plot.grown)) n += 1;
  }
  return n;
}

export function plantedCount(garden) {
  return garden.plots.filter((p) => p.cropId).length;
}

export function totalHarvested(garden) {
  return Object.values(garden.harvest).reduce((a, b) => a + b, 0);
}
