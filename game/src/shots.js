// Screenshot scenes behind ?shot=title|gameplay|decision|win&seed=1.
// Each one plays the real rules forward from a fresh game for a fixed
// number of steps, steered by a simple autopilot or a scripted line, so the
// frame is what real play looks like and the same seed always gives the
// same frame. Staged racks are real dealRack outputs (found by a seeded
// search below), never hand-invented tiles: a frame the rules could never
// produce would be a mockup, not a screenshot.
import { createInput } from './input.js';
import { createGame, startRun, stepGame, SCREEN_PLAYING, SCREEN_WIN, SCREEN_LOSE } from './main.js';
import { dealRack, findWords, wordWeight } from './words.js';
import { mulberry32 } from './rng.js';

const LIMIT_STEPS = 600;

// Type a word, pick a pan, submit, all in one fixed step.
function playWord(game, word, pan) {
  const input = createInput();
  input.typed = word;
  if (pan === 'left') input.panLeft = true;
  else input.panRight = true;
  input.submit = true;
  return stepGame(game, input);
}

function stepOnce(game, input) {
  return stepGame(game, input);
}

// Two disjoint words from one rack, with their leftover tiles.
function disjointPairs(rack) {
  const out = [];
  for (const w1 of findWords(rack)) {
    const counts = {};
    for (const t of rack) counts[t.letter] = (counts[t.letter] || 0) + 1;
    let ok = true;
    for (const ch of w1) {
      if (!counts[ch]) { ok = false; break; }
      counts[ch] -= 1;
    }
    if (!ok) continue;
    const rest = [];
    for (const t of rack) {
      if (counts[t.letter] > 0) {
        rest.push({ letter: t.letter, used: false });
        counts[t.letter] -= 1;
      }
    }
    for (const w2 of findWords(rest)) out.push([w1, w2]);
  }
  return out;
}

// First deal (seeds 1..5000) whose rack holds two disjoint words whose
// weights differ by at most 2: the balanced shot, staged from a real deal.
// Prefers a pair using at most 6 of the 7 tiles, so the frame still shows
// one live tile in the rack; falls back to the first balanced pair found.
function findBalancedDeal() {
  let fallback = null;
  for (let s = 1; s <= 5000; s += 1) {
    const rack = dealRack(mulberry32(s));
    for (const [w1, w2] of disjointPairs(rack.tiles)) {
      const d = Math.abs(wordWeight(w1) - wordWeight(w2));
      if (d <= 2 && w1.length + w2.length <= 7 && w1.length >= 3 && w2.length >= 3) {
        if (!fallback) fallback = { seed: s, w1, w2 };
        if (w1.length + w2.length <= 6) return { seed: s, w1, w2 };
      }
    }
  }
  return fallback;
}

// First deal whose rack holds one heavy word (weight 9-12) plus a 3-letter
// word from the leftover tiles: the red-zone decision shot.
function findRiskyDeal() {
  for (let s = 1; s <= 5000; s += 1) {
    const rack = dealRack(mulberry32(s));
    for (const [w1, w2] of disjointPairs(rack.tiles)) {
      const w = wordWeight(w1);
      if (w >= 9 && w <= 12 && w2.length === 3 && w1.length + w2.length <= 7) {
        return { seed: s, w1, w2 };
      }
    }
  }
  return null;
}

// The autopilot: one input per step, same interface as a human player.
// Strategies mirror the QA tuning matrix (see DESIGN.md). Efficient play
// is the split plan: when a rack splits into two words whose combined
// banked score beats the single best word, play the pair (first word left,
// second right, for the balance bonus); otherwise the best single word.
// A longest-first autopilot only wins 65/100; the split plan wins 99/100,
// which is the honest efficient benchmark. Careless play is shortest-first
// on the same pan: it chases the load, never balances, and loses 0/100.
const plans = new WeakMap();

function pairScore(w1, w2) {
  const s1 = wordWeight(w1) * w1.length;
  const d = Math.abs(wordWeight(w1) - wordWeight(w2));
  const s2 = wordWeight(w2) * w2.length * 2 * (d <= 2 ? 1.5 : 1);
  return Math.floor(s1 + s2);
}

