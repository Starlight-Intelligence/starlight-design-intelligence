#!/usr/bin/env node
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(ROOT, '../..');
const REGISTRY_DIR = path.join(REPO_ROOT, 'apps/material-atlas/public/r');

const REQUIRED_PATHS = [
  'vite-cloudflare/package.json',
  'vite-cloudflare/vite.config.ts',
  'vite-cloudflare/tsconfig.json',
  'vite-cloudflare/wrangler.jsonc',
  'vite-cloudflare/index.html',
  'vite-cloudflare/src/tokens.css',
  'vite-cloudflare/src/icons.tsx',
  'vite-cloudflare/src/App.tsx',
  'vite-cloudflare/src/main.tsx',
  'vite-cloudflare/README.md',
  'nextjs-edge/package.json',
  'nextjs-edge/next.config.ts',
  'nextjs-edge/wrangler.jsonc',
  'nextjs-edge/components.json',
  'nextjs-edge/app/globals.css',
  'nextjs-edge/app/layout.tsx',
  'nextjs-edge/app/page.tsx',
  'nextjs-edge/lib/dam.ts',
  'nextjs-edge/README.md',
  'v0-studio-kit/v0-experience-manifests.json',
  'v0-studio-kit/prompts/starlight-v0.md',
  'v0-studio-kit/prompts/arcanea-v0.md',
  'v0-studio-kit/prompts/gencreator-v0.md',
  'v0-studio-kit/prompts/agentic-income-v0.md',
  'v0-studio-kit/prompts/blue-life-v0.md',
  'v0-studio-kit/README.md',
  'framer-kit/components/StarlightOpticalHero.tsx',
  'framer-kit/components/LivingTextureFrame.tsx',
  'framer-kit/components/SourceTraceBar.tsx',
  'framer-kit/components/GlassTelemetryPill.tsx',
  'framer-kit/tokens/framer-styles.json',
  'framer-kit/MARKETPLACE-SPEC.md',
  'webflow-kit/embeds/starlight-head.css',
  'webflow-kit/embeds/starlight-footer.js',
  'webflow-kit/blocks/hero-optical.html',
  'webflow-kit/blocks/ledger-pricing.html',
  'webflow-kit/CLIENT-FIRST-MAP.md',
];

const BANNED_RE = /C:\/Users\/|C:\\Users\\|\u2014|streamline|synergy|game-changing|revolutionary/i;

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    if (entry === 'node_modules' || entry === 'dist' || entry === 'verify-all-boilerplates.mjs') continue;
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

const errors = [];

for (const rel of REQUIRED_PATHS) {
  if (!existsSync(path.join(ROOT, rel))) errors.push(`Missing boilerplate file: ${rel}`);
}

const allFiles = walk(ROOT);
for (const file of allFiles) {
  const rel = path.relative(ROOT, file);
  const text = readFileSync(file, 'utf8');
  if (BANNED_RE.test(text)) {
    errors.push(`Policy violation (em-dash, local path, or banned AI filler) in ${rel}`);
  }
  if (file.endsWith('.json') || file.endsWith('.jsonc')) {
    try {
      JSON.parse(text);
    } catch (err) {
      errors.push(`Invalid JSON in ${rel}: ${err.message}`);
    }
  }
}

// Validate Framer components export addPropertyControls + reduced motion
for (const comp of [
  'StarlightOpticalHero.tsx',
  'LivingTextureFrame.tsx',
  'SourceTraceBar.tsx',
  'GlassTelemetryPill.tsx',
]) {
  const content = readFileSync(path.join(ROOT, 'framer-kit/components', comp), 'utf8');
  if (!content.includes('addPropertyControls(') || !content.includes('prefers-reduced-motion')) {
    errors.push(`Framer component ${comp} missing addPropertyControls or prefers-reduced-motion`);
  }
}

// Validate v0 manifests reference existing /r/*.json registry files
const v0Manifest = JSON.parse(
  readFileSync(path.join(ROOT, 'v0-studio-kit/v0-experience-manifests.json'), 'utf8')
);
const availableRegistry = new Set(readdirSync(REGISTRY_DIR));
for (const u of v0Manifest.universes ?? []) {
  for (const url of u.registryComponents ?? []) {
    const filename = path.basename(new URL(url).pathname);
    if (!availableRegistry.has(filename)) {
      errors.push(`v0 manifest universe ${u.id} references missing registry file ${filename}`);
    }
  }
}

// Validate every /assets/web/<file>.webp link resolves in apps/material-atlas/public/assets/web/
const WEB_ASSET_DIR = path.join(REPO_ROOT, 'apps/material-atlas/public/assets/web');
const availableWebAssets = new Set(readdirSync(WEB_ASSET_DIR));
for (const file of allFiles) {
  const rel = path.relative(ROOT, file);
  const text = readFileSync(file, 'utf8');
  for (const match of text.matchAll(/\/assets\/web\/([a-z0-9-]+\.webp)/gi)) {
    const assetName = match[1];
    if (!availableWebAssets.has(assetName)) {
      errors.push(`Broken DAM WebP reference /assets/web/${assetName} in ${rel}`);
    }
  }
}

// Validate Webflow CSS braces balanced & JS parses via Function check
const wfCss = readFileSync(path.join(ROOT, 'webflow-kit/embeds/starlight-head.css'), 'utf8');
const openBraces = (wfCss.match(/\{/g) || []).length;
const closeBraces = (wfCss.match(/\}/g) || []).length;
if (openBraces === 0 || openBraces !== closeBraces) {
  errors.push(`Webflow CSS brace mismatch (${openBraces} open vs ${closeBraces} close)`);
}
const wfJs = readFileSync(path.join(ROOT, 'webflow-kit/embeds/starlight-footer.js'), 'utf8');
try {
  // Syntax check only (never execute external JS)
  new Function(wfJs);
} catch (err) {
  errors.push(`Webflow footer JS syntax error: ${err.message}`);
}

if (errors.length > 0) {
  console.error('Boilerplate verification FAILED:\n' + errors.map((e) => ` - ${e}`).join('\n'));
  process.exit(1);
}

console.log(
  `Verified 5 platform boilerplates (${allFiles.length} files, 0 leaks, 0 invalid schemas, all v0 /r/*.json matched).`
);
