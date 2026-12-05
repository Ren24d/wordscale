// Wiring: fixed-timestep loop, DOM score hooks, shot staging, and the
// event fan-out to audio, particles and feel. The loop may read real time;
// the sim never does. The sim itself (createGame, stepGame) is DOM-free so
// Node can import it for tuning and determinism checks.
import { STEP, GAME } from './config.js';
import { attachInput, clearOneShots, createInput, hitAt } from './input.js';
import { dealRack, isWord, canForm, LETTER_WEIGHT } from './words.js';
import { fork, mulberry32 } from './rng.js';
import { panDiff, scoreWord, isTip, loadMult, wordWeight } from './scale.js';
import { createFeel, decayTrauma, feedback } from './feel.js';
import { burst, createParticles, floatText, stepParticles } from './particles.js';
import { createAudio, ensureAudio, playBank, playInvalid, playLose, playPlace, playTip, playWin } from './audio.js';
import { render } from './render.js';
import { stageShot } from './shots.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAYING = 'playing';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_WIN = 'win';
export const SCREEN_LOSE = 'lose';

// Events the step returns, in order. The live loop turns them into sound,
// particles and banners; the Node harness reads them as the game log.
export const EV_PLACE = 1;
export const EV_INVALID = 2;
export const EV_BANK = 4;
export const EV_TIP = 8;
export const EV_WIN = 16;
export const EV_LOSE = 32;
export const EV_DEAL = 64;
export const EV_SHORT = 128;

export function createGame(seed) {
  const game = {
    seed,
    screen: SCREEN_TITLE,
    tick: 0,
    round: 1,
    banked: 0,
    chains: GAME.chains,
    tips: 0,
    rack: [],
    target: '',
    current: [],
    currentTiles: [],
    selectedPan: 'left',
    leftWords: [],
    rightWords: [],
    leftWeight: 0,
    rightWeight: 0,
    load: [],
    loadMult: 1,
    log: [],
    bankedWords: [],
    heaviestWord: null,
    loseReason: null,
    invalidUntil: 0,
    rng: mulberry32(seed),
  };
  return game;
}

function dealRound(game) {
  const dealt = dealRack(game.rng);
  game.target = dealt.target;
  game.rack = dealt.tiles.map((t) => ({ ...t, weight: LETTER_WEIGHT[t.letter] || 2 }));
  game.current = [];
  game.currentTiles = [];
  game.leftWords = [];
  game.rightWords = [];
  game.leftWeight = 0;
  game.rightWeight = 0;
  game.load = [];
  game.loadMult = 1;
  game.selectedPan = 'left';
}

export function startRun(game, seed) {
  game.seed = seed;
  game.rng = mulberry32(seed);
  game.screen = SCREEN_PLAYING;
  game.tick = 0;
  game.round = 1;
  game.banked = 0;
  game.chains = GAME.chains;
  game.tips = 0;
  game.log = [];
  game.bankedWords = [];
  game.heaviestWord = null;
  game.loseReason = null;
  game.invalidUntil = 0;
  dealRound(game);
}

function addLetter(game, ch) {
  for (let i = 0; i < game.rack.length; i += 1) {
    const tile = game.rack[i];
    if (tile.letter === ch && !tile.used && !game.currentTiles.includes(i)) {
      game.current.push(ch);
      game.currentTiles.push(i);
      return true;
    }
  }
  return false;
}

function removeLastLetter(game) {
  game.current.pop();
  game.currentTiles.pop();
}

function toggleTile(game, i) {
  const pos = game.currentTiles.indexOf(i);
  if (pos >= 0) {
    game.current.splice(pos, 1);
    game.currentTiles.splice(pos, 1);
    return;
  }
  const tile = game.rack[i];
  if (!tile || tile.used) return;
  game.current.push(tile.letter);
  game.currentTiles.push(i);
}

function logLine(game, line) {
  game.log.push(line);
  if (game.log.length > 40) game.log.shift();
}

function recordWord(game, word, score) {
  if (!game.heaviestWord || wordWeight(word) > game.heaviestWord.weight) {
    game.heaviestWord = { word, weight: wordWeight(word) };
  }
}

