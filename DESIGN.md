# DESIGN.md: WORDSCALE, words have weight

## Design Read

Reading this as: a Canvas 2D word game for a pairwise AI judge reading
still screenshots, in a "brass scale on warm paper" visual language, dials
ENERGY 2 / RHYTHM 2 / MOTION 2. The title says hello once, loudly (big
WORDSCALE, a real scale with real words on it). Screens vary (title, play,
decision, win) without chaos. Motion is the beam tilting, the shake on a
bad word, and the burst on a bank: keyed moments, not endless loops.

## Identity

Parchment `#F4EAD8` is the identity: a light contact sheet among the dark
template fields. Brass `#C98A1B` is the scale and the BANK button.
Vermilion `#C0392B` is danger only (red zone, TIP WARNING, invalid word).
Teal `#0F766E` is safe only (green zone, BALANCED, banked score). Ink
`#1F2430` is every text. Five colors, no more; darker brass is a shade,
not a sixth hue. If the title were swapped, the brass scale on paper
would still read as this game and no other.

## The twist

Every word is a weight. Vowels weigh 1, common consonants 2, rare
consonants 3-4. A word placed on a pan tilts the beam; the needle shows
the difference on a 0-12 scale (green 0-4, yellow 5-8, red 9-12). Over
12, the scale tips and every unbanked point is lost. Bank for safe
points, or keep loading for x2: a 7-tile rack holds at most two words,
so x2 is the real multiplier ceiling and the HUD never promises x3.
A word that leaves the pans within 2 scores +50%.

## Numbers (all of them live in config.js; README must match)

- 480 words (94 x3, 132 x4, 154 x5, 70 x6, 30 x7), written by hand from
  everyday vocabulary. No licensed list.
- 12 rounds, 7 tiles per round, 3 chains, 500 to win, TIP over 12.
- Word score = weight x length x load multiplier x 1.5 if balanced
  (floored). Load multiplier: 1st unbanked word x1, 2nd x2, 3rd+ x3.
  The x3 is formula-only: a 7-tile rack holds at most two words, so the
  HUD shows the multiplier the load actually earned (x1 or x2) and no
  screen ever advertises x3 (fix round, deviation 11).
- Invalid word: -5 banked score, never below 0.
- Deal: one 5-letter target word shuffled plus 2 filler letters, so
  every rack has an answer. Verified: 0 dead racks in 500 seeds
  (re-verified after the word swap, deviation 10).

## Tuning, measured (tuning-matrix.mjs, 100 seeded runs per strategy)

- Efficient (split plan: split the rack into two words when it pays,
  lightest pan): **99/100 wins**, avg banked 525, min 495, max 582.
  A naive longest-first autopilot only wins 65/100; the split plan is the
  honest efficient benchmark, and it wins in 9-12 rounds. Fresh seeds
  101-200: 99/100, avg 522.
- Careless (shortest word first, always the same pan, never balances):
  **0/100 wins**, avg banked 242.
- Short-only (3-letter words only): **0/100 wins**, avg banked 219.
  (Was 112: the old short autopilot banked on a spent rack, and BANK on
  an empty load is a no-op, so runs stalled until the step limit. The
  autopilot now ends the round on a spent rack; 219 is the honest number.
  See deviation 12.)
- Good but not optimal (QA's independent autopilot: best single word,
  balance-aware pan, bank at load >= 60, no split plan): 69/100 wins
  seeds 1-100, 77/100 seeds 101-200, avg ~506-510. Target 500 stands:
  skilled play wins 99/100, good play wins a clear majority, careless
  play loses 0/100. Lowering the target would let careless-ish play win;
  the spread is the difficulty curve, not a tuning error.

## Deviations from the design spec (all of them honest, none silent)

1. **Spec shot 02 arithmetic does not match its own weight table.**
   SCALE (8) + LIGHT (9) is 17, not 11; BRIDGE (10) against 17 is a
   difference of 7, not 1; BRIDGE as a 2nd word scores 10x6x2x1.5 = 180,
   not 75. The staged shot uses real numbers: GEM +15 left, BAT +45
   right, pans 5 vs 5, difference 0, BALANCED +50%. (QA caught the first
   version of this note: it claimed BEER/CAB, seed 11. The shot is
   really seed 7, GEM/BAT, verified live and by re-deriving
   findBalancedDeal. GEM is 5x3 = 15 as the 1st word; BAT is
   5x3x2x1.5 = 45 as the 2nd word, pans 5 vs 5.)
