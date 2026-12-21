# The Last Lamp at Gullrock

[![Competition](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![Rank](https://make.fun/badge/best-escape-room-game-20261221-1600/Xcryptoid/best-escape-room-game-20261221-1600/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![Reward](https://make.fun/badge/best-escape-room-game-20261221-1600/Xcryptoid/best-escape-room-game-20261221-1600/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

A storm slammed the lamp-room door of the Gullrock lighthouse and locked it
three ways: a chain on a winch, a four-digit keypad, and a heavy iron lock.
You are the keeper's relief, alone with the great Fresnel lens, a stopped
clock, and a painting that is hiding something in plain sight. Beat all
three locks and get out before dawn — without letting the lamp go dark.

One room, one frame: storm window, keeper's coat, padlocked tool cabinet,
the turning lens, tide painting, stopped clock, logbook desk, dial safe,
keypad, chain winch and the three-lock iron door, with an inventory bar of
everything you have found.

## How to play

Serve the game locally and open it in a desktop browser:

```sh
node serve.ts
# open http://localhost:8080
```

Or open `game/index.html` through any static file server. No network, no
build step, no dependencies — every sound is synthesised with WebAudio and
every pixel is drawn with canvas code in `game/src/`.

- **Mouse:** click anything labelled in the room to examine or use it.
  Click an inventory item to hold it, then click a lock to use it there.
- **Keyboard:** `1`–`4` select inventory items, `H` for a hint, `R` to
  restart, `Tab` + `Enter` to cycle and activate hotspots, digits type on
  the keypad, arrow keys turn the dial-safe wheels, `Esc` closes close-ups.

## The locks and their clues

1. **The chain** — the winch beside the door is missing its crank. The
   keeper's coat and the padlocked cabinet are worth searching.
2. **The keypad** — four digits, hidden in plain sight. Count what the
   tide painting shows, left to right.
3. **The iron lock** — its key sleeps in the three-wheel dial safe. The
   keeper trusted one moment in time: the minute the storm hit.

A torn log page under the rug points at both clues, the logbook spells the
method out, and the hint button always knows the next step. A timer, move
counter and lock tally track your escape; the win screen grades the night.

## Source layout

- `game/src/config.js` — title, codes, items, hotspots, hints, palette
- `game/src/state.js` — inventory, flags, message log, timer helpers
- `game/src/puzzles.js` — what every hotspot, item and lock does
- `game/src/room-art.js` — the lamp room, drawn in layered canvas shapes
- `game/src/overlays.js` — keypad, dial safe, painting, logbook, escape
- `game/src/inventory.js` — inventory slots, item icons, message log
- `game/src/input.js` — mouse and keyboard controls
- `game/src/render.js` — title bar, lock tally, frame composition
- `game/src/audio.js` — synthesised clicks, clunks and chimes
- `game/src/shots.js` — deterministic `?shot=` scenes for screenshots
- `main.ts` — copies `game/` + `screenshots/` out and writes the dossier

## License

MIT — see [LICENSE](LICENSE).
