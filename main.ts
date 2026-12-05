// BANK OR TIP submission builder (Node 22, standard library only).
//
// What the game is: the game/ directory next to this file, plain static
// files a desktop browser loads offline (game/index.html plus its ES
// modules; no library, no network request). What this program does: it
// hands that directory in. It copies game/ and screenshots/ beside this
// file into the output directory and writes output/dossier.json, the
// summary the judge reads, using the vendored make.fun library.
//
// Run it from anywhere; the output goes to /output unless the grader's
// stand-in is set:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// To play locally instead, serve the game directly:
//   node serve.ts, then open http://localhost:8081.

import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

// The folder this file lives in, and where the entry goes.
const ENTRY_DIR = fileURLToPath(new URL('.', import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps, restated here so a refusal is caught locally
// before the dossier builder stops at it: only text_max_bytes shapes
// the bytes; the rest refuse an entry the scorer would refuse anyway
// (more than 4 screenshots or one over 256 KiB; more than 993 files in
// game/ or 48 MiB of game files in all; a path under game/ over 1000
// bytes).
const SCORER_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const SHOT_NAME = /^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/;
const INDEX_MAX_BYTES = 1048576;

// Copy the entry into the output directory: the whole game, then the
// screenshots if the folder exists (an empty screenshots/ folder is
// still created, so a missing one is a build failure, not a crash).
function stageEntry(): void {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  fs.cpSync(path.join(ENTRY_DIR, 'game'), path.join(OUTPUT_DIR, 'game'), { recursive: true });
  fs.mkdirSync(path.join(OUTPUT_DIR, 'screenshots'), { recursive: true });
  if (fs.existsSync(path.join(ENTRY_DIR, 'screenshots'))) {
    fs.cpSync(path.join(ENTRY_DIR, 'screenshots'), path.join(OUTPUT_DIR, 'screenshots'), { recursive: true });
  }
}

// One flat pass over a directory tree: every file below it, as
// "relative/path size" lines, deepest first in no particular order.
// The caller sorts; the walk itself is iterative (an explicit stack),
// so a deep tree cannot overflow the call stack.
function walkFiles(root: string): { rel: string; bytes: number }[] {
  const found: { rel: string; bytes: number }[] = [];
  const stack: { dir: string; prefix: string }[] = [{ dir: root, prefix: '' }];
  while (stack.length > 0) {
    const { dir, prefix } = stack.pop()!;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) stack.push({ dir: path.join(dir, entry.name), prefix: rel });
      else if (entry.isFile()) found.push({ rel, bytes: fs.statSync(path.join(dir, entry.name)).size });
    }
  }
  return found;
}

// The staged tree as a build log: one "path size" line per file, sorted.
function describeStagedTree(): string[] {
  return walkFiles(OUTPUT_DIR)
    .map((f) => `${f.rel} ${f.bytes}`)
    .sort();
}

// Every cap violation visible from the staged tree alone, one line each.
// buildDossier is the authority and stops at the first refusal it meets;
// this runs only then, so one failed run names all of them at once
// instead of one at a time.
function auditStagedTree(): string[] {
  const problems: string[] = [];
  const fmt = (v: number): string => v.toLocaleString('en-US');
  const maxFiles = SCORER_CAPS.game_max_files ?? Infinity;
  const maxBytes = SCORER_CAPS.game_max_bytes ?? Infinity;
  const maxShots = SCORER_CAPS.screenshots?.max ?? 4;
  const maxShotBytes = SCORER_CAPS.screenshots?.max_bytes ?? 262144;

  let gameFiles: { rel: string; bytes: number }[] = [];
  try {
    gameFiles = walkFiles(path.join(OUTPUT_DIR, 'game'));
  } catch {
    problems.push('dossier: game/ is missing or not a directory');
    return problems;
  }
  if (gameFiles.length > maxFiles) {
    problems.push(`dossier cap: game/ has ${fmt(gameFiles.length)} files (max ${fmt(SCORER_CAPS.game_max_files ?? 0)})`);
  }
  const gameBytes = gameFiles.reduce((sum, f) => sum + f.bytes, 0);
  if (gameBytes > maxBytes) {
    problems.push(`dossier cap: game/ files come to ${fmt(gameBytes)} bytes (max ${fmt(SCORER_CAPS.game_max_bytes ?? 0)})`);
  }
  const index = gameFiles.find((f) => f.rel === 'index.html');
  if (!index) problems.push('dossier: game/index.html is missing');
  else if (index.bytes > INDEX_MAX_BYTES) {
    problems.push(`dossier cap: game/index.html is ${fmt(index.bytes)} bytes (max ${fmt(INDEX_MAX_BYTES)})`);
  }

  let shots: string[] = [];
  try {
    shots = fs.readdirSync(path.join(OUTPUT_DIR, 'screenshots')).filter((name) => !name.startsWith('.')).sort();
  } catch {
    problems.push('dossier: screenshots/ is missing or not a directory');
  }
  if (shots.length > maxShots) {
    problems.push(`dossier cap: screenshots/ has ${shots.length} files (max ${maxShots})`);
  }
  if (shots.length === 0) problems.push('dossier: screenshots/ holds no image');
  for (const name of shots) {
    const shotPath = path.join(OUTPUT_DIR, 'screenshots', name);
    if (!SHOT_NAME.test(name)) {
      problems.push(`dossier: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
    }
    const bytes = fs.statSync(shotPath).size;
    if (bytes > maxShotBytes) {
      problems.push(`dossier cap: screenshots/${name} is ${fmt(bytes)} bytes (max ${fmt(maxShotBytes)})`);
    }
    const head = Buffer.alloc(8);
    const fd = fs.openSync(shotPath, 'r');
    try {
      fs.readSync(fd, head, 0, 8, 0);
    } finally {
      fs.closeSync(fd);
    }
    const isPng = head.equals(PNG_MAGIC);
    const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
    if (!isPng && !isJpeg) problems.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG`);
  }
  return problems;
}

// Stage, build the dossier, and report what was written. A refusal
// from the builder is not a crash: list every violation, then exit 1.
function run(): void {
  stageEntry();
  try {
    const dossier = buildDossier(OUTPUT_DIR, SCORER_CAPS);
    fs.writeFileSync(path.join(OUTPUT_DIR, 'dossier.json'), dossier);
    console.log(`wrote ${path.join(OUTPUT_DIR, 'dossier.json')} (${dossier.length} bytes)`);
    console.log(describeStagedTree().join('\n'));
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    const problems = auditStagedTree();
    console.error(`main.ts: no dossier.json written (${problems.length} reason${problems.length === 1 ? '' : 's'}):`);
    for (const line of problems) console.error(`  ${line}`);
    console.error(`(buildDossier stopped at the first it met: ${err.message})`);
    process.exitCode = 1;
  }
}

run();
