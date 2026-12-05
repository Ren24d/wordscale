// All Canvas 2D drawing: the scale, pans, rack, HUD, help panel, log,
// buttons, banners, and the title/win/lose screens. One palette, system-ui
// only, fixed 1280x480 frame. Nothing here mutates the game.
import { FIELD, LAYOUT, GAME, ZONE } from './config.js';
import { PALETTE, FONT } from './palette.js';
import { zoneOf } from './scale.js';
import { wordWeight } from './words.js';
import { tileRect } from './input.js';
import { drawParticles } from './particles.js';
import { shakeOffset } from './feel.js';

const INK = PALETTE.ink;
const BRASS = PALETTE.brass;
const BRASS_DARK = PALETTE.brassDark;
const TEAL = PALETTE.teal;
const RED = PALETTE.vermilion;
const PAPER = PALETTE.parchment;
const PAPER_SOFT = PALETTE.parchmentSoft;
const WHITE = PALETTE.white;

const HELP_LINES = [
  ['HOW TO PLAY', 'head'],
  ['1 BUILD a word from your', ''],
  ['  7 tiles (3-7 letters).', ''],
  ['2 PICK a pan, LEFT or', ''],
  ['  RIGHT. Letter weight:', ''],
  ['  vowels 1, common 2,', ''],
  ['  rare 3-4.', ''],
  ['3 BALANCE the scale. Diff', ''],
  ['  over 12 TIPS it. 3 tips', ''],
  ['  end the run.', ''],
  ['4 BANK for safe points, or', ''],
  ['  KEEP LOADING for x2.', ''],
  ['  A word leaving the pans', ''],
  ['  within 2 scores +50%.', ''],
  ['WIN: bank 500 in 12 rounds.', 'bold'],
  ['Keys: type letters, Enter', ''],
  ['submit, Left/Right pan,', ''],
  ['Space bank, Shift+Enter', ''],
  ['end round, Esc pause,', ''],
  ['R restarts (pause/win/lose).', ''],
];

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, font, color, align) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

// Beam tilt from the pan weights: left heavy tips the left end down.
// 13 degrees at the full 12-point difference.
function tiltRad(leftW, rightW) {
  return ((leftW - rightW) / ZONE.redMax) * 0.227;
}

function panCenters(leftW, rightW, s) {
  s = s || LAYOUT.scale;
  const a = tiltRad(leftW, rightW);
  const dx = s.beamHalf * Math.cos(a);
  const dy = s.beamHalf * Math.sin(a);
  return {
    left: { x: s.pivotX - dx, y: s.pivotY + dy + s.stringLen, endX: s.pivotX - dx, endY: s.pivotY + dy },
    right: { x: s.pivotX + dx, y: s.pivotY - dy + s.stringLen, endX: s.pivotX + dx, endY: s.pivotY - dy },
  };
}

function drawHelpPanel(ctx) {
  const p = LAYOUT.help;
  ctx.fillStyle = PAPER_SOFT;
  rr(ctx, p.x, p.y, p.w, p.h, 6);
  ctx.fill();
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  let y = p.y + 26;
  for (const [line, kind] of HELP_LINES) {
    if (kind === 'head') {
      text(ctx, line, p.x + 14, y, `800 17px ${FONT}`, INK);
      y += 24;
    } else if (kind === 'bold') {
      // INK, not TEAL: teal 13px bold on PAPER_SOFT was 4.14:1 (fails
      // WCAG AA 4.5:1); INK is 11.73:1. The 34px '= 108' stays teal
      // (large text, passes at 3.0:1).
      text(ctx, line, p.x + 14, y, `800 13px ${FONT}`, INK);
      y += 20;
    } else {
      text(ctx, line, p.x + 14, y, `400 13px ${FONT}`, INK);
      y += 17;
    }
  }
}

const PAYOFF_LINES = [
  ['THE GAMBLE', 'head'],
  ['FLY (7) sits on the left.', ''],
  ['BANK 21 NOW, OR KEEP', ''],
  ['LOADING FOR ×2.', ''],
  ['ZEST 9 × 4 × 2 × 1.5', 'bold'],
  ['= 108', 'big'],
  ['Pans 7 vs 9: BALANCED', ''],
  ['+50%. LOAD 129 TO BANK.', ''],
  ['Seed 33997: a real deal.', ''],
  ['TIP at diff over 12 loses', ''],
  ['the whole load. 3 tips', ''],
  ['end the run.', ''],
  ['WIN: BANK 500 IN 12 ROUNDS.', 'bold'],
];

