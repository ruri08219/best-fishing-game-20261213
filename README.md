# best-fishing-game-20261213

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/ruri08219/best-fishing-game-20261213/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/ruri08219/best-fishing-game-20261213/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**Tideglow Bay — 3 Spots, 4 Times, 12 Species, Tension-Reel Fishing.** A complete
fishing game in plain Canvas 2D: hold to charge a cast, read the nibbles, press on the
bite, then fight the fish on a tension meter — hold to reel in the green, release
through surges before the red snaps your line. Three spots (Wooden Pier, Mangrove
Roots, Lantern Reef) and four times of day change which of the 12 original species
bite, a dock shop sells 3 rods and 3 baits that visibly change the cast, every catch
is counted in the creel, and the day log plus 12-species logbook show what the day
was worth. Keyboard, mouse and touch (big context button + tap chips) all play.
WebAudio-synthesized sound, no libraries, no network requests.

Play it in the browser: https://ruri08219.github.io/best-fishing-game-20261213/game/

## Run it

```sh
node serve.ts
# then open http://localhost:8080

# or write the dossier the judge reads:
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Controls: hold Space / mouse / big button to charge a cast, release to cast; press on
the "!" to set the hook; hold and release to reel against tension. 1/2/3 change spot,
T changes time of day, B opens the shop + logbook, P pauses, M mutes, R restarts the
day. A day lasts 180 seconds; fill the 12-species logbook and grow your coin purse
across days. `?seed=N` fixes the random pattern; `?shot=reel|bite|catch|spot` stages
the screenshot scenes.

Source layout: `game/src/config.js` (tuning), `species.js` (the 12 species),
`input.js` (keyboard/mouse/touch), `world.js` (day, wallet, swimming fish),
`fishing.js` (cast, bite, reel rules), `render.js` (sky, water, fish, angler),
`panels.js` (HUD, shop, logbook), `audio.js` (synth sound), `shots.js` (screenshot
staging), `main.js` (boot and loop).

---

<sub>Entered on [make.fun](https://make.fun/?ref=e2sxs7f4&utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
