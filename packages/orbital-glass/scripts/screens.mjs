#!/usr/bin/env node
// Headless Chromium screenshots of the specimen and component sheet.
// Usage: node scripts/screens.mjs [round-label]
// Writes docs/screens/<page>-<viewport>[-<label>].png and prints console errors.
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, normalize } from 'node:path';
import { ROOT } from './tokens-lib.mjs';

const require = createRequire(import.meta.url);
let playwright;
try { playwright = require('playwright'); }
catch { playwright = require(require.resolve('playwright', { paths: [process.cwd(), join(ROOT, '..', '..'), '/usr/lib/node_modules', '/usr/local/lib/node_modules'] })); }

const label = process.argv[2] ? `-${process.argv[2]}` : '';
const shots = [
  { page: 'specimen', w: 1440, h: 900, approve: true },
  { page: 'specimen', w: 390, h: 844, mobile: true },
  { page: 'specimen', w: 1440, h: 900, full: true },
  { page: 'specimen', w: 390, h: 844, mobile: true, full: true },
  { page: 'specimen', w: 1440, h: 900, reduced: true, scrollTo: '#trajectory', tag: 'reduced-motion-trajectory' },
  { page: 'specimen', w: 1440, h: 900, scrollFrac: 0.45, scrollTo: '#trajectory', tag: 'trajectory-mid-scroll' },
  { page: 'specimen', w: 390, h: 844, mobile: true, scrollFrac: 0.6, scrollTo: '#trajectory', tag: 'trajectory-mid-scroll' },
  { page: 'specimen', w: 1440, h: 900, command: true, tag: 'command-open' },
  { page: 'components', w: 1440, h: 900, full: true },
  { page: 'components', w: 390, h: 844, mobile: true, full: true },
];

// Fonts are blocked over file:// (CORS), so serve the package over loopback HTTP.
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };
const server = createServer(async (req, res) => {
  const rel = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([/\\])+/, '');
  if (rel.startsWith('..')) { res.writeHead(403).end(); return; }
  try { const body = await readFile(join(ROOT, rel)); res.writeHead(200, { 'content-type': TYPES[extname(rel)] ?? 'application/octet-stream' }).end(body); }
  catch { res.writeHead(404).end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;

const browser = await playwright.chromium.launch();
let errors = 0;
for (const s of shots) {
  const ctx = await browser.newContext({
    viewport: { width: s.w, height: s.h }, deviceScaleFactor: s.full ? 1 : 2, // full-page shots are long; 1x keeps the repo light
    isMobile: !!s.mobile, hasTouch: !!s.mobile,
    reducedMotion: s.reduced ? 'reduce' : 'no-preference',
  });
  const page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error') { errors++; console.error(`[${s.page}] console error: ${m.text()}`); } });
  page.on('pageerror', e => { errors++; console.error(`[${s.page}] page error: ${e.message}`); });
  await page.goto(`${base}/${s.page}.html`, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  if (s.full) {
    // Walk the page so once-only reveals fire, then return to the top.
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 400) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 40)); }
      window.scrollTo(0, 0); await new Promise(r => setTimeout(r, 900));
    });
  }
  if (s.scrollTo) {
    await page.evaluate(async ({ sel, frac }) => {
      const el = document.querySelector(sel);
      const top = el.getBoundingClientRect().top + window.scrollY;
      const span = Math.max(0, el.offsetHeight - window.innerHeight);
      window.scrollTo(0, top + span * (frac ?? 0));
      await new Promise(r => setTimeout(r, 2200));
    }, { sel: s.scrollTo, frac: s.scrollFrac });
  }
  // The composed screen is shown just after a reviewer approved frame 07, so the toast is real state.
  if (s.approve) { await page.click('[data-action="approve"]'); await page.mouse.move(0, 0); await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(600); }
  if (s.command) { await page.keyboard.press('Control+k'); await page.keyboard.press('ArrowDown'); await page.waitForTimeout(500); }
  const name = `${s.page}-${s.w}x${s.h}${s.full ? '-full' : ''}${s.tag ? '-' + s.tag : ''}${label}.png`;
  await page.screenshot({ path: join(ROOT, 'docs', 'screens', name), fullPage: !!s.full });
  console.log(`wrote docs/screens/${name}`);
  await ctx.close();
}
await browser.close();
server.close();
console.log(`${shots.length} screenshots, ${errors} console errors`);
process.exit(errors ? 1 : 0);
