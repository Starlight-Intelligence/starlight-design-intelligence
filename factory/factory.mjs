#!/usr/bin/env node
// Design factory — the executable spine between a brief and a reviewed candidate.
//
// Stages: init -> variants -> audit -> [render] -> promote -> ship
//
// The factory does not generate designs. A designer agent, Open CoDesign, v0 or
// a person produces variants/*.html; this tool decides whether they are allowed
// to move forward, keeps the evidence, and hands the winner off.
//
// Exit codes: 0 ok, 1 gate or job failure, 2 usage, 3 blocked on a dependency.

import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { join, basename, resolve } from 'node:path';
import { existsSync } from 'node:fs';
import {
  FACTORY_ROOT, JOBS_DIR, ID_RE, jobsPath, jobFile,
  readJob, writeJob, listVariants, validateJob, parseBrief, nowIso,
} from './lib/job.mjs';
import { auditVariant, rank } from './lib/checks.mjs';
import { renderVariants } from './lib/render.mjs';
import { promote } from './lib/promote.mjs';
import { ship } from './lib/ship.mjs';

const EXIT = { ok: 0, fail: 1, usage: 2, blocked: 3 };

function parseFlags(argv) {
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) continue;
    const key = a.slice(2);
    const next = argv[i + 1];
    if (next === undefined || next.startsWith('--')) flags[key] = true;
    else {
      flags[key] = next;
      i++;
    }
  }
  return flags;
}

function resolveId(flags) {
  const raw = flags.id ?? flags.job;
  if (!raw || raw === true) return null;
  const value = String(raw).replace(/[\\/]+$/, '');
  return value.includes('/') || value.includes('\\') ? basename(value) : value;
}

function line(ch = '-', n = 64) {
  return ch.repeat(n);
}

function printAuditTable(audits) {
  const idw = Math.max(4, ...audits.map((a) => a.id.length));
  console.log(`${'variant'.padEnd(idw)}  gate  score  pass   warnings`);
  console.log(line('-', idw + 28));
  for (const a of audits) {
    const score = `${(a.score * 100).toFixed(0)}%`.padStart(5);
    const pass = `${a.pass}/${a.total}`.padStart(5);
    console.log(`${a.id.padEnd(idw)}  ${a.gate.padEnd(4)}  ${score}  ${pass}  ${a.warnings.join(', ') || '-'}`);
  }
}

async function cmdInit(flags) {
  const id = resolveId(flags);
  if (!id || !ID_RE.test(id)) {
    console.error('usage: factory init --id <slug> --brief <file> [--generator agent|open-codesign|v0|figma-make|human|fixture]');
    return EXIT.usage;
  }
  if (existsSync(jobFile(id))) {
    console.error(`job "${id}" already exists at ${jobFile(id)}. Pick another id or delete it.`);
    return EXIT.fail;
  }
  if (!flags.brief || flags.brief === true) {
    console.error('usage: factory init --id <slug> --brief <file>');
    return EXIT.usage;
  }
  const raw = await readFile(String(flags.brief), 'utf8');
  const brief = parseBrief(raw);

  const job = {
    schema: 'starlight.design_factory_job.v1',
    id,
    created: nowIso(),
    updated: nowIso(),
    stage: 'init',
    brief: {
      job: brief.job,
      audience: brief.audience,
      surface: brief.surface,
      brand: brief.brand,
      referenceBar: brief.referenceBar,
      constraints: brief.constraints,
      acceptance: brief.acceptance,
    },
    generator: flags.generator && flags.generator !== true
      ? { name: String(flags.generator), kind: String(flags.generator) }
      : { name: 'unspecified', kind: 'agent' },
    variants: [],
    winner: null,
    render: { status: 'pending', captures: [] },
  };

  const errors = validateJob(job);
  if (errors.length) {
    console.error('job is invalid:');
    for (const e of errors) console.error(`  - ${e}`);
    console.error('\nFix the brief front block. It needs: job, audience, surface, brand.');
    return EXIT.fail;
  }

  await mkdir(jobsPath(id), { recursive: true });
  await mkdir(join(jobsPath(id), 'variants'), { recursive: true });
  await writeFile(join(jobsPath(id), 'brief.md'), raw, 'utf8');
  await writeJob(job);

  console.log(`created ${jobsPath(id).replace(/\\/g, '/')}`);
  console.log('');
  console.log('next: drop 2-3 self-contained HTML directions into variants/');
  console.log(`      ${join(jobsPath(id), 'variants').replace(/\\/g, '/')}/a.html b.html c.html`);
  console.log('      then: node factory/factory.mjs audit --id ' + id);
  return EXIT.ok;
}

