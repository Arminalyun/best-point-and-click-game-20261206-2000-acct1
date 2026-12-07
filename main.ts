// The Clockmaker's Last Key — a complete point and click game (Node 22,
// standard library only). The game is this directory's game/ folder: plain
// static files a desktop browser loads offline (game/index.html and its ES
// modules, no library, no network request). This program hands it in: it
// copies game/ and screenshots/ from beside this file to /output and writes
// /output/dossier.json, the summary the judge reads, with the vendored
// make.fun library.
//
// Dotfiles and dot-segments are never copied: a stray .gitkeep in /output
// breaks the gate, so the copy below walks the tree and skips every path
// whose segment starts with a dot.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Copy a directory tree, skipping every entry whose name starts with a dot,
// so no .gitkeep, .DS_Store or hidden file ever reaches /output.
function copyClean(srcDir, dstDir) {
  mkdirSync(dstDir, { recursive: true });
  for (const entry of readdirSync(srcDir)) {
    if (entry.startsWith('.')) continue;
    const src = join(srcDir, entry);
    const dst = join(dstDir, entry);
    if (statSync(src).isDirectory()) copyClean(src, dst);
    else copyFileSync(src, dst);
  }
}

mkdirSync(out, { recursive: true });
copyClean(join(here, 'game'), join(out, 'game'));
if (existsSync(join(here, 'screenshots'))) {
  copyClean(join(here, 'screenshots'), join(out, 'screenshots'));
}

// The scorer's own caps: only text_max_bytes shapes the bytes; the others
// refuse an entry the scorer would refuse (more than 4 screenshots or one
// over 256 KiB; more than 993 files in game/ or 48 MiB of game files in all,
// or a path under game/ over 1000 bytes).
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossierPath = join(out, 'dossier.json');
  writeFileSync(dossierPath, buildDossier(out, caps));
  // The gate refuses a dossier over 1,572,864 bytes (1536 KiB): say so now,
  // while there is still time to shrink it, instead of at submission.
  const dossierBytes = statSync(dossierPath).size;
  if (dossierBytes > 1572864) {
    console.error(`dossier too large: ${dossierBytes} bytes, over the 1572864 cap`);
    process.exitCode = 1;
  }
  const gameFiles = readdirSync(join(out, 'game'), { recursive: true }).length;
  const shots = existsSync(join(out, 'screenshots'))
    ? readdirSync(join(out, 'screenshots')).filter((f) => !f.startsWith('.'))
    : [];
  console.log(`dossier.json written: ${gameFiles} game files, ${shots.length} screenshots, ${dossierBytes} bytes`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`dossier refused: ${err.message}`);
  process.exitCode = 1;
}
