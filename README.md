[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/zeromix555/best-gardening-game-20261201-2200-entry/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/zeromix555/best-gardening-game-20261201-2200-entry/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

# Sunnypatch Garden

Entry for the make.fun competition
`best-gardening-game-20261201-2200` — a four-season gardening game.
Plant seeds, water the beds, harvest at the right moment and beat each
season's earnings goal. Water and soil carry between days, rain waters
free, and every season's star crop sells for double.

Bounty page: https://make.fun/bounty/best-gardening-game-20261201-2200

## The game

Four beds, 24 plots. Eight crops pay off on different schedules: quick
radishes in 2 days, slow pumpkins in 7. A crop only grows on a day its
soil is wet enough, so watering is a real decision — and rain does it
for free. Harvesting drains fertility; compost puts it back, and rich
soil doubles the payout. Each 10-day season names a star crop worth 2×.

## Controls

- Mouse — click a seed, then a bed; click the toolbar tools
- 1 / 2 / 3 / 4 — plant, water, harvest, compost
- Space — end the day
- Arrow keys + Enter — garden by keyboard
- M — mute the sound

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network request: `game/index.html` and its ES modules
are plain static files. Sounds are synthesised with the Web Audio API;
all art is drawn in code.