async function cmdVariants(flags) {
  const id = resolveId(flags);
  const job = await readJob(id);
  const found = await listVariants(id);
  if (!found.length) {
    console.error(`no variants in ${join(jobsPath(id), 'variants').replace(/\\/g, '/')}`);
    console.error('');
    console.error('The factory does not generate. Produce 2-3 self-contained HTML files, each a');
    console.error('different direction, then run this again. Any generator is fine: a designer');
    console.error('agent, an Open CoDesign export, v0, Figma Make, or a person.');
    return EXIT.fail;
  }
  job.variants = found.map((v) => ({
    id: v.id, path: v.path, sha256: v.sha256,
    score: null, passed: 0, total: 0, blocking: [],
  }));
  job.stage = 'variants';
  await writeJob(job);
  console.log(`registered ${found.length} variant(s): ${found.map((v) => v.id).join(', ')}`);
  console.log('next: node factory/factory.mjs audit --id ' + id);
  return EXIT.ok;
}

async function runAudit(job) {
  const found = await listVariants(job.id);
  if (!found.length) throw new Error(`no variants for job ${job.id}`);
  const audits = found.map((v) => auditVariant(v.html, { id: v.id, file: v.path }));
  const ranked = rank(audits);

  await writeFile(join(jobsPath(job.id), 'audit.json'), JSON.stringify({
    schema: 'starlight.design_factory_audit.v1',
    job: job.id,
    at: nowIso(),
    ranking: ranked.map((a) => a.id),
    variants: Object.fromEntries(audits.map((a) => [a.id, a])),
  }, null, 2) + '\n', 'utf8');

  job.variants = found.map((v) => {
    const a = audits.find((x) => x.id === v.id);
    return {
      id: v.id, path: v.path, sha256: v.sha256,
      score: Number(a.score.toFixed(3)), passed: a.pass, total: a.total, blocking: a.blocking,
    };
  });
  job.winner = ranked[0]?.gate === 'pass' ? ranked[0].id : null;
  job.stage = 'audit';
  await writeJob(job);

  return { audits, ranked };
}

async function cmdAudit(flags) {
  const id = resolveId(flags);
  const job = await readJob(id);
  const { audits, ranked } = await runAudit(job);
  printAuditTable(audits);

  const passes = audits.filter((a) => a.gate === 'pass');
  const failing = audits.filter((a) => a.gate !== 'pass');
  console.log('');
  for (const a of failing) {
    console.log(`${a.id}: blocking -> ${a.blocking.join(', ')}`);
    for (const b of a.blocking) {
      const r = a.results.find((x) => x.id === b);
      if (r) console.log(`   ${b}: ${r.why}`);
    }
  }
  if (!passes.length) {
    console.error('\nno variant passed the gate. Fix blocking checks and re-run.');
    return EXIT.fail;
  }
  console.log(`\ngate: ${passes.length}/${audits.length} passed. suggested winner: ${ranked[0].id}`);
  console.log('next: node factory/factory.mjs render --id ' + id);
  return EXIT.ok;
}

async function cmdRender(flags) {
  const id = resolveId(flags);
  const job = await readJob(id);
  const found = await listVariants(id);
  if (!found.length) throw new Error(`no variants for job ${job.id}`);

  const widths = flags.widths && flags.widths !== true
    ? String(flags.widths).split(',').map(Number).filter(Boolean)
    : undefined;

  const result = await renderVariants(found, jobsPath(id), widths ? { widths } : {});
  job.render = result;
  await writeJob(job);

  if (result.status === 'blocked') {
    console.error(`render blocked: ${result.reason}`);
    console.error(`fix: ${result.fix}`);
    return EXIT.blocked;
  }
  console.log(`render ${result.status}: ${result.captures.length} captures`);
  if (result.reason) console.error(result.reason);
  return result.status === 'done' ? EXIT.ok : EXIT.fail;
}

function pickVariant(job, flags, audits) {
  const pick = flags.variant && flags.variant !== true ? String(flags.variant) : job.winner;
  if (!pick) return { error: 'no winner yet. Run audit, or pass --variant <id>.' };
  const a = audits.find((x) => x.id === pick);
  if (!a) return { error: `unknown variant ${pick}` };
  if (a.gate !== 'pass') return { error: `variant ${pick} fails the gate: ${a.blocking.join(', ')}` };
  return { pick, audit: a };
}

async function loadAudits(job) {
  const file = join(jobsPath(job.id), 'audit.json');
  if (!existsSync(file)) {
    const { audits } = await runAudit(job);
    return audits;
  }
  const parsed = JSON.parse(await readFile(file, 'utf8'));
  return Object.values(parsed.variants);
}

