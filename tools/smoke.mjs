// Plays the real game for a few seconds in headless Chrome with key presses and clicks, reports any
// page error and the screen-reader status line, and saves a frame to the path given (outside game/).
//   node tools/smoke.mjs <path to playwright-core> <frame.png>
import { createServer } from 'node:http';
import { readFileSync, statSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const [playwrightPath, framePath] = process.argv.slice(2);
const { chromium } = await import(pathToFileURL(join(playwrightPath, 'index.mjs')).href);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript' };
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const file = join(root, 'game', path === '/' ? 'index.html' : path);
  try {
    statSync(file);
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
    res.end(readFileSync(file));
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('requestfailed', (r) => errors.push(`request failed: ${r.url()}`));
await page.goto(`http://127.0.0.1:${server.address().port}/`);
await page.waitForTimeout(500);
await page.mouse.click(640, 375); // the RUN FOR IT button
const log = [];
for (let i = 0; i < 24; i += 1) {
  await page.keyboard.press(i % 3 === 0 ? 'Space' : i % 3 === 1 ? 'ArrowDown' : 'ShiftLeft');
  await page.waitForTimeout(250);
  log.push(await page.textContent('#status'));
}
await page.keyboard.press('KeyP');
await page.waitForTimeout(200);
await page.screenshot({ path: framePath });
console.log(JSON.stringify({ errors, status: [...new Set(log)] }, null, 1));
await browser.close();
server.close();
