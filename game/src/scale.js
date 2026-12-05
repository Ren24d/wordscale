// Scale arithmetic: letter weights, pan difference, zones, TIP, word
// score. Pure functions only, no DOM, no state: the same inputs always
// give the same numbers, so the README formula and the HUD can never drift.
import { GAME, ZONE, LOAD_MULT, BALANCED_MAX_DIFF, BALANCED_MULT } from './config.js';
import { wordWeight } from './words.js';

export { wordWeight };

// Difference between the two pans, the one number the whole game turns on.
export function panDiff(leftWeight, rightWeight) {
  return Math.abs(leftWeight - rightWeight);
}

// Zone of a difference: green 0-4, yellow 5-8, red 9-12, over 12 is a TIP.
export function zoneOf(diff) {
  if (diff <= ZONE.greenMax) return 'green';
  if (diff <= ZONE.yellowMax) return 'yellow';
  if (diff <= ZONE.redMax) return 'red';
  return 'tip';
}

export function isTip(diff) {
  return diff > ZONE.tipOver;
}

// Load multiplier for the next word: 1st unbanked word x1, 2nd x2, 3rd+ x3.
export function loadMult(loadCount) {
  const idx = Math.min(loadCount, LOAD_MULT.length - 1);
  return LOAD_MULT[idx];
}

// Word score = weight x length x load multiplier x 1.5 when the pans end
// within 2 of each other (floored). Returns the full breakdown so the HUD
// and the log can show the same numbers the formula promises.
export function scoreWord(word, loadCount, leftAfter, rightAfter) {
  const weight = wordWeight(word);
  const base = weight * word.length;
  const mult = loadMult(loadCount);
  const diff = panDiff(leftAfter, rightAfter);
  const balanced = diff <= BALANCED_MAX_DIFF;
  const raw = base * mult * (balanced ? BALANCED_MULT : 1);
  return {
    word,
    weight,
    base,
    mult,
    balanced,
    diff,
    score: Math.floor(raw),
  };
}

// One-line check the autopilot and QA use: can this word be placed on this
// pan without tipping the scale?
export function wouldTip(word, pan, leftWeight, rightWeight) {
  const w = wordWeight(word);
  const left = pan === 'left' ? leftWeight + w : leftWeight;
  const right = pan === 'right' ? rightWeight + w : rightWeight;
  return isTip(panDiff(left, right));
}

export const MIN_WORD = GAME.minWordLen;
export const MAX_WORD = GAME.maxWordLen;