async function cmdPromote(flags) {
  const id = resolveId(flags);
  const job = await readJob(id);
  const audits = await loadAudits(job);
  const found = await listVariants(id);
  const { pick, audit, error } = pickVariant(job, flags, audits);
  if (error) { console.error(error); return EXIT.fail; }
  const variant = found.find((v) => v.id === pick);
  if (!variant) { console.error(`variant file for ${pick} is missing`); return EXIT.fail; }

  const result = await promote({ job, variant, audit, jobDir: jobsPath(id) });
  job.promotion = { uiKit: result.dir, tokens: result.tokens, at: nowIso() };
  job.winner = pick;
  job.stage = 'promote';
  await writeJob(job);

  console.log(`promoted ${pick} -> ${result.dir} (${result.tokens} tokens)`);
  console.log('next: node factory/factory.mjs ship --id ' + id);
  return EXIT.ok;
}

async function cmdShip(flags) {
  const id = resolveId(flags);
  const job = await readJob(id);
  const audits = await loadAudits(job);
  const found = await listVariants(id);
  const { pick, audit, error } = pickVariant(job, flags, audits);
  if (error) { console.error(error); return EXIT.fail; }
  const variant = found.find((v) => v.id === pick);
  if (!variant) { console.error(`variant file for ${pick} is missing`); return EXIT.fail; }

  const result = await ship({ job, variant, audit, captures: job.render?.captures ?? [], jobDir: jobsPath(id) });
  job.ship = { dist: result.dist, receipt: result.receipt, at: nowIso() };
  job.winner = pick;
  job.stage = 'ship';
  await writeJob(job);

  console.log(`shipped ${pick} -> ${result.dist} (${result.files} files)`);
  console.log(`receipt: ${result.receipt}`);
  if ((job.render?.captures ?? []).length === 0) {
    console.log('note: no captures in this job. The bundle is unrendered; say so when you hand it over.');
  }
  return EXIT.ok;
}

async function cmdStatus(flags) {
  const id = resolveId(flags);
  const job = await readJob(id);
  console.log(`job      ${job.id}`);
  console.log(`stage    ${job.stage}`);
  console.log(`surface  ${job.brief.surface}   brand  ${job.brief.brand}`);
  console.log(`winner   ${job.winner ?? '-'}`);
  console.log(`render   ${job.render?.status ?? 'pending'} (${job.render?.captures?.length ?? 0} captures)`);
  for (const v of job.variants) {
    console.log(`  variant ${v.id}: ${v.score === null ? '-' : (v.score * 100).toFixed(0) + '%'}  ${v.blocking?.join(',') || 'clean'}`);
  }
  return EXIT.ok;
}

async function cmdAlign(flags) {
  const { build, toMarkdown } = await import('./align/align.mjs');
  const estate = flags.estate && flags.estate !== true ? String(flags.estate) : 'C:/Users/frank/starlight';
  const registry = flags.registry && flags.registry !== true ? String(flags.registry) : undefined;
  const out = flags.out && flags.out !== true ? String(flags.out) : join(FACTORY_ROOT, 'align', 'report');

  const index = await build({ estate, ...(registry ? { registry } : {}), sdiRoot: resolve(FACTORY_ROOT, '..') });
  await mkdir(out, { recursive: true });
  await writeFile(join(out, 'alignment.json'), JSON.stringify(index, null, 2) + '\n', 'utf8');
  await writeFile(join(out, 'alignment.md'), toMarkdown(index), 'utf8');

  const s = index.summary;
  console.log(`wrote ${out}/alignment.json and alignment.md`);
  console.log(`brands ${s.brands} · packs ${s.packsOnDisk} · design rows ${s.designSystemRows} · properties ${s.liveProperties}`);
  console.log(`findings ${s.findings}: ${s.bySeverity.blocker} blocker, ${s.bySeverity.major} major, ${s.bySeverity.minor} minor`);
  for (const f of index.findings.filter((x) => x.severity === 'blocker')) {
    console.log(`  blocker  ${f.kind}  ${f.subject}`);
  }
  return s.bySeverity.blocker > 0 ? EXIT.fail : EXIT.ok;
}

async function cmdResolve(flags) {
  const raw = flags.brand && flags.brand !== true ? String(flags.brand) : null;
  if (!raw) {
    console.error('usage: factory resolve --brand "<label>" [--estate <root>]');
    return EXIT.usage;
  }
  const { build } = await import('./align/align.mjs');
  const estate = flags.estate && flags.estate !== true ? String(flags.estate) : 'C:/Users/frank/starlight';
  const index = await build({ estate, sdiRoot: resolve(FACTORY_ROOT, '..') });
  const key = raw.trim().toLowerCase().replace(/[^a-z0-9]+/g, '');
  const hits = index.brands.filter((b) => b.key === key
    || b.key.includes(key) || key.includes(b.key));
  if (!hits.length) {
    console.error(`no brand matches "${raw}". Known: ${index.brands.map((b) => b.display).join(', ')}`);
    return EXIT.fail;
  }
  for (const b of hits) {
    console.log('');
    console.log(`${b.display}  (key ${b.key})`);
    console.log(`  brand pack    ${b.packs.length ? b.packs.map((p) => `brand-packs/${p}`).join(', ') : 'none on disk'}`);
    console.log(`  design system ${b.designSystem ? `${b.designSystem.id} · ${b.designSystem.packStatus} · adoption ${b.designSystem.adoptionStatus}` : 'none'}`);
    console.log(`  discipline    ${b.designSystem?.surfaceModes?.join(', ') || '—'}`);
    for (const p of b.properties) {
      console.log(`  surface       ${p.domain} (${p.tier}) -> ${p.repo ?? 'no repo'} · ${p.stack ?? 'stack unknown'}`);
    }
    if (!b.properties.length) console.log('  surface       no live property');
    console.log(`  products      ${b.products.length ? b.products.map((p) => p.id).join(', ') : 'none'}`);
  }
  return EXIT.ok;
}

