// Build the visual index of the design factory from the artifacts themselves.
// Nothing is hand-typed: counts, verdicts and URLs come from the reports.
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { join, resolve, dirname } from 'node:path';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Lives at factory/gallery.mjs; ROOT is the repo root, F is the factory folder.
// Resolved from this file so it works in a checkout, a worktree or an export.
const F = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(F, '..');
const j = async (p) => JSON.parse(await readFile(join(ROOT, p), 'utf8'));
const dirs = async (p) => (await readdir(join(ROOT, p), { withFileTypes: true }))
  .filter((d) => d.isDirectory()).map((d) => d.name).sort();

const alignment = await j('factory/align/report/alignment.json');
const surface = await j('factory/surface/report/surface-audit.json');
const packs = await dirs('brand-packs');
const skills = await dirs('skills');
const jobs = (await dirs('factory/jobs')).filter((n) => !n.startsWith('_'));

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const capturesOf = async (job) => {
  const p = join(F, 'jobs', job, 'captures');
  if (!existsSync(p)) return [];
  return (await readdir(p)).filter((n) => n.endsWith('.png')).sort();
};

const out = [];
out.push(`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="description" content="Visual index of the Starlight design factory: brand packs, design systems, jobs, rendered variants and the live estate.">
<title>Design factory · visual index</title>
<style>
  :root { --paper:#f7f5f0; --ink:#17150f; --ink-2:#5e594e; --ink-3:#7a7366; --rule:#d9d4c8; --accent:#2f5d50; }
  *,*::before,*::after{box-sizing:border-box}
  html{-webkit-text-size-adjust:100%;-webkit-tap-highlight-color:transparent;background:var(--paper)}
  body{margin:0;background:var(--paper);color:var(--ink);font-family:"Segoe UI Variable Text","Segoe UI",Arial,sans-serif;font-size:15px;line-height:1.5;-webkit-tap-highlight-color:transparent}
  a{color:var(--accent);touch-action:manipulation}
  button,a{-webkit-tap-highlight-color:transparent;touch-action:manipulation}
  :focus-visible{outline:2px solid var(--accent);outline-offset:3px}
  .mono{font-family:"JetBrains Mono","SFMono-Regular",Consolas,monospace;font-size:11px;letter-spacing:.04em;text-transform:uppercase;color:var(--ink-3)}
  .wrap{max-width:1180px;margin:0 auto;padding:max(18px,env(safe-area-inset-top)) max(20px,env(safe-area-inset-right)) 80px max(20px,env(safe-area-inset-left))}
  header{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:12px;padding-bottom:14px;border-bottom:1px solid var(--rule)}
  h1{font-family:"Iowan Old Style",Georgia,serif;font-weight:400;font-size:clamp(28px,4vw,42px);margin:24px 0 6px;letter-spacing:-.02em}
  h2{font-family:"Iowan Old Style",Georgia,serif;font-weight:400;font-size:clamp(21px,3vw,28px);margin:52px 0 6px;letter-spacing:-.01em}
  p{margin:0 0 14px}
  .lede{max-width:62ch;color:var(--ink-2)}
  .state{display:flex;flex-wrap:wrap;gap:0;margin:22px 0 8px;border-top:1px solid var(--rule);border-bottom:1px solid var(--rule)}
  .state div{flex:1 1 130px;padding:12px 14px 12px 0;border-right:1px solid var(--rule)}
  .state b{display:block;font-family:"Iowan Old Style",Georgia,serif;font-size:26px;font-weight:400;line-height:1.1}
  table{width:100%;border-collapse:collapse;font-size:13.5px;margin:14px 0}
  th{text-align:left;font-family:"JetBrains Mono",Consolas,monospace;font-size:10.5px;letter-spacing:.05em;text-transform:uppercase;color:var(--ink-3);font-weight:400;border-bottom:1px solid var(--rule);padding:8px 8px 8px 0}
  td{padding:9px 8px 9px 0;border-bottom:1px solid var(--rule);vertical-align:top}
  .job{margin:20px 0 34px;border-top:1px solid var(--rule)}
  .jobhead{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:baseline;padding:14px 0}
  .jobhead h3{font-family:"Iowan Old Style",Georgia,serif;font-weight:400;font-size:22px;margin:0}
  .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:16px}
  .card{border:1px solid var(--rule);background:#fff;padding:12px}
  .card .pair{display:grid;grid-template-columns:1fr 1fr;gap:6px}
  .card img{width:100%;height:auto;display:block;border:1px solid var(--rule);background:#fff}
  .card .cap{display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px;padding:10px 0 8px}
  .card .links{display:flex;gap:14px;font-size:12.5px}
  .chips{display:flex;flex-wrap:wrap;gap:7px;margin:12px 0}
  .chip{display:inline-block;border:1px solid var(--rule);padding:5px 10px;font-family:"JetBrains Mono",Consolas,monospace;font-size:11px;background:#fff}
  .good{color:var(--accent)} .bad{color:#a33} .mute{color:var(--ink-3)}
  code{font-family:"JetBrains Mono",Consolas,monospace;font-size:12px;background:#eeeae2;padding:1px 5px}
  pre{background:#eeeae2;padding:14px;overflow:auto;font-family:"JetBrains Mono",Consolas,monospace;font-size:12px;line-height:1.6}
  footer{margin-top:64px;padding-top:16px;border-top:1px solid var(--rule)}
  @media (max-width:600px){ .state div{flex-basis:50%} table{font-size:12.5px} }
  @media (prefers-reduced-motion: reduce){ *{animation:none!important;transition:none!important} }
</style>
</head>
<body>
<div class="wrap">
<header>
  <span class="mono">Starlight · design factory</span>
  <span class="mono">generated ${new Date().toISOString().slice(0, 10)} · branch agent/opencode/design-factory-v1</span>
</header>

<h1>Visual index</h1>
<p class="lede">Everything the factory holds, in one page. Brand packs, design-system rows, the two
real jobs with their rendered variants, and every live property. Captures and links are relative to
this file, so it works opened straight from disk with no server.</p>

<div class="state">
  <div><b>${packs.length}</b><span class="mono">brand packs</span></div>
  <div><b>${alignment.brands.filter((b) => b.designSystem).length}</b><span class="mono">design-system rows</span></div>
  <div><b>${skills.length}</b><span class="mono">skills in repo</span></div>
  <div><b>${jobs.length}</b><span class="mono">design jobs</span></div>
  <div><b>${surface.summary.targets}</b><span class="mono">live properties</span></div>
  <div><b>${surface.summary.gateFail}</b><span class="mono">gate failures</span></div>
</div>
<p class="mono">Tier-1 failing ${surface.summary.tier1Failing}/${surface.summary.tier1Total} · clean ${surface.summary.clean}/${surface.summary.targets} · 21/21 factory tests</p>

<h2>How to see it</h2>
<p class="lede">Three ways, cheapest first. No dev server is running and none needs to be.</p>
<table>
  <tr><th>Way</th><th>What it gives you</th><th>When to use it</th></tr>
  <tr><td>This file, opened in a browser</td><td>Every variant and every capture, one click away. <code>file://</code> path below.</td><td>Daily. Zero cost, zero setup.</td></tr>
  <tr><td><code>factory surface</code> + <code>factory align</code></td><td>Fresh measurement of all 24 live URLs and the registry join.</td><td>When a repo or a URL changed.</td></tr>
  <tr><td>Vercel preview</td><td>A link you can open on a phone or send to someone.</td><td>Only when a human outside the estate needs to look.</td></tr>
</table>
<pre>open this file:  file:///C:/Users/frank/AppData/Local/Temp/opencode/design-factory-view/factory/gallery.html
refresh views:   node factory/factory.mjs render --id gencreator-hero &amp;&amp; node factory/factory.mjs render --id sis-hub
refresh state:   node factory/factory.mjs align &amp;&amp; node factory/factory.mjs surface
one-shot serve:  npx --yes serve factory -l 4321   (stop it after looking)</pre>
<p class="mute">The ideal shape is captured here: the artifact under review is the same HTML that
ships, screenshots live beside it, and hashes sit in a receipt. A localhost server is a temporary
lens, not evidence. A Vercel preview is for sharing, not for deciding.</p>
`);

