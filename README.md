[![make.fun bounty](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/TUHIN729/escape-room-meridian-01/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/TUHIN729/escape-room-meridian-01/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

# ⚓ The Salt Meridian

A tide-observatory escape room. You wake locked in the chart room at dawn,
the tide coming back, and the door held by **three locks**: an iron keyhole,
a four-digit keypad, and a meridian clock-bolt that wakes at one honest hour.

The clue is hidden in plain sight — the tide chart pinned to the wall.
Everything else chains from it: search the oilskin coat, pick the desk
drawer, open the cabinet, read the small print through a lens, oil and turn
the pump-alcove valve, drain the grate, set the strongbox symbol dials in
the torn chart's order, then face the door. The final lock rewards
understanding, not brute force: the same low-water hour, twice, in two forms.

## Play

Static files, no build step, no network. Serve `game/` with any static
server, or from this repo:

```sh
node serve.ts        # http://localhost:8080
```

Mouse + keyboard (R room · A alcove · D door · C chart · 0–9 keypad ·
H hint · Esc back). Timer, score, inventory, a keeper's journal of clues,
synthesised sound, and a hint that only wakes once the room has stalled.

## Layout

- `game/index.html` — page shell
- `game/src/puzzles.js` — pure puzzle logic (the whole chain, DOM-free)
- `game/src/state.js` — live state + stall clock
- `game/src/render.js` — SVG scenes: chart room, pump alcove, door, chart
- `game/src/ui.js` — hotspots, inventory, journal, controls, title/escape cards
- `game/src/audio.js` — synthesised WebAudio sounds, no files
- `game/src/shots.js` — deterministic `?shot=` screenshot scenes
- `game/src/main.js` — boot
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to the
  output directory and writes `dossier.json` via `vendor/makefun-game.ts`
- `screenshots/` — four real renders of the game (see `shots.json`)

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed — see `LICENSE`.
