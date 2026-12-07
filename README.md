# The Clockmaker's Last Key

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Arminalyun/best-point-and-click-game-20261206-2000-acct1/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Arminalyun/best-point-and-click-game-20261206-2000-acct1/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A complete point-and-click adventure in a clockmaker's shop at dusk. Help old
clockmaker Elias wind the town clock before midnight — or the bells never ring
again. Entry for [Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

## The story

Forty-two minutes to midnight. The town clock has stopped, its gears dry, its
winding crank locked in a drawer — and the brass key is somewhere in the shop.
Miso the cat knows where. Wake her, open the drawer, oil the gears, and wind
the clock one last time.

## How to play

- **Click a hotspot** to use it: the grandfather clock, the key drawer, Miso
  the cat, Elias himself, and the window.
- **Click an inventory item, then a hotspot**, to use the item there: the brass
  key opens the drawer, clock oil frees the gears, the winding crank winds
  the clock.
- **Elias remembers what you did** — his lines change after every deed, and
  the ending lists them all.
- Keys: `1` / `2` / `3` select an inventory item, `Esc` puts it away,
  `R` restarts.

## Run it

Serve `game/` with any static server and open `game/index.html` in desktop
Chrome. No network requests, no build step, no sound — just canvas and
vanilla ES modules:

```sh
cd game && python3 -m http.server 8080
```

## Screenshots

- `1-shop.jpg` — the shop at dusk: Elias, wall of clocks, grandfather clock,
  key drawer, sleeping Miso, brass key and clock oil in the inventory.
- `2-drawer.jpg` — the drawer open, winding crank inside, Elias pointing.
- `3-wind.jpg` — winding the grandfather clock, pendulum swinging, hands
  closing on twelve.
- `4-midnight.jpg` — midnight: the bells ring, the town is safe.

## Structure

- `game/src/config.js` — palette, layout, hotspot geometry.
- `game/src/world.js` — state, puzzle chain, Elias's memory (dialogue).
- `game/src/render.js` — all canvas painting: the shop, Elias, the clock.
- `game/src/input.js` — mouse + keyboard, hover tooltips, cursor feedback.
- `game/src/shots.js` — staged screenshot states (`?shot=start|drawer|wind|midnight`).
- `game/src/random.js` — seeded RNG for dust, flicker and clock hands.
- `game/src/main.js` — boot + game loop.
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to
  `/output` (skipping dotfiles) and writes `dossier.json`.
