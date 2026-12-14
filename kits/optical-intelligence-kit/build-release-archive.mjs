#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const KIT_DIR = __dirname;
const REPO_ROOT = resolve(KIT_DIR, '..', '..');
const DIST_DIR = join(KIT_DIR, '.dist');
const ARCHIVE_NAME = 'optical-intelligence-kit-v2.0.0.zip';
const ARCHIVE_PATH = join(DIST_DIR, ARCHIVE_NAME);
const MANIFEST_PATH = join(KIT_DIR, 'RELEASE-MANIFEST.json');

mkdirSync(DIST_DIR, { recursive: true });

const INCLUDE_ROOTS = [
  'kits/optical-intelligence-kit/PRODUCT.md',
  'kits/optical-intelligence-kit/INSTALL.md',
  'kits/optical-intelligence-kit/CUSTOMIZATION-GUIDE.md',
  'kits/optical-intelligence-kit/PLAYBOOK.md',
  'kits/optical-intelligence-kit/LICENSE-COMMERCIAL.md',
  'kits/optical-intelligence-kit/CHECKOUT-CONTRACT.json',
  'kits/optical-intelligence-kit/verify-checkout-contract.mjs',
  'kits/optical-intelligence-kit/verify-polar-sandbox-fulfillment.mjs',
  'kits/optical-intelligence-kit/boilerplate/package.json',
  'kits/optical-intelligence-kit/boilerplate/components.json',
  'kits/optical-intelligence-kit/boilerplate/next.config.ts',
  'kits/optical-intelligence-kit/boilerplate/tsconfig.json',
  'kits/optical-intelligence-kit/boilerplate/postcss.config.mjs',
  'kits/optical-intelligence-kit/boilerplate/app/globals.css',
  'kits/optical-intelligence-kit/boilerplate/app/layout.tsx',
  'kits/optical-intelligence-kit/boilerplate/app/page.tsx',
  'packages/materials/registry.json',
  'packages/materials/manifests/starlight-optical-intelligence.manifest.json',
  'packages/materials/manifests/arcanea-worldforge.manifest.json',
  'skills/OPEN-SOURCE-INDEX.md',
  'docs/operation-atelier-architecture.md',
  'docs/archival-material-and-film-workflow.md',
];

const INCLUDE_DIRS = [
  'packages/materials/public/r',
  'apps/material-atlas/public/assets/pbr/optical-glass',
  'apps/material-atlas/public/assets/pbr/satin-titanium',
  'apps/material-atlas/public/assets/pbr/obsidian',
  'skills/cinematic-art-direction',
  'skills/pbr-material-authoring',
  'skills/cinematic-asset-production',
  'skills/cinematic-web-choreography',
  'skills/fantasy-world-portals',
  'skills/v0-art-directed-generation',
];

// Deterministic archive packaging via Python zipfile with fixed timestamp and sorted paths.
const pyScript = `
import hashlib, json, os, zipfile
from pathlib import Path

repo = Path(${JSON.stringify(REPO_ROOT)})
out_zip = Path(${JSON.stringify(ARCHIVE_PATH)})
files = list(${JSON.stringify(INCLUDE_ROOTS)})
for d in ${JSON.stringify(INCLUDE_DIRS)}:
    dp = repo / d
    for f in sorted(dp.rglob('*')):
        if f.is_file():
            files.append(f.relative_to(repo).as_posix())

files = sorted(set(files))
members = []
with zipfile.ZipFile(out_zip, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=6) as zf:
    for rel in files:
        src = repo / rel
        if not src.exists():
            raise FileNotFoundError(f'Missing kit member: {rel}')
        data = src.read_bytes()
        zi = zipfile.ZipInfo(rel, date_time=(2026, 12, 14, 0, 0, 0))
        zi.compress_type = zipfile.ZIP_DEFLATED
        zf.writestr(zi, data)
        members.append({
            'path': rel,
            'bytes': len(data),
            'sha256': hashlib.sha256(data).hexdigest(),
        })

print(json.dumps(members))
`;

const rawMembers = execFileSync('python', ['-c', pyScript], { encoding: 'utf8' });
const members = JSON.parse(rawMembers);

if (!existsSync(ARCHIVE_PATH)) {
  console.error(`Failed to build archive at ${ARCHIVE_PATH}`);
  process.exit(1);
}

const zipBytes = statSync(ARCHIVE_PATH).size;
const zipSha256 = createHash('sha256').update(readFileSync(ARCHIVE_PATH)).digest('hex');

const manifest = {
  schema: 'starlight.kit-release-manifest.v1',
  productSlug: 'optical-intelligence-kit',
  version: '2.0.0',
  archiveName: ARCHIVE_NAME,
  archiveRelativePath: `kits/optical-intelligence-kit/.dist/${ARCHIVE_NAME}`,
  archiveBytes: zipBytes,
  archiveSha256: zipSha256,
  r2FulfillmentTarget: {
    bucket: 'starlight-media-private',
    key: `kits/optical-intelligence-kit/${ARCHIVE_NAME}`,
  },
  memberCount: members.length,
  members,
};

writeFileSync(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
console.log(
  `Built deterministic release archive: ${ARCHIVE_NAME} (${(zipBytes / 1024).toFixed(1)} KB, ${members.length} members, sha256=${zipSha256.slice(0, 16)}...).`
);
