// Takes the game's screenshots: serves game/ on a local port, opens each scene in shots.json in
// desktop Chrome at 1280 x 720, waits for window.__shotReady and saves a JPEG into screenshots/.
//   node tools/capture.mjs <path to playwright-core> [chrome executable]
import { createServer } from 'node:http';
import { readFileSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const gameDir = join(root, 'game');
const [playwrightPath, chromePath = 'C:/Program Files/Google/Chrome/Application/chrome.exe'] = process.argv.slice(2);
if (!playwrightPath) {
  console.error('usage: node tools/capture.mjs <path to playwright-core> [chrome]');
  process.exit(2);
}
const { chromium } = await import(pathToFileURL(join(playwrightPath, 'index.mjs')).href);

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png' };
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const file = join(gameDir, path.endsWith('/') ? path + 'index.html' : path);
  try {
    statSync(file);
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
    res.end(readFileSync(file));
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const port = server.address().port;

const shots = JSON.parse(readFileSync(join(root, 'shots.json'), 'utf8'));
const browser = await chromium.launch({ executablePath: chromePath, headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
page.on('pageerror', (error) => console.error('page error:', error.message));
mkdirSync(join(root, 'screenshots'), { recursive: true });
for (const shot of shots) {
  await page.goto(`http://127.0.0.1:${port}/index.html${shot.query}`);
  await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 30000 });
  const bytes = await page.screenshot({ type: 'jpeg', quality: 86 });
  writeFileSync(join(root, 'screenshots', shot.name), bytes);
  console.log(`${shot.name}: ${bytes.length} bytes`);
}
await browser.close();
server.close();
