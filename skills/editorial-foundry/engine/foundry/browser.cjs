// Headless Chromium worker: PDF, page PNGs and layout metrics for one HTML edition.
// Usage: node browser.cjs job.json   (job written by render.py)
const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  const job = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const browser = await chromium.launch();
  const out = { metrics: {}, fonts: [], errors: [] };
  try {
    const kind = job.kind; // 'doc' | 'deck'
    const vp = kind === 'deck' ? { width: 1280, height: 720 } : { width: 794, height: 1123 };
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: job.scale || 1.5 });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => out.errors.push(String(e)));
    await page.goto('file://' + job.html);
    await page.evaluate(() => document.fonts.ready);
    await page.emulateMedia({ media: 'print' });
    await page.waitForTimeout(150);

    out.fonts = await page.evaluate(() =>
      [...document.fonts].filter((f) => f.status === 'loaded').map((f) => `${f.family}|${f.weight}|${f.style}`));

    out.metrics = await page.evaluate((kind) => {
      const r = { pages: 0, overflow: [], clipped: [] };
      if (kind === 'doc') {
        document.querySelectorAll('.page').forEach((pg, i) => {
          r.pages++;
          const b = pg.querySelector('.body');
          const over = b.scrollHeight - b.clientHeight;
          if (over > 1) r.overflow.push({ page: i + 1, points: Math.round(over * 0.75) });
        });
      } else {
        document.querySelectorAll('.slide').forEach((s, i) => {
          r.pages++;
          s.querySelectorAll('.p.t').forEach((t) => {
            if (t.scrollHeight - t.clientHeight > 1.5 || t.scrollWidth - t.clientWidth > 1.5)
              r.clipped.push({ slide: i + 1, text: (t.textContent || '').slice(0, 60) });
          });
        });
      }
      return r;
    }, kind);

    if (job.pdf) await page.pdf({ path: job.pdf, preferCSSPageSize: true, printBackground: true });
    if (job.pngDir) {
      fs.mkdirSync(job.pngDir, { recursive: true });
      const els = await page.$$(kind === 'deck' ? '.slide' : '.page');
      let i = 1;
      for (const el of els) {
        await el.screenshot({ path: `${job.pngDir}/${String(i).padStart(2, '0')}.png` });
        i++;
      }
    }
    await ctx.close();

    if (job.figuresHtml) {
      const c2 = await browser.newContext({ viewport: { width: 1000, height: 800 }, deviceScaleFactor: 3 });
      const p2 = await c2.newPage();
      await p2.goto('file://' + job.figuresHtml);
      await p2.evaluate(() => document.fonts.ready);
      fs.mkdirSync(job.figuresDir, { recursive: true });
      for (const f of job.figures) {
        const el = await p2.$('#' + f);
        await el.screenshot({ path: `${job.figuresDir}/${f}.png` });
      }
      await c2.close();
    }
  } catch (e) {
    out.errors.push(String(e && e.stack ? e.stack : e));
  } finally {
    await browser.close();
  }
  fs.writeFileSync(job.result, JSON.stringify(out, null, 2));
  process.exit(out.errors.length ? 1 : 0);
})();
