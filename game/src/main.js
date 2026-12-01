// main.js — bootstrap, input and the game loop.
//
// Mouse does the gardening, keyboard does the shortcuts: 1-4 pick a tool,
// Space ends the day, arrows move the plot cursor, Enter uses the tool,
// M mutes. The game runs from static files with no network request.

import { CROPS, cropById } from './crops.js';
import {
  newGarden,
  plotAt,
  plantSeed,
  waterPlot,
  harvestPlot,
  compostPlot,
  buySeeds,
  endDay,
  log,
} from './garden.js';
import { seasonAt } from './seasons.js';
import {
  drawGame,
  plotRect,
  plotAtPoint,
  seedCardRect,
  endDayRect,
  toolRect,
  muteRect,
  inside,
  VIEW_W,
  VIEW_H,
} from './render.js';
import { sfx } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const game = newGarden();
const ui = {
  tool: 'water',
  selectedSeed: 'radish',
  mouse: null,
  mouseInGarden: false,
  hoverPlot: null,
  titleVisible: true,
  seasonPanel: null,
  kbCursor: { bed: 0, slot: 0 },
  kbActive: false,
};

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) applyShot(game, ui, shot);

function playSound(fn) {
  if (!game.muted) fn();
}

function applyTool(bed, slot) {
  const plot = plotAt(game, bed, slot);
  if (ui.tool === 'plant') {
    const res = plantSeed(game, plot, ui.selectedSeed);
    if (res.ok) playSound(() => sfx.plant());
    else {
      log(game, res.why);
      playSound(() => sfx.error());
    }
    return;
  }
  if (ui.tool === 'water') {
    waterPlot(game, plot);
    log(game, 'Watered a bed. Moisture carries to tomorrow.');
    playSound(() => sfx.water());
    return;
  }
  if (ui.tool === 'harvest') {
    const res = harvestPlot(game, plot);
    if (res.ok) {
      playSound(() => sfx.harvest());
      playSound(() => sfx.coin());
    } else {
      log(game, res.why);
      playSound(() => sfx.error());
    }
    return;
  }
  if (ui.tool === 'compost') {
    const res = compostPlot(game, plot);
    if (res.ok) playSound(() => sfx.plant());
    else {
      log(game, res.why);
      playSound(() => sfx.error());
    }
  }
}

function doEndDay() {
  const before = seasonAt(game.day);
  const res = endDay(game);
  playSound(() => (res.seasonChanged ? sfx.season() : sfx.day()));
  if (res.seasonChanged) {
    const after = seasonAt(game.day);
    const star = cropById(after.star);
    ui.seasonPanel = {
      title: `☀️ ${after.name} has arrived!`,
      lines: [
        `${before.name} ended: you earned $${game.seasonBest} this season.`,
        `${game.harvestedThisSeason} crops harvested last season.`,
        `${after.name} star crop: ${star.name} sells 2× ($${star.sellPrice * 2}). Plant it now!`,
      ],
    };
  }
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

canvas.addEventListener('mousemove', (event) => {
  const p = canvasPoint(event);
  ui.mouse = p;
  ui.hoverPlot = plotAtPoint(p.x, p.y);
  ui.mouseInGarden = ui.hoverPlot !== null;
});

canvas.addEventListener('click', (event) => {
  const p = canvasPoint(event);
  if (ui.titleVisible) {
    ui.titleVisible = false;
    playSound(() => sfx.day());
    return;
  }
  if (ui.seasonPanel) {
    ui.seasonPanel = null;
    return;
  }
  if (inside(muteRect(), p.x, p.y)) {
    game.muted = !game.muted;
    return;
  }
  if (inside(endDayRect(), p.x, p.y)) {
    doEndDay();
    return;
  }
  for (let i = 0; i < 4; i++) {
    if (inside(toolRect(i), p.x, p.y)) {
      ui.tool = ['plant', 'water', 'harvest', 'compost'][i];
      playSound(() => sfx.plant());
      return;
    }
  }
  for (let i = 0; i < CROPS.length; i++) {
    if (inside(seedCardRect(i), p.x, p.y)) {
      const crop = CROPS[i];
      const owned = game.seeds[crop.id] ?? 0;
      if (owned > 0) {
        ui.selectedSeed = crop.id;
        ui.tool = 'plant';
        playSound(() => sfx.plant());
      } else {
        const res = buySeeds(game, crop.id, 1);
        if (res.ok) {
          ui.selectedSeed = crop.id;
          ui.tool = 'plant';
          playSound(() => sfx.coin());
        } else {
          log(game, res.why);
          playSound(() => sfx.error());
        }
      }
      return;
    }
  }
  const hit = plotAtPoint(p.x, p.y);
  if (hit) {
    ui.kbCursor = hit;
    ui.kbActive = false;
    applyTool(hit.bed, hit.slot);
  }
});

window.addEventListener('keydown', (event) => {
  if (event.key === ' ') {
    event.preventDefault();
    if (ui.titleVisible) ui.titleVisible = false;
    else if (ui.seasonPanel) ui.seasonPanel = null;
    else doEndDay();
    return;
  }
  if (event.key === 'Enter') {
    if (ui.titleVisible) ui.titleVisible = false;
    else if (ui.seasonPanel) ui.seasonPanel = null;
    else if (ui.kbActive) applyTool(ui.kbCursor.bed, ui.kbCursor.slot);
    return;
  }
  if (event.key === 'm' || event.key === 'M') {
    game.muted = !game.muted;
    return;
  }
  if (event.key === '1') ui.tool = 'plant';
  if (event.key === '2') ui.tool = 'water';
  if (event.key === '3') ui.tool = 'harvest';
  if (event.key === '4') ui.tool = 'compost';
  const arrows = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
  const move = arrows[event.key];
  if (move) {
    event.preventDefault();
    ui.kbActive = true;
    ui.kbCursor.bed = Math.max(0, Math.min(3, ui.kbCursor.bed + move[0]));
    ui.kbCursor.slot = Math.max(0, Math.min(5, ui.kbCursor.slot + move[1]));
    ui.hoverPlot = ui.kbCursor;
  }
});

function frame(time) {
  drawGame(ctx, game, ui, time);
  // Keyboard cursor outline
  if (ui.kbActive && !ui.titleVisible) {
    const r = plotRect(ui.kbCursor.bed, ui.kbCursor.slot);
    ctx.strokeStyle = '#ffd94d';
    ctx.lineWidth = 3;
    ctx.strokeRect(r.x - 3, r.y - 3, r.w + 6, r.h + 6);
  }
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

// Test hook: lets a screenshot script read the live state.
window.SUNNYPATCH = { game, ui };