export function autoInput(game, strategy) {
  const input = createInput();
  if (game.screen !== SCREEN_PLAYING) {
    input.confirm = true;
    return input;
  }
  const words = findWords(game.rack);

  if (strategy === 'careless') {
    if (words.length === 0) {
      // A spent rack banks the load if there is one, else ends the round:
      // BANK on an empty load is a no-op, and using it here used to stall
      // the run on the same rack until the step limit (after a TIP, or a
      // rack with no short word at all).
      if (game.load.length > 0) input.bank = true;
      else input.endRound = true;
      return input;
    }
    const word = words.slice().sort((a, b) => a.length - b.length || wordWeight(a) - wordWeight(b))[0];
    input.typed = word;
    input.panLeft = true;
    input.submit = true;
    return input;
  }

  if (strategy === 'short') {
    const shorts = words.filter((w) => w.length === 3);
    const loadSum = game.load.reduce((s, w) => s + w.score, 0);
    if (shorts.length === 0 || (game.load.length > 0 && loadSum >= 30)) {
      // Same spent-rack rule as careless: bank a load, else end the round.
      // The old code always banked here, so a rack with no 3-letter word
      // stalled the run and deflated this strategy's measured average.
      if (game.load.length > 0) input.bank = true;
      else input.endRound = true;
      return input;
    }
    const word = shorts[0];
    input.typed = word;
    if (game.leftWeight <= game.rightWeight) input.panLeft = true;
    else input.panRight = true;
    input.submit = true;
    return input;
  }

  // Efficient (split plan). Same spent-rack rule: bank a load, else end
  // the round, so a post-TIP spent rack advances instead of stalling.
  if (game.load.length === 1 && plans.has(game)) {
    input.typed = plans.get(game);
    plans.delete(game);
    input.panRight = true;
    input.submit = true;
    return input;
  }
  if (game.load.length === 0 && words.length > 0) {
    const bestSingle = words.slice().sort((a, b) => wordWeight(b) * b.length - wordWeight(a) * a.length)[0];
    const bestSingleScore = wordWeight(bestSingle) * bestSingle.length;
    let bestPair = null;
    let bestPairScore = 0;
    for (const [w1, w2] of disjointPairs(game.rack)) {
      const sc = pairScore(w1, w2);
      if (sc > bestPairScore) { bestPairScore = sc; bestPair = [w1, w2]; }
    }
    if (bestPair && bestPairScore > bestSingleScore) {
      plans.set(game, bestPair[1]);
      input.typed = bestPair[0];
      input.panLeft = true;
      input.submit = true;
      return input;
    }
    input.typed = bestSingle;
    input.panLeft = true;
    input.submit = true;
    return input;
  }
  if (game.load.length > 0) input.bank = true;
  else input.endRound = true;
  return input;
}

// Play a full run with the autopilot. Returns the finished game.
export function autoRun(seed, strategy) {
  const game = createGame(seed);
  startRun(game, seed);
  for (let i = 0; i < LIMIT_STEPS; i += 1) {
    if (game.screen === SCREEN_WIN || game.screen === SCREEN_LOSE) break;
    stepOnce(game, autoInput(game, strategy || 'efficient'));
  }
  return game;
}

// Seed 1 wins the efficient autopilot run (banked 512 in 11 rounds, 0
// tips, verified in Node): the win shot plays that run for real. The seed
// is a constant, not a search, so staging stays fast in the browser.
const WIN_SEED = 1;

// Set `game` to the named scene. The live loop never runs in shot mode,
// so the banner and floating score come from the staging itself.
export function stageShot(name, game) {
  if (name === 'title') {
    for (let i = 0; i < 300; i += 1) stepOnce(game, createInput());
    return { banner: null, floats: [] };
  }

  if (name === 'gameplay') {
    const deal = findBalancedDeal();
    startRun(game, deal.seed);
    playWord(game, deal.w1, 'left');
    playWord(game, deal.w2, 'right');
    const placed = game.load[game.load.length - 1];
    return {
      banner: { title: `BALANCED +50%  ·  +${placed.score}`, kind: 'good' },
      floats: [{ x: 990, y: 215, text: `+${placed.score}`, color: '#0F766E' }],
    };
  }

  if (name === 'decision') {
    const deal = findRiskyDeal();
    startRun(game, deal.seed);
    playWord(game, deal.w1, 'left');
    // Build the next word from the leftover tiles but do not submit it:
    // the frame catches the decision itself.
    const input = createInput();
    input.typed = deal.w2;
    input.panRight = true;
    stepOnce(game, input);
    return {
      banner: { title: 'TIP WARNING  ·  BANK 36 NOW, OR RISK IT FOR ×2', kind: 'bad' },
      floats: [],
      // v2: the bank button names the amount at stake, and the caption
      // under END ROUND shows the two different correct answers as
      // arithmetic. Hyphens, not em dashes (R-02). Verified from the
      // weight table: SEA = S2+E1+A1 = 4, 3 letters. Right pan: diff
      // |9-4| = 5, safe, no balance bonus (5 > 2); 2nd word scores
      // 4 x 3 x 2 = 24, load 36 + 24 = 60. Left pan: diff |9+4-0| = 13
      // > 12, TIP, the whole unbanked 36 is lost.
      bankLabel: 'BANK 36 (Space)',
      caption: ['SEA RIGHT: diff 5, safe - load 60.', 'SEA LEFT: diff 13 - TIP, lose 36.'],
    };
  }

  // Win: play a real efficient run to the end.
  const won = autoRun(WIN_SEED, 'efficient');
  game.seed = won.seed;
  game.rng = won.rng;
  game.screen = won.screen;
  game.tick = won.tick;
  game.round = won.round;
  game.banked = won.banked;
  game.chains = won.chains;
  game.tips = won.tips;
  game.rack = won.rack;
  game.target = won.target;
  game.current = won.current;
  game.currentTiles = won.currentTiles;
  game.selectedPan = won.selectedPan;
  game.leftWords = won.leftWords;
  game.rightWords = won.rightWords;
  game.leftWeight = won.leftWeight;
  game.rightWeight = won.rightWeight;
  game.load = won.load;
  game.loadMult = won.loadMult;
  game.log = won.log;
  game.bankedWords = won.bankedWords;
  game.heaviestWord = won.heaviestWord;
  game.loseReason = won.loseReason;
  game.invalidUntil = won.invalidUntil;
  return { banner: null, floats: [], bestScore: won.banked };
}