// The cover's payoff panel: the biggest single word real play can pay,
// with its formula and the BANK-or-keep-loading decision that produced
// it. Seed 33997 deals FLY then ZEST from rack TSZELFY (target ZESTY):
// FLY scores 7 x 3 = 21, ZEST as the 2nd word scores 9 x 4 x 2 x 1.5
// = 108, pans 7 vs 9, balanced, load 129 to bank. The 120-point pairs
// (VEX + ZANY / QUIZ) can never be dealt, so 108 is the real maximum;
// see DESIGN.md deviation 13.
function drawPayoffPanel(ctx) {
  const p = { x: 1036, y: 54, w: 232, h: 414 };
  ctx.fillStyle = PAPER_SOFT;
  rr(ctx, p.x, p.y, p.w, p.h, 6);
  ctx.fill();
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  let y = p.y + 26;
  for (const [line, kind] of PAYOFF_LINES) {
    if (kind === 'head') {
      text(ctx, line, p.x + 14, y, `800 17px ${FONT}`, INK);
      y += 24;
    } else if (kind === 'bold') {
      // INK, not TEAL: teal 13px bold on PAPER_SOFT was 4.14:1 (fails
      // WCAG AA 4.5:1); INK is 11.73:1. The 40px '= 108' stays teal
      // (large text, passes at 3.0:1).
      text(ctx, line, p.x + 14, y, `800 13px ${FONT}`, INK);
      y += 20;
    } else if (kind === 'big') {
      // A 40px line needs leading above it: its caps rise ~28px over
      // its baseline, so without the gap it would strike the line above.
      y += 24;
      text(ctx, line, p.x + 14, y, `800 40px ${FONT}`, TEAL);
      y += 40;
    } else {
      text(ctx, line, p.x + 14, y, `400 13px ${FONT}`, INK);
      y += 17;
    }
  }
}

function drawHud(ctx, game) {
  const loadSum = game.load.reduce((s, w) => s + w.score, 0);
  text(ctx, 'BANKED', 16, 28, `700 14px ${FONT}`, INK);
  text(ctx, `${game.banked} / ${GAME.targetScore}`, 84, 29, `800 20px ${FONT}`, TEAL);
  const mid = `ROUND ${game.round}/${GAME.rounds}   LOAD x${Math.max(1, game.load.length)}   UNBANKED ${loadSum}`;
  text(ctx, mid, 640, 28, `700 17px ${FONT}`, INK, 'center');
  text(ctx, 'CHAINS', 1064, 28, `700 14px ${FONT}`, INK);
  for (let i = 0; i < GAME.chains; i += 1) {
    const x = 1140 + i * 34;
    const y = 14;
    if (i < game.chains) {
      ctx.strokeStyle = BRASS_DARK;
      ctx.lineWidth = 2.5;
      rr(ctx, x, y, 16, 20, 8);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + 8, y + 5);
      ctx.lineTo(x + 8, y + 15);
      ctx.stroke();
    } else {
      ctx.strokeStyle = RED;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(x + 2, y + 2);
      ctx.lineTo(x + 14, y + 18);
      ctx.moveTo(x + 14, y + 2);
      ctx.lineTo(x + 2, y + 18);
      ctx.stroke();
    }
  }
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 44);
  ctx.lineTo(FIELD.width, 44);
  ctx.stroke();
}

