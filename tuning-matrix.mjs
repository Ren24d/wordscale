// Tuning matrix (spec section 9.3): 100 seeded runs per strategy.
//   efficient: split-plan autopilot, lightest pan, bank when the rack is spent
//   careless: shortest word first, always the same pan, never balances
//   short:    only 3-letter words
// Usage: node tuning-matrix.mjs
import { autoRun } from './game/src/shots.js';

for (const strat of ['efficient', 'careless', 'short']) {
  let wins = 0;
  let tips = 0;
  const scores = [];
  for (let s = 1; s <= 100; s += 1) {
    const g = autoRun(s, strat);
    if (g.screen === 'win') wins += 1;
    tips += g.tips;
    scores.push(g.banked);
  }
  const avg = Math.round(scores.reduce((a, b) => a + b, 0) / 100);
  console.log(`${strat}: wins ${wins}/100, avg banked ${avg}, min ${Math.min(...scores)}, max ${Math.max(...scores)}, tips/run ${(tips / 100).toFixed(2)}`);
}
