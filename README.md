# BANK OR TIP — bank 500 before the scale tips — words have weight

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Ren24d/wordscale/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Ren24d/wordscale/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A word game for the [make.fun build a word game bounty](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).
Built by sniper24.

## The game

Every word you build is a weight. Vowels weigh 1, common consonants 2,
rare consonants 3-4. Place a word on the left or right pan and the brass
scale tilts; the needle shows the difference on a 0-12 scale. If the
pans differ by more than 12, the scale tips and every point you have not
banked is lost. Three tips end the run.

Bank your load for safe points, or keep loading for x2. A word
that leaves the pans within 2 of each other scores +50%. Bank 500
points in 12 rounds to win.

- 480 words (3-7 letters), written by hand from everyday vocabulary
- 12 rounds, 7 tiles per round, 3 chains, 500 to win
- Every rack is guaranteed to have an answer: one 5-letter target word
  shuffled plus 2 filler letters
- Letter weights on every tile; pan difference gauge with green, yellow,
  and red zones; cracks appear on the beam in the red zone
- Deterministic: fixed timestep 1/60, seeded RNG (mulberry32, forked
  streams); `main.ts` run twice writes identical bytes

## Scoring (the formula in the code, nothing hidden)

- Word score = weight x length x load multiplier x 1.5 if balanced
  (floored). Example, the words in screenshot 02: GEM (weight 5,
  3 letters) as the first word scores 5 x 3 = 15. BAT (weight 5,
  3 letters) as the second word, leaving the pans 5 vs 5, scores
  5 x 3 x 2 x 1.5 = 45.
- Biggest single word in real play (the cover, screenshot 01):
  ZEST +108. Seed 33997 deals rack TSZELFY (target ZESTY); FLY
  left scores 7 x 3 = 21, then ZEST right as the 2nd word scores
  9 x 4 x 2 x 1.5 = 108, pans 7 vs 9, balanced, load 129 to bank.
  The 120-point pairs on paper (VEX + ZANY / QUIZ) can never be
  dealt, so 108 is the true maximum, not just the biggest found.
- Load multiplier: 1st unbanked word x1, 2nd x2, 3rd+ x3. A 7-tile
  rack holds at most two words, so x3 is out of reach in practice:
  the HUD shows the multiplier the load actually earned (x1 or x2)
  and the game never advertises x3.
- Invalid word: -5 banked score, never below 0.
- TIP (difference over 12): the unbanked load is lost, one chain breaks.
  TIP is rare by design: only 6 of 500 racks can even reach one, and
  no single word weighs enough to TIP alone (the heaviest word that
  can ever be dealt weighs 12; ANXIETY at 14 can never be dealt), so
  the live way to lose is running out of rounds. Three TIPs still end
  the run.

## Measured tuning (tuning-matrix.mjs, 100 seeded runs per strategy)

- Efficient play (split the rack into two words when it pays, lightest
  pan): 99/100 wins, avg banked 525.
- Careless play (shortest word first, same pan, never balances): 0/100
  wins, avg banked 242.
- Short words only (3 letters): 0/100 wins, avg banked 219.

## Controls

- Type letters or click tiles: build a word (3-7 letters). Every
  letter types, including B, E, P, and R as first letters.
- Left/Right arrows or click a pan: pick the pan
- Enter or SUBMIT: place the word
- Space or BANK: bank the load
- Shift+Enter or END ROUND: bank and move to the next round
- Esc: pause and resume
- R: restart (from pause, win, or lose screens only; never during play)

## Play

Serve `game/` from any static server and open `game/index.html`, or run
`node serve.ts` and open http://localhost:8081. No network, no build
step, no external assets. The game runs offline in a desktop browser.

Screenshots are staged deterministically with
`?shot=title|gameplay|decision|win&seed=1`.

## Structure

- `game/index.html`, the page (1280x480 canvas)
- `game/src/config.js`, every tuning number and layout rect
- `game/src/rng.js`, seeded RNG with forked streams
- `game/src/words.js`, 480 words + letter weights + guaranteed deal
- `game/src/scale.js`, pan arithmetic, zones, TIP, word score
- `game/src/input.js`, keyboard and pointer input
- `game/src/main.js`, game state machine and fixed-timestep loop
- `game/src/render.js`, all Canvas 2D drawing
- `game/src/shots.js`, screenshot staging and autopilot
- `game/src/feel.js`, shake and beam settle (visual only)
- `game/src/particles.js`, bursts and floating score text
- `game/src/audio.js`, WebAudio beeps, no assets
- `game/src/palette.js`, the five-color palette
- `main.ts`, the make.fun entrypoint: copies `game/` and `screenshots/`
  to `/output` and writes `dossier.json`

## License

MIT. See LICENSE.