function drawGauge(ctx, diff) {
  const g = LAYOUT.gauge;
  const zone = zoneOf(diff);
  text(ctx, 'PAN DIFF', g.x - 8, g.y + 18, `800 13px ${FONT}`, INK, 'right');
  const segW = g.w / 3;
  const segColors = [TEAL, BRASS, RED];
  for (let i = 0; i < 3; i += 1) {
    ctx.fillStyle = segColors[i];
    ctx.fillRect(g.x + i * segW, g.y, segW - 2, g.h);
  }
  const nx = g.x + (Math.min(diff, 12) / 12) * g.w;
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.moveTo(nx, g.y - 4);
  ctx.lineTo(nx - 7, g.y - 14);
  ctx.lineTo(nx + 7, g.y - 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(nx - 1.5, g.y - 4, 3, g.h + 4);
  text(ctx, '0', g.x, g.y + g.h + 13, `700 11px ${FONT}`, INK, 'center');
  text(ctx, '4', g.x + segW, g.y + g.h + 13, `700 11px ${FONT}`, INK, 'center');
  text(ctx, '8', g.x + 2 * segW, g.y + g.h + 13, `700 11px ${FONT}`, INK, 'center');
  text(ctx, '12', g.x + g.w, g.y + g.h + 13, `700 11px ${FONT}`, INK, 'center');
  const zoneLabel = zone === 'green' ? 'STEADY' : zone === 'yellow' ? 'LEANING' : zone === 'red' ? 'DANGER' : 'TIPPED';
  text(ctx, `${diff}  ${zoneLabel}`, g.x + g.w + 12, g.y + 18, `800 14px ${FONT}`, zone === 'red' ? RED : zone === 'yellow' ? BRASS_DARK : TEAL);
}

function drawCrack(ctx, x, y, len) {
  // Thick (3px) with a wide zigzag, so the crack still reads at 25%
  // thumbnail size; the old 2px crack vanished when shrunk.
  ctx.strokeStyle = RED;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + len * 0.3, y + 9);
  ctx.lineTo(x + len * 0.55, y - 5);
  ctx.lineTo(x + len * 0.8, y + 8);
  ctx.lineTo(x + len, y - 3);
  ctx.stroke();
}

