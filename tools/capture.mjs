// Takes the game's screenshots in desktop Chrome from the game served by `node serve.ts`:
// opens each scene listed in shots.json at 1280 x 720, waits for window.__shotReady (the scene has
// played its seeded runs and drawn its frame) and saves a JPEG into screenshots/.
//   node serve.ts --port 8093
//   node tools/capture.mjs <path to playwright-core> [--base http://127.0.0.1:8093] [--only name] [--out dir]
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const args = process.argv.slice(2);
const option = (name, fallback) => {
  const i = args.indexOf(name);
  return i === -1 ? fallback : args[i + 1];
};
const playwrightPath = args[0];
if (!playwrightPath || playwrightPath.startsWith('--')) {
  console.error('usage: node tools/capture.mjs <path to playwright-core> [--base url] [--only name] [--out dir]');
  process.exit(2);
}
const base = option('--base', 'http://127.0.0.1:8080');
const only = option('--only', null);
const outDir = resolve(option('--out', join(root, 'screenshots')));
const chrome = option('--chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe');
const { chromium } = await import(pathToFileURL(join(playwrightPath, 'index.mjs')).href);

// Editors on Windows like to prepend a byte-order mark; JSON.parse refuses it.
const listing = readFileSync(join(root, 'shots.json'), 'utf8').replace(/^﻿/, '');
const shots = JSON.parse(listing).filter((s) => !only || s.name.includes(only));
const browser = await chromium.launch({ executablePath: chrome, headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
page.on('pageerror', (error) => console.error('page error:', error.message));
page.on('console', (msg) => {
  if (msg.type() === 'error') console.error('console:', msg.text());
});
mkdirSync(outDir, { recursive: true });
for (const shot of shots) {
  await page.goto(`${base}/index.html${shot.query}`);
  await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 120000 });
  const bytes = await page.screenshot({ type: 'jpeg', quality: 88 });
  writeFileSync(join(outDir, shot.name), bytes);
  console.log(`${shot.name}: ${bytes.length} bytes`);
}
await browser.close();
