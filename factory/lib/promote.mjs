import { mkdir, writeFile, copyFile } from 'node:fs/promises';
import { join } from 'node:path';
import { sha256, nowIso } from './job.mjs';

const TOKEN_RE = /--([a-z0-9-]+)\s*:\s*([^;}]+);/gi;

/**
 * Pull custom properties out of `:root` blocks only.
 * A class like `.action--quiet:hover{...}` is not a token, and reading the whole
 * document for `--x: y;` picks it up.
 */
export function extractTokens(html) {
  const seen = new Map();
  for (const block of html.matchAll(/:root\s*\{([^}]*)\}/g)) {
    for (const m of block[1].matchAll(TOKEN_RE)) {
      const name = m[1].trim();
      const value = m[2].trim();
      if (!seen.has(name)) seen.set(name, value);
    }
  }
  return seen;
}

/**
 * Promote the winning variant into a handoff bundle a coding agent can own:
 * the source, the extracted tokens, a manifest with hashes, and a README that
 * says what is candidate and what is unknown.
 */
export async function promote({ job, variant, audit, jobDir }) {
  const slug = job.id;
  const out = join(jobDir, 'ui_kit', slug);
  await mkdir(out, { recursive: true });

  const tokens = extractTokens(variant.html);
  const tokenLines = [...tokens.entries()].map(([k, v]) => `  --${k}: ${v};`).join('\n');

  await copyFile(variant.full, join(out, 'index.html'));

  await writeFile(
    join(out, 'tokens.css'),
    `/* Extracted from ${variant.path} by the design factory. ${tokens.size} properties. */\n:root {\n${tokenLines}\n}\n`,
    'utf8',
  );

  const manifest = {
    schema: 'starlight.design_factory_promotion.v1',
    job: slug,
    variant: variant.id,
    source: variant.path,
    sourceSha256: variant.sha256,
    extractedTokens: tokens.size,
    audit: {
      gate: audit.gate,
      score: Number(audit.score.toFixed(3)),
      pass: audit.pass,
      total: audit.total,
      blocking: audit.blocking,
      warnings: audit.warnings,
    },
    brief: job.brief,
    generator: job.generator ?? null,
    state: 'candidate',
    note: 'Candidate for a person to review and for an owning repo to adopt. Not an approved design, not rendered proof, not adoption.',
    createdAt: nowIso(),
  };
  await writeFile(join(out, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');

  const readme = [
    `# ${slug} — ui kit handoff`,
    '',
    `Candidate promoted from variant \`${variant.id}\` of job \`${slug}\`.`,
    '',
    '## What this is',
    '',
    '- `index.html` — the reviewed source, byte-identical to the variant that passed the gate',
    '- `tokens.css` — custom properties extracted from that source, not authored here',
    '- `manifest.json` — hashes, audit result, brief, provenance',
    '',
    '## What this is not',
    '',
    'A candidate. It has passed static source checks. It has not been adopted by an owning repo,',
    'has not been through a human design review, and any render claim requires captures.',
    '',
    '## Handoff',
    '',
    '1. Copy `tokens.css` into the owning repo as the brand layer, then map its names to that repo\'s convention.',
    '2. Rebuild `index.html` as components in the repo\'s framework. Do not copy markup across frameworks.',
    '3. Re-run `node factory/factory.mjs audit` in the owning repo after integration; the gate is about source, so it travels.',
    '',
  ].join('\n');
  await writeFile(join(out, 'README.md'), readme, 'utf8');

  return { dir: out.replace(/\\/g, '/'), tokens: tokens.size };
}

export { sha256 };
