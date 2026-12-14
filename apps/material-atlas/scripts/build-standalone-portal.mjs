#!/usr/bin/env node
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  COMMERCIAL_KITS,
  EXPERIENCE_PATTERNS,
  FLAGSHIP_SPRINT_EXPERIENCES,
  KIT_BLUEPRINTS,
  MATERIAL_CATALOG,
  TECH_STACK_MATRIX,
  VISUAL_UNIVERSES,
} from '../../../packages/materials/src/catalog/index.ts';
import { VECTOR_ORNAMENTS, renderOrnamentSvg } from '../../../packages/materials/src/icons/index.ts';

const __dirname = dirname(fileURLToPath(import.meta.url));
const APP_ROOT = resolve(__dirname, '..');
const REPO_ROOT = resolve(APP_ROOT, '..', '..');
const MANIFEST_PATH = join(APP_ROOT, 'public', 'assets', 'dam-ingest-manifest.json');

const manifest = JSON.parse(readFileSync(MANIFEST_PATH, 'utf8'));
const assets = manifest.items ?? [];
const pbrPacks = manifest.pbr_packs ?? [];
const pbrMapCount = pbrPacks.reduce((acc, p) => acc + (p.channels?.length ?? 0), 0);
const totalVerifiedAssets = assets.length + pbrMapCount;

