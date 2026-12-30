#!/usr/bin/env node
// Estate alignment index.
//
// Five authorities describe the estate and none of them share a key:
// properties (domain), products (surface), ecosystem (repo name), core surfaces
// (owner/repo slug), design systems (synthetic brand_* ids). This reads all of
// them, performs the three key transformations the estate kept doing by hand,
// and emits one joined view plus the drift it exposes.
//
// It writes an index, not an authority. Every record carries the file it came
// from. Where a join fails it records `unknown` rather than guessing.

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { readdir } from 'node:fs/promises';
import { pathToFileURL, fileURLToPath } from 'node:url';

/** Repo root, derived from this file, so callers cannot get it wrong. */
export const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

export const DEFAULTS = {
  estate: 'C:/Users/frank/starlight',
  registry: 'C:/Users/frank/.starlight/audits/software-factory-20261016/registry/design_systems.yaml',
};

export function slug(value) {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Second key: collapses hyphenation differences (vibe-clubs / vibeclubs). */
export function compact(value) {
  return slug(value).replace(/-/g, '');
}

function scalar(raw) {
  const v = raw.trim();
  if (v === 'null' || v === '~') return null;
  if (v === 'true') return true;
  if (v === 'false') return false;
  if (v.startsWith('"') && v.endsWith('"')) return v.slice(1, -1);
  if (v.startsWith("'") && v.endsWith("'")) return v.slice(1, -1);
  if (v.startsWith('[') && v.endsWith(']')) {
    return v.slice(1, -1).split(',').map((s) => scalar(s)).filter((x) => x !== '');
  }
  return v;
}

/**
 * Parse the subset of YAML this registry actually uses: a scalar header, one
 * nested mapping, and a list of flat mappings. Anything else is reported as a
 * parse failure rather than silently mangled.
 */
export function parseDesignSystemsYaml(text) {
  const lines = text.split(/\r?\n/);
  const doc = { header: {}, sharedKernel: {}, items: [] };
  let mode = 'header';
  let current = null;
  let lastKey = null;
  const errors = [];

  for (const raw of lines) {
    if (!raw.trim() || raw.trim().startsWith('#')) continue;
    const indent = raw.length - raw.trimStart().length;
    const body = raw.trim();

    if (indent === 0) {
      current = null;
      if (body === 'items:') { mode = 'items'; continue; }
      if (body.endsWith(':')) { mode = body.slice(0, -1); continue; }
      const m = body.match(/^([a-z_]+):\s*(.*)$/i);
      if (m) { doc.header[m[1]] = scalar(m[2]); mode = 'header'; lastKey = m[1]; continue; }
      errors.push(`unparsed top-level line: ${body}`);
      continue;
    }

    // Block sequences inside the nested mapping (shared_requirements, brand_specific_fields).
    if (mode !== 'items' && body.startsWith('- ')) {
      if (!lastKey) { errors.push(`sequence with no key: ${body}`); continue; }
      const prev = doc.sharedKernel[lastKey];
      const list = Array.isArray(prev) ? prev : [];
      list.push(scalar(body.slice(2)));
      doc.sharedKernel[lastKey] = list;
      continue;
    }

    if (mode === 'items' && body.startsWith('- ')) {
      current = {};
      const m = body.slice(2).match(/^([a-z_]+):\s*(.*)$/i);
      if (m) current[m[1]] = scalar(m[2]);
      doc.items.push(current);
      continue;
    }

    const m = body.match(/^([a-z_]+):\s*(.*)$/i);
    if (!m) { errors.push(`unparsed line: ${body}`); continue; }
    if (mode === 'items' && current) current[m[1]] = scalar(m[2]);
    else { doc.sharedKernel[m[1]] = scalar(m[2]); lastKey = m[1]; }
  }

  return { doc, errors };
}

function hostOf(url) {
  try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return null; }
}

/** Move everything from one brand record into another; used only by an explicit alias or a pack-only merge. */
function mergeInto(dst, src) {
  for (const p of src.properties) dst.properties.push(p);
  for (const p of src.products) dst.products.push(p);
  for (const r of src.repos) dst.repos.push(r);
  for (const c of src.coreSurfaces) dst.coreSurfaces.push(c);
  for (const pack of src.packs) if (!dst.packs.some((x) => compact(x) === compact(pack))) dst.packs.push(pack);
  for (const s of src.sources) dst.sources.add(s);
  if (!dst.designSystem && src.designSystem) dst.designSystem = src.designSystem;
}

