# second-look-spot
[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/akhsma/second-look-spot/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/akhsma/second-look-spot/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

# SECOND LOOK — the forger redraws the harbour nightly and signs the last canvas: 16 scenes, 149 differences, 36 forgery tricks, 4 modes, 4 endings. Catch every moved, missing and re-coloured object before the tide bell

A spot-the-difference game about trust. Every night a forger redraws one
harbour scene and changes a handful of objects in it — a boat slides, a sign
is relabelled, a cat gains a star, a shadow falls the wrong way. The left
picture is the harbour as it was; the right is the forgery. Click every
changed object, in either picture, before the tide-bell timer runs out.
Witnesses name the kinds of trick hiding in each scene, and every trick you
catch is filed in the forger's dossier.

## How to play

- **Click** a difference in either picture: a ring marks it on both sides,
  the counter drops, and your streak (and score per find) climbs.
- A **wrong click** shakes the scene, costs 5 seconds and 50 points, and
  breaks your streak.
- **H — Hint** (3 per scene): first press pulses the quarter of the picture
  hiding a difference, second press rings it exactly. Each stage costs
  75 points.
- **M — Magnifier**: a zoom lens follows your mouse over either picture.
- **J — Dossier**: the witness clue cards for this scene, plus the journal
  of all 36 tricks in their 6 families — caught ones lit, the rest still
  silhouetted. The tide bell keeps ringing while you read it.
- **P** pause, **R** restart, **Esc** campaign map. Keyboard-only play:
  arrow keys move a crosshair, **Tab** switches picture, **Enter** guesses.
- Clear a scene to unlock the next night and earn up to 3 stars (clean and
  quick earns more). Progress, stars, best scores, journal, Blitz best and
  today's Daily result save in your browser.
- Clear all 16 nights for one of **4 endings**, graded on total stars out
  of 48 — from *The Forger's Apprentice* to *Master of the Second Look*.

## Four modes

- **Campaign** — the 16 nights in order, stars and endings.
- **Blitz** — one shared 60-second clock, scene after scene, 5 differences
  each; clear one and the next forgery appears instantly. Wrong clicks cost
  3 seconds. Chase the best chain score.
- **Daily Forgery** — the calendar date picks the scene and the seed, so
  everyone who opens the game that day hunts the same forgery. One scored
  attempt a day; after that, practice runs.
- **Zen** — any scene, no timer, no penalties, endless free hints.

## What's inside

- **16 hand-placed scenes**, 451 objects in all: Harbour Dawn, Night Market,
  Lighthouse Interior, Train Station, Apple Orchard, The Bakery,
  Observatory, Toy Workshop, Fishing Boat Deck, The Library, Greenhouse,
  Winter Ice Rink, Clockmaker Shop, Festival Street, Tide Pools at Dusk
  and The Forger's Studio. Each is drawn procedurally on canvas — no image
  assets — over dense seeded set dressing (string lights, shelf clutter,
  foam, foliage, skate marks, pinned sketches) that is identical in both
  pictures, so it can never be a difference.
- **149 differences** across the campaign, ramping from 6 in the first scene
  to 14 in the last, with less time per difference as the nights deepen and
  quieter tricks (a faded colour, a flipped shadow, a renumbered clock)
  replacing loud ones (a vanished flag, an upside-down house).
- **36 forgery tricks** in 6 families (Colour, Vanish & Twin, Move & Size,
  Count & Words, Pattern & Badge, Light & Line), each a real mutation of
  one drawn object: recoloured, vanished, twinned, grown, shrunk, slid,
  lifted, mirrored, tilted, counted up or down, relabelled, renumbered,
  striped, spotted, checked, shadow flipped or erased, badges, frames,
  glow, and more. 48 drawable object kinds carry them.
- Every run re-forges the scene from a seed, so replays hide new differences
  in new places. Sound is synthesized with WebAudio — no audio files.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
node tests.mjs       # 322 engine tests: counts, tricks, modes, dossier, endings
```

The game is plain static files (`game/index.html` plus ES modules), works
offline, and makes no network requests. `main.ts` is the make.fun entry
program: it copies `game/` and `screenshots/` to the output directory and
writes the dossier the judge reads.
