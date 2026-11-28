// Gobble Getaway's hand-in for the make.fun turkey-run-game-01 bounty (Node 22, standard library only).
//
// The game itself is game/: static files a desktop browser plays offline (index.html and ES modules,
// no library, no network request). This program copies game/ and the screenshots to the output folder
// and writes dossier.json with the kit's vendored make.fun library, so the judge sees exactly what is
// played. Files are copied in sorted order and nothing depends on the clock, so two runs write the
// same bytes.
//
//   node serve.ts                                   play it at http://localhost:8080
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** The scorer's caps: more screenshots or bigger files than these are refused before judging. */
const LIMITS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Copies a directory tree file by file in name order, skipping dotfiles (editor and OS litter). */
function copyTree(from: string, to: string): number {
  mkdirSync(to, { recursive: true });
  let count = 0;
  for (const name of readdirSync(from).sort()) {
    if (name.startsWith('.')) continue;
    const source = join(from, name);
    const target = join(to, name);
    if (statSync(source).isDirectory()) count += copyTree(source, target);
    else {
      copyFileSync(source, target);
      count += 1;
    }
  }
  return count;
}

/** Refuses a screenshot the gate would refuse: a bad name, too many bytes, or not a JPEG or PNG. */
function checkScreenshot(name: string, bytes: Buffer): void {
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(name)) throw new Error(`screenshot ${name}: name the gate refuses`);
  if (bytes.length > LIMITS.screenshots.max_bytes) throw new Error(`screenshot ${name}: ${bytes.length} bytes, over ${LIMITS.screenshots.max_bytes}`);
  const jpeg = bytes[0] === 0xff && bytes[1] === 0xd8;
  const png = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  if (!jpeg && !png) throw new Error(`screenshot ${name}: not a JPEG or PNG`);
}

if (!existsSync(join(here, 'game', 'index.html'))) throw new Error('game/index.html is missing: nothing to play');
mkdirSync(out, { recursive: true });
const gameFiles = copyTree(join(here, 'game'), join(out, 'game'));
for (const name of readdirSync(join(here, 'screenshots')).sort()) {
  if (!name.startsWith('.')) checkScreenshot(name, readFileSync(join(here, 'screenshots', name)));
}
const shots = copyTree(join(here, 'screenshots'), join(out, 'screenshots'));
if (shots < 3 || shots > LIMITS.screenshots.max) throw new Error(`screenshots/ must hold 3 or 4 images, found ${shots}`);
writeFileSync(join(out, 'dossier.json'), buildDossier(out, LIMITS));
console.log(`Gobble Getaway (Pip vs. the Hollis Farm) handed in: ${gameFiles} game files, ${shots} screenshots, dossier.json`);