// scaleLayout overrides LAYOUT.scale (title screen only): the v2 cover
// drops the demo scale so the gamble strip clears the beam. Play screens
// always use LAYOUT.scale, unchanged.
function drawScale(ctx, game, selectedPan, scaleLayout) {
  const s = scaleLayout || LAYOUT.scale;
  const pans = panCenters(game.leftWeight, game.rightWeight, s);
  const diff = Math.abs(game.leftWeight - game.rightWeight);
  const zone = zoneOf(diff);

  // Stand: post and base.
  ctx.fillStyle = BRASS_DARK;
  ctx.fillRect(s.pivotX - 4, s.pivotY, 8, LAYOUT.standBaseY - s.pivotY);
  ctx.fillStyle = BRASS;
  ctx.beginPath();
  ctx.ellipse(s.pivotX, LAYOUT.standBaseY, 82, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = BRASS_DARK;
  ctx.beginPath();
  ctx.ellipse(s.pivotX, LAYOUT.standBaseY, 82, 11, 0, 0, Math.PI);
  ctx.fill();

  // Beam.
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(pans.left.endX, pans.left.endY);
  ctx.lineTo(pans.right.endX, pans.right.endY);
  ctx.stroke();
  // Pivot cap.
  ctx.fillStyle = BRASS_DARK;
  ctx.beginPath();
  ctx.arc(s.pivotX, s.pivotY, 10, 0, Math.PI * 2);
  ctx.fill();

  // Cracks in the red zone: the risk is visible on the beam itself. They
  // sit at the beam ends, outside the banner's span, so the warning chip
  // never hides them. The heavy-pan crack sits ABOVE the pan word (its
  // lowest zigzag stays clear of the word's cap height), never on it.
  if (zone === 'red' || zone === 'tip') {
    drawCrack(ctx, pans.left.endX - 60, pans.left.endY - 14, 48);
    drawCrack(ctx, pans.right.endX + 30, pans.right.endY - 14, 48);
    const heavy = game.leftWeight >= game.rightWeight ? pans.left : pans.right;
    drawCrack(ctx, heavy.x - 30, heavy.y - 54, 40);
  }

  for (const side of ['left', 'right']) {
    const pan = pans[side];
    const words = side === 'left' ? game.leftWords : game.rightWords;
    const weight = side === 'left' ? game.leftWeight : game.rightWeight;
    // Strings.
    ctx.strokeStyle = BRASS_DARK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pan.endX - 52, pan.endY);
    ctx.lineTo(pan.x - 52, pan.y - 6);
    ctx.moveTo(pan.endX + 52, pan.endY);
    ctx.lineTo(pan.x + 52, pan.y - 6);
    ctx.moveTo(pan.endX, pan.endY);
    ctx.lineTo(pan.x, pan.y - 6);
    ctx.stroke();
    // Pan dish.
    ctx.fillStyle = BRASS;
    ctx.beginPath();
    ctx.ellipse(pan.x, pan.y, s.panRx, s.panRy, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = BRASS_DARK;
    ctx.beginPath();
    ctx.ellipse(pan.x, pan.y, s.panRx - 8, s.panRy - 4, 0, 0, Math.PI);
    ctx.fill();
    // Words resting on the pan, stacked upward.
    let wy = pan.y - 22;
    for (let i = words.length - 1; i >= 0; i -= 1) {
      text(ctx, words[i].word, pan.x, wy, `800 16px ${FONT}`, INK, 'center');
      wy -= 20;
    }
    // Pan label with its weight.
    const label = `${side.toUpperCase()} ${weight}`;
    text(ctx, label, pan.x, pan.y + 34, `800 16px ${FONT}`, INK, 'center');
    // Selected pan gets a brass ring.
    if (selectedPan === side) {
      ctx.strokeStyle = BRASS;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(pan.x, pan.y, s.panRx + 8, s.panRy + 10, 0, 0, Math.PI * 2);
      ctx.stroke();
      text(ctx, 'PAN', pan.x, pan.y + 54, `800 12px ${FONT}`, BRASS_DARK, 'center');
    }
  }
}

function drawWordBar(ctx, game) {
  const w = LAYOUT.word;
  const word = game.current.join('');
  if (word.length === 0) {
    text(ctx, 'BUILD A WORD FROM THE RACK', 640, w.y + 34, `700 18px ${FONT}`, BRASS_DARK, 'center');
    return;
  }
  text(ctx, word, 640, w.y + 38, `800 40px ${FONT}`, INK, 'center');
  const weight = wordWeight(word);
  text(ctx, `weight ${weight}  ·  ${word.length} letters`, 640, w.y + 56, `600 13px ${FONT}`, BRASS_DARK, 'center');
}

function drawRack(ctx, game, tick) {
  for (let i = 0; i < game.rack.length; i += 1) {
    const tile = game.rack[i];
    const r = tileRect(i);
    if (tile.used) {
      ctx.strokeStyle = BRASS;
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 1.5;
      rr(ctx, r.x, r.y, r.w, r.h, 5);
      ctx.stroke();
      ctx.globalAlpha = 1;
      continue;
    }
    const invalid = game.invalidUntil > tick && game.currentTiles.includes(i);
    ctx.fillStyle = invalid ? '#F3D9D4' : PAPER_SOFT;
    rr(ctx, r.x, r.y, r.w, r.h, 5);
    ctx.fill();
    ctx.strokeStyle = invalid ? RED : BRASS;
    ctx.lineWidth = 2;
    ctx.stroke();
    const cx = r.x + r.w / 2;
    text(ctx, tile.letter, cx, r.y + 33, `800 30px ${FONT}`, INK, 'center');
    text(ctx, String(tile.weight), r.x + r.w - 7, r.y + r.h - 6, `700 11px ${FONT}`, INK, 'right');
  }
}

function drawLog(ctx, game) {
  const p = LAYOUT.log;
  ctx.fillStyle = PAPER_SOFT;
  rr(ctx, p.x, p.y, p.w, p.h, 6);
  ctx.fill();
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(ctx, 'LOG', p.x + 12, p.y + 22, `800 14px ${FONT}`, INK);
  let y = p.y + 46;
  const lines = game.log.slice(-5);
  if (lines.length === 0) {
    text(ctx, 'No words yet. Build one', p.x + 12, y, `400 13px ${FONT}`, INK);
    text(ctx, 'from the rack below.', p.x + 12, y + 17, `400 13px ${FONT}`, INK);
  }
  for (const line of lines) {
    text(ctx, line, p.x + 12, y, `400 13px ${FONT}`, INK);
    y += 19;
  }
}

// labelColor is the text color: ink on brass (5.27:1), white on teal
// (5.47:1) and on vermilion (5.44:1). White on brass was 2.94:1 and failed.
function drawButton(ctx, rect, label, fill, hover, enabled, labelColor) {
  ctx.globalAlpha = enabled ? 1 : 0.4;
  ctx.fillStyle = hover && enabled ? fill : fill;
  rr(ctx, rect.x, rect.y, rect.w, rect.h, 6);
  ctx.fill();
  if (hover && enabled) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  text(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 7, `800 18px ${FONT}`, labelColor || WHITE, 'center');
  ctx.globalAlpha = 1;
}

function drawButtons(ctx, game, ui) {
  const b = LAYOUT.buttons;
  const hover = (rect) => ui.pointerX >= rect.x && ui.pointerX <= rect.x + rect.w
    && ui.pointerY >= rect.y && ui.pointerY <= rect.y + rect.h;
  const canSubmit = game.current.length >= 3;
  const canBank = game.load.length > 0;
  drawButton(ctx, b.submit, 'SUBMIT  (Enter)', TEAL, hover(b.submit), canSubmit, WHITE);
  // ui.bankLabel is set only by the decision-shot staging ('BANK 36
  // (Space)'): live play and the gameplay shot keep 'BANK  (Space)'.
  drawButton(ctx, b.bank, ui.bankLabel || 'BANK  (Space)', BRASS, hover(b.bank), canBank, INK);
  ctx.globalAlpha = 1;
  ctx.fillStyle = PAPER_SOFT;
  rr(ctx, b.endRound.x, b.endRound.y, b.endRound.w, b.endRound.h, 6);
  ctx.fill();
  ctx.strokeStyle = hover(b.endRound) ? INK : BRASS;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'END ROUND  (Shift+Enter)', b.endRound.x + b.endRound.w / 2, b.endRound.y + b.endRound.h / 2 + 6, `800 15px ${FONT}`, INK, 'center');
  if (ui.caption) {
    // Decision-shot caption only (SEA RIGHT/LEFT arithmetic, 16px bold
    // INK). Live play and the gameplay shot keep the generic line below.
    text(ctx, ui.caption[0], 1152, b.endRound.y + b.endRound.h + 20, `800 16px ${FONT}`, INK, 'center');
    text(ctx, ui.caption[1], 1152, b.endRound.y + b.endRound.h + 40, `800 16px ${FONT}`, INK, 'center');
  } else {
    text(ctx, 'Bank now, or keep loading for x2.', 1152, b.endRound.y + b.endRound.h + 20, `600 12px ${FONT}`, BRASS_DARK, 'center');
  }
}