2. **Spec shot 02/03 word combos cannot happen in one 7-tile round.**
   SCALE + LIGHT + BRIDGE is 16 tiles; QUIZ + JAZZ is 9 tiles and the
   two words share no rack. Staged shots use reachable deals: GEM/BAT
   (seed 7) and ZEST/SEA (seed 612). ZEST on the left (9, red zone),
   SEA built from the leftover tiles: right pan makes the difference 5
   (safe), left pan makes it 13 (TIP).
3. **Load multiplier x3 is unreachable in practice.** A 7-tile rack
   holds at most two words (3+3 or 4+3), so a third unbanked word never
   exists. The formula stays exactly as specced, but the game no longer
   advertises x3 anywhere: the HUD shows the multiplier the load
   actually earned (x1 with one word, x2 with two), the BANK button
   shows no multiplier, and the help panel says "KEEP LOADING for x2"
   (fix round, deviation 11). The real multiplier ceiling is x2.
4. **JAZZ and QUIZ can almost never be dealt, but "never" was wrong.**
   Brute force over all 5-letter targets x all 2-filler combos
   (104,104): JAZZ can be dealt in 7 combinations (e.g. ZEBRA+JZ,
   0.007%), QUIZ in 59 (e.g. QUILT+AZ, 0.057%). Both stay in the list
   as valid words when they do appear. The heavy playable words added
   were ZEST, JACK, QUAY, ZANY (4 letters) and ZESTY, QUILT, ZEBRA,
   VIXEN (5 letters); which 8 words they replaced was not recorded at
   the time and cannot be reconstructed honestly. Shot 03 stages ZEST,
   a word the game can really deal.
5. **No letter is a hotkey.** The spec's key map collides with itself:
   B/E/P/R as hotkeys swallowed the first letter of 178/480 words
   (37.1%), and R restarted a run mid-play, wiping the banked score
   with no confirmation (QA live test). Resolution, by construction:
   every A-Z key always types, in play and out of it. Commands moved
   to non-letters: Space banks, Shift+Enter ends the round, Esc
   pauses/resumes, Enter submits (and confirms on title/win/lose).
   R restarts only off-play (pause, win, lose screens); the playing
   branch of stepGame ignores a restart outright, so no keystroke
   during play can wipe a run. The BANK / END ROUND buttons stay
   clickable. The how-to panel, README, and live-check all use the
   new map. The old "R never fires during play" claim was false and
   is deleted; the new guarantee is structural, not a claim.
6. **END ROUND banks the load**, exactly like BANK. The spec does not
   say what happens to an unbanked load on END ROUND; banking it is the
   only reading that does not silently destroy the player's points.
7. **Win staging uses a constant seed (1)**, not a seed search: the
   search made the browser staging exceed the capture timeout. Seed 1
   wins the efficient run with 512 in 11 rounds, 0 tips, verified in
   Node.
8. **Backspace is counted, not a flag.** Three fast presses used to
   collapse into one deletion when they landed in a single frame.
