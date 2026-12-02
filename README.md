# 🌱 Rooftop Harvest

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/akuraposo/gardening-rooftop-harvest-20261201/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/akuraposo/gardening-rooftop-harvest-20261201/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A city rooftop gardening game for the [make.fun best gardening game bounty](https://make.fun/bounty/best-gardening-game-20261201-2200). Grow produce in planter beds on a city rooftop, water it through sun, rain and heatwaves, shoo away sparrows, and fill customer orders before their deadlines — quick lettuce for fast coins, slow pumpkin for the big payout.

## How to play

- **Plant:** pick a seed in the toolbelt (or keys 2–6), click an empty bed.
- **Water:** select the watering can (key 1) and click a planted bed. Wet soil grows; dry soil wilts. Rain waters for free, heatwaves dry beds fast.
- **Harvest:** select the basket (key H) and click a ripe bed, then deliver orders from the customer panel or sell the crate at the street market.
- **Win the week:** 7 days of Spring. Deliver as many orders as you can before their calendar deadlines. Press Space (or 🌙 End Day) to end a day.

## Features

- 5 crops (tomato, lettuce, carrot, chili, pumpkin) with different costs, ripening times and sale values, each drawn at 5 growth stages — seed, sprout, young, flowering, ripe.
- Season calendar with order deadlines, live weather (sunny / cloudy / rain / heatwave), soil moisture that carries between days.
- Customer orders with deadlines and coin rewards, a seed shop, a harvest crate, and a sparrow pest to shoo away.
- Mia the gardener, watering can in hand; all art drawn in code and all sounds synthesized with WebAudio — no image or audio files, no network requests.

## Run it

```sh
node serve.ts        # serves game/ at http://localhost:8080
```

Open `game/index.html` in desktop Chrome. Screenshots: `?shot=start`, `?shot=play`, `?shot=over` load deterministic states.

## Structure

- `game/index.html` — page shell (canvas only, no external assets)
- `game/src/1-model.js` — state, crops, calendar layout, orders data
- `game/src/2-crops.js` — planting, watering, growth, weather, birds, day advance
- `game/src/3-orders.js` — order delivery, seed shop, selling the harvest
- `game/src/4-render.js` — all canvas drawing (sky, skyline, beds, plants, gardener, HUD)
- `game/src/5-audio.js` — WebAudio synth sounds
- `game/src/6-input.js` — mouse + keyboard, hit-testing
- `game/src/7-main.js` — game loop and wiring
- `game/src/8-shots.js` — deterministic screenshot states
- `main.ts` — make.fun hand-in program (copies `game/` + `screenshots/`, writes `dossier.json`)

## License

MIT — see [LICENSE](LICENSE).