function repoNameOf(value) {
  if (!value || value === '—') return null;
  return String(value).replace(/^repos\//, '').replace(/^.*\//, '').trim() || null;
}

async function readJson(file) {
  if (!existsSync(file)) return null;
  try { return JSON.parse(await readFile(file, 'utf8')); } catch { return null; }
}

async function dirs(dir) {
  if (!existsSync(dir)) return [];
  return (await readdir(dir, { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name).sort();
}

async function stackOf(estate, repoName) {
  const file = join(estate, 'repos', repoName, 'package.json');
  const pkg = await readJson(file);
  if (!pkg) return { known: false };
  const dep = { ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) };
  const pin = (name) => (dep[name] ? String(dep[name]).replace(/^[\^~]/, '') : null);
  return {
    known: true,
    next: pin('next'),
    react: pin('react'),
    tailwind: pin('tailwindcss'),
  };
}

export async function build({ estate = DEFAULTS.estate, registry = DEFAULTS.registry, sdiRoot } = {}) {
  const root = resolve(sdiRoot ?? join(estate, 'repos', 'starlight-design-intelligence'));
  const properties = (await readJson(join(estate, 'graph', 'properties.graph.json')))?.properties ?? [];
  const products = (await readJson(join(estate, 'graph', 'products.graph.json')))?.products ?? [];
  const ecosystem = await readJson(join(estate, 'ecosystem.json'));
  const core = (await readJson(join(root, 'portfolio', 'core-surfaces.json')))?.repositories ?? [];
  const packDirs = await dirs(join(root, 'brand-packs'));

  const yamlText = existsSync(registry) ? await readFile(registry, 'utf8') : '';
  const { doc: designSystems, errors: parseErrors } = yamlText
    ? parseDesignSystemsYaml(yamlText)
    : { doc: { header: {}, sharedKernel: {}, items: [] }, errors: [] };

  const brands = new Map();
  const ensure = (name, source) => {
    const key = compact(name);
    if (!key) return null;
    if (!brands.has(key)) {
      brands.set(key, {
        key, display: String(name).trim(), sources: new Set(),
        packs: [], designSystem: null, properties: [], products: [], repos: [], coreSurfaces: [],
      });
    }
    const b = brands.get(key);
    b.sources.add(source);
    return b;
  };

  const BRAND_OK = /^[A-Za-z0-9][A-Za-z0-9 .&'\-]{0,39}$/;
  const nonCanonical = [];

  for (const p of properties) {
    if (!p.brand) continue;
    if (!BRAND_OK.test(String(p.brand).trim())) {
      nonCanonical.push({ brand: String(p.brand), domain: p.domain, source: 'properties' });
      continue;
    }
    ensure(p.brand, 'properties')?.properties.push({
      id: p.id, domain: p.domain, url: p.url, tier: p.tier, status: p.status,
      repo: p.repo ?? null, vercelProject: p.vercelProject ?? null, stack: p.stack ?? null,
      designReference: Boolean(p.designReference), steward: p.steward ?? null,
    });
  }

  for (const p of products) {
    if (!p.brand) continue;
    if (!BRAND_OK.test(String(p.brand).trim())) {
      nonCanonical.push({ brand: String(p.brand), domain: p.surface ?? p.id, source: 'products' });
      continue;
    }
    ensure(p.brand, 'products')?.products.push({
      id: p.id, stage: p.stage, surface: p.surface ?? null, listType: p.listType ?? null,
      gate: p.gate ?? null, priceEvidence: p.priceHypothesis?.evidence ?? null,
    });
  }

  for (const [name, value] of Object.entries(ecosystem?.brands ?? {})) {
    ensure(value?.name ?? name, 'ecosystem.brands');
  }
  for (const repo of ecosystem?.repos ?? []) {
    if (!repo.brand) continue;
    ensure(repo.brand, 'ecosystem.repos')?.repos.push({
      name: repo.name, tier: repo.tier ?? null, status: repo.status ?? null,
      github: repo.github ?? null, deploys: repo.deploys ?? null,
    });
  }

  for (const entry of core) {
    if (!entry.brand_id) continue;
    ensure(entry.brand_id, 'core-surfaces')?.coreSurfaces.push({
      repository: entry.repository ?? null,
      surfaces: (entry.surfaces ?? []).map((s) => s.id),
    });
  }

  for (const dir of packDirs) ensure(dir, 'brand-packs').packs.push(dir);

  for (const item of designSystems.items) {
    const brandName = String(item.brand_id ?? '').replace(/^brand_/, '').replace(/_/g, '-');
    const target = ensure(brandName, 'design_systems.yaml');
    if (!target) continue;
    target.designSystem = {
      id: item.id, packId: item.pack_id ?? null, packStatus: item.pack_status ?? null,
      adoptionStatus: item.adoption_status ?? null, personality: item.personality ?? null,
      surfaceModes: Array.isArray(item.surface_modes) ? item.surface_modes : [],
      source: registry,
    };
    // A design-system row may name a pack that no brand record otherwise points at.
    if (item.pack_id) {
      const pk = compact(item.pack_id);
      if (!target.packs.some((d) => compact(d) === pk)) target.packs.push(item.pack_id);
    }
  }

  // A pack directory can create a brand record that is really the same brand as
  // a design-system row under a different id (sis vs Starlight Intelligence).
  // Merge only when the pack record carries nothing else, so no real record is
  // discarded by a guess.
  const dsBrands = () => [...brands.values()].filter((b) => b.designSystem);

  // Explicit aliases run first: a short label in properties.graph.json is the
  // same brand as the design system that owns its pack. The decision lives in
  // aliases.json, with evidence, rather than being re-guessed here.
  const aliasesApplied = [];
  const aliasFile = join(dirname(fileURLToPath(import.meta.url)), 'aliases.json');
  const aliasDoc = (await readJson(aliasFile)) ?? { aliases: [] };
  for (const alias of aliasDoc.aliases ?? []) {
    const from = brands.get(compact(alias.from));
    const to = brands.get(compact(alias.to));
    if (!from || !to || from === to) {
      aliasesApplied.push({ ...alias, applied: false, reason: !from ? 'source brand not present' : !to ? 'target brand not present' : 'same record' });
      continue;
    }
    mergeInto(to, from);
    brands.delete(from.key);
    aliasesApplied.push({ ...alias, applied: true });
  }

  for (const b of [...brands.values()]) {
    if (b.designSystem || !b.packs.length) continue;
    if (b.properties.length || b.products.length || b.repos.length) continue;
    const owner = dsBrands().find((d) => d !== b && d.designSystem?.packId && compact(d.designSystem.packId) === compact(b.packs[0]));
    if (!owner) continue;
    mergeInto(owner, b);
    brands.delete(b.key);
  }

  // Brand labels that no design-system row claims and that look like an alias of
  // exactly one that does. Recorded as a question; nothing is merged on a guess.
  const aliasCandidates = [];
  for (const b of brands.values()) {
    if (b.designSystem) continue;
    const cands = dsBrands().filter((d) => d.key !== b.key && (d.key.includes(b.key) || b.key.includes(d.key)));
    if (cands.length === 1) {
      aliasCandidates.push({
        brand: b.display, key: b.key,
        candidate: cands[0].display, candidateId: cands[0].designSystem.id,
        properties: b.properties.map((p) => p.domain),
      });
    }
  }

  // Stacks, per distinct repo that a live property actually serves from.
  const repoNames = [...new Set(properties.map((p) => repoNameOf(p.repo)).filter(Boolean))];
  const stacks = {};
  for (const name of repoNames) stacks[name] = await stackOf(estate, name);

  const findings = [];
  const add = (severity, kind, subject, detail, fix) => findings.push({ severity, kind, subject, detail, fix });

  if (parseErrors.length) add('blocker', 'registry-parse', registry, `${parseErrors.length} unparsed lines`, 'inspect the registry before trusting it');

  const registryPosix = registry.replace(/\\/g, '/');
  if (!registryPosix.includes('/repos/')) {
    add('major', 'registry-outside-repo', registry,
      `the design-system registry lives outside every repository${registryPosix.includes('/audits/') ? ', inside a dated audit snapshot' : ''}, so nothing reviews it and nothing versions it`,
      'move it to an owning repo path and freeze the snapshot; that is the root cause of the pack_id drift below');
  }

  for (const n of nonCanonical) {
    add('minor', 'provider-brand-not-canonical', n.domain,
      `brand value ${JSON.stringify(n.brand)} is not a usable brand label (from ${n.source})`,
      'replace it with the canonical brand label so the surface can join a design system');
  }

  for (const a of aliasesApplied) {
    if (!a.applied) {
      add('minor', 'brand-alias-unused', a.from, `alias to "${a.to}" was not applied: ${a.reason}`, 'remove it from aliases.json or correct the target');
      continue;
    }
    add(a.status === 'confirmed' ? 'minor' : 'major', 'brand-alias-proposed', a.from,
      `merged into "${a.to}". Evidence: ${a.evidence}`,
      a.status === 'confirmed' ? 'recorded' : 'confirm or reject in factory/align/aliases.json');
  }

  for (const a of aliasCandidates) {
    add('major', 'brand-alias-candidate', a.brand,
      `no design system row; looks like "${a.candidate}" (${a.candidateId}) and covers ${a.properties.join(', ') || 'no live property'}`,
      'confirm the alias and merge the labels, or give this brand its own design system row');
  }

  for (const b of brands.values()) {
    const ds = b.designSystem;
    const packMatch = ds?.packId ? b.packs.find((d) => compact(d) === compact(ds.packId)) : null;

    if (ds && !ds.packId && b.packs.length) {
      add('blocker', 'registry-says-missing-but-pack-exists', b.display,
        `design system ${ds.id} reports pack_status "${ds.packStatus}" with pack_id null, but brand-packs/ contains ${b.packs.join(', ')}`,
        `set pack_id to ${b.packs[0]} and re-check adoption_status`);
    }
    if (ds && ds.packId && !packMatch) {
      add('blocker', 'registry-pack-id-not-on-disk', b.display,
        `design system ${ds.id} names pack_id "${ds.packId}" but brand-packs/ has ${b.packs.length ? b.packs.join(', ') : 'no matching directory'}`,
        'correct pack_id or add the pack');
    }
    if (!ds && b.packs.length) {
      add('major', 'pack-without-design-system-row', b.display,
        `brand-packs/${b.packs.join(', ')} exists with no design_systems.yaml item`,
        'add a design system row so adoption can be tracked');
    }
    if (!ds && b.properties.length) {
      add('major', 'live-surface-without-design-system', b.display,
        `${b.properties.length} live propert${b.properties.length === 1 ? 'y' : 'ies'} and no design system row`,
        'add a design system row, or record why the surface has no brand system');
    }
    if (ds && b.properties.length && ds.adoptionStatus && /blocked|audit_required|reconciliation/.test(ds.adoptionStatus)) {
      add('major', 'live-surface-not-adopted', b.display,
        `${ds.adoptionStatus} while ${b.properties.map((p) => p.domain).join(', ')} is live`,
        'run the adoption audit, then record the verdict');
    }
    for (const p of b.properties) {
      if (!p.repo || p.repo === '—') {
        add('major', 'property-without-repo', p.domain, 'no repo binding in properties.graph.json',
          'bind the domain to its repo, or record that it is externally served');
      } else {
        const name = repoNameOf(p.repo);
        if (!existsSync(join(estate, 'repos', name))) {
          add('blocker', 'property-repo-missing-on-disk', p.domain, `repo ${p.repo} is not in repos/`,
            'fix the binding or restore the checkout');
        }
      }
    }
  }

  const propertyHosts = new Set(properties.map((p) => hostOf(p.url)).filter(Boolean));
  for (const p of products) {
    if (p.surface && !propertyHosts.has(String(p.surface).replace(/^www\./, ''))) {
      add('minor', 'product-surface-not-a-live-property', p.id,
        `surface "${p.surface}" has no row in properties.graph.json`, 'link the product to a live surface or mark it unlaunched');
    }
  }

  const sdiProperty = properties.find((p) => String(p.repo ?? '').includes('starlight-design-intelligence'));

  const brandList = [...brands.values()].sort((a, b) => a.display.localeCompare(b.display));
  const summary = {
    brands: brandList.length,
    withPack: brandList.filter((b) => b.packs.length).length,
    withDesignSystem: brandList.filter((b) => b.designSystem).length,
    liveProperties: properties.length,
    products: products.length,
    repos: ecosystem?.repos?.length ?? 0,
    packsOnDisk: packDirs.length,
    designSystemRows: designSystems.items.length,
    findings: findings.length,
    bySeverity: {
      blocker: findings.filter((f) => f.severity === 'blocker').length,
      major: findings.filter((f) => f.severity === 'major').length,
      minor: findings.filter((f) => f.severity === 'minor').length,
    },
  };

  const stackCounts = {};
  for (const [repo, s] of Object.entries(stacks)) {
    const key = s.known ? `${s.next ?? 'no-next'} / react ${s.react ?? '?'} / tw ${s.tailwind ?? '?'}` : 'package.json unreadable';
    stackCounts[key] = stackCounts[key] ?? [];
    stackCounts[key].push(repo);
  }

  return {
    schema: 'starlight.estate_alignment.v1',
    generatedAt: new Date().toISOString(),
    sources: {
      properties: join(estate, 'graph', 'properties.graph.json'),
      products: join(estate, 'graph', 'products.graph.json'),
      ecosystem: join(estate, 'ecosystem.json'),
      coreSurfaces: join(root, 'portfolio', 'core-surfaces.json'),
      designSystems: registry,
      brandPacks: join(root, 'brand-packs'),
    },
    note: 'Generated index. It joins existing authorities and records where they disagree. It is not a new authority and nothing should be edited here.',
    summary,
    brands: brandList.map((b) => ({ ...b, sources: [...b.sources] })),
    stacks,
    stackCounts,
    findings: findings.sort((a, b) => {
      const rank = { blocker: 0, major: 1, minor: 2 };
      return rank[a.severity] - rank[b.severity] || a.kind.localeCompare(b.kind);
    }),
    aliasCandidates,
    aliases: aliasesApplied,
    nonCanonicalBrandValues: nonCanonical,
    sdiProperty: sdiProperty ?? null,
  };
}

export function toMarkdown(index) {
  const s = index.summary;
  const out = [];
  out.push('# Estate alignment index');
  out.push('');
  out.push(`Generated ${index.generatedAt} from five sources. This is an index, not an authority.`);
  out.push('');
  out.push('## State');
  out.push('');
  out.push('| Measure | Count |');
  out.push('| --- | --- |');
  out.push(`| Brands resolved | ${s.brands} |`);
  out.push(`| Brands with a brand pack | ${s.withPack} |`);
  out.push(`| Brands with a design-system row | ${s.withDesignSystem} |`);
  out.push(`| Brand packs on disk | ${s.packsOnDisk} |`);
  out.push(`| Design-system rows | ${s.designSystemRows} |`);
  out.push(`| Live properties | ${s.liveProperties} |`);
  out.push(`| Products | ${s.products} |`);
  out.push(`| Repos in ecosystem | ${s.repos} |`);
  out.push(`| Findings | ${s.findings} (${s.bySeverity.blocker} blocker, ${s.bySeverity.major} major, ${s.bySeverity.minor} minor) |`);
  out.push('');
  out.push('## Findings, worst first');
  out.push('');
  out.push('| Severity | Kind | Subject | Detail | Fix |');
  out.push('| --- | --- | --- | --- | --- |');
  for (const f of index.findings) {
    out.push(`| ${f.severity} | ${f.kind} | ${f.subject} | ${f.detail} | ${f.fix} |`);
  }
  out.push('');
  out.push('## Brands');
  out.push('');
  out.push('| Brand | Pack | Design system | Adoption | Live URLs | Products |');
  out.push('| --- | --- | --- | --- | --- | --- |');
  for (const b of index.brands) {
    const ds = b.designSystem;
    out.push(`| ${b.display} | ${b.packs.join(', ') || '—'} | ${ds?.id ?? '—'} | ${ds?.adoptionStatus ?? '—'} | ${b.properties.map((p) => p.domain).join(', ') || '—'} | ${b.products.length || '—'} |`);
  }
  out.push('');
  out.push('## Tech, per served repo');
  out.push('');
  out.push('| Stack | Repos |');
  out.push('| --- | --- |');
  for (const [key, repos] of Object.entries(index.stackCounts)) {
    out.push(`| ${key} | ${repos.join(', ')} |`);
  }
  out.push('');
  return out.join('\n');
}

async function main() {
  const args = process.argv.slice(2);
  const flag = (name) => {
    const i = args.indexOf(`--${name}`);
    return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : undefined;
  };
  const estate = flag('estate');
  const registry = flag('registry');
  const outDir = flag('out');
  const quiet = args.includes('--quiet');

  const index = await build({
    ...(estate ? { estate } : {}),
    ...(registry ? { registry } : {}),
    sdiRoot: REPO_ROOT,
  });

  if (outDir) {
    await mkdir(outDir, { recursive: true });
    await writeFile(join(outDir, 'alignment.json'), JSON.stringify(index, null, 2) + '\n', 'utf8');
    await writeFile(join(outDir, 'alignment.md'), toMarkdown(index), 'utf8');
    if (!quiet) console.log(`wrote ${outDir}/alignment.json and alignment.md`);
  }

  if (!quiet) {
    const s = index.summary;
    console.log(`brands ${s.brands} · packs ${s.packsOnDisk} · design rows ${s.designSystemRows} · properties ${s.liveProperties}`);
    console.log(`findings ${s.findings}: ${s.bySeverity.blocker} blocker, ${s.bySeverity.major} major, ${s.bySeverity.minor} minor`);
    for (const f of index.findings.filter((x) => x.severity === 'blocker')) {
      console.log(`  blocker  ${f.kind}  ${f.subject}`);
    }
  }
  return index.findings.some((f) => f.severity === 'blocker') ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = await main();
}
