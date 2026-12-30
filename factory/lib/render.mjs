import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const WIDTHS = {
  390: { width: 390, height: 844, label: 'phone' },
  768: { width: 768, height: 1024, label: 'tablet' },
  1440: { width: 1440, height: 900, label: 'desktop' },
};

/**
 * Capture each variant at each width.
 *
 * Playwright is the only dependency in this folder that is not built in. If it
 * is absent the stage returns `blocked` with the exact command instead of
 * pretending the page was inspected.
 */
export async function renderVariants(variants, jobDir, { widths = [390, 768, 1440] } = {}) {
  let playwright;
  try {
    playwright = await import('playwright');
  } catch {
    return {
      status: 'blocked',
      reason: 'playwright is not installed in this checkout',
      fix: 'npm ci && node factory/factory.mjs render --job <id>',
      captures: [],
    };
  }

  const outDir = join(jobDir, 'captures');
  await mkdir(outDir, { recursive: true });

  const browser = await playwright.chromium.launch({ headless: true });
  const captures = [];

  try {
    for (const variant of variants) {
      for (const w of widths) {
        const viewport = WIDTHS[w] ?? { width: w, height: 900, label: String(w) };
        const page = await browser.newPage({
          viewport: { width: viewport.width, height: viewport.height },
          deviceScaleFactor: 1,
          reducedMotion: 'no-preference',
        });
        const consoleErrors = [];
        const failedRequests = [];
        page.on('console', (m) => {
          if (m.type() === 'error') consoleErrors.push(m.text());
        });
        page.on('requestfailed', (r) => failedRequests.push(`${r.url()} ${r.failure()?.errorText ?? ''}`));

        await page.goto(pathToFileURL(variant.full).href, { waitUntil: 'load', timeout: 20000 });
        // Let fonts and any first frame settle without a bare sleep.
        await page.evaluate(() => (document.fonts?.ready ? document.fonts.ready : Promise.resolve()));
        const file = join(outDir, `${variant.id}-${w}.png`);
        await page.screenshot({ path: file, fullPage: true });
        await page.close();

        captures.push({
          variant: variant.id,
          width: viewport.width,
          height: viewport.height,
          path: file.replace(/\\/g, '/'),
          consoleErrors: consoleErrors.length,
          failedRequests: failedRequests.length,
        });
      }
    }
  } finally {
    await browser.close();
  }

  // A capture with runtime errors is evidence that the page is broken, so it is
  // written down rather than smoothed over.
  const index = {
    generatedAt: new Date().toISOString(),
    captures,
    runtimeErrors: captures.filter((c) => c.consoleErrors || c.failedRequests),
  };
  await writeFile(join(outDir, 'index.json'), JSON.stringify(index, null, 2) + '\n', 'utf8');

  return {
    status: index.runtimeErrors.length ? 'failed' : 'done',
    reason: index.runtimeErrors.length
      ? `${index.runtimeErrors.length} captures had console errors or failed requests`
      : '',
    captures,
  };
}

export const SUPPORTED_WIDTHS = Object.keys(WIDTHS).map(Number);