function drawBanner(ctx, ui, tick) {
  if (!ui.banner || ui.bannerUntil <= tick) return;
  const b = LAYOUT.banner;
  const colors = { good: TEAL, bad: RED, warn: BRASS, info: BRASS_DARK };
  ctx.fillStyle = colors[ui.banner.kind] || BRASS;
  rr(ctx, b.x, b.y, b.w, b.h, 6);
  ctx.fill();
  // Warn banners sit on brass: ink text (5.27:1), not white (2.94:1).
  const textColor = ui.banner.kind === 'warn' ? INK : WHITE;
  text(ctx, ui.banner.title, 640, b.y + 29, `800 20px ${FONT}`, textColor, 'center');
}

function drawTitle(ctx, game, ui) {
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  try { ctx.letterSpacing = '4px'; } catch (e) { /* older canvas: ignore */ }
  text(ctx, 'BANK OR TIP', 640, 128, `900 64px ${FONT}`, INK, 'center');
  try { ctx.letterSpacing = '0px'; } catch (e) { /* ignore */ }
  // Subtitle in BrassDark (4.77:1 on parchment). Brass was 2.47:1 and
  // failed; never use Brass for text.
  text(ctx, 'WORDS HAVE WEIGHT', 640, 162, `800 24px ${FONT}`, BRASS_DARK, 'center');
  // The gamble strip (v2): white bold 20px on vermilion (5.44:1), 34px
  // tall, width follows the text + 28px padding each side. Hyphen, not
  // em dash (R-02).
  const stripText = 'BANK 21 NOW - OR KEEP LOADING FOR ×2';
  ctx.font = `800 20px ${FONT}`;
  const stripW = Math.ceil(ctx.measureText(stripText).width) + 56;
  const stripX = 640 - stripW / 2;
  ctx.fillStyle = RED;
  rr(ctx, stripX, 178, stripW, 34, 6);
  ctx.fill();
  text(ctx, stripText, 640, 201, `800 20px ${FONT}`, WHITE, 'center');
  drawHelpPanel(ctx);
  drawPayoffPanel(ctx);
  // The demo scale: FLY left (7) vs ZEST right (9), seed 33997. The
  // biggest single word real play can pay: ZEST 9 x 4 x 2 x 1.5 = 108,
  // pans 7 vs 9, balanced, load 129 to bank.
  // v2: beam at pivotY 238 (strip bottom 212 + 26px clearance), pans at
  // 300. Stand base, WEIGH IN button and footer do NOT move.
  const demo = { leftWords: [{ word: 'FLY' }], rightWords: [{ word: 'ZEST' }], leftWeight: 7, rightWeight: 9 };
  drawScale(ctx, demo, null, { ...LAYOUT.scale, pivotY: 238 });
  const b = LAYOUT.buttons.start;
  const hover = ui.pointerX >= b.x && ui.pointerX <= b.x + b.w && ui.pointerY >= b.y && ui.pointerY <= b.y + b.h;
  drawButton(ctx, b, 'WEIGH IN  (Enter)', BRASS, hover, true, INK);
  text(ctx, '480 WORDS · 12 ROUNDS · 3 CHAINS · 500 TO WIN', 640, 470, `700 15px ${FONT}`, INK, 'center');
  if (ui.bestScore > 0) {
    // Between the strip (ends 212) and the beam (top edge ~233): the
    // only free slot in the title block now that the subtitle sits at
    // 162. Live play only; shot mode never shows it (bestScore 0).
    text(ctx, `BEST SCORE ${ui.bestScore}`, 640, 226, `800 15px ${FONT}`, TEAL, 'center');
  }
}

