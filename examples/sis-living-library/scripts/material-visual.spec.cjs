const { test, expect } = require('@playwright/test');
const { execFileSync } = require('node:child_process');
const { mkdir } = require('node:fs/promises');
const { writeFileSync } = require('node:fs');
const path = require('node:path');

const roots = [process.env.MATERIAL_REFERENCE_DIR, path.resolve(__dirname, '..')];

const states = [
  { theme: 'Midnight', mode: 'glass' },
  { theme: 'Daylight', mode: 'opaque' },
  { theme: 'Ember', mode: 'reduced-transparency' },
];

for (const width of [375, 768, 1440]) {
  for (const { theme, mode } of states) {
    const name = `${width}-${theme.toLowerCase()}-${mode}`;
    test(name, async ({ page }, info) => {
      await page.setViewportSize({ width, height: 900 });
      if (mode === 'reduced-transparency') {
        const session = await page.context().newCDPSession(page);
        await session.send('Emulation.setEmulatedMedia', {
          features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }],
        });
        expect(await page.evaluate(() => matchMedia('(prefers-reduced-transparency: reduce)').matches)).toBe(true);
      }
      const file = `${name}.png`;
      const baseline = info.snapshotPath(file);
      await mkdir(path.dirname(baseline), { recursive: true });

      for (const [index, root] of roots.entries()) {
        const revision = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim();
        info.annotations.push({ type: index === 0 ? 'reference' : 'candidate', description: revision });
        await page.goto(`http://127.0.0.1:${4219 + index}${index === 1 ? '/library.html' : ''}`, { waitUntil: 'networkidle' });
        await page.getByRole('group', { name: 'Color theme' }).getByRole('button', { name: theme }).click();
        const region = page.getByRole('region', { name: 'Inspect a material' });
        await region.getByLabel('Surface', { exact: true }).selectOption('glass');
        if (mode === 'opaque') await region.getByRole('button', { name: 'Preview glass' }).click();
        const filter = mode === 'glass' ? /blur\(/ : 'none';
        await expect(region.locator('.material-review__sample')).toHaveCSS('backdrop-filter', filter);
        await expect(region.getByTestId('backdrop-filter')).toHaveText(filter);
        await region.evaluate(async element => {
          document.activeElement?.blur();
          // Fonts are @fontsource webfonts served by Vite. `document.fonts.ready`
          // resolves on the faces the page has already requested; a face whose
          // text was painted with a fallback before its file arrived stays out
          // of that set, and one page can settle a beat later than the other.
          // Force every declared face to load on THIS page, then re-settle.
          const faces = [];
          document.fonts.forEach((face) => faces.push(face.load().catch(() => {})));
          await Promise.all(faces);
          await document.fonts.ready;
          // Re-layout with the loaded faces, then two frames so the compositor
          // presents them before the capture.
          void document.body.offsetWidth;
          element.scrollIntoView({ block: 'start', behavior: 'instant' });
          await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        });
        // `fonts.ready` plus two frames is not always enough on a composited
        // layer: Chromium can present a font swap on a backdrop-filtered
        // surface frames after the frames have already fired, and a CI runner
        // under load loses that race more often than it wins. Capture only
        // once the region has stopped changing: two consecutive identical
        // captures are the evidence the presentation settled. The comparison
        // thresholds are not touched.
        let pixels = await region.screenshot({ animations: 'disabled' });
        for (let attempt = 0; attempt < 5; attempt++) {
          await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
          const next = await region.screenshot({ animations: 'disabled' });
          if (next.equals(pixels)) break;
          pixels = next;
        }
        writeFileSync(index === 0 ? baseline : info.outputPath(file), pixels);
        if (index === 1) {
          expect(pixels).toMatchSnapshot(file, { threshold: 0.1, maxDiffPixelRatio: 0.001 });
        }
      }
    });
  }
}