function esc(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

const universeCards = VISUAL_UNIVERSES.map(
  (u) => `
  <article class="card">
    <div class="meta">${esc(u.subtitle)} · ${esc(u.owningRepo)}</div>
    <h3>${esc(u.name)}</h3>
    <p>${esc(u.worldThesis)}</p>
    <div class="mono small">Materials: ${esc(u.signatureMaterials.join(', '))}</div>
  </article>`
).join('');

const materialRows = MATERIAL_CATALOG.map(
  (m) => `
  <tr>
    <td><strong>${esc(m.name)}</strong><div class="small muted">${esc(m.universe)}</div></td>
    <td>${esc(m.category)}</td>
    <td class="mono">${m.optics.ior}</td>
    <td class="mono">${m.optics.roughness}</td>
    <td class="mono">${m.optics.metalness}</td>
    <td class="mono">${m.optics.transmission}</td>
    <td class="mono small">${esc(m.install.shadcnCommand)}</td>
  </tr>`
).join('');

const pbrCards = pbrPacks
  .map(
    (p) => `
  <article class="card">
    <div class="meta">${esc(p.universe)} · ${(p.channels ?? []).length} 1024px WebP maps</div>
    <h3>${esc(p.material_id)} PBR Pack</h3>
    <ul class="small">${(p.channels ?? []).map((ch) => `<li class="mono">${esc(ch.channel)}: ${(ch.bytes / 1024).toFixed(1)} KB (${esc(ch.r2_bucket)})</li>`).join('')}</ul>
  </article>`
  )
  .join('');

const assetCards = assets
  .map(
    (a) => `
  <article class="card">
    <div class="meta">${esc(a.kind)} · ${(a.web_bytes / 1024).toFixed(1)} KB WebP</div>
    <h3>${esc(a.title)}</h3>
    <div class="mono small">${esc(a.web_dimensions)} · R2: ${esc(a.r2_key_web)}</div>
    <div class="mono small muted">sha256: ${esc(a.sha256_web.slice(0, 16))}...</div>
  </article>`
  )
  .join('');

const ornamentCards = VECTOR_ORNAMENTS.map(
  (o) => `
  <article class="card icon-card">
    <div class="icon-box">${renderOrnamentSvg(o, 28)}</div>
    <div>
      <div class="meta">${esc(o.category)}</div>
      <h3>${esc(o.name)}</h3>
      <p class="small">${esc(o.purpose)}</p>
    </div>
  </article>`
).join('');

const kitCards = COMMERCIAL_KITS.map((k) => {
  const bp = KIT_BLUEPRINTS.find((b) => b.kitId === k.id);
  return `
  <article class="card">
    <div class="meta">${esc(k.priceLabel)}</div>
    <h3>${esc(k.name)}</h3>
    <p>${esc(k.audience)}</p>
    <ul class="small">${k.deliverables.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>
    <div class="mono small muted">Packages: ${esc(bp?.packages.join(', ') ?? '')}</div>
    <div class="small muted">${esc(k.checkoutBoundary)}</div>
  </article>`;
}).join('');

const flagshipRows = FLAGSHIP_SPRINT_EXPERIENCES.map(
  (f) => `
  <tr>
    <td><strong>${esc(f.name)}</strong></td>
    <td class="mono small">${esc(f.owningRepo)}</td>
    <td>${esc(f.patternId)}</td>
    <td class="mono small">${esc(f.materialIds.join(', '))}</td>
    <td class="mono small">${esc(f.buildStatus)}</td>
  </tr>`
).join('');

const stackRows = TECH_STACK_MATRIX.map(
  (t) => `
  <tr>
    <td><strong>${esc(t.name)}</strong></td>
    <td>${esc(t.layer)}</td>
    <td>${esc(t.role)}</td>
    <td class="mono small">${esc(t.budgetRule)}</td>
  </tr>`
).join('');

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Starlight Experience Studio &amp; Material Atlas: Portable Command Portal</title>
  <style>
    :root {
      --ink: #070A10;
      --panel: #111113;
      --paper: #EFEDE7;
      --star: #FBF6EB;
      --gold: #C9A15C;
      --gold-bright: #F0C87E;
      --cyan: #82D8E6;
      --hairline: rgba(251, 246, 235, 0.12);
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: var(--ink);
      color: var(--star);
      font-family: "Instrument Sans", system-ui, -apple-system, sans-serif;
      line-height: 1.55;
    }
    header {
      position: sticky;
      top: 0;
      z-index: 20;
      background: rgba(7, 10, 16, 0.92);
      border-bottom: 1px solid var(--hairline);
      padding: 14px 24px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      backdrop-filter: blur(16px);
    }
    .brand { font-weight: 600; display: flex; align-items: center; gap: 10px; }
    .pill { border: 1px solid var(--hairline); border-radius: 999px; padding: 3px 10px; font-size: 12px; color: var(--cyan); font-family: ui-monospace, monospace; }
    .tabs { display: flex; flex-wrap: wrap; gap: 8px; }
    .tab-btn {
      min-height: 40px;
      padding: 8px 16px;
      border-radius: 999px;
      border: 1px solid var(--hairline);
      background: var(--panel);
      color: var(--star);
      cursor: pointer;
      font-size: 14px;
    }
    .tab-btn[aria-selected="true"] {
      background: var(--paper);
      color: var(--ink);
      border-color: var(--paper);
      font-weight: 600;
    }
    .tab-btn:focus-visible { outline: 2px solid var(--gold-bright); outline-offset: 3px; }
    main { max-width: 1240px; margin: 0 auto; padding: 32px 24px 64px; }
    h1 { font-size: clamp(28px, 4vw, 46px); line-height: 1.08; margin: 0 0 12px; }
    h2 { font-size: 24px; margin: 0 0 16px; }
    h3 { font-size: 17px; margin: 6px 0; }
    .lead { max-width: 68ch; color: rgba(251, 246, 235, 0.78); margin: 0 0 28px; }
    .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; margin-bottom: 28px; }
    .stat { border: 1px solid var(--hairline); border-radius: 14px; padding: 16px; background: var(--panel); }
    .stat strong { display: block; font-size: 26px; color: var(--gold-bright); font-family: ui-monospace, monospace; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; }
    .card { border: 1px solid var(--hairline); border-radius: 16px; padding: 18px; background: var(--panel); }
    .icon-card { display: flex; gap: 14px; align-items: flex-start; }
    .icon-box { width: 48px; height: 48px; border: 1px solid var(--hairline); border-radius: 10px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; color: var(--gold-bright); background: var(--ink); }
    .meta { font-family: ui-monospace, monospace; font-size: 12px; color: var(--cyan); }
    .mono { font-family: ui-monospace, monospace; }
    .small { font-size: 12px; }
    .muted { color: rgba(251, 246, 235, 0.65); }
    table { width: 100%; border-collapse: collapse; border: 1px solid var(--hairline); background: var(--panel); border-radius: 14px; overflow: hidden; }
    th, td { text-align: left; padding: 12px 14px; border-bottom: 1px solid var(--hairline); font-size: 14px; vertical-align: top; }
    th { background: rgba(251, 246, 235, 0.04); font-weight: 600; font-size: 12px; color: rgba(251, 246, 235, 0.8); }
    .panel-section { display: none; }
    .panel-section.active { display: block; }
    ul { padding-left: 18px; margin: 10px 0; }
    .table-wrap { overflow-x: auto; margin-bottom: 28px; }
  </style>