async function cmdSurface(flags) {
  const { auditEstate, toMarkdown } = await import('./surface/audit.mjs');
  const estate = flags.estate && flags.estate !== true ? String(flags.estate) : 'C:/Users/frank/starlight';
  const out = flags.out && flags.out !== true ? String(flags.out) : join(FACTORY_ROOT, 'surface', 'report');
  const only = flags.only && flags.only !== true ? String(flags.only).split(',').map((s) => s.trim()).filter(Boolean) : undefined;

  const report = await auditEstate({ estate, ...(only ? { only } : {}) });
  await mkdir(out, { recursive: true });
  await writeFile(join(out, 'surface-audit.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');
  await writeFile(join(out, 'surface-audit.md'), toMarkdown(report), 'utf8');

  const s = report.summary;
  console.log(`wrote ${out}/surface-audit.{json,md}`);
  console.log(`reachable ${s.reachable}/${s.targets} · gate failures ${s.gateFail} · tier-1 failing ${s.tier1Failing}/${s.tier1Total}`);
  for (const c of report.commonFailures.slice(0, 6)) console.log(`  ${String(c.count).padStart(3)}  ${c.id}`);
  const located = report.results.filter((r) => r.fix?.status === 'found').length;
  if (located) console.log(`  ${located} failures have a located fix in the checkout`);
  return EXIT.ok;
}

async function cmdGate(flags) {  const id = resolveId(flags);
  const job = await readJob(id);
  const audits = await loadAudits(job);
  const passes = audits.filter((a) => a.gate === 'pass');
  if (!passes.length) {
    console.error('gate: fail — no variant passes');
    return EXIT.fail;
  }
  if (job.stage === 'ship' && job.ship?.receipt) {
    console.log(`gate: pass — ${job.winner} shipped with receipt ${job.ship.receipt}`);
    return EXIT.ok;
  }
  console.log(`gate: partial — ${passes.length} variant(s) pass, job is at "${job.stage}"`);
  return EXIT.ok;
}

function usage() {
  console.log(`design factory

  node factory/factory.mjs init    --id <slug> --brief <file> [--generator <kind>]
  node factory/factory.mjs variants --id <slug>
  node factory/factory.mjs audit   --id <slug>
  node factory/factory.mjs render  --id <slug> [--widths 390,768,1440]
  node factory/factory.mjs promote --id <slug> [--variant <id>]
  node factory/factory.mjs ship    --id <slug> [--variant <id>]
  node factory/factory.mjs status  --id <slug>
  node factory/factory.mjs gate    --id <slug>
  node factory/factory.mjs align   [--estate <root>] [--out <dir>]
  node factory/factory.mjs surface [--estate <root>] [--only <id,id>]
  node factory/factory.mjs resolve --brand "<label>"

  exit codes: 0 ok, 1 gate/job failure, 2 usage, 3 blocked on a dependency

  The factory does not generate designs and does not deploy. It gates source,
  keeps evidence, and hands off a candidate.`);
  return EXIT.usage;
}

async function main() {
  const [cmd, ...rest] = process.argv.slice(2);
  const flags = parseFlags(rest);

  const table = {
    init: cmdInit, variants: cmdVariants, audit: cmdAudit, render: cmdRender,
    promote: cmdPromote, ship: cmdShip, status: cmdStatus, gate: cmdGate,
    align: cmdAlign, surface: cmdSurface, resolve: cmdResolve,
  };
  if (!cmd || cmd === 'help' || flags.help) return usage();
  const fn = table[cmd];
  if (!fn) {
    console.error(`unknown command "${cmd}"`);
    return usage();
  }
  if (!resolveId(flags) && !['init', 'align', 'surface', 'resolve'].includes(cmd)) {
    console.error(`--id is required for "${cmd}"`);
    return EXIT.usage;
  }
  try {
    return await fn(flags);
  } catch (err) {
    console.error(`error: ${err.message}`);
    return EXIT.fail;
  }
}

process.exitCode = await main();
