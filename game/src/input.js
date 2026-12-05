// Keyboard and pointer input. The sim reads a plain input record each
// step; one-shot actions are consumed on the first step that sees them and
// then cleared, so a fast display never replays a press.
import { LAYOUT } from './config.js';

export function createInput() {
  return {
    typed: '',
    backspace: 0,
    submit: false,
    bank: false,
    endRound: false,
    confirm: false,
    pause: false,
    restart: false,
    panLeft: false,
    panRight: false,
    pointerX: 0,
    pointerY: 0,
    pointerDown: false,
  };
}

export function attachInput(input, element, keyMode) {
  // Letters always type: every A-Z key appends a letter, never an action.
  // There is no letter hotkey anywhere in play, so no word can be cut
  // short by its own first letter (B/E/P/R used to bank, end, pause and
  // restart while the buffer was empty). Commands live on non-letters:
  // Space banks, Shift+Enter ends the round, Esc pauses, Enter submits
  // (and confirms on the title / win / lose screens). R restarts only
  // off-play: keyMode() returns 'typing' while playing and 'over' on the
  // title, pause, win and lose screens, and R is ignored while playing.
  const mode = keyMode || (() => 'over');
  const down = (e) => {
    if (e.code === 'Enter' && e.shiftKey) {
      input.endRound = true;
      e.preventDefault();
    } else if (e.code === 'Enter') {
      input.submit = true;
      input.confirm = true;
    } else if (e.code === 'Backspace') {
      // Counted, not a flag: three fast presses must delete three letters,
      // even if they all land between two frames.
      input.backspace += 1;
      e.preventDefault();
    } else if (e.code === 'Space') {
      input.bank = true;
      e.preventDefault();
    } else if (e.code === 'Escape') {
      input.pause = true;
    } else if (e.code === 'KeyR') {
      if (mode() === 'over') input.restart = true;
      else input.typed += 'R';
    } else if (e.code === 'ArrowLeft') {
      input.panLeft = true;
      e.preventDefault();
    } else if (e.code === 'ArrowRight') {
      input.panRight = true;
      e.preventDefault();
    } else if (/^Key[A-Z]$/.test(e.code)) {
      input.typed += e.code.slice(3);
    }
  };
  const move = (e) => {
    const r = element.getBoundingClientRect();
    input.pointerX = (e.clientX - r.left) * (element.width / r.width);
    input.pointerY = (e.clientY - r.top) * (element.height / r.height);
  };
  const click = (e) => {
    move(e);
    input.pointerDown = true;
  };
  window.addEventListener('keydown', down);
  element.addEventListener('pointermove', move);
  element.addEventListener('pointerdown', click);
  element.setAttribute('tabindex', '0');
  return () => {
    window.removeEventListener('keydown', down);
    element.removeEventListener('pointermove', move);
    element.removeEventListener('pointerdown', click);
  };
}

// Clear every one-shot flag after the step consumed it.
export function clearOneShots(input) {
  input.typed = '';
  input.backspace = 0;
  input.submit = false;
  input.bank = false;
  input.endRound = false;
  input.confirm = false;
  input.pause = false;
  input.restart = false;
  input.panLeft = false;
  input.panRight = false;
  input.pointerDown = false;
}

// Hit regions, computed from the same LAYOUT render.js draws, so a click
// and its button never disagree about where the button is.
export function tileRect(i) {
  const r = LAYOUT.rack;
  const total = 7 * r.tile + 6 * r.gap;
  const x0 = r.x + (r.w - total) / 2;
  return { x: x0 + i * (r.tile + r.gap), y: r.y, w: r.tile, h: r.h };
}

export function panRect(pan) {
  if (pan === 'left') return { x: 314, y: 215, w: 172, h: 130 };
  return { x: 794, y: 215, w: 172, h: 130 };
}

export function inRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

// What did this pointer press hit? 'tile:3', 'pan:left', 'submit', 'bank',
// 'endRound', 'start', 'again', or null.
export function hitAt(x, y, screen) {
  if (screen === 'title') {
    if (inRect(x, y, LAYOUT.buttons.start)) return 'start';
    return null;
  }
  if (screen === 'win' || screen === 'lose') {
    if (inRect(x, y, LAYOUT.buttons.again)) return 'again';
    return null;
  }
  if (screen !== 'playing') return null;
  for (let i = 0; i < 7; i += 1) {
    if (inRect(x, y, tileRect(i))) return `tile:${i}`;
  }
  if (inRect(x, y, panRect('left'))) return 'pan:left';
  if (inRect(x, y, panRect('right'))) return 'pan:right';
  if (inRect(x, y, LAYOUT.buttons.submit)) return 'submit';
  if (inRect(x, y, LAYOUT.buttons.bank)) return 'bank';
  if (inRect(x, y, LAYOUT.buttons.endRound)) return 'endRound';
  return null;
}
