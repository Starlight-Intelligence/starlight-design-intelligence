#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const APP_ROOT = resolve(__dirname, '..');
const PUBLIC_ROOT = join(APP_ROOT, 'public');
const MANIFEST_PATH = join(PUBLIC_ROOT, 'assets', 'dam-ingest-manifest.json');
const MAX_WEB_BYTES = 350 * 1024;

function sha256(filePath) {
  return createHash('sha256').update(readFileSync(filePath)).digest('hex');
}

function parseArgs(argv) {
  const args = { verifyOnly: true, endpoint: null };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--push') {
      args.verifyOnly = false;
    } else if (argv[i] === '--verify-only') {
      args.verifyOnly = true;
    } else if (argv[i] === '--endpoint' && argv[i + 1]) {
      args.endpoint = argv[i + 1];
      i += 1;
    }
  }
  return args;
}

const args = parseArgs(process.argv.slice(2));
if (!existsSync(MANIFEST_PATH)) {
  console.error(`Missing manifest: ${MANIFEST_PATH}`);
  process.exit(1);
}

const manifest = JSON.parse(readFileSync(MANIFEST_PATH, 'utf8'));
const items = Array.isArray(manifest.items) ? manifest.items : [];
if (items.length === 0) {
  console.error('Manifest contains zero items.');
  process.exit(1);
}

const failures = [];
let totalMasterBytes = 0;
let totalWebBytes = 0;

for (const item of items) {
  const masterRel = item.local_master?.replace(/^\//, '') ?? '';
  const webRel = item.local_web?.replace(/^\//, '') ?? '';
  const provRel = item.provenance_sidecar?.replace(/^\//, '') ?? '';

  const masterPath = join(PUBLIC_ROOT, masterRel);
  const webPath = join(PUBLIC_ROOT, webRel);
  const provPath = join(PUBLIC_ROOT, provRel);

  if (!existsSync(masterPath)) failures.push(`${item.asset_id}: missing master ${masterPath}`);
  if (!existsSync(webPath)) failures.push(`${item.asset_id}: missing web derivative ${webPath}`);
  if (!existsSync(provPath)) failures.push(`${item.asset_id}: missing provenance sidecar ${provPath}`);

  if (existsSync(masterPath)) {
    const actualMasterSha = sha256(masterPath);
    totalMasterBytes += statSync(masterPath).size;
    if (actualMasterSha !== item.sha256_master) {
      failures.push(`${item.asset_id}: master sha256 mismatch`);
    }
  }

  if (existsSync(webPath)) {
    const actualWebBytes = statSync(webPath).size;
    const actualWebSha = sha256(webPath);
    totalWebBytes += actualWebBytes;
    if (actualWebSha !== item.sha256_web) {
      failures.push(`${item.asset_id}: web sha256 mismatch`);
    }
    if (actualWebBytes > MAX_WEB_BYTES) {
      failures.push(`${item.asset_id}: web size ${actualWebBytes} exceeds ${MAX_WEB_BYTES} byte budget`);
    }
  }

  if (existsSync(provPath)) {
    try {
      const prov = JSON.parse(readFileSync(provPath, 'utf8'));
      if (prov.rights?.public_release_allowed !== true) {
        failures.push(`${item.asset_id}: rights not approved for public release`);
      }
    } catch {
      failures.push(`${item.asset_id}: invalid JSON provenance sidecar`);
    }
  }
}

const pbrPacks = Array.isArray(manifest.pbr_packs) ? manifest.pbr_packs : [];
let totalPbrMapBytes = 0;
let totalPbrMaps = 0;

for (const pack of pbrPacks) {
  const packMetaRel = pack.pack_manifest?.replace(/^\//, '') ?? '';
  const packMetaPath = join(PUBLIC_ROOT, packMetaRel);
  if (!existsSync(packMetaPath)) {
    failures.push(`pbr:${pack.material_id}: missing pack manifest ${packMetaPath}`);
  }
  const channels = Array.isArray(pack.channels) ? pack.channels : [];
  for (const ch of channels) {
    totalPbrMaps += 1;
    const chRel = ch.local_path?.replace(/^\//, '') ?? '';
    const chPath = join(PUBLIC_ROOT, chRel);
    if (!existsSync(chPath)) {
      failures.push(`pbr:${pack.material_id}:${ch.channel}: missing texture ${chPath}`);
      continue;
    }
    const chBytes = statSync(chPath).size;
    const chSha = sha256(chPath);
    totalPbrMapBytes += chBytes;
    if (chSha !== ch.sha256) {
      failures.push(`pbr:${pack.material_id}:${ch.channel}: sha256 mismatch`);
    }
    if (chBytes > MAX_WEB_BYTES) {
      failures.push(`pbr:${pack.material_id}:${ch.channel}: size ${chBytes} exceeds ${MAX_WEB_BYTES} byte budget`);
    }
  }
}

if (failures.length > 0) {
  console.error('DAM verification failed:');
  for (const msg of failures) console.error(`- ${msg}`);
  process.exit(1);
}

const totalVerified = items.length + totalPbrMaps;
const totalWebAll = totalWebBytes + totalPbrMapBytes;
console.log(
  `Verified ${totalVerified}/${totalVerified} assets (${items.length} core + ${totalPbrMaps} PBR maps across ${pbrPacks.length} packs; masters: ${(totalMasterBytes / (1024 * 1024)).toFixed(2)} MB, web WebP: ${(totalWebAll / (1024 * 1024)).toFixed(2)} MB, all <= 350 KB).`
);

if (!args.verifyOnly) {
  const token = process.env.STARLIGHT_DAM_TOKEN;
  if (!args.endpoint) {
    console.error('Refusing --push without --endpoint <https://...>');
    process.exit(1);
  }
  if (!token) {
    console.error('Refusing --push without STARLIGHT_DAM_TOKEN in environment.');
    process.exit(1);
  }
  const res = await fetch(args.endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(manifest),
  });
  if (!res.ok) {
    console.error(`DAM ingest failed with HTTP ${res.status}: ${await res.text()}`);
    process.exit(1);
  }
  console.log(`Ingested ${items.length} assets into ${args.endpoint}.`);
}
