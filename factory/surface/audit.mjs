#!/usr/bin/env node
// Audit the live estate with the same checks the factory applies to a variant.
//
// The point of the shared check table is that it travels: a surface that fails
// `viewport-cover` in a job will fail it in production too. This runs it against
// every property marked live in properties.graph.json and writes what it found.
//
// Honest limits, written into the report:
//   - only the served HTML is read, so checks that live in an external stylesheet
//     are recorded as `unknown`, not passed or failed
//   - JavaScript-rendered DOM is not executed; a client-rendered page shows its
//     shell, which is still what a crawler and a first paint see
//   - no screenshots, no visual judgement

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { auditVariant } from '../lib/checks.mjs';

export const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

const CSS_DEPENDENT = new Set([
  'no-100vh', 'reduced-motion', 'tap-highlight', 'text-size-adjust',
  'touch-action', 'hover-gated', 'input-16px', 'font-identity',
]);

// A live site is allowed to load its own stylesheet and bundle. The variant gate
// requires self-contained HTML so three directions are comparable; that rule does
// not apply to a production surface, so it is recorded as not applicable.
const NOT_APPLICABLE = new Set([...CSS_DEPENDENT, 'self-contained']);

/** Checks that read CSS cannot be decided from markup alone when the CSS is a separate file. */
export function applyUnknown(audit, ids = NOT_APPLICABLE) {
  const results = audit.results.map((r) => (ids.has(r.id) ? { ...r, ok: null, unknown: true } : r));
  const scored = results.filter((r) => !r.unknown);
  const passed = scored.filter((r) => r.ok).length;
  return {
    ...audit,
    results,
    pass: passed,
    total: scored.length,
    score: scored.length ? passed / scored.length : 0,
    gate: results.some((r) => !r.unknown && !r.ok && r.severity === 'blocking') ? 'fail' : 'pass',
    blocking: results.filter((r) => !r.unknown && !r.ok && r.severity === 'blocking').map((r) => r.id),
    warnings: results.filter((r) => !r.unknown && !r.ok && r.severity === 'warning').map((r) => r.id),
    unknown: [...ids].filter((id) => results.some((r) => r.id === id)),
  };
}

function titleOf(html) {
  const m = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return m ? m[1].replace(/\s+/g, ' ').trim().slice(0, 120) : null;
}

/**
 * Turn a `viewport-cover` failure into a located fix. This reads the checkout,
 * it does not edit it: the queue names the file and whether the declaration is
 * already there, so an owning lane can make a one-line change without searching.
 */
async function locateViewportFix(estate, repoName) {
  if (!repoName) return { status: 'no-repo-binding' };
  const base = join(estate, 'repos', repoName);
  if (!existsSync(base)) return { status: 'repo-missing' };
  const candidates = [
    'app/layout.tsx', 'app/layout.ts', 'app/layout.jsx', 'app/layout.js',
    'src/app/layout.tsx', 'src/app/layout.ts', 'src/app/layout.jsx', 'src/app/layout.js',
  ];
  for (const rel of candidates) {
    const file = join(base, rel);
    if (!existsSync(file)) continue;
    const src = await readFile(file, 'utf8');
    return {
      status: 'found',
      file: `repos/${repoName}/${rel}`,
      hasViewportFit: /viewportFit/.test(src),
      viewportExport: /export\s+const\s+viewport\b/.test(src) ? 'const viewport'
        : /generateViewport/.test(src) ? 'generateViewport'
          : /export\s+const\s+metadata\b/.test(src) ? 'metadata only' : 'none',
    };
  }
  return { status: 'no-app-layout' };
}

