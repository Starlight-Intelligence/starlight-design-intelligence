const { chromium } = require('playwright');
const fs = require('fs');
const out = process.argv[2];
const targets = JSON.parse(process.argv[3]);
const widths = [375, 768, 1440];
const SLOP = /\b(unlock|unleash|revolutioniz\w*|game[- ]chang\w*|seamless\w*|supercharg\w*|elevate|delve|harness the power|cutting[- ]edge|next[- ]level|transform your|empower\w*|leverag\w*|journey|effortless\w*|10x|limitless|magic(al)?|ai[- ]powered|reimagin\w*|future of)\b/gi;
(async () => {
  const browser = await chromium.launch();
  const report = [];
  for (const t of targets) {
    for (const w of widths) {
      const ctx = await browser.newContext({ viewport: { width: w, height: w === 375 ? 812 : (w === 768 ? 1024 : 900) }, deviceScaleFactor: 1 });
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', e => errors.push(String(e.message).slice(0, 160)));
      let status = 0; const t0 = Date.now();
      try { const r = await page.goto(t.url, { waitUntil: 'networkidle', timeout: 45000 }); status = r ? r.status() : 0; }
      catch (e) { errors.push('nav: ' + e.message.slice(0, 120)); }
      await page.waitForTimeout(1500);
      const ms = Date.now() - t0;
      const slug = t.id + '-' + w;
      await page.screenshot({ path: `${out}/${slug}-fold.png` });
      if (w === 1440 || w === 375) await page.screenshot({ path: `${out}/${slug}-full.png`, fullPage: true }).catch(()=>{});
      const m = await page.evaluate(() => {
        const txt = document.body.innerText || '';
        const imgs = [...document.images];
        const vis = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
        const fonts = new Set([...document.querySelectorAll('h1,h2,h3,p,a,button,span')].slice(0, 400).map(e => getComputedStyle(e).fontFamily.split(',')[0].trim()));
        const glass = [...document.querySelectorAll('*')].filter(e => { const s = getComputedStyle(e); return s.backdropFilter && s.backdropFilter !== 'none'; }).length;
        const gradText = [...document.querySelectorAll('h1,h2,h3,span')].filter(e => getComputedStyle(e).backgroundClip === 'text' || getComputedStyle(e).webkitBackgroundClip === 'text').length;
        const h1 = [...document.querySelectorAll('h1')].map(h => h.innerText.trim().replace(/\s+/g,' ').slice(0, 140));
        const fold = [...document.querySelectorAll('h1,h2,p,a,button')].filter(e => { const r = e.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0 && vis(e); }).map(e => e.innerText.trim().replace(/\s+/g,' ')).filter(Boolean).slice(0, 14);
        return {
          title: document.title, h1, fold,
          words: txt.split(/\s+/).length,
          hScroll: document.documentElement.scrollWidth > innerWidth + 1,
          imgs: imgs.length, imgsNoAlt: imgs.filter(i => !i.hasAttribute('alt')).length,
          imgsNoDims: imgs.filter(i => !i.getAttribute('width') && !i.getAttribute('height') && !i.style.aspectRatio).length,
          canvas: document.querySelectorAll('canvas').length, video: document.querySelectorAll('video').length,
          glass, gradText, fonts: [...fonts].slice(0, 6),
          buttonsNoName: [...document.querySelectorAll('button,a')].filter(b => vis(b) && !(b.innerText.trim() || b.getAttribute('aria-label') || b.getAttribute('title') || b.querySelector('img[alt]:not([alt=""])'))).length,
          docHeight: document.documentElement.scrollHeight,
          text: txt.slice(0, 20000)
        };
      }).catch(e => ({ err: e.message }));
      const slop = (m.text || '').match(SLOP) || [];
      delete m.text;
      report.push({ id: t.id, url: t.url, width: w, status, ms, errors, slop: [...new Set(slop.map(s => s.toLowerCase()))], slopCount: slop.length, ...m });
      await ctx.close();
    }
  }
  await browser.close();
  fs.writeFileSync(`${out}/report.json`, JSON.stringify(report, null, 2));
  console.log('done', report.length);
})();
