#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const APP_ROOT = resolve(__dirname, '..');
const REPO_ROOT = resolve(APP_ROOT, '..', '..');
const SOURCE_R_DIR = join(REPO_ROOT, 'packages', 'materials', 'public', 'r');
const TARGET_R_DIR = join(APP_ROOT, 'public', 'r');
const PUBLIC_PREVIEW_ORIGIN = 'https://starlight-material-atlas-preview.frankxai.workers.dev';

function assertNoEmDash(text, label) {
  if (text.includes('\u2014')) {
    throw new Error(`Em dash character found in generated output (${label})`);
  }
}

function esc(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

// 1. Sync packages/materials/public/r/*.json -> apps/material-atlas/public/r/*.json
mkdirSync(TARGET_R_DIR, { recursive: true });
const jsonFiles = readdirSync(SOURCE_R_DIR).filter((name) => name.endsWith('.json')).sort();
for (const fileName of jsonFiles) {
  copyFileSync(join(SOURCE_R_DIR, fileName), join(TARGET_R_DIR, fileName));
}

const registryRaw = readFileSync(join(SOURCE_R_DIR, 'registry.json'), 'utf8');
const REGISTRY_SHA256 = createHash('sha256').update(registryRaw).digest('hex');
const registryRoot = JSON.parse(registryRaw);
const registryItems = (registryRoot.items ?? []).map((item) => {
  const itemFile = join(SOURCE_R_DIR, `${item.name}.json`);
  const parsed = JSON.parse(readFileSync(itemFile, 'utf8'));
  const bytes = statSync(itemFile).size;
  const publicUrl = `${PUBLIC_PREVIEW_ORIGIN}/r/${item.name}.json`;
  const kind =
    item.type === 'registry:component' || item.type === 'registry:ui'
      ? 'component'
      : item.type === 'registry:hook'
        ? 'hook'
        : item.type === 'registry:style'
          ? 'style'
          : 'foundation';

  return {
    name: item.name,
    title: item.title ?? item.name,
    type: item.type,
    kind,
    description: item.description ?? '',
    fileCount: Array.isArray(parsed.files) ? parsed.files.length : 0,
    targets: (parsed.files ?? []).map((f) => String(f.target ?? f.path ?? '')),
    dependencies: parsed.dependencies ?? [],
    registryDependencies: parsed.registryDependencies ?? [],
    bytes,
    publicUrl,
    relativeUrl: `/r/${item.name}.json`,
    shadcnCommand: `npx shadcn@latest add ${publicUrl}`,
    sampleSnippet: JSON.stringify(
      {
        name: parsed.name,
        type: parsed.type,
        dependencies: parsed.dependencies ?? [],
        registryDependencies: parsed.registryDependencies ?? [],
        targets: (parsed.files ?? []).map((f) => f.target),
      },
      null,
      2
    ),
  };
});

// 2. Write Cloudflare Workers Assets _headers for public cross-origin registry + PBR consumption
const headersText = `/r/*
  Access-Control-Allow-Origin: *
  Access-Control-Allow-Methods: GET, HEAD, OPTIONS
  Cache-Control: public, max-age=300
  Content-Type: application/json; charset=utf-8

/assets/pbr/*
  Access-Control-Allow-Origin: *
  Access-Control-Allow-Methods: GET, HEAD, OPTIONS
  Cache-Control: public, max-age=3600

/assets/web/*
  Access-Control-Allow-Origin: *
  Cache-Control: public, max-age=3600
`;
writeFileSync(join(APP_ROOT, 'public', '_headers'), headersText, 'utf8');

// 3. Shared estate, live experiments, and archetypes definitions
const ESTATE_EXPERIMENT_LAYERS = [
  {
    id: 'library-ssot',
    step: '01',
    name: 'Design Library SSOT',
    ownerRepo: 'Starlight-Intelligence/starlight-design-intelligence',
    visibility: 'Internal Source -> Apache-2.0 Registry',
    surfaceUrl: 'packages/materials/',
    gateRule: '15/15 unit tests · tsc clean · 0 hardcoded colors in components',
    roleSummary:
      'Single canonical source for CSS material tokens, 12 UI/cinematic components, 24 SVG ornaments, 2 brand manifests, and the 8 ms WebGL probe.',
  },
  {
    id: 'public-registry',
    step: '02',
    name: 'Live Public /r/*.json Registry',
    ownerRepo: 'apps/material-atlas/public/r/',
    visibility: 'Public HTTPS + CORS (*)',
    surfaceUrl: `${PUBLIC_PREVIEW_ORIGIN}/r/registry.json`,
    gateRule: 'shadcn build schema match · Cloudflare Workers _headers CORS enabled',
    roleSummary:
      'Serves all 17 shadcn registry modules directly over HTTPS so v0 imports, remote Next.js apps, and experiment branches consume live components cleanly.',
  },
  {
    id: 'media-lake',
    step: '03',
    name: 'R2 Media & PBR Material Lake',
    ownerRepo: 'frankxai/starlight-dam (media.starlightintelligence.ai)',
    visibility: 'Split Public / Private R2',
    surfaceUrl: `${PUBLIC_PREVIEW_ORIGIN}/assets`,
    gateRule: '52/52 SHA-256 verified · Tier B WebP <= 350 KB · 4K EXR queued',
    roleSummary:
      'Separates archival 4K EXR/GLB masters (starlight-media-archive), public 1024px WebP PBR maps (starlight-media-public), and paid kit archives (starlight-media-private).',
  },
  {
    id: 'experiment-workers',
    step: '04',
    name: 'Public Experiment Workers',
    ownerRepo: 'apps/material-atlas + exp-<slug>-preview.workers.dev',
    visibility: 'Public Preview (Ephemeral, No --prod)',
    surfaceUrl: `${PUBLIC_PREVIEW_ORIGIN}/experiments`,
    gateRule: 'verify_anti_slop.py 0 blocks · 390px 0 overflow · EUR 0 marginal host cost',
    roleSummary:
      'Deploys isolated material, shader, flagship, and customer-rebrand experiments to *.workers.dev URLs for external feedback with zero blast radius on revenue domains.',
  },
  {
    id: 'brand-production',
    step: '05',
    name: 'Gated Brand Production Sites',
    ownerRepo: 'starlightintelligence.ai · arcanea.ai · frankx.ai · gencreator.ai',
    visibility: 'Production (Human & pr-gate)',
    surfaceUrl: 'Cross-harness pr-gate + Frank approval',
    gateRule: '>= 90/100 independent review · OP27-08 signoff · 0 FRANK_PATHS bypass',
    roleSummary:
      'Promotes proven patterns back into packages/materials and owning brand sites only after independent scoring, accessibility checks, and explicit release gates pass.',
  },
];

const PUBLIC_EXPERIMENTS = [
  {
    id: 'exp-01-optical-flagship',
    code: 'EXP-01',
    name: 'Optical Intelligence Flagship',
    universe: 'Starlight Optical Intelligence',
    archetype: '01 Cinematic Product Reveal',
    status: 'Live Preview',
    category: 'live-preview',
    url: `${PUBLIC_PREVIEW_ORIGIN}/flagships/optical-intelligence`,
    relativePath: '/flagships/optical-intelligence',
    evidenceMetric: '91.5/100 independent review · 0.30 ms gl.finish() GPU probe · Pure Sans',
    notes: 'Interactive Three.js Orbital Lens with 6-channel PBR soloing and Polar MoR kit offer.',
  },
  {
    id: 'exp-02-arcanea-worldforge',
    code: 'EXP-02',
    name: 'Arcanea Worldforge Portal',
    universe: 'Arcanea Mythic Realism',
    archetype: '03 Fantasy World Portal',
    status: 'Live Preview',
    category: 'live-preview',
    url: `${PUBLIC_PREVIEW_ORIGIN}/flagships/arcanea-worldforge`,
    relativePath: '/flagships/arcanea-worldforge',
    evidenceMetric: 'Cormorant Garamond serif · CANON_LOCKED Ten Gates · 390px 0 overflow',
    notes: 'Scoped cosmic twilight tokens separating Arcanea fantasy physics from optical SaaS.',
  },
  {
    id: 'exp-03-atelier-meridian',
    code: 'EXP-03',
    name: 'Atelier Meridian Customer Proof',
    universe: 'External Buyer Rebrand',
    archetype: '04 Kit Consumer Scaffold',
    status: 'Buyer Rebrand',
    category: 'buyer-rebrand',
    url: 'https://atelier-meridian-kit-preview.frankxai.workers.dev/',
    relativePath: 'https://atelier-meridian-kit-preview.frankxai.workers.dev/',
    evidenceMetric: '8 shadcn items installed · Copper & sea-glass CSS override · Next 16 export',
    notes: 'Proves a fresh buyer Next.js app rebrands purely via CSS variables with zero core edits.',
  },
  {
    id: 'exp-04-offline-portal',
    code: 'EXP-04',
    name: 'Zero-CDN Standalone Portal',
    universe: 'Portable Distribution',
    archetype: '05 Single-File HTML Blueprint',
    status: 'Live HTML',
    category: 'live-preview',
    url: `${PUBLIC_PREVIEW_ORIGIN}/portal-offline.html`,
    relativePath: '/portal-offline.html',
    evidenceMetric: 'Single self-contained HTML · 0 external CDN scripts · HTTP 200',
    notes: 'Distributable snapshot of the Material Atlas and kit specs that runs offline anywhere.',
  },
  {
    id: 'exp-05-dragonhearts',
    code: 'EXP-05',
    name: 'Dragonhearts Collector Edition',
    universe: 'Dragonhearts Literary Imprint',
    archetype: '04 Collector Edition Reveal',
    status: 'Queued Tier A',
    category: 'queued',
    url: `${PUBLIC_PREVIEW_ORIGIN}/materials?material=embossed-leather`,
    relativePath: '/materials?material=embossed-leather',
    evidenceMetric: 'Embossed Leather + Gilded Paper macros ready · 4K EXR & book GLB queued',
    notes: 'Ready for an isolated Next.js / CollectorEditionShowcase experiment once 4K assets bake.',
  },
  {
    id: 'exp-06-gencreator-demo',
    code: 'EXP-06',
    name: 'GenCreator Living Artifact Demo',
    universe: 'GenCreator Creative Intelligence',
    archetype: '02 Living Product Demo',
    status: 'Queued Tier A',
    category: 'queued',
    url: `${PUBLIC_PREVIEW_ORIGIN}/materials?material=ivory-ceramic`,
    relativePath: '/materials?material=ivory-ceramic',
    evidenceMetric: 'Ivory Ceramic + Champagne Alloy calibrated · LivingDemoFrame ready',
    notes: 'Replaces generic form-first SaaS hero with interactive tab-driven artifact execution.',
  },
];

const EXPERIMENT_ARCHETYPES = [
  {
    id: 'optical-reveal',
    label: 'Cinematic Optical Reveal',
    baseItems: ['materials-styles', 'material', 'glass-gate', 'glass-surface', 'cinematic-hero-stage', 'provenance-ribbon'],
    defaultSlug: 'exp-prism-hero',
    notes: '1 GPU canvas max (< 8 ms probe), pure geometric sans, asymmetric telemetry ledger.',
  },
  {
    id: 'living-demo',
    label: 'Living Product Demo (SaaS)',
    baseItems: ['materials-styles', 'material', 'living-demo-frame', 'material-button', 'provenance-ribbon'],
    defaultSlug: 'exp-agent-demo',
    notes: 'Keyboard-navigable artifact tabs in the first fold with zero marketing card grids.',
  },
  {
    id: 'world-portal',
    label: 'Fantasy World Portal',
    baseItems: ['materials-styles', 'material', 'world-portal-header', 'material-specimen-viewer', 'brand-atmosphere-rail'],
    defaultSlug: 'exp-arcanea-gate',
    notes: 'Serif display separation, CANON_LOCKED lore guardrails, 5-channel PBR specimen toggle.',
  },
  {
    id: 'collector-edition',
    label: 'Collector Edition Commerce',
    baseItems: ['materials-styles', 'material', 'collector-edition-showcase', 'material-button', 'provenance-ribbon'],
    defaultSlug: 'exp-collector-tome',
    notes: 'Macro plate inspection, edition binding ledger, and fail-closed Polar MoR checkout state.',
  },
];

// 4. Write strongly typed TypeScript module for apps/material-atlas
const tsDataModule = `// AUTO-GENERATED by apps/material-atlas/scripts/sync-public-registry-and-experiments.mjs
// Source: packages/materials/public/r/registry.json (${registryItems.length} registry items)

export interface LiveRegistryItem {
  name: string;
  title: string;
  type: string;
  kind: 'component' | 'hook' | 'style' | 'foundation';
  description: string;
  fileCount: number;
  targets: string[];
  dependencies: string[];
  registryDependencies: string[];
  bytes: number;
  publicUrl: string;
  relativeUrl: string;
  shadcnCommand: string;
  sampleSnippet: string;
}

export interface EstateExperimentLayer {
  id: string;
  step: string;
  name: string;
  ownerRepo: string;
  visibility: string;
  surfaceUrl: string;
  gateRule: string;
  roleSummary: string;
}

export interface PublicExperimentEntry {
  id: string;
  code: string;
  name: string;
  universe: string;
  archetype: string;
  status: string;
  category: 'live-preview' | 'buyer-rebrand' | 'queued';
  url: string;
  relativePath: string;
  evidenceMetric: string;
  notes: string;
}

export interface ExperimentArchetypeSpec {
  id: string;
  label: string;
  baseItems: string[];
  defaultSlug: string;
  notes: string;
}

export const PUBLIC_PREVIEW_ORIGIN = ${JSON.stringify(PUBLIC_PREVIEW_ORIGIN)};

export const REGISTRY_SHA256 = ${JSON.stringify(REGISTRY_SHA256)};

export const REGISTRY_ITEMS_LIVE: readonly LiveRegistryItem[] = ${JSON.stringify(registryItems, null, 2)};

export const ESTATE_EXPERIMENT_LAYERS: readonly EstateExperimentLayer[] = ${JSON.stringify(ESTATE_EXPERIMENT_LAYERS, null, 2)};

export const PUBLIC_EXPERIMENTS: readonly PublicExperimentEntry[] = ${JSON.stringify(PUBLIC_EXPERIMENTS, null, 2)};

export const EXPERIMENT_ARCHETYPES: readonly ExperimentArchetypeSpec[] = ${JSON.stringify(EXPERIMENT_ARCHETYPES, null, 2)};
`;

assertNoEmDash(tsDataModule, 'experiments-data.ts');
writeFileSync(join(APP_ROOT, 'src', 'data', 'experiments-data.ts'), tsDataModule, 'utf8');

// 5. Generate standalone zero-CDN production HTML blueprint
const htmlBlueprint = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Starlight Public Experiments Blueprint &amp; Live Registry</title>
  <style>
    :root {
      color-scheme: dark;
      --bg: #070a10;
      --panel: #0d121c;
      --panel-alt: #111827;
      --hairline: rgba(236, 240, 248, 0.14);
      --text: #eef2fa;
      --muted: rgba(238, 242, 250, 0.72);
      --accent: #f3c46b;
      --signal: #67d6ff;
      --ok: #6ee7b7;
      --mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      --sans: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      background: var(--bg);
      color: var(--text);
      font-family: var(--sans);
      line-height: 1.55;
      overflow-x: hidden;
    }
    a { color: var(--signal); text-decoration: none; }
    a:hover { text-decoration: underline; }
    .topbar {
      position: sticky;
      top: 0;
      z-index: 30;
      backdrop-filter: blur(12px);
      background: rgba(7, 10, 16, 0.9);
      border-bottom: 1px solid var(--hairline);
    }
    .topbar-inner {
      max-width: 1240px;
      margin: 0 auto;
      padding: 12px 24px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .brand { font-weight: 600; font-size: 14px; display: flex; align-items: center; gap: 10px; }
    .pill {
      display: inline-flex;
      align-items: center;
      border: 1px solid var(--hairline);
      border-radius: 999px;
      padding: 3px 10px;
      font-family: var(--mono);
      font-size: 11px;
      color: var(--signal);
    }
    .navlinks { display: flex; flex-wrap: wrap; gap: 10px 16px; font-size: 13px; }
    .navlinks a { color: var(--muted); min-height: 44px; display: inline-flex; align-items: center; }
    .navlinks a:hover { color: var(--text); }
    .wrap { max-width: 1240px; margin: 0 auto; padding: 48px 24px 88px; }
    .hero {
      display: grid;
      grid-template-columns: 1.15fr 0.85fr;
      gap: 36px;
      padding-bottom: 40px;
      border-bottom: 1px solid var(--hairline);
    }
    @media (max-width: 900px) { .hero { grid-template-columns: 1fr; } }
    h1 {
      margin: 14px 0 14px;
      font-size: clamp(2rem, 4.4vw, 3.35rem);
      line-height: 1.04;
      letter-spacing: -0.03em;
    }
    h2 {
      margin: 56px 0 12px;
      font-size: clamp(1.35rem, 2.5vw, 1.9rem);
      letter-spacing: -0.02em;
    }
    .lead { color: var(--muted); font-size: 16px; max-width: 60ch; margin: 0 0 22px; }
    .cta-row { display: flex; flex-wrap: wrap; gap: 12px; }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 44px;
      padding: 0 18px;
      border-radius: 999px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      border: 1px solid var(--hairline);
      background: var(--panel);
      color: var(--text);
      transition: border-color 120ms ease, background-color 120ms ease;
    }
    .btn:hover { border-color: var(--accent); text-decoration: none; }
    .btn-primary { background: var(--text); color: #070a10; border-color: var(--text); }
    .telemetry-rail {
      border-left: 1px solid var(--hairline);
      padding-left: 28px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 14px;
    }
    @media (max-width: 900px) { .telemetry-rail { border-left: 0; border-top: 1px solid var(--hairline); padding-left: 0; padding-top: 24px; } }
    .metric-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; padding-top: 10px; border-top: 1px solid var(--hairline); }
    @media (max-width: 520px) { .metric-grid { grid-template-columns: 1fr; } }
    .metric-label { font-family: var(--mono); font-size: 11px; color: var(--muted); }
    .metric-val { font-family: var(--mono); font-size: 18px; color: var(--accent); margin-top: 2px; }

    .layer-tabs { display: flex; flex-wrap: wrap; gap: 8px; margin: 18px 0; }
    .tab-btn {
      min-height: 44px;
      padding: 0 14px;
      border-radius: 999px;
      border: 1px solid var(--hairline);
      background: var(--panel);
      color: var(--muted);
      font-size: 13px;
      cursor: pointer;
    }
    .tab-btn[aria-selected="true"] {
      background: var(--text);
      color: #070a10;
      border-color: var(--text);
      font-weight: 600;
    }
    .layer-panel {
      border: 1px solid var(--hairline);
      border-radius: 14px;
      background: var(--panel);
      padding: 22px;
      display: grid;
      grid-template-columns: 1.2fr 0.8fr;
      gap: 24px;
    }
    @media (max-width: 820px) { .layer-panel { grid-template-columns: 1fr; } }
    .kv-list { border-top: 1px solid var(--hairline); }
    .kv-row { display: flex; justify-content: space-between; gap: 16px; padding: 10px 0; border-bottom: 1px solid var(--hairline); font-size: 13px; }
    .kv-row span:first-child { color: var(--muted); font-family: var(--mono); font-size: 12px; }
    .kv-row span:last-child { text-align: right; word-break: break-word; font-family: var(--mono); font-size: 12px; }

    .controls { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; margin: 16px 0; }
    .search-input {
      min-height: 44px;
      min-width: 240px;
      padding: 0 14px;
      border-radius: 999px;
      border: 1px solid var(--hairline);
      background: var(--panel);
      color: var(--text);
      font-size: 13px;
    }
    .ledger { border-top: 1px solid var(--hairline); }
    .ledger-row {
      display: grid;
      grid-template-columns: 190px 1fr auto;
      gap: 16px;
      align-items: center;
      padding: 14px 0;
      border-bottom: 1px solid var(--hairline);
      font-size: 14px;
    }
    @media (max-width: 780px) { .ledger-row { grid-template-columns: 1fr; gap: 8px; } }
    .mono { font-family: var(--mono); }
    .small { font-size: 12px; }
    .muted { color: var(--muted); }
    pre {
      margin: 12px 0 0;
      padding: 16px;
      border-radius: 10px;
      border: 1px solid var(--hairline);
      background: #05070b;
      color: var(--ok);
      font-family: var(--mono);
      font-size: 12px;
      overflow-x: auto;
      white-space: pre-wrap;
      word-break: break-word;
    }
    .builder-grid {
      display: grid;
      grid-template-columns: 360px 1fr;
      gap: 24px;
      border: 1px solid var(--hairline);
      border-radius: 14px;
      background: var(--panel);
      padding: 22px;
      margin-top: 18px;
    }
    @media (max-width: 880px) { .builder-grid { grid-template-columns: 1fr; } }
    select, input[type="text"] {
      width: 100%;
      min-height: 44px;
      border-radius: 10px;
      border: 1px solid var(--hairline);
      background: var(--bg);
      color: var(--text);
      padding: 0 12px;
      font-size: 13px;
      margin-top: 6px;
    }
    label { display: block; font-size: 12px; font-family: var(--mono); color: var(--muted); margin-bottom: 14px; }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="topbar-inner">
      <div class="brand">
        <span>Starlight Experience Studio</span>
        <span class="pill">Zero-CDN Public Experiments Blueprint</span>
      </div>
      <nav class="navlinks" aria-label="Blueprint sections">
        <a href="#layers">5-Layer Flow</a>
        <a href="#registry">Live /r/*.json (${registryItems.length})</a>
        <a href="#experiments">Experiments</a>
        <a href="#launcher">Launch Loop</a>
        <a href="${PUBLIC_PREVIEW_ORIGIN}/experiments">Interactive Next.js Lab</a>
      </nav>
    </div>
  </header>

  <main class="wrap">
    <section class="hero">
      <div>
        <span class="pill">SSOT -> /r/*.json -> *.workers.dev -> Gated Production</span>
        <h1>Public design experiments from one governed library.</h1>
        <p class="lead">
          Inspect how @starlight/materials exposes ${registryItems.length} Apache-2.0 shadcn registry endpoints over HTTPS, pairs with public WebP PBR textures,
          and deploys isolated Cloudflare Workers experiments without risking revenue domains.
        </p>
        <div class="cta-row">
          <a class="btn btn-primary" href="${PUBLIC_PREVIEW_ORIGIN}/experiments">Open Next.js /experiments</a>
          <a class="btn" href="${PUBLIC_PREVIEW_ORIGIN}/r/registry.json" target="_blank" rel="noreferrer">Inspect /r/registry.json</a>
        </div>
      </div>
      <aside class="telemetry-rail">
        <div class="mono small muted">OPERATING ENVELOPE</div>
        <div style="font-size:15px;">
          Every public experiment uses semantic CSS tokens only, caps GPU passes under 8 ms via gl.finish(), passes verify_anti_slop.py with zero blocks, and ships to an isolated *.workers.dev preview before cross-harness pr-gate review.
        </div>
        <div class="metric-grid">
          <div><div class="metric-label">Live /r Endpoints</div><div class="metric-val">${registryItems.length} JSON</div></div>
          <div><div class="metric-label">DAM Verified</div><div class="metric-val">52 / 52</div></div>
          <div><div class="metric-label">Preview Spend</div><div class="metric-val">EUR 0</div></div>
        </div>
      </aside>
    </section>

    <section id="layers">
      <h2>1. Five-Layer Promotion &amp; Separation Architecture</h2>
      <p class="muted">Select a layer to inspect canonical repo ownership, visibility boundaries, and the verification gate required before promotion.</p>
      <div class="layer-tabs" role="tablist" aria-label="Estate architecture layers" id="layer-tabs"></div>
      <div class="layer-panel" id="layer-panel"></div>
    </section>

    <section id="registry">
      <h2>2. Live Public shadcn Registry Endpoints (HTTPS + CORS)</h2>
      <p class="muted">Every item below is copied from packages/materials/public/r/ and served with Access-Control-Allow-Origin: * on Cloudflare Workers.</p>
      <div class="controls">
        <div style="display:flex;flex-wrap:wrap;gap:8px;" id="reg-filters"></div>
        <input class="search-input" id="reg-search" type="search" placeholder="Filter by component name or token..." aria-label="Filter registry items" />
      </div>
      <div class="ledger" id="reg-ledger"></div>
      <div id="reg-inspector" style="margin-top:16px;"></div>
    </section>

    <section id="experiments">
      <h2>3. Active &amp; Queued Public Experiments</h2>
      <p class="muted">Live previews run independently of production brand roots. Tier B WebP assets are clearly distinguished from queued 4K EXR / Veo archival media.</p>
      <div class="ledger" id="exp-ledger"></div>
    </section>

    <section id="launcher">
      <h2>4. Five-Step Public Experiment Launcher</h2>
      <p class="muted">Choose an experience archetype and clean slug to generate the exact CLI workflow from isolated worktree to *.workers.dev preview and pr-gate promotion or prune.</p>
      <div class="builder-grid">
        <div>
          <label>
            Archetype
            <select id="arch-select"></select>
          </label>
          <label>
            Experiment Slug (lowercase, hyphens)
            <input id="slug-input" type="text" value="exp-prism-hero" />
          </label>
          <div id="arch-notes" class="muted small" style="margin-top:8px;"></div>
          <div style="margin-top:14px;">
            <button type="button" class="btn btn-primary" id="copy-launch-btn">Copy 5-Step Workflow</button>
          </div>
        </div>
        <div>
          <div class="mono small muted" id="launch-target-preview"></div>
          <pre id="launch-script"></pre>
        </div>
      </div>
    </section>
  </main>

  <script>
    const LAYERS = ${JSON.stringify(ESTATE_EXPERIMENT_LAYERS)};
    const ITEMS = ${JSON.stringify(registryItems)};
    const EXPERIMENTS = ${JSON.stringify(PUBLIC_EXPERIMENTS)};
    const ARCHETYPES = ${JSON.stringify(EXPERIMENT_ARCHETYPES)};

    let activeLayer = LAYERS[0].id;
    let regKind = 'all';
    let regQuery = '';
    let activeRegName = ITEMS.find((i) => i.name === 'cinematic-hero-stage')?.name || ITEMS[0].name;

    function escHtml(v) {
      return String(v).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
    }

    function renderLayers() {
      const tabs = document.getElementById('layer-tabs');
      tabs.innerHTML = LAYERS.map((l) =>
        '<button type="button" class="tab-btn" role="tab" aria-selected="' + (l.id === activeLayer) + '" data-layer="' + escHtml(l.id) + '">' + escHtml(l.step + ' ' + l.name) + '</button>'
      ).join('');
      const current = LAYERS.find((l) => l.id === activeLayer) || LAYERS[0];
      document.getElementById('layer-panel').innerHTML =
        '<div>' +
          '<div class="pill" style="margin-bottom:10px;">' + escHtml(current.visibility) + '</div>' +
          '<h3 style="margin:0 0 8px;font-size:20px;">' + escHtml(current.step + ' · ' + current.name) + '</h3>' +
          '<p class="muted" style="margin:0;">' + escHtml(current.roleSummary) + '</p>' +
        '</div>' +
        '<div class="kv-list">' +
          '<div class="kv-row"><span>Owner</span><span>' + escHtml(current.ownerRepo) + '</span></div>' +
          '<div class="kv-row"><span>Endpoint</span><span>' + escHtml(current.surfaceUrl) + '</span></div>' +
          '<div class="kv-row"><span>Promotion Gate</span><span style="color:var(--accent);">' + escHtml(current.gateRule) + '</span></div>' +
        '</div>';
      tabs.querySelectorAll('button').forEach((btn) => {
        btn.addEventListener('click', () => { activeLayer = btn.dataset.layer; renderLayers(); });
      });
    }

    function renderRegistry() {
      const kinds = [
        ['all', 'All (' + ITEMS.length + ')'],
        ['component', 'Components (' + ITEMS.filter((i) => i.kind === 'component').length + ')'],
        ['foundation', 'Tokens, Hooks & Lib (' + ITEMS.filter((i) => i.kind !== 'component').length + ')'],
      ];
      const fEl = document.getElementById('reg-filters');
      fEl.innerHTML = kinds.map(([k, label]) =>
        '<button type="button" class="tab-btn" aria-selected="' + (regKind === k) + '" data-kind="' + k + '">' + label + '</button>'
      ).join('');
      fEl.querySelectorAll('button').forEach((b) => {
        b.addEventListener('click', () => { regKind = b.dataset.kind; renderRegistry(); });
      });

      const filtered = ITEMS.filter((i) => {
        const kindMatch = regKind === 'all' || (regKind === 'component' ? i.kind === 'component' : i.kind !== 'component');
        const q = regQuery.trim().toLowerCase();
        const qMatch = !q || i.name.toLowerCase().includes(q) || i.title.toLowerCase().includes(q) || i.description.toLowerCase().includes(q);
        return kindMatch && qMatch;
      });

      const listEl = document.getElementById('reg-ledger');
      listEl.innerHTML = filtered.map((i) =>
        '<div class="ledger-row">' +
          '<div><span class="mono" style="color:var(--accent);">' + escHtml(i.name) + '</span><div class="mono small muted">' + escHtml(i.type + ' · ' + i.fileCount + ' files') + '</div></div>' +
          '<div><div>' + escHtml(i.title) + '</div><div class="small muted">' + escHtml(i.description) + '</div></div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;">' +
            '<button type="button" class="btn" data-inspect="' + escHtml(i.name) + '">Inspect</button>' +
            '<a class="btn" href="' + escHtml(i.publicUrl) + '" target="_blank" rel="noreferrer">JSON (' + (i.bytes / 1024).toFixed(1) + ' KB)</a>' +
          '</div>' +
        '</div>'
      ).join('');

      listEl.querySelectorAll('[data-inspect]').forEach((b) => {
        b.addEventListener('click', () => { activeRegName = b.dataset.inspect; renderInspector(); });
      });
      renderInspector();
    }

    function renderInspector() {
      const item = ITEMS.find((i) => i.name === activeRegName) || ITEMS[0];
      document.getElementById('reg-inspector').innerHTML =
        '<div style="border:1px solid var(--hairline);border-radius:12px;background:var(--panel);padding:18px;">' +
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px;align-items:center;">' +
            '<div><span class="mono small" style="color:var(--signal);">SELECTED MODULE</span> · <strong>' + escHtml(item.name) + '</strong></div>' +
            '<button type="button" class="btn" id="copy-shadcn-cmd">Copy shadcn add CLI</button>' +
          '</div>' +
          '<pre>' + escHtml(item.shadcnCommand + '\\n\\n' + item.sampleSnippet) + '</pre>' +
        '</div>';
      document.getElementById('copy-shadcn-cmd').addEventListener('click', (ev) => {
        const btn = ev.currentTarget;
        navigator.clipboard?.writeText(item.shadcnCommand);
        btn.textContent = 'Copied CLI command';
        window.setTimeout(() => { btn.textContent = 'Copy install CLI'; }, 1800);
      });
    }

    function renderExperiments() {
      document.getElementById('exp-ledger').innerHTML = EXPERIMENTS.map((e) =>
        '<div class="ledger-row">' +
          '<div><span class="mono" style="color:var(--accent);">' + escHtml(e.code) + '</span><div class="mono small muted">' + escHtml(e.status) + '</div></div>' +
          '<div><div><strong>' + escHtml(e.name) + '</strong> <span class="muted small">· ' + escHtml(e.archetype) + '</span></div><div class="small muted">' + escHtml(e.evidenceMetric) + '</div></div>' +
          '<div><a class="btn" href="' + escHtml(e.url) + '" target="_blank" rel="noreferrer">' + (e.category === 'queued' ? 'Inspect Material' : 'Open Preview') + '</a></div>' +
        '</div>'
      ).join('');
    }

    function initLauncher() {
      const sel = document.getElementById('arch-select');
      const slugInput = document.getElementById('slug-input');
      sel.innerHTML = ARCHETYPES.map((a) => '<option value="' + escHtml(a.id) + '">' + escHtml(a.label) + '</option>').join('');

      function update() {
        const arch = ARCHETYPES.find((a) => a.id === sel.value) || ARCHETYPES[0];
        const cleanSlug = (slugInput.value || arch.defaultSlug).toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '') || 'exp-demo';
        const urls = arch.baseItems.map((n) => '  ' + '${PUBLIC_PREVIEW_ORIGIN}/r/' + n + '.json').join(' \\\\\\n');
        const workerName = cleanSlug.startsWith('exp-') ? cleanSlug + '-preview' : 'exp-' + cleanSlug + '-preview';
        const script = [
          '# 1. Branch an isolated worktree cleanly (zero impact on main or other harnesses)',
          'git worktree add -b agent/experiment/' + cleanSlug + ' ../worktrees/' + cleanSlug + ' origin/main',
          '',
          '# 2. Install live Starlight registry modules into any Next.js 16 app',
          'npx shadcn@latest add \\\\',
          urls,
          '',
          '# 3. Customize strictly via CSS variables in app/globals.css + enforce anti-slop & build gates',
          'python C:/Users/frank/starlight/repos/starlight-design-intelligence/scripts/verify_anti_slop.py --path ./app',
          'pnpm typecheck && pnpm build',
          '',
          '# 4. Deploy public non-production experiment preview (EUR 0 marginal cost)',
          'npx wrangler deploy --name ' + workerName,
          '# Preview URL: https://' + workerName + '.frankxai.workers.dev/',
          '',
          '# 5. Promote winning components back into packages/materials (or delete losing experiment)',
          '# npx wrangler delete --name ' + workerName,
        ].join('\\n');

        document.getElementById('arch-notes').textContent = arch.notes;
        document.getElementById('launch-target-preview').textContent = 'Target ephemeral host: https://' + workerName + '.frankxai.workers.dev/';
        document.getElementById('launch-script').textContent = script;
      }

      sel.addEventListener('change', () => {
        const arch = ARCHETYPES.find((a) => a.id === sel.value) || ARCHETYPES[0];
        slugInput.value = arch.defaultSlug;
        update();
      });
      slugInput.addEventListener('input', update);
      document.getElementById('copy-launch-btn').addEventListener('click', (ev) => {
        const btn = ev.currentTarget;
        navigator.clipboard?.writeText(document.getElementById('launch-script').textContent || '');
        btn.textContent = 'Copied 5-Step Workflow';
        window.setTimeout(() => { btn.textContent = 'Copy 5-Step Workflow'; }, 1800);
      });
      update();
    }

    document.getElementById('reg-search').addEventListener('input', (ev) => {
      regQuery = ev.target.value || '';
      renderRegistry();
    });

    renderLayers();
    renderRegistry();
    renderExperiments();
    initLauncher();
  </script>
</body>
</html>
`;

assertNoEmDash(htmlBlueprint, 'starlight-public-experiments-blueprint.html');
writeFileSync(join(REPO_ROOT, 'docs', 'starlight-public-experiments-blueprint.html'), htmlBlueprint, 'utf8');
writeFileSync(join(APP_ROOT, 'public', 'experiments-blueprint.html'), htmlBlueprint, 'utf8');

console.log(
  JSON.stringify(
    {
      status: 'SYNCED',
      registryJsonCount: jsonFiles.length,
      registryItemsCount: registryItems.length,
      outputs: [
        'apps/material-atlas/public/r/*.json',
        'apps/material-atlas/public/_headers',
        'apps/material-atlas/src/data/experiments-data.ts',
        'docs/starlight-public-experiments-blueprint.html',
        'apps/material-atlas/public/experiments-blueprint.html',
      ],
    },
    null,
    2
  )
);