</head>
<body>
  <header>
    <div class="brand">
      <span>Starlight Experience Studio</span>
      <span class="pill">Portable HTML Portal</span>
    </div>
    <nav class="tabs" role="tablist" aria-label="Portal views">
      <button class="tab-btn" role="tab" aria-selected="true" data-tab="overview">Overview & Flagships</button>
      <button class="tab-btn" role="tab" aria-selected="false" data-tab="materials">Materials (15)</button>
      <button class="tab-btn" role="tab" aria-selected="false" data-tab="assets">Assets & Icons (${totalVerifiedAssets} / ${VECTOR_ORNAMENTS.length})</button>
      <button class="tab-btn" role="tab" aria-selected="false" data-tab="kits">Kits & Tech Stack</button>
    </nav>
  </header>

  <main>
    <h1>Starlight Cinematic Web & Material Intelligence</h1>
    <p class="lead">Self-contained Operation Atelier executive portal compiled directly from @starlight/materials (12 components, 6 PBR packs) and starlight-dam verified manifests (ADR-009 Polar MoR staging). Zero external CDN dependencies.</p>

    <div class="stats">
      <div class="stat"><strong>${MATERIAL_CATALOG.length}/15</strong>Master-ready materials (6 PBR packs)</div>
      <div class="stat"><strong>${totalVerifiedAssets}/52</strong>Verified WebP + SHA-256 DAM assets</div>
      <div class="stat"><strong>12 / ${VECTOR_ORNAMENTS.length}</strong>Registry components &amp; SVG marks</div>
      <div class="stat"><strong>${FLAGSHIP_SPRINT_EXPERIENCES.length}</strong>Flagships (2 live portal routes)</div>
      <div class="stat"><strong>${COMMERCIAL_KITS.length}</strong>Kit blueprints (ADR-009 Polar MoR)</div>
    </div>

    <section id="tab-overview" class="panel-section active">
      <h2>Five Visual Universes</h2>
      <div class="grid" style="margin-bottom:32px">${universeCards}</div>
      <h2>Five Flagship Websites</h2>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Flagship</th><th>Owning repo</th><th>Pattern</th><th>Materials</th><th>Status</th></tr></thead>
          <tbody>${flagshipRows}</tbody>
        </table>
      </div>
      <h2>Six Reusable Experience Patterns</h2>
      <div class="grid">
        ${EXPERIENCE_PATTERNS.map((p) => `<article class="card"><div class="meta">Pattern ${esc(p.code)}</div><h3>${esc(p.name)}</h3><p class="small">${esc(p.sequence)}</p><div class="mono small muted">${esc(p.gpuBudgetRule)}</div></article>`).join('')}
      </div>
    </section>

    <section id="tab-materials" class="panel-section">
      <h2>Fifteen Physical & Mythic Materials</h2>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Material</th><th>Category</th><th>IOR</th><th>Roughness</th><th>Metalness</th><th>Transmission</th><th>Install</th></tr></thead>
          <tbody>${materialRows}</tbody>
        </table>
      </div>
    </section>

    <section id="tab-assets" class="panel-section">
      <h2>Synthesized PBR Texture Packs (${pbrPacks.length} packs · ${pbrMapCount} seamless 1024px WebP maps)</h2>
      <div class="grid" style="margin-bottom:32px">${pbrCards}</div>
      <h2>Verified Master & WebP Assets (${assets.length})</h2>
      <div class="grid" style="margin-bottom:32px">${assetCards}</div>
      <h2>Vector Icon & Ornament Library (${VECTOR_ORNAMENTS.length})</h2>
      <div class="grid">${ornamentCards}</div>
    </section>

    <section id="tab-kits" class="panel-section">
      <h2>Commercial Kits & Product Ladder (Draft Proposed)</h2>
      <div class="grid" style="margin-bottom:32px">${kitCards}</div>
      <h2>Production Tech Stack Matrix</h2>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Technology</th><th>Layer</th><th>Role</th><th>Budget rule</th></tr></thead>
          <tbody>${stackRows}</tbody>
        </table>
      </div>
    </section>
  </main>

  <script>
    const buttons = document.querySelectorAll('.tab-btn');
    const sections = document.querySelectorAll('.panel-section');
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-tab');
        buttons.forEach((b) => b.setAttribute('aria-selected', b === btn ? 'true' : 'false'));
        sections.forEach((sec) => {
          sec.classList.toggle('active', sec.id === 'tab-' + target);
        });
      });
    });
  </script>
</body>
</html>
`;

const docsOut = join(REPO_ROOT, 'docs', 'starlight-experience-hub-portal.html');
const publicOut = join(APP_ROOT, 'public', 'portal-offline.html');
mkdirSync(dirname(docsOut), { recursive: true });
writeFileSync(docsOut, html);
writeFileSync(publicOut, html);
console.log(`Built standalone HTML portals:\n- ${docsOut}\n- ${publicOut}`);
