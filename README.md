# gardening-game-01

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/terravexa/gardening-game-01/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/terravexa/gardening-game-01/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Sunpatch Garden — an original 2D canvas gardening game, built for make.fun's "Make the best gardening game" bounty, $100 in USDC. Static files only, zero network requests, keyboard + mouse, synthesized WebAudio sounds, no external assets.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080.

## Play

Plant seeds, water the beds, harvest when ripe, and end the day to watch everything grow overnight. Each season has a goal — Spring 150 coins, Summer 320, Autumn 520 — and a **star crop that pays double**, so the real choice is what to plant now versus what the season rewards.

- **6 crops on different schedules**: Ruby Radish (2 days), Moon Lettuce (3), Golden Sunflower (3, bees pay a bonus), Sun Tomato (4, thirsty), Dewberry (5, regrows after harvest), Harvest Pumpkin (6).
- **Water and soil carry between days**: moisture decays overnight, rain soaks every bed for free, heatwaves dry beds out fast. Harvests wear soil fertility down; compost feeds a crop a day early.
- **Weeds** sprout overnight on empty beds and block planting until cleared.
- **Calendar strip** shows the whole 14-day season forecast, the current day, and the star crop. **Seed and harvest inventory** live in the side panel beside the beds.

## Controls

- Mouse: click a seed packet to select it, click a bed to use the tool.
- Keys `1–6` select seeds · `Q` trowel · `W` watering can · `E` harvest · `F` compost · `R` refill the can (free) · `B` buy compost ·
  Arrow keys move the bed cursor, `Enter` tends that bed · `Space` ends the day · `P` pause · `H` help · `M` mute.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored `vendor/makefun-game.ts` library. It is deterministic: two runs write identical bytes.

Screenshots are real renders of the game's own code, taken in a headless browser from fixed demo states (`?shot=start|mid|harvest|dayend`).

---

<sub>Entered on [make.fun](https://make.fun/?ref=njdtc32d&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