9. **Cracks moved to the beam ends.** The banner sits over the pivot,
   so pivot cracks were invisible; end cracks stay visible. Fix round:
   thickened to 3px with a wider zigzag so they still read at 25%
   thumbnail size, and the heavy-pan crack moved above the pan word
   (its lowest point clears the word's cap height) after it touched
   "ZEST" in shot 03.
10. **Word swap for common words (fix round, QA P2-6).** Three everyday
    words were missing and players typing them got "NOT A WORD -5":
    SUN, DOG, HOUSE. Added in place of the three weakest entries,
    same lengths so the per-length counts do not move: STY -> SUN
    (3 letters), ION -> DOG (3 letters), ADMIN -> HOUSE (5 letters).
    Still 480 words, 94/132/154/70/30, 0 dead racks in 500 seeds,
    deal still guaranteed. Efficient average moved 528 -> 525 with
    the swap (99/100 wins unchanged).
11. **TIP is a rare guard-rail, not a live threat (fix round, QA P1-3:
    option (b)).** Measured, 500-2000 seeds: only 6/500 racks (1.2%)
    can reach a TIP at all; the heaviest word that can ever be dealt
    weighs 12, so one word can never TIP (12 is not over 12). The two
    heavier list words, ANXIETY (14) and DESKTOP (13), can never be
    dealt at all: no 5-letter target covers their letters, and neither
    appeared in 100,000 seeds. (The first version of this note said
    the heaviest single word weighs 11; that was wrong as a list fact:
    12-weight words ABILITY, ADVISOR, and ZESTY can all be dealt.)
    Careless play tips 0.04/run and 0 of 2000 careless runs ever
    reached 3 TIPs, so the "CHAINS BROKEN" lose path is practically
    dead and the live lose path is OUT OF ROUNDS.
    Lowering the threshold was measured and rejected: tipOver 11
    gives TIP-reachable racks 3.4% but drops efficient play to
    96-97/100 and good-not-optimal play to 59-70/100 while the
    3-TIP chance stays ~0.03%; tipOver 10 gives 9.9-10.8% of racks and
    1/100 careless chain-losses but drops efficient to 95/100 and
    good-not-optimal to 53-63/100, and makes any 11- or 12-weight word
    TIP on an empty pan (heavy words become unplayable openers). (The
    first version of this note said 10.4% of racks at tipOver 10;
    re-measured 1-2000 seeds, pairs-disjoint only it is 9.2-9.6%, and
    counting single-word TIPs of 11/12-weight words it is 9.9-10.8%.) No threshold makes CHAINS BROKEN live without breaking the tuning
    the game is balanced on, so the design is honest instead: TIP
    stays at over 12 as the punishment for greedy same-pan loading,
    the rules and screens say so plainly, and the UI stops promising
    x3 (see deviation 3). Target 500 is unchanged.
12. **Autopilot stall on a spent rack (fix round).** BANK on an empty
    load is a no-op by design, but the autopilots used BANK to finish
    a rack, so a spent rack with no load (after a TIP, or a rack with
    no 3-letter word) stalled the run until the step limit. All three
    autopilots now end the round when the load is empty and bank when
    it is not. This moved the short-only average 112 -> 219; efficient
    and careless averages did not move (527.66 and 242.84 before the
    word swap), which confirms the stall only ever bit the short
    autopilot at tipOver 12.
13. **Cover stages the biggest real payoff (fix round 2).** The title
    screen used to show CRANE (8) vs PLANT (9) on the demo scale: the
    smallest interesting numbers, not the biggest. Measured over real
    deals, the largest single-word payoff the game can really pay is
    ZEST +108. Seed 33997 deals rack TSZELFY (target ZESTY); FLY left
    scores 7 x 3 = 21, ZEST right as the 2nd word scores
    9 x 4 x 2 x 1.5 = 108, pans 7 vs 9, balanced, load 129 to bank,
    verified by playing the seed for real in Node. The higher pairs
    on paper, VEX + ZANY / QUIZ at 120, can never be dealt (no
    5-letter target covers their letters; neither appeared in 300,000
    seeds), so 108 is the true maximum, not just the biggest found.
    The cover now shows FLY vs ZEST on the demo scale plus a payoff
    panel with the formula, the BANK-21-or-keep-loading decision that
    produced it, and the seed, so the first frame a judge sees is the
    game's real ceiling. The title, the HOW TO PLAY panel, the WEIGH
    IN button, and the footer are unchanged.

## Structure (one file, one job)

- `game/index.html`, the page (1280x480 canvas)
- `game/src/config.js`, every tuning number and layout rect
- `game/src/rng.js`, seeded RNG (mulberry32, forked streams)
- `game/src/words.js`, 480 words + letter weights + guaranteed deal
- `game/src/scale.js`, pan arithmetic, zones, TIP, word score
- `game/src/input.js`, keyboard + pointer, hotkey/typing disambiguation
- `game/src/main.js`, game state machine + fixed-timestep loop
- `game/src/render.js`, all Canvas 2D drawing
- `game/src/shots.js`, screenshot staging + autopilot strategies
- `game/src/feel.js`, shake and beam settle (visual only)
- `game/src/particles.js`, bursts and floating score text
- `game/src/audio.js`, WebAudio beeps, no assets
- `game/src/palette.js`, the five-color palette
- `main.ts`, the make.fun entrypoint: copies `game/` and `screenshots/`
  to `/output` and writes `dossier.json`
- `shots-capture.mjs`, Playwright + home Chrome screenshot capture
- `live-check.mjs`, the R-35 click-through (14 checks, all passing)
- `tuning-matrix.mjs`, the 3-strategy tuning matrix

## Anti-slop gate (self-check, before QA)

- No em dash anywhere in game text (R-02). No fake statistics: every
  number on screen is live game state (R-17, R-36). No invented quotes
  or pilots (R-18). No dead controls: SUBMIT fades when the word is too
  short, BANK fades when the load is empty, every button does its thing
  (R-26). Title, playing, paused, win, and lose states all exist and
  render (R-27). Keyboard-only play works (R-32): every letter types,
  commands are Space / Shift+Enter / Esc / Enter, R restarts only
  off-play. Brass buttons use ink text (5.27:1); tile weights and the
  log placeholder use ink (11.73:1 on parchmentSoft) (R-25). The game
  was run and clicked through in a real browser before delivery (R-35,
  live-check).
- Purpose test, one line each: parchment is the identity (light sheet
  among dark fields); brass is the scale (the twist object); the gauge
  is the risk made visible; cracks are the risk made visible a second
  way; the log is the evidence of every placement; the how-to panel is
  the brief, on screen, before play.
