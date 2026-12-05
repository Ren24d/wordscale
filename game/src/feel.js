// Feel: the small visual-only layer. Shake on an invalid word, the beam
// settling after a placement, the TIP jolt. Nothing here touches the sim:
// feel is drawn from the world, never fed back into it.
export function createFeel() {
  return {
    trauma: 0,
    panDrop: 0,
    panDropTarget: 0,
    invalidUntil: 0,
    reducedMotion: false,
  };
}

// A short shake. trauma 1 is the TIP jolt, 0.35 the invalid-word shake.
export function feedback(feel, kind) {
  if (feel.reducedMotion) return;
  if (kind === 'tip') feel.trauma = 1;
  else if (kind === 'invalid') feel.trauma = 0.35;
  else if (kind === 'place') feel.trauma = Math.max(feel.trauma, 0.12);
}

export function decayTrauma(feel) {
  feel.trauma = Math.max(0, feel.trauma - 0.05);
  feel.panDrop += (feel.panDropTarget - feel.panDrop) * 0.2;
}

// Current shake offset in pixels, from trauma squared so small shakes
// stay small and the TIP jolt really lands.
export function shakeOffset(feel, tick) {
  if (feel.trauma <= 0) return { x: 0, y: 0 };
  const mag = feel.trauma * feel.trauma * 9;
  const a = tick * 0.9;
  return { x: Math.sin(a * 1.7) * mag, y: Math.cos(a * 2.3) * mag * 0.6 };
}
