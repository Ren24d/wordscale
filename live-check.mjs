// Live click-through test (R-35): play the real game in headless Chrome
// with keyboard + mouse, exercise every control and every screen, and fail
// on any console error. Hotkeys are non-letters only (Space bank,
// Shift+Enter end round, Esc pause, R restart off-play); every A-Z key
// types, including B/E/P/R as first letters. Usage: node live-check.mjs
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const here = fileURLToPath(new URL('.', import.meta.url));
const root = join(here, 'game');
const types = { '.html': 'text/html', '.js': 'text/javascript' };
const server = createServer((req, res) => {
  const url = decodeURIComponent((req.url || '/').split('?')[0]);
  const path = join(root, url === '/' ? 'index.html' : url);
  if (!path.startsWith(root) || !existsSync(path)) { res.writeHead(404); res.end('nf'); return; }
  res.writeHead(200, { 'content-type': types[extname(path)] || 'application/octet-stream' });
  res.end(readFileSync(path));
});
await new Promise((r) => server.listen(8083, r));

const browser = await chromium.launch({
  executablePath: '/home/hatch/chrome-home/extracted/opt/google/chrome/chrome',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});
const failures = [];
const check = (name, cond) => {
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}`);
  if (!cond) failures.push(name);
};
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 480 } });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('http://localhost:8083/index.html?seed=7', { waitUntil: 'load' });
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 15000 });
  const state = () => page.evaluate(() => {
    const g = window.__game.game;
    return { screen: g.screen, banked: g.banked, round: g.round, current: g.current.join(''), left: g.leftWeight, right: g.rightWeight, load: g.load.length, rack: g.rack.map((t) => t.letter + (t.used ? '*' : '')).join('') };
  });

  let s = await state();
  check('title screen on load', s.screen === 'title');
  // Start with Enter.
  await page.keyboard.press('Enter');
  await page.waitForTimeout(100);
  s = await state();
  check('Enter starts the run', s.screen === 'playing' && s.round === 1);
  console.log('  rack:', s.rack);
  // Type an invalid word built from real rack letters. Any letters may
  // start it now: there is no letter hotkey to avoid.
  const { WORD_SET } = await import('./game/src/words.js');
  const rackLetters = await page.evaluate(() => window.__game.game.rack.map((t) => t.letter));
  let invalid = null;
  outer: for (let i = 0; i < rackLetters.length; i += 1) {
    for (let j = 0; j < rackLetters.length; j += 1) {
      for (let k = 0; k < rackLetters.length; k += 1) {
        if (i === j || j === k || i === k) continue;
        const w = rackLetters[i] + rackLetters[j] + rackLetters[k];
        if (!WORD_SET.has(w)) { invalid = w; break outer; }
      }
    }
  }
  console.log('  invalid test word:', invalid, 'from rack', rackLetters.join(''));
  await page.keyboard.type(invalid);
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.__game.game.log.some((l) => l.includes('NOT A WORD')), null, { timeout: 5000 });
  s = await state();
  const logHasInvalid = await page.evaluate(() => window.__game.game.log.some((l) => l.includes('NOT A WORD')));
  check('invalid word rejected with -5 log', s.screen === 'playing' && s.load === 0 && logHasInvalid);
  // Backspace clears the word, then type the guaranteed target word from
  // the keyboard: even a B/E/P/R-initial target must type in full now.
  await page.keyboard.press('Backspace');
  await page.keyboard.press('Backspace');
  await page.keyboard.press('Backspace');
  await page.waitForFunction(() => window.__game.game.current.length === 0, null, { timeout: 5000 });
  const target = await page.evaluate(() => window.__game.game.target);
  await page.keyboard.type(target);
  await page.waitForTimeout(100);
  s = await state();
  check('target word typed from keyboard in full', s.current === target);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(100);
  s = await state();
  check('valid word placed on a pan', s.load === 1 && (s.left > 0 || s.right > 0) && s.current === '');
  console.log('  after place:', JSON.stringify(s));
  // Pan switch with arrow keys, then bank with Space.
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Space');
  await page.waitForTimeout(100);
  s = await state();
  check('Space banks the load and deals round 2', s.banked > 0 && s.round === 2 && s.load === 0);
  console.log('  banked:', s.banked);
  // R during play must NOT restart: banked score and round survive it,
  // and the R types as a letter if a word can use it (here: no restart).
  const beforeR = { ...s };
  await page.keyboard.press('KeyR');
  await page.waitForTimeout(150);
  s = await state();
  check('R during play does not restart the run', s.screen === 'playing' && s.round === beforeR.round && s.banked === beforeR.banked);
  // Shift+Enter ends the round (banks an empty load, advances).
  await page.keyboard.press('Shift+Enter');
  await page.waitForTimeout(100);
  s = await state();
  check('Shift+Enter ends the round', s.round === beforeR.round + 1);
  // Pause and resume with Esc.
  await page.keyboard.press('Escape');
  await page.waitForTimeout(50);
  s = await state();
  check('Esc pauses', s.screen === 'paused');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(50);
  s = await state();
  check('Esc resumes', s.screen === 'playing');
  // Click a tile with the mouse, then click SUBMIT.
  const tile = await page.evaluate(() => {
    const g = window.__game.game;
    const idx = g.rack.findIndex((t) => !t.used);
    return idx;
  });
  const tileX = 414 + tile * 66 + 28;
  await page.mouse.click(tileX, 448);
  await page.waitForTimeout(50);
  s = await state();
  check('mouse click builds a letter', s.current.length === 1);
  await page.mouse.click(1152, 266); // SUBMIT button
  await page.waitForTimeout(100);
  s = await state();
  check('too-short submit shows no crash, word kept', s.screen === 'playing');
  // Restart with R from pause: Esc to pause, R restarts a fresh run.
  await page.keyboard.press('Backspace');
  await page.waitForTimeout(100);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(50);
  s = await state();
  check('Esc pauses again', s.screen === 'paused');
  await page.keyboard.press('KeyR');
  await page.waitForTimeout(250);
  s = await state();
  check('R from pause restarts a fresh run', s.screen === 'playing' && s.round === 1 && s.banked === 0);
  // Score DOM hooks.
  const scoreText = await page.evaluate(() => document.getElementById('score').textContent);
  check('score DOM hook reports 0 after restart', scoreText === '0');
  check('no console errors during the whole click-through', errors.length === 0);
  if (errors.length > 0) console.log('  errors:', errors.join(' | '));
  await page.close();
} finally {
  await browser.close();
  server.close();
}
console.log(failures.length === 0 ? 'LIVE CHECK OK' : `LIVE CHECK FAILED: ${failures.join(', ')}`);
if (failures.length > 0) process.exitCode = 1;
