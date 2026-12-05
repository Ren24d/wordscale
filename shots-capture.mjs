// Capture the 4 BANK OR TIP screenshots with headless home Chrome via
// Playwright: serve game/ over HTTP, open each ?shot= scene, wait for the
// ready flag, capture 1280x480, verify size and dimensions.
// Usage: node shots-capture.mjs   (run from the word-game directory)
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const here = fileURLToPath(new URL('.', import.meta.url));
const root = join(here, 'game');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png' };

const server = createServer((req, res) => {
  const url = decodeURIComponent((req.url || '/').split('?')[0]);
  const path = join(root, url === '/' ? 'index.html' : url);
  if (!path.startsWith(root) || !existsSync(path)) {
    res.writeHead(404);
    res.end('not found');
    return;
  }
  res.writeHead(200, { 'content-type': types[extname(path)] || 'application/octet-stream' });
  res.end(readFileSync(path));
});

await new Promise((resolve) => server.listen(8081, resolve));

const SHOTS = [
  ['title', '01-wordscale-title.png'],
  ['gameplay', '02-wordscale-gameplay.png'],
  ['decision', '03-wordscale-decision.png'],
  ['win', '04-wordscale-win.png'],
];

const browser = await chromium.launch({
  executablePath: '/home/hatch/chrome-home/extracted/opt/google/chrome/chrome',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});
let failed = false;
try {
  for (const [shot, file] of SHOTS) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 480 } });
    const errors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(String(err)));
    await page.goto(`http://localhost:8081/index.html?shot=${shot}&seed=1`, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__ready === true, null, { timeout: 15000 });
    await page.waitForTimeout(150);
    await page.screenshot({ path: join(here, 'screenshots', file) });
    const size = statSync(join(here, 'screenshots', file)).size;
    const state = await page.evaluate(() => {
      const g = window.__game && window.__game.game;
      return g ? { screen: g.screen, banked: g.banked, round: g.round, left: g.leftWeight, right: g.rightWeight } : null;
    });
    console.log(`${file}: ${size} bytes (${(size / 1024).toFixed(1)} KiB, limit 256 KiB) ${size <= 262144 ? 'OK' : 'OVER'} state=${JSON.stringify(state)} errors=${errors.length ? errors.join(' | ') : 'none'}`);
    if (size > 262144 || errors.length > 0) failed = true;
    await page.close();
  }
} finally {
  await browser.close();
  server.close();
}
if (failed) process.exitCode = 1;
console.log(failed ? 'CAPTURE FAILED' : 'CAPTURE OK');
