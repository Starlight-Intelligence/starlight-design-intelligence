import { mkdir, writeFile, copyFile, readdir, readFile } from 'node:fs/promises';
import { join, basename } from 'node:path';
import { relative } from 'node:path';
import { nowIso, sha256, FACTORY_ROOT } from './job.mjs';

/**
 * Assemble a self-contained preview bundle plus a receipt.
 *
 * There is no deployment here on purpose. A local bundle with real hashes is
 * evidence; a URL is a separate act with its own cost and its own gate.
 */
export async function ship({ job, variant, audit, captures = [], jobDir }) {
  const dist = join(jobDir, 'dist', job.id);
  await mkdir(dist, { recursive: true });

  // Copy the variant and every local file it references from the same folder.
  await copyFile(variant.full, join(dist, 'index.html'));
  const siblings = await readdir(join(variant.full, '..'));
  const copied = ['index.html'];
  for (const name of siblings) {
    if (name === basename(variant.full)) continue;
    if (!/\.(css|js|mjs|svg|png|jpe?g|webp|avif|woff2?|ttf|otf|json)$/i.test(name)) continue;
    await copyFile(join(variant.full, '..', name), join(dist, name)).catch(() => {});
    copied.push(name);
  }

  const html = await readFile(join(dist, 'index.html'), 'utf8');
  const receipt = {
    schema: 'starlight.design_factory_receipt.v1',
    job: job.id,
    at: nowIso(),
    variant: variant.id,
    sourceSha256: variant.sha256,
    bundleSha256: sha256(html),
    files: copied,
    audit: {
      gate: audit.gate,
      score: Number(audit.score.toFixed(3)),
      pass: audit.pass,
      total: audit.total,
      blocking: audit.blocking,
      warnings: audit.warnings,
    },
    captures: captures.filter((c) => c.variant === variant.id).map((c) => ({
      width: c.width,
      path: c.path,
      consoleErrors: c.consoleErrors,
      failedRequests: c.failedRequests,
    })),
    brief: job.brief,
    generator: job.generator ?? null,
    statement: {
      is: 'A local, self-contained preview bundle with reproducible hashes.',
      isNot: [
        'a deployment',
        'a human design approval',
        'an adoption by an owning repo',
        'proof of visual quality',
      ],
    },
    next: [
      `Open ${dist.replace(/\\/g, '/')}/index.html in a browser at 390 and 1440.`,
      'Run the owning repo link check before any deploy.',
      'Deploy through the owning repo pipeline, not from this folder.',
    ],
  };
  // The receipt is evidence, so it lives in the job folder where it is versioned.
  // The bundle itself may be ignored by a global `dist/` rule; the receipt may not.
  const receiptPath = join(jobDir, 'receipt.json');
  await writeFile(receiptPath, JSON.stringify(receipt, null, 2) + '\n', 'utf8');

  return { dist: dist.replace(/\\/g, '/'), receipt: receiptPath.replace(/\\/g, '/'), files: copied.length };
}
