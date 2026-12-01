// shots.js — deterministic demo gardens for screenshots.
//
// `?shot=start|play|harvest|season` builds a fixed garden state so the
// screenshots show the game at its best: mixed growth stages, a watering
// can in hand, stocked seed and harvest inventories, and the season
// calendar. Every shot is still the game's own code rendering its own
// state — nothing is drawn specially for the camera.

import { cropById } from './crops.js';
import { plotAt } from './garden.js';

function setPlot(garden, bed, slot, cropId, grown, moisture, fertility) {
  const plot = plotAt(garden, bed, slot);
  plot.cropId = cropId;
  plot.grown = grown;
  plot.moisture = moisture;
  plot.fertility = fertility;
}

export function applyShot(garden, ui, shot) {
  if (shot === 'start') {
    // Day 1, Spring: a few fresh sprouts, watering can already in hand.
    setPlot(garden, 0, 0, 'radish', 0, 70, 80);
    setPlot(garden, 0, 1, 'radish', 1, 65, 80);
    setPlot(garden, 0, 2, 'lettuce', 1, 65, 80);
    setPlot(garden, 1, 0, 'sunflower', 0, 70, 80);
    setPlot(garden, 1, 3, 'tomato', 1, 60, 80);
    ui.tool = 'water';
    ui.selectedSeed = 'radish';
    ui.titleVisible = true;
    return;
  }
  if (shot === 'play') {
    // Day 6, Spring: every growth stage on show, one bed ready to pick.
    garden.day = 6;
    garden.coins = 86;
    garden.earnedThisSeason = 74;
    garden.harvestedThisSeason = 5;
    garden.harvest = { radish: 3, lettuce: 2 };
    garden.weather = 'sunny';
    setPlot(garden, 0, 0, 'radish', 2, 80, 85);
    setPlot(garden, 0, 1, 'radish', 1, 45, 80);
    setPlot(garden, 0, 2, 'lettuce', 2, 70, 80);
    setPlot(garden, 0, 3, 'lettuce', 0, 55, 80);
    setPlot(garden, 0, 4, 'sunflower', 2, 60, 75);
    setPlot(garden, 0, 5, 'sunflower', 3, 50, 75);
    setPlot(garden, 1, 0, 'tomato', 2, 40, 70);
    setPlot(garden, 1, 1, 'tomato', 3, 65, 70);
    setPlot(garden, 1, 2, 'tomato', 4, 90, 70);
    setPlot(garden, 1, 3, 'corn', 2, 55, 65);
    setPlot(garden, 1, 4, 'corn', 1, 30, 65);
    setPlot(garden, 1, 5, 'pumpkin', 2, 75, 60);
    setPlot(garden, 2, 0, 'pumpkin', 3, 45, 60);
    setPlot(garden, 2, 1, 'carrot', 3, 85, 80);
    setPlot(garden, 2, 2, 'carrot', 1, 50, 80);
    setPlot(garden, 2, 3, 'frostberry', 2, 60, 70);
    setPlot(garden, 3, 0, 'radish', 2, 95, 90);
    setPlot(garden, 3, 1, 'lettuce', 2, 20, 55);
    garden.seeds = { radish: 6, lettuce: 4, sunflower: 3, tomato: 2, corn: 2, pumpkin: 1, frostberry: 1, carrot: 3 };
    ui.tool = 'water';
    ui.selectedSeed = 'tomato';
    ui.titleVisible = false;
    return;
  }
  if (shot === 'harvest') {
    // Day 9, Spring: a full bed of ripe crops, basket full, coins up.
    garden.day = 9;
    garden.coins = 214;
    garden.earnedThisSeason = 168;
    garden.harvestedThisSeason = 12;
    garden.harvest = { radish: 4, lettuce: 3, sunflower: 2, tomato: 2, carrot: 1 };
    garden.weather = 'sunny';
    setPlot(garden, 0, 0, 'radish', 2, 85, 90);
    setPlot(garden, 0, 1, 'radish', 2, 85, 90);
    setPlot(garden, 0, 2, 'lettuce', 2, 80, 85);
    setPlot(garden, 0, 3, 'lettuce', 2, 80, 85);
    setPlot(garden, 0, 4, 'sunflower', 3, 75, 80);
    setPlot(garden, 0, 5, 'sunflower', 3, 75, 80);
    setPlot(garden, 1, 0, 'tomato', 4, 90, 75);
    setPlot(garden, 1, 1, 'tomato', 4, 90, 75);
    setPlot(garden, 1, 2, 'corn', 4, 60, 70);
    setPlot(garden, 1, 3, 'pumpkin', 5, 70, 65);
    setPlot(garden, 1, 4, 'carrot', 3, 80, 80);
    setPlot(garden, 1, 5, 'frostberry', 4, 65, 70);
    setPlot(garden, 2, 0, 'radish', 1, 55, 80);
    setPlot(garden, 2, 1, 'lettuce', 1, 55, 80);
    setPlot(garden, 2, 2, 'sunflower', 1, 60, 75);
    setPlot(garden, 2, 3, 'tomato', 2, 50, 70);
    setPlot(garden, 3, 0, 'corn', 3, 45, 65);
    setPlot(garden, 3, 1, 'pumpkin', 4, 55, 60);
    garden.seeds = { radish: 8, lettuce: 5, sunflower: 4, tomato: 3, corn: 2, pumpkin: 2, frostberry: 2, carrot: 4 };
    ui.tool = 'harvest';
    ui.selectedSeed = 'sunflower';
    ui.titleVisible = false;
    return;
  }
  if (shot === 'season') {
    // First day of Summer: Spring's results on screen, Summer star ahead.
    garden.day = 11;
    garden.coins = 246;
    garden.earnedThisSeason = 0;
    garden.harvestedThisSeason = 0;
    garden.harvest = { radish: 5, lettuce: 4, sunflower: 2, tomato: 3, corn: 1 };
    garden.weather = 'sunny';
    garden.seasonBest = 192;
    setPlot(garden, 0, 0, 'sunflower', 1, 80, 85);
    setPlot(garden, 0, 1, 'sunflower', 2, 70, 85);
    setPlot(garden, 0, 2, 'tomato', 2, 65, 75);
    setPlot(garden, 0, 3, 'tomato', 3, 75, 75);
    setPlot(garden, 0, 4, 'corn', 1, 60, 70);
    setPlot(garden, 0, 5, 'corn', 2, 55, 70);
    setPlot(garden, 1, 0, 'pumpkin', 2, 70, 65);
    setPlot(garden, 1, 1, 'pumpkin', 3, 60, 65);
    setPlot(garden, 1, 2, 'carrot', 2, 65, 80);
    setPlot(garden, 1, 3, 'frostberry', 3, 55, 70);
    setPlot(garden, 2, 0, 'radish', 1, 70, 80);
    setPlot(garden, 2, 1, 'lettuce', 2, 70, 80);
    garden.seeds = { radish: 5, lettuce: 4, sunflower: 6, tomato: 3, corn: 3, pumpkin: 2, frostberry: 1, carrot: 3 };
    ui.tool = 'water';
    ui.selectedSeed = 'sunflower';
    ui.titleVisible = false;
    ui.seasonPanel = {
      title: '☀️ Summer has arrived!',
      lines: [
        'Spring ended: you earned $192 of the $120 goal — GOAL MET!',
        '12 crops harvested. Best season so far: $192.',
        'Summer star crop: Sunflower sells 2× ($48). Plant it now!',
      ],
    };
    return;
  }
  void cropById;
}