function drawStats(ctx, game, ui, lines, startY) {
  let y = startY;
  for (const [label, value, color] of lines) {
    text(ctx, label, 520, y, `700 20px ${FONT}`, INK, 'right');
    text(ctx, value, 540, y, `800 20px ${FONT}`, color || INK, 'left');
    y += 30;
  }
  return y;
}

function drawEnd(ctx, game, ui, win) {
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  drawHelpPanel(ctx);
  const title = win ? 'BALANCED! 500 REACHED' : game.loseReason === 'chains' ? 'CHAINS BROKEN' : 'OUT OF ROUNDS';
  text(ctx, title, 640, 96, `900 40px ${FONT}`, win ? TEAL : RED, 'center');
  const top = game.bankedWords.slice(0, 3);
  const lines = [
    ['FINAL SCORE', String(game.banked), win ? TEAL : INK],
    ['HEAVIEST WORD', game.heaviestWord ? `${game.heaviestWord.word} (${game.heaviestWord.weight})` : 'NONE', INK],
    ['TIPS', String(game.tips), INK],
    ['ROUNDS USED', `${Math.min(game.round, GAME.rounds)}/${GAME.rounds}`, INK],
    ['BEST SCORE', String(Math.max(ui.bestScore, game.banked)), TEAL],
  ];
  drawStats(ctx, game, ui, lines, 138);
  let y = 138 + lines.length * 30 + 12;
  text(ctx, 'BEST WORDS THIS RUN', 640, y, `800 16px ${FONT}`, BRASS_DARK, 'center');
  y += 28;
  if (top.length === 0) {
    text(ctx, 'No words banked.', 640, y, `400 16px ${FONT}`, INK, 'center');
  } else {
    for (const w of top) {
      text(ctx, `${w.word}  +${w.score}`, 640, y, `700 17px ${FONT}`, INK, 'center');
      y += 24;
    }
  }
  const b = LAYOUT.buttons.again;
  const hover = ui.pointerX >= b.x && ui.pointerX <= b.x + b.w && ui.pointerY >= b.y && ui.pointerY <= b.y + b.h;
  drawButton(ctx, b, 'WEIGH AGAIN  (R)', BRASS, hover, true, INK);
}

export function render(ctx, game, ui, particles, feel) {
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  const off = shakeOffset(feel, game.tick);
  ctx.save();
  ctx.translate(off.x, off.y);

  if (game.screen === 'title') {
    drawTitle(ctx, game, ui);
    ctx.restore();
    return;
  }
  if (game.screen === 'win' || game.screen === 'lose') {
    drawEnd(ctx, game, ui, game.screen === 'win');
    ctx.restore();
    return;
  }

  drawHud(ctx, game);
  drawHelpPanel(ctx);
  drawWordBar(ctx, game);
  drawGauge(ctx, Math.abs(game.leftWeight - game.rightWeight));
  drawScale(ctx, game, game.selectedPan);
  drawRack(ctx, game, game.tick);
  drawLog(ctx, game);
  drawButtons(ctx, game, ui);
  drawBanner(ctx, ui, game.tick);
  drawParticles(ctx, particles);

  if (game.screen === 'paused') {
    ctx.fillStyle = 'rgba(244, 234, 216, 0.88)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text(ctx, 'PAUSED', 640, 220, `900 40px ${FONT}`, INK, 'center');
    text(ctx, 'Esc to resume  ·  R to restart', 640, 258, `700 18px ${FONT}`, BRASS_DARK, 'center');
  }
  ctx.restore();
}
