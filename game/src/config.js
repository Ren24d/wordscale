// Every tuning number in one place. The playfield is a fixed 1280x480
// logical area, the same size as the screenshots, so no rule below depends
// on the window size. Tuning changes go here only, and README must match.
export const FIELD = { width: 1280, height: 480 };

export const STEP = 1 / 60;

export const GAME = {
  targetScore: 500,
  rounds: 12,
  chains: 3,
  rackSize: 7,
  minWordLen: 3,
  maxWordLen: 7,
  targetWordLen: 5,
  fillerCount: 2,
  invalidPenalty: 5,
};

// Pan difference zones, on a 0-12 needle scale.
export const ZONE = {
  greenMax: 4,
  yellowMax: 8,
  redMax: 12,
  tipOver: 12,
};

// Load multiplier by how many words are already banked in this load:
// 1st unbanked word x1, 2nd x2, 3rd and later x3.
export const LOAD_MULT = [1, 2, 3];

// Balanced bonus: a word that leaves the pans within 2 of each other
// scores 1.5x (floored).
export const BALANCED_MAX_DIFF = 2;
export const BALANCED_MULT = 1.5;

// Layout rects, shared by render.js (drawing) and input.js (hit tests),
// so a click and its button never disagree about where the button is.
export const LAYOUT = {
  hud: { x: 0, y: 0, w: 1280, h: 44 },
  help: { x: 12, y: 54, w: 232, h: 414 },
  word: { x: 260, y: 50, w: 760, h: 52 },
  gauge: { x: 490, y: 112, w: 300, h: 26 },
  scale: { pivotX: 640, pivotY: 188, beamHalf: 240, stringLen: 62, panRx: 86, panRy: 13 },
  standBaseY: 408,
  rack: { x: 300, y: 424, w: 680, h: 48, tile: 56, gap: 10 },
  log: { x: 1036, y: 54, w: 232, h: 178 },
  buttons: {
    submit: { x: 1036, y: 244, w: 232, h: 44 },
    bank: { x: 1036, y: 296, w: 232, h: 44 },
    endRound: { x: 1036, y: 348, w: 232, h: 44 },
    start: { x: 490, y: 400, w: 300, h: 52 },
    again: { x: 490, y: 400, w: 300, h: 52 },
  },
  banner: { x: 340, y: 152, w: 600, h: 44 },
};