function submitWord(game, events) {
  const word = game.current.join('');
  if (word.length < GAME.minWordLen) {
    events.push({ type: EV_SHORT, word });
    return;
  }
  if (!isWord(word) || !canForm(word, game.rack)) {
    game.banked = Math.max(0, game.banked - GAME.invalidPenalty);
    game.invalidUntil = game.tick + 30;
    logLine(game, `${word} NOT A WORD -${GAME.invalidPenalty}`);
    events.push({ type: EV_INVALID, word });
    return;
  }
  const weight = wordWeight(word);
  const pan = game.selectedPan;
  const leftAfter = pan === 'left' ? game.leftWeight + weight : game.leftWeight;
  const rightAfter = pan === 'right' ? game.rightWeight + weight : game.rightWeight;
  const result = scoreWord(word, game.load.length, leftAfter, rightAfter);
  for (const i of game.currentTiles) game.rack[i].used = true;
  if (pan === 'left') game.leftWords.push({ word, score: result.score });
  else game.rightWords.push({ word, score: result.score });
  game.leftWeight = leftAfter;
  game.rightWeight = rightAfter;
  game.load.push({ word, score: result.score });
  game.loadMult = loadMult(game.load.length);
  recordWord(game, word, result.score);
  logLine(game, `${word} +${result.score} · L${leftAfter} R${rightAfter}`);
  game.current = [];
  game.currentTiles = [];
  const diff = panDiff(leftAfter, rightAfter);
  events.push({ type: EV_PLACE, word, score: result.score, balanced: result.balanced, pan, diff });
  if (isTip(diff)) {
    game.load = [];
    game.leftWords = [];
    game.rightWords = [];
    game.leftWeight = 0;
    game.rightWeight = 0;
    game.loadMult = 1;
    game.chains -= 1;
    game.tips += 1;
    logLine(game, `TIPPED! Load lost. Chains ${game.chains}`);
    events.push({ type: EV_TIP, word, diff });
    if (game.chains <= 0) {
      game.screen = SCREEN_LOSE;
      game.loseReason = 'chains';
      events.push({ type: EV_LOSE, reason: 'chains' });
    }
  }
}

function bankLoad(game, events) {
  if (game.load.length === 0) return false;
  const sum = game.load.reduce((s, w) => s + w.score, 0);
  game.banked += sum;
  game.bankedWords.push(...game.load);
  game.bankedWords.sort((a, b) => b.score - a.score);
  logLine(game, `BANKED +${sum} · total ${game.banked}`);
  events.push({ type: EV_BANK, sum, total: game.banked });
  game.load = [];
  game.leftWords = [];
  game.rightWords = [];
  game.leftWeight = 0;
  game.rightWeight = 0;
  game.loadMult = 1;
  if (game.banked >= GAME.targetScore) {
    game.screen = SCREEN_WIN;
    events.push({ type: EV_WIN, score: game.banked });
    return true;
  }
  return false;
}

function bankAndNextRound(game, events) {
  if (game.load.length === 0) return;
  const won = bankLoad(game, events);
  if (won || game.screen !== SCREEN_PLAYING) return;
  game.round += 1;
  if (game.round > GAME.rounds) {
    game.screen = SCREEN_LOSE;
    game.loseReason = 'rounds';
    events.push({ type: EV_LOSE, reason: 'rounds' });
    return;
  }
  dealRound(game);
  events.push({ type: EV_DEAL, round: game.round });
}

function endRound(game, events) {
  bankLoad(game, events);
  if (game.screen === SCREEN_WIN || game.screen === SCREEN_LOSE) return;
  game.round += 1;
  if (game.round > GAME.rounds) {
    game.screen = SCREEN_LOSE;
    game.loseReason = 'rounds';
    events.push({ type: EV_LOSE, reason: 'rounds' });
    return;
  }
  dealRound(game);
  events.push({ type: EV_DEAL, round: game.round });
}

