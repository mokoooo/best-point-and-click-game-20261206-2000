# lantern-keepers-errand

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/mokoooo/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/mokoooo/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**The Lantern Keeper's Errand** — an original, complete point-and-click adventure that plays
offline in a desktop browser from plain static files. No build step, no network request, no
library: every scene is painted in code on one canvas, and every sound is a procedural WebAudio
tone.

## The story

Dusk is falling over the cliff, the lighthouse lamp is dark, and the ships are coming in on
the tide. Mara, the young lantern keeper, has one errand before nightfall: light the lamp.
Old Bram, the retired keeper, remembers everything she does and talks her through it — if she
asks.

## How to play

Click what glows. Find the brass key hidden in the garden, open the lighthouse door, take the
oil flask from the shelf inside, oil the garden lantern, and strike a match to light it.
The inventory strip at the bottom holds what Mara carries; click an item to hold it, then
click where it belongs. `M` toggles sound.

## The puzzle chain

1. **Find the key** — under the flower pot in the garden.
2. **Open the lighthouse** — the brass key opens the door; inside, the oil flask waits on the shelf.
3. **Oil the lantern** — use the flask on the garden lantern.
4. **Light it** — the matches are on the cottage sill; strike one on the oiled lantern and the
   light sweeps out over the sea.

Bram's dialogue changes after every step, and the ending screen shows the lit lighthouse with
its beam turning over the water. Click anywhere on the ending to play again.

## Run it

```sh
node serve.ts   # serves game/ on http://localhost:8080
```

Screenshots are deterministic: `?shot=start|play|end&seed=1` stages each scene (see `shots.json`).

## Layout

- `game/index.html` — the page; `game/src/` — one file per job: `config.js` (tuning),
  `state.js` (game state), `world.js` (scenes, hotspots, rules), `render.js` (all painting),
  `input.js` (pointer), `dialogue.js` (every spoken line), `audio.js` (procedural sound),
  `shots.js` (screenshot scenes), `main.js` (boot and loop).
- `main.ts` — the make.fun entrypoint: copies `game/` and `screenshots/` to `/output` and
  writes `/output/dossier.json`.
- `screenshots/` — real renders of the game's own code in a browser.

---

<sub>Entered on [make.fun](https://make.fun/?ref=4dg0frxj&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
