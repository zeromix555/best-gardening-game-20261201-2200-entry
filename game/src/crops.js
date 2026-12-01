// crops.js — every crop Sunnypatch grows: its schedule, price, season and look.
//
// A crop pays off on its own schedule: quick radishes for cash now, slow
// pumpkins for a big late payout. Each season names one star crop that sells
// for double, so the choice is always "plant now" versus "save the bed for
// what the season rewards".

export const CROPS = [
  {
    id: 'radish',
    name: 'Radish',
    days: 2,
    seedPrice: 4,
    sellPrice: 11,
    waterNeed: 1,
    season: 'spring',
    blurb: 'Fast cash. Ready in 2 days.',
    leaf: '#3fae5a',
    stem: '#2e8b47',
    fruit: '#e2496b',
    fruitShape: 'round',
  },
  {
    id: 'lettuce',
    name: 'Lettuce',
    days: 2,
    seedPrice: 5,
    sellPrice: 13,
    waterNeed: 1,
    season: 'spring',
    blurb: 'Crisp heads, quick turn.',
    leaf: '#7ac74f',
    stem: '#5da53a',
    fruit: '#a8e063',
    fruitShape: 'head',
  },
  {
    id: 'sunflower',
    name: 'Sunflower',
    days: 3,
    seedPrice: 8,
    sellPrice: 24,
    waterNeed: 1,
    season: 'summer',
    blurb: 'Tall, bright, summer star.',
    leaf: '#4c9a4c',
    stem: '#3d7a37',
    fruit: '#f7c948',
    fruitShape: 'flower',
  },
  {
    id: 'tomato',
    name: 'Tomato',
    days: 4,
    seedPrice: 10,
    sellPrice: 32,
    waterNeed: 2,
    season: 'summer',
    blurb: 'Thirsty vines, heavy fruit.',
    leaf: '#3e8e41',
    stem: '#2f7031',
    fruit: '#e23b2e',
    fruitShape: 'round',
  },
  {
    id: 'corn',
    name: 'Corn',
    days: 5,
    seedPrice: 12,
    sellPrice: 40,
    waterNeed: 2,
    season: 'autumn',
    blurb: 'Tall stalks, golden ears.',
    leaf: '#5da244',
    stem: '#4a7d33',
    fruit: '#f2c14e',
    fruitShape: 'ear',
  },
  {
    id: 'pumpkin',
    name: 'Pumpkin',
    days: 7,
    seedPrice: 15,
    sellPrice: 58,
    waterNeed: 2,
    season: 'autumn',
    blurb: 'Slow giant. The big payout.',
    leaf: '#4a8f3c',
    stem: '#356b2a',
    fruit: '#ef7d1a',
    fruitShape: 'pumpkin',
  },
  {
    id: 'frostberry',
    name: 'Frostberry',
    days: 6,
    seedPrice: 14,
    sellPrice: 52,
    waterNeed: 1,
    season: 'winter',
    blurb: 'Winter star. Blue and sweet.',
    leaf: '#5b8fb9',
    stem: '#3f6d8e',
    fruit: '#7aa7ff',
    fruitShape: 'berry',
  },
  {
    id: 'carrot',
    name: 'Carrot',
    days: 3,
    seedPrice: 6,
    sellPrice: 18,
    waterNeed: 1,
    season: 'winter',
    blurb: 'Sweet roots under the snow.',
    leaf: '#4c9a4c',
    stem: '#3d7a37',
    fruit: '#f07f13',
    fruitShape: 'root',
  },
];

export function cropById(id) {
  return CROPS.find((c) => c.id === id);
}

/** Growth stage 0..3 from days grown vs days to mature. */
export function growthStage(crop, grownDays) {
  if (grownDays <= 0) return 0;
  const p = grownDays / crop.days;
  if (p < 0.34) return 1;
  if (p < 0.67) return 2;
  return 3;
}

export function isReady(crop, grownDays) {
  return grownDays >= crop.days;
}

export const STAGE_NAMES = ['Seed', 'Sprout', 'Growing', 'Mature'];