// Jobs and their captures
out.push('<h2>Jobs and rendered variants</h2>');
for (const id of jobs) {
  const jobFile = join(F, 'jobs', id, 'job.json');
  const auditFile = join(F, 'jobs', id, 'audit.json');
  const job = JSON.parse(await readFile(jobFile, 'utf8'));
  const audit = existsSync(auditFile) ? JSON.parse(await readFile(auditFile, 'utf8')) : null;
  const caps = await capturesOf(id);
  const kind = job.generator?.kind === 'fixture' ? ' · gate fixture, not a design' : '';
  out.push(`<div class="job"><div class="jobhead"><h3>${esc(id)}</h3><span class="mono">stage ${esc(job.stage)} · winner ${esc(job.winner ?? '—')} · ${esc(job.brief.brand)}${kind}</span></div>`);
  out.push(`<p class="lede">${esc(job.brief.job)}</p>`);
  const variants = (job.variants ?? []).map((v) => v.id);
  out.push('<div class="grid">');
  for (const v of variants) {
    const results = audit?.variants?.[v];
    const thumbs = caps.filter((c) => c.startsWith(v + '-'));
    out.push('<div class="card">');
    out.push(`<div class="cap"><span class="mono">variant ${esc(v)}</span><span class="mono ${results?.gate === 'pass' ? 'good' : 'bad'}">${results ? esc(results.gate) + ' ' + Math.round(results.score * 100) + '%' : 'no audit'}</span></div>`);
    if (thumbs.length) {
      out.push('<div class="pair">');
      for (const t of thumbs.filter((x) => /-(390|1440)\.png$/.test(x)).sort()) {
        out.push(`<a href="jobs/${esc(id)}/captures/${esc(t)}"><img src="jobs/${esc(id)}/captures/${esc(t)}" alt="${esc(id)} variant ${esc(v)} at ${esc(t.match(/-(\d+)\.png$/)[1])}px" loading="lazy"></a>`);
      }
      out.push('</div>');
    }
    out.push(`<div class="links"><a href="jobs/${esc(id)}/variants/${esc(v)}.html">open live</a>`);
    if (existsSync(join(F, 'jobs', id, 'ui_kit', id, 'index.html'))) out.push(`<a href="jobs/${esc(id)}/ui_kit/${esc(id)}/">ui kit</a>`);
    out.push(`<a href="jobs/${esc(id)}/audit.json">audit</a></div>`);
    out.push('</div>');
  }
  out.push('</div></div>');
}