// One fixed step. Pure sim: reads input, mutates game, returns events.
export function stepGame(game, input) {
  const events = [];
  game.tick += 1;

  if (game.screen === SCREEN_TITLE) {
    if (input.confirm || (input.pointerDown && hitAt(input.pointerX, input.pointerY, 'title') === 'start')) {
      startRun(game, game.seed);
      events.push({ type: EV_DEAL, round: 1 });
    }
    return events;
  }

  if (game.screen === SCREEN_WIN || game.screen === SCREEN_LOSE) {
    if (input.restart || input.confirm
      || (input.pointerDown && hitAt(input.pointerX, input.pointerY, game.screen) === 'again')) {
      startRun(game, game.seed + 1);
      events.push({ type: EV_DEAL, round: 1 });
    }
    return events;
  }

  if (game.screen === SCREEN_PAUSED) {
    if (input.pause || input.confirm) game.screen = SCREEN_PLAYING;
    else if (input.restart) {
      startRun(game, game.seed + 1);
      events.push({ type: EV_DEAL, round: 1 });
    }
    return events;
  }

  // Playing. R never restarts a run from here: input.restart is only
  // ever set off-play, and this branch ignores it even if one arrives.
  if (input.pause) {
    game.screen = SCREEN_PAUSED;
    return events;
  }
  if (input.typed) {
    for (const ch of input.typed) addLetter(game, ch);
  }
  if (input.backspace) {
    for (let i = 0; i < input.backspace; i += 1) removeLastLetter(game);
  }
  if (input.panLeft) game.selectedPan = 'left';
  if (input.panRight) game.selectedPan = 'right';
  if (input.pointerDown) {
    const hit = hitAt(input.pointerX, input.pointerY, 'playing');
    if (hit && hit.startsWith('tile:')) toggleTile(game, Number.parseInt(hit.slice(5), 10));
    else if (hit === 'pan:left') game.selectedPan = 'left';
    else if (hit === 'pan:right') game.selectedPan = 'right';
    else if (hit === 'submit') submitWord(game, events);
    else if (hit === 'bank') bankAndNextRound(game, events);
    else if (hit === 'endRound') endRound(game, events);
  }
  if (input.submit) submitWord(game, events);
  if (input.bank && game.screen === SCREEN_PLAYING) bankAndNextRound(game, events);
  if (input.endRound && game.screen === SCREEN_PLAYING) endRound(game, events);
  return events;
}

export function computeScore(game) {
  return game.banked;
}

// Best words banked this run, highest first (for the win screen).
export function bestWords(game) {
  return game.bankedWords.slice(0, 3);
}

