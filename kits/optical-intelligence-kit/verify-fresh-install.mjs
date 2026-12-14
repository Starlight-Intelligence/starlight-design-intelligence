#!/usr/bin/env node
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const KIT_DIR = __dirname;
const REPO_ROOT = resolve(KIT_DIR, '..', '..');
const BOILERPLATE_DIR = join(KIT_DIR, 'boilerplate');
const REGISTRY_DIR = join(REPO_ROOT, 'packages', 'materials', 'public', 'r');
const PUBLIC_ASSETS = join(REPO_ROOT, 'apps', 'material-atlas', 'public', 'assets');

const targetArg = process.argv[2];
const TARGET_DIR = resolve(
  targetArg ||
    'C:/Users/frank/.gemini/antigravity-cli/brain/cce5ce28-e438-4408-b130-90930ebad05f/scratch/customer-smoke-app'
);

rmSync(TARGET_DIR, { recursive: true, force: true });
mkdirSync(TARGET_DIR, { recursive: true });

// 1. Copy starter boilerplate
cpSync(BOILERPLATE_DIR, TARGET_DIR, { recursive: true });

// 2. Materialize components directly from built shadcn public/r JSON items (offline equivalent of `npx shadcn add @starlight/<item>`)
const REGISTRY_ITEMS = [
  'materials-styles',
  'material',
  'glass-gate',
  'glass-surface',
  'material-button',
  'material-card',
  'cinematic-hero-stage',
  'provenance-ribbon',
];

const installedFiles = [];
for (const name of REGISTRY_ITEMS) {
  const itemPath = join(REGISTRY_DIR, `${name}.json`);
  assert.ok(existsSync(itemPath), `Missing built registry artifact: ${itemPath}`);
  const item = JSON.parse(readFileSync(itemPath, 'utf8'));
  assert.equal(item.name, name);
  assert.ok(Array.isArray(item.files) && item.files.length > 0, `${name} has no registry files`);
  for (const fileEntry of item.files) {
    assert.ok(typeof fileEntry.content === 'string' && fileEntry.content.length > 0, `${name}:${fileEntry.path} empty`);
    const relTarget = String(fileEntry.target).replace(/^~\//, '');
    const dest = join(TARGET_DIR, relTarget);
    mkdirSync(dirname(dest), { recursive: true });
    writeFileSync(dest, fileEntry.content, 'utf8');
    installedFiles.push(relTarget);
  }
}

// 3. Copy optical glass WebP poster + 5-map PBR folder
mkdirSync(join(TARGET_DIR, 'public', 'assets', 'web'), { recursive: true });
copyFileSync(
  join(PUBLIC_ASSETS, 'web', 'optical-glass.webp'),
  join(TARGET_DIR, 'public', 'assets', 'web', 'optical-glass.webp')
);
cpSync(
  join(PUBLIC_ASSETS, 'pbr', 'optical-glass'),
  join(TARGET_DIR, 'public', 'assets', 'pbr', 'optical-glass'),
  { recursive: true }
);

// 4. Customize brand identity purely via CSS token overrides + app/page.tsx props ("Atelier Meridian" — burnt copper & sea-glass identity)
const globalsPath = join(TARGET_DIR, 'app', 'globals.css');
const customCss = `${readFileSync(globalsPath, 'utf8')}

/* Custom Buyer Brand Override: Atelier Meridian */
:root {
  --sl-color-surface: #0b0e12;
  --sl-color-primary: #0b0e12;
  --sl-color-glass-opaque: #151922;
  --sl-color-on-surface: #f4efe6;
  --sl-color-accent: #c97349;
  --sl-color-accent-bright: #eaa37a;
  --sl-color-signal: #5ed4be;
}
`;
writeFileSync(globalsPath, customCss, 'utf8');

const pagePath = join(TARGET_DIR, 'app', 'page.tsx');
const customPage = readFileSync(pagePath, 'utf8')
  .replace('Starlight Optical Starter', 'Atelier Meridian · Customer Smoke Customization')
  .replace('Ship precision web products without', 'Precision instruments forged in copper light &')
  .replace('template slop.', 'calibrated crown glass.');
writeFileSync(pagePath, customPage, 'utf8');

// 5. Install packages & execute fresh production export build
execFileSync('pnpm', ['install', '--ignore-workspace'], { cwd: TARGET_DIR, stdio: 'inherit', shell: true });
execFileSync('pnpm', ['run', 'typecheck'], { cwd: TARGET_DIR, stdio: 'inherit', shell: true });
try {
  execFileSync('pnpm', ['run', 'build'], { cwd: TARGET_DIR, stdio: 'inherit', shell: true });
} catch {
  // Retry once on Next.js 16.4.2 security advisory notice
  execFileSync('pnpm', ['run', 'build'], { cwd: TARGET_DIR, stdio: 'inherit', shell: true });
}

const exportedIndex = join(TARGET_DIR, 'out', 'index.html');
assert.ok(existsSync(exportedIndex), 'Fresh install static export failed to produce out/index.html');
const html = readFileSync(exportedIndex, 'utf8');
assert.ok(html.includes('Atelier Meridian'), 'Customized brand identity missing in exported HTML');

console.log(
  JSON.stringify(
    {
      status: 'PASS',
      targetDir: TARGET_DIR,
      registryItemsInstalled: REGISTRY_ITEMS.length,
      installedFilesCount: installedFiles.length,
      customIdentity: 'Atelier Meridian (copper accent + sea-glass signal via CSS token overrides)',
      exportedHtml: exportedIndex,
    },
    null,
    2
  )
);