function generatorOf(html) {
  const m = html.match(/<meta[^>]+name=["']generator["'][^>]+content=["']([^"']+)/i);
  return m ? m[1] : null;
}

async function fetchOne(property, { timeout = 12000, estate } = {}) {
  const url = property.url;
  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      signal: controller.signal,
      headers: { 'user-agent': 'StarlightDesignAudit/1.0 (+estate alignment)', accept: 'text/html,*/*;q=0.8' },
    });
    const html = await res.text();
    const ms = Date.now() - started;
    const externalCss = /<link[^>]+rel=["']stylesheet/i.test(html);
    const audit = applyUnknown(auditVariant(html, { id: property.id, file: url }), NOT_APPLICABLE);
    const fix = estate && audit.blocking.includes('viewport-cover')
      ? await locateViewportFix(estate, String(property.repo ?? '').replace(/^repos\//, ''))
      : null;
    return {
      id: property.id, domain: property.domain, url, tier: property.tier,
      brand: property.brand, repo: property.repo ?? null,
      httpStatus: res.status, ok: res.ok, ms, bytes: html.length,
      finalUrl: res.url !== url ? res.url : null,
      title: titleOf(html), generator: generatorOf(html), externalCss,
      gate: audit.gate, score: Number(audit.score.toFixed(3)),
      pass: audit.pass, total: audit.total,
      blocking: audit.blocking, warnings: audit.warnings, unknown: audit.unknown,
      fix,
    };
  } catch (err) {
    return {
      id: property.id, domain: property.domain, url, tier: property.tier,
      brand: property.brand, repo: property.repo ?? null,
      httpStatus: null, ok: false, ms: Date.now() - started, bytes: 0,
      error: err.name === 'AbortError' ? `timeout after ${timeout}ms` : String(err.message ?? err),
      gate: 'unreachable', score: 0, pass: 0, total: 0, blocking: [], warnings: [], unknown: [],
    };
  } finally {
    clearTimeout(timer);
  }
}

async function pool(items, limit, fn) {
  const out = new Array(items.length);
  let cursor = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (cursor < items.length) {
      const i = cursor++;
      out[i] = await fn(items[i], i);
    }
  });
  await Promise.all(workers);
  return out;
}

export async function auditEstate({ estate = 'C:/Users/frank/starlight', limit = 6, timeout = 12000, only } = {}) {
  const graphFile = join(estate, 'graph', 'properties.graph.json');
  const graph = JSON.parse(await readFile(graphFile, 'utf8'));
  let targets = (graph.properties ?? []).filter((p) => p.status === 'live' && p.url);
  if (only?.length) targets = targets.filter((p) => only.includes(p.id) || only.includes(p.domain));

  const results = await pool(targets, limit, (p) => fetchOne(p, { timeout, estate }));

  const byCheck = {};
  for (const r of results) {
    for (const id of [...r.blocking, ...r.warnings]) byCheck[id] = (byCheck[id] ?? 0) + 1;
  }
  const ranked = Object.entries(byCheck).sort((a, b) => b[1] - a[1]).map(([id, count]) => ({ id, count }));

  const tier1 = results.filter((r) => r.tier === 'tier-1');
  return {
    schema: 'starlight.surface_audit.v1',
    generatedAt: new Date().toISOString(),
    source: graphFile,
    limits: [
      'Only served HTML is read; CSS-dependent checks are recorded as unknown when a stylesheet is linked.',
      'No JavaScript is executed, so client-rendered content is not inspected.',
      'No screenshots and no visual judgement; this is a source audit, not a design review.',
    ],
    summary: {
      targets: targets.length,
      reachable: results.filter((r) => r.ok).length,
      unreachable: results.filter((r) => !r.ok).length,
      gateFail: results.filter((r) => r.gate === 'fail').length,
      clean: results.filter((r) => r.gate === 'pass' && !r.blocking.length).length,
      tier1Failing: tier1.filter((r) => r.gate === 'fail').length,
      tier1Total: tier1.length,
    },
    commonFailures: ranked,
    results: results.sort((a, b) => {
      const rank = (r) => (r.gate === 'unreachable' ? 0 : r.gate === 'fail' ? 1 : 2);
      return rank(a) - rank(b) || a.score - b.score;
    }),
  };
}

export function toMarkdown(report) {
  const s = report.summary;
  const out = [];
  out.push('# Live surface audit');
  out.push('');
  out.push(`Generated ${report.generatedAt} from \`${report.source}\`.`);
  out.push('');
  out.push(`Reachable ${s.reachable}/${s.targets}. Gate failures ${s.gateFail}. Tier-1 failing ${s.tier1Failing}/${s.tier1Total}.`);
  out.push('');
  out.push('## Limits');
  out.push('');
  for (const l of report.limits) out.push(`- ${l}`);
  out.push('');
  out.push('## Most common failures');
  out.push('');
  out.push('| Check | Surfaces |');
  out.push('| --- | --- |');
  for (const c of report.commonFailures) out.push(`| ${c.id} | ${c.count} |`);
  out.push('');
  out.push('## Per surface');
  out.push('');
  out.push('| Tier | Surface | HTTP | ms | Gate | Score | Blocking |');
  out.push('| --- | --- | --- | --- | --- | --- | --- |');
  for (const r of report.results) {
    out.push(`| ${r.tier ?? '—'} | ${r.domain} | ${r.httpStatus ?? r.error ?? '—'} | ${r.ms} | ${r.gate} | ${(r.score * 100).toFixed(0)}% | ${r.blocking.join(', ') || '—'} |`);
  }
  out.push('');
  return out.join('\n');
}

async function main() {
  const args = process.argv.slice(2);
  const flag = (n) => {
    const i = args.indexOf(`--${n}`);
    return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : undefined;
  };
  const out = flag('out') ?? join(REPO_ROOT, 'factory', 'surface', 'report');
  const only = flag('only')?.split(',').map((s) => s.trim()).filter(Boolean);
  const report = await auditEstate({ ...(only ? { only } : {}) });
  await mkdir(out, { recursive: true });
  await writeFile(join(out, 'surface-audit.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');
  await writeFile(join(out, 'surface-audit.md'), toMarkdown(report), 'utf8');
  const s = report.summary;
  console.log(`wrote ${out}/surface-audit.{json,md}`);
  console.log(`reachable ${s.reachable}/${s.targets} · gate failures ${s.gateFail} · tier-1 failing ${s.tier1Failing}/${s.tier1Total}`);
  for (const c of report.commonFailures.slice(0, 6)) console.log(`  ${String(c.count).padStart(3)}  ${c.id}`);
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = await main();
}