if (typeof document !== 'undefined') {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const scoreEl = document.getElementById('score');
  const finalScoreEl = document.getElementById('final-score');
  const statusEl = document.getElementById('status');

  const params = new URLSearchParams(window.location.search);
  const seed = Number.parseInt(params.get('seed') || '1', 10) || 1;
  const shotName = params.get('shot');

  const game = createGame(seed);
  const input = createInput();
  const feel = createFeel();
  const particles = createParticles();
  const audio = createAudio();
  const visualRng = fork(seed, 'visuals');
  const ui = { banner: null, bannerUntil: 0, pointerX: 0, pointerY: 0, bestScore: 0, bankLabel: null, caption: null };

  feel.reducedMotion = window.matchMedia
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  attachInput(input, canvas, () => {
    // While playing every key types: there is no letter hotkey, so the
    // mode is always 'typing' in play. Off-play (title, pause, win, lose)
    // R restarts. Nothing here can restart a run mid-play.
    if (game.screen !== 'playing') return 'over';
    return 'typing';
  });
  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    ui.pointerX = (e.clientX - r.left) * (canvas.width / r.width);
    ui.pointerY = (e.clientY - r.top) * (canvas.height / r.height);
  });
  canvas.addEventListener('pointerdown', () => ensureAudio(audio));
  window.addEventListener('keydown', () => ensureAudio(audio));

  const BEST_KEY = 'bankortip-best';
  try {
    const saved = window.localStorage.getItem(BEST_KEY);
    if (saved !== null) ui.bestScore = Math.max(0, Number.parseInt(saved, 10) || 0);
  } catch (e) {
    ui.bestScore = 0;
  }

  function recordBest(score) {
    if (score <= ui.bestScore) return;
    ui.bestScore = score;
    try {
      window.localStorage.setItem(BEST_KEY, String(score));
    } catch (e) {
      // Storage unavailable: the best line just stays at the old value.
    }
  }

  let finalLogged = false;
  let lastScreen = game.screen;

  function updateScoreDom() {
    const score = computeScore(game);
    scoreEl.textContent = String(score);
    if (finalLogged && game.screen !== SCREEN_WIN && game.screen !== SCREEN_LOSE) {
      finalLogged = false;
      finalScoreEl.textContent = '';
    }
    if ((game.screen === SCREEN_WIN || game.screen === SCREEN_LOSE) && !finalLogged) {
      finalLogged = true;
      finalScoreEl.textContent = String(score);
      console.log(`FINAL_SCORE=${score}`);
      if (game.screen === SCREEN_WIN) recordBest(score);
    }
    if (game.screen !== lastScreen) {
      statusEl.textContent = `BANK OR TIP: ${game.screen}. Score ${score}.`;
      lastScreen = game.screen;
    }
  }

  function handleEvents(events) {
    for (const ev of events) {
      if (ev.type === EV_PLACE) {
        playPlace(audio);
        feedback(feel, 'place');
        if (ev.balanced) {
          ui.banner = { title: `BALANCED +50%  ·  +${ev.score}`, kind: 'good' };
          ui.bannerUntil = game.tick + 150;
        }
        const panX = ev.pan === 'left' ? 400 : 880;
        floatText(particles, panX, 210, `+${ev.score}`, ev.balanced ? '#0F766E' : '#1F2430');
      } else if (ev.type === EV_INVALID) {
        playInvalid(audio);
        feedback(feel, 'invalid');
        ui.banner = { title: `${ev.word} NOT A WORD  -5`, kind: 'bad' };
        ui.bannerUntil = game.tick + 120;
      } else if (ev.type === EV_SHORT) {
        ui.banner = { title: 'NEED 3+ LETTERS', kind: 'warn' };
        ui.bannerUntil = game.tick + 90;
      } else if (ev.type === EV_BANK) {
        playBank(audio);
        burst(particles, visualRng, 640, 250, 24);
        ui.banner = { title: `BANKED +${ev.sum}  ·  TOTAL ${ev.total}`, kind: 'good' };
        ui.bannerUntil = game.tick + 150;
      } else if (ev.type === EV_TIP) {
        playTip(audio);
        feedback(feel, 'tip');
        burst(particles, visualRng, 640, 250, 36);
        ui.banner = { title: 'TIPPED! LOAD LOST', kind: 'bad' };
        ui.bannerUntil = game.tick + 150;
      } else if (ev.type === EV_WIN) {
        playWin(audio);
        feedback(feel, 'place');
      } else if (ev.type === EV_LOSE) {
        playLose(audio);
        feedback(feel, 'tip');
      }
    }
  }

  function draw() {
    render(ctx, game, ui, particles, feel);
    updateScoreDom();
  }

  if (shotName) {
    const staged = stageShot(shotName, game);
    if (staged.banner) {
      ui.banner = staged.banner;
      ui.bannerUntil = game.tick + 150;
    }
    if (staged.bankLabel) ui.bankLabel = staged.bankLabel;
    if (staged.caption) ui.caption = staged.caption;
    if (staged.floats) {
      for (const f of staged.floats) floatText(particles, f.x, f.y, f.text, f.color);
    }
    if (staged.bestScore !== undefined) ui.bestScore = staged.bestScore;
    updateScoreDom();
    draw();
    window.__ready = true;
  } else {
    let last = performance.now();
    let acc = 0;
    const MAX_FRAME = 0.25;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && game.screen === 'playing') game.screen = 'paused';
    });
    function frame(now) {
      acc += Math.min((now - last) / 1000, MAX_FRAME);
      last = now;
      while (acc >= STEP) {
        const events = stepGame(game, input);
        handleEvents(events);
        stepParticles(particles, STEP);
        decayTrauma(feel);
        clearOneShots(input);
        acc -= STEP;
      }
      draw();
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  window.__game = { game, computeScore };
  window.__ready = window.__ready || false;
  if (!shotName) window.__ready = true;
}
