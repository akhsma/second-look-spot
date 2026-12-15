# second-look-spot
[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/akhsma/second-look-spot/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/akhsma/second-look-spot/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

# SECOND LOOK — the forger redraws the harbour nightly: 12 scenes, 108 differences, 36 forgery tricks, 4 endings. Find every moved, missing and re-coloured object before the tide bell

A spot-the-difference game about trust. Every night a forger redraws one
harbour scene and changes a handful of objects in it — a boat slides, a sign
is relabelled, a cat gains a star, a shadow falls the wrong way. The left
picture is the harbour as it was; the right is the forgery. Click every
changed object, in either picture, before the tide-bell timer runs out.

## How to play

- **Click** a difference in either picture: a ring marks it on both sides,
  the counter drops, and your streak (and score per find) climbs.
- A **wrong click** shakes the scene, costs 5 seconds and 50 points, and
  breaks your streak.
- **H — Hint** (3 per scene): first press pulses the quarter of the picture
  hiding a difference, second press rings it exactly. Each stage costs
  75 points.
- **M — Magnifier**: a zoom lens follows your mouse over either picture.
- **P** pause, **R** restart, **Esc** campaign map. Keyboard-only play:
  arrow keys move a crosshair, **Tab** switches picture, **Enter** guesses.
- Clear a scene to unlock the next night and earn up to 3 stars (clean and
  quick earns more). Progress, stars and best scores save in your browser.
- Clear all 12 nights for one of **4 endings**, graded on total stars —
  from *The Forger's Apprentice* to *Master of the Second Look*.

## What's inside

- **12 hand-placed scenes**, 329 objects in all: Harbour Dawn, Night Market,
  Lighthouse Interior, Train Station, The Bakery, Observatory, Fishing Boat
  Deck, The Library, Greenhouse, Clockmaker Shop, Festival Street and Tide
  Pools at Dusk. Each is drawn procedurally on canvas — no image assets.
- **108 differences** across the campaign, ramping from 6 in the first scene
  to 12 in the last, with less time per difference as the nights deepen and
  quieter tricks (a faded colour, a flipped shadow, a renumbered clock)
  replacing loud ones (a vanished flag, an upside-down house).
- **36 forgery tricks**, each a real mutation of one drawn object: recoloured,
  vanished, twinned, grown, shrunk, slid, lifted, mirrored, tilted, counted
  up or down, relabelled, renumbered, striped, spotted, checked, shadow
  flipped or erased, badges, frames, glow, and more.
- Every run re-forges the scene from a seed, so replays hide new differences
  in new places. Sound is synthesized with WebAudio — no audio files.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
node tests.mjs       # 228 engine tests: counts, tricks, scoring, hints, endings
```

The game is plain static files (`game/index.html` plus ES modules), works
offline, and makes no network requests. `main.ts` is the make.fun entry
program: it copies `game/` and `screenshots/` to the output directory and
writes the dossier the judge reads.
