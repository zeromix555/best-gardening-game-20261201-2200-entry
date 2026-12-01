// seasons.js — the season calendar, weather and season rewards.
//
// A year is 40 days: 10 days per season. Every season has a star crop that
// sells for double, and the calendar on screen always shows where the year
// is, what the weather will do next, and which crop the season rewards.

export const SEASONS = [
  { id: 'spring', name: 'Spring', days: 10, sky: ['#bfe8ff', '#e8f7d9'], tint: '#7ec850', star: 'radish', goal: 120 },
  { id: 'summer', name: 'Summer', days: 10, sky: ['#8fd4ff', '#fff3b0'], tint: '#f2b705', star: 'sunflower', goal: 200 },
  { id: 'autumn', name: 'Autumn', days: 10, sky: ['#ffd9a0', '#ffe9c9'], tint: '#e07b39', star: 'pumpkin', goal: 280 },
  { id: 'winter', name: 'Winter', days: 10, sky: ['#cfe0f4', '#eef4fb'], tint: '#7aa7ff', star: 'frostberry', goal: 360 },
];

export const DAYS_PER_SEASON = 10;
export const SEASONS_PER_YEAR = 4;

export function seasonAt(day) {
  const index = Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS_PER_YEAR;
  return SEASONS[index];
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function seasonIndexAt(day) {
  return Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS_PER_YEAR;
}

/** Star crop of the season that holds `day` sells for double. */
export function starCropIdAt(day) {
  return seasonAt(day).star;
}

/** Weather roll for a day: sunny, rainy (waters every bed) or cloudy. */
export function rollWeather(rng) {
  const r = rng();
  if (r < 0.22) return 'rainy';
  if (r < 0.34) return 'cloudy';
  return 'sunny';
}

export const WEATHER_LABEL = {
  sunny: 'Sunny',
  rainy: 'Rainy — beds watered free',
  cloudy: 'Cloudy',
};

/** Tiny deterministic RNG (mulberry32) so demo screenshots are stable. */
export function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Forecast for the next `n` days from a day number, deterministic. */
export function forecastFrom(day, n) {
  const out = [];
  for (let i = 1; i <= n; i++) {
    out.push(rollWeather(makeRng(day * 7919 + i * 104729)));
  }
  return out;
}
