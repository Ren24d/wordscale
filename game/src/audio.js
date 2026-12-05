// Audio: WebAudio beeps only, no audio files, no network. Created lazily
// on the first user gesture; a browser without audio just stays silent.
export function createAudio() {
  return { ctx: null, muted: false };
}

export function ensureAudio(audio) {
  if (audio.ctx || typeof window === 'undefined') return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audio.ctx = new AC();
  } catch (e) {
    audio.ctx = null;
  }
}

function beep(audio, freq, dur, type, gain) {
  if (!audio.ctx || audio.muted) return;
  try {
    const t = audio.ctx.currentTime;
    const osc = audio.ctx.createOscillator();
    const g = audio.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(gain || 0.08, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g);
    g.connect(audio.ctx.destination);
    osc.start(t);
    osc.stop(t + dur);
  } catch (e) {
    // Audio is decoration: a failure here must never break the game.
  }
}

export function playPlace(audio) { beep(audio, 520, 0.09, 'triangle', 0.07); }
export function playInvalid(audio) { beep(audio, 140, 0.18, 'sawtooth', 0.06); }
export function playBank(audio) {
  beep(audio, 660, 0.1, 'triangle', 0.08);
  beep(audio, 880, 0.14, 'triangle', 0.08);
}
export function playTip(audio) { beep(audio, 90, 0.4, 'sawtooth', 0.09); }
export function playWin(audio) {
  beep(audio, 523, 0.12, 'triangle', 0.08);
  beep(audio, 659, 0.12, 'triangle', 0.08);
  beep(audio, 784, 0.22, 'triangle', 0.08);
}
export function playLose(audio) { beep(audio, 220, 0.3, 'triangle', 0.07); }