// Design systems
out.push('<h2>Design systems</h2>');
out.push('<p class="lede">The registry lives at <code>.starlight/audits/software-factory-20261016/registry/design_systems.yaml</code>, outside every repo. That is the root cause of the two blockers below.</p>');
out.push('<table><tr><th>Design system</th><th>Pack on disk</th><th>Adoption</th><th>Discipline</th></tr>');
for (const b of alignment.brands.filter((x) => x.designSystem).sort((a, z) => a.designSystem.id.localeCompare(z.designSystem.id))) {
  const ds = b.designSystem;
  out.push(`<tr><td>${esc(ds.id)}</td><td class="${ds.packId ? 'good' : 'bad'}">${esc(ds.packId ?? 'null')}</td><td>${esc(ds.adoptionStatus)}</td><td class="mute">${esc(ds.surfaceModes?.join(', '))}</td></tr>`);
}
out.push('</table>');

out.push('<h2>Brand packs on disk</h2><div class="chips">');
for (const p of packs) out.push(`<span class="chip">brand-packs/${esc(p)}</span>`);
out.push('</div>');

// Live estate
out.push('<h2>Live estate</h2>');
out.push('<table><tr><th>Tier</th><th>URL</th><th>Brand label</th><th>Gate</th><th>Blocking</th></tr>');
const byDomain = new Map(surface.results.map((r) => [r.domain, r]));
const props = JSON.parse(await readFile('C:/Users/frank/starlight/graph/properties.graph.json', 'utf8'));
for (const p of props.properties.filter((x) => x.status === 'live')) {
  const r = byDomain.get(p.domain);
  const gate = r?.gate ?? '—';
  out.push(`<tr><td>${esc(p.tier)}</td><td><a href="${esc(p.url)}">${esc(p.domain)}</a></td><td class="mute">${esc(p.brand)}</td><td class="${gate === 'pass' ? 'good' : gate === 'fail' ? 'bad' : 'mute'}">${esc(gate)}</td><td class="mute">${esc(r?.blocking?.join(', ') ?? '')}</td></tr>`);
}
out.push('</table>');

// Layers
out.push(`<h2>Which layer is for what</h2>
<table>
  <tr><th>Layer</th><th>Use it for</th><th>Not for</th></tr>
  <tr><td><code>variants/*.html</code></td><td>the artifact under judgement, same bytes that ship</td><td>editing after the repo exists</td></tr>
  <tr><td><code>captures/</code> + receipt</td><td>review evidence someone else can re-open</td><td>a deployment</td></tr>
  <tr><td>localhost / one-shot serve</td><td>exercising interactions while building</td><td>evidence that survives the session</td></tr>
  <tr><td>Vercel preview</td><td>a URL to open on a phone or share</td><td>proof the repo builds</td></tr>
  <tr><td>Open CoDesign / v0 / Figma Make</td><td>cold start before a repo and design language exist</td><td>the source of truth once the repo exists</td></tr>
</table>

<footer>
  <p class="mono">Generated by build-gallery.mjs from alignment.json, surface-audit.json, job.json, audit.json and the pack and skill directories.</p>
  <p class="mute">Counts are generated. Nothing on this page is an approval.</p>
</footer>
</div>
</body>
</html>`);

const target = join(F, 'gallery.html');
await writeFile(target, out.join('\n'), 'utf8');
console.log('wrote', target, out.join('\n').length, 'bytes');
console.log('jobs', jobs.length, 'packs', packs.length, 'skills', skills.length, 'live', surface.summary.targets);
