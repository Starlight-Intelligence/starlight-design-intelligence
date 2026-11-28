import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium } from 'playwright';

const consumer = resolve(import.meta.dirname, '../examples/next-app');
const port = '4189';
const url = `http://127.0.0.1:${port}/orbital-glass`;
const server = spawn(process.execPath, [
  'node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', port,
], { cwd: consumer, stdio: 'inherit' });

const output = resolve(import.meta.dirname, '../test-results/orbital-glass');
await mkdir(output, { recursive: true });

const profiles = [
  { name: 'desktop', viewport: { width: 1440, height: 900 }, replay: true },
  { name: 'tablet', viewport: { width: 768, height: 1024 }, replay: true },
  { name: 'phone', viewport: { width: 375, height: 812 }, replay: true },
  { name: 'reduced transparency', viewport: { width: 375, height: 812 }, solid: true, replay: false },
  { name: '320px reflow', viewport: { width: 320, height: 700 }, replay: true },
  { name: 'reduced motion', viewport: { width: 393, height: 852 }, reducedMotion: 'reduce', replay: false },
  { name: 'forced colors', viewport: { width: 393, height: 852 }, forcedColors: 'active', replay: false },
];

let browser;
try {
  for (let attempt = 0; attempt < 30; attempt++) {
    const response = await fetch(url, { signal: AbortSignal.timeout(1000) }).catch(() => null);
    if (response?.ok) break;
    assert.equal(server.exitCode, null, 'Next.js server exited before the route was ready');
    assert(attempt < 29, 'Orbital Glass route did not become ready');
    await delay(200);
  }

  browser = await chromium.launch();
  for (const { name, replay: canReplay, solid, ...options } of profiles) {
    const page = await browser.newPage(options);
    page.setDefaultTimeout(5000);
    const browserErrors = [];
    page.on('pageerror', error => browserErrors.push(error.message));
    try {
      if (solid) {
        const cdp = await page.context().newCDPSession(page);
        await cdp.send('Emulation.setEmulatedMedia', {
          features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }],
        });
        assert(await page.evaluate(() => matchMedia('(prefers-reduced-transparency: reduce)').matches), name);
      }
      assert((await page.goto(url))?.ok(), name);
      assert(await page.getByRole('heading', { name: 'Orbital Glass', level: 1 }).isVisible(), name);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), name);
      const fonts = await page.evaluate(async () => {
        await document.fonts.ready;
        return Array.from(document.fonts).filter(font => font.status === 'loaded').map(font => font.family);
      });
      for (const family of ['Instrument Sans', 'Instrument Serif', 'IBM Plex Mono']) {
        assert(fonts.includes(family), `${name}: missing ${family}`);
      }

      const replay = page.getByRole('button', { name: 'Replay light' });
      assert.equal(await replay.isVisible(), canReplay, name);
      assert.equal(await page.locator('[data-replay]').count(), 0, name);
      if (canReplay) {
        await page.keyboard.press('Tab');
        assert(await replay.evaluate(button => button === document.activeElement), name);
        await page.keyboard.press('Enter');
        const state = await page.locator('[data-replay]').evaluate(async light => {
          const [animation] = light.getAnimations();
          const active = animation?.playState;
          await animation?.finished;
          return [active, animation?.playState];
        });
        assert.deepEqual(state, ['running', 'finished'], name);
        assert(await replay.evaluate(button => button === document.activeElement), name);
      }

      const relief = page.getByRole('button', { name: 'Solid relief' });
      const lens = page.locator('[data-part="lens"]');
      const hasOptics = () => lens.evaluate(node => getComputedStyle(node).backgroundImage !== 'none');
      const switchable = !solid && !options.forcedColors;
      assert.equal(await relief.isVisible(), switchable, name);
      assert.equal(await hasOptics(), switchable, name);
      await page.screenshot({ path: resolve(output, name + '.png'), fullPage: true });
      if (switchable) {
        await page.keyboard.press('Tab');
        assert(await relief.evaluate(button => button === document.activeElement), name);
        await page.keyboard.press('Space');
        assert.equal(await relief.getAttribute('aria-pressed'), 'true', name);
        assert.equal(await hasOptics(), false, name);
        assert.equal(await replay.isVisible(), false, name);
        await page.keyboard.press('Space');
        assert.equal(await relief.getAttribute('aria-pressed'), 'false', name);
        assert.equal(await hasOptics(), true, name);
        assert.equal(await page.locator('[data-replay]').count(), 0, name);
      }
      await page.addScriptTag({ path: resolve(import.meta.dirname, '../public/qa/axe.min.js') });
      const violations = await page.evaluate(async () => (await window.axe.run()).violations.map(({ id }) => id));
      assert.deepEqual(violations, [], name);
      assert.deepEqual(browserErrors, [], name);
      console.log(`PASS: ${name}`);
    } finally {
      await page.close();
    }
  }
} finally {
  await browser?.close();
  server.kill();
}
