// Validate pre-implementation decisions. Release checks and human inspection are separate.
import { createHash } from 'node:crypto';
import { readFileSync, realpathSync, statSync } from 'node:fs';
import { dirname, isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const kinds = ['refero', 'figma', 'screenshot', 'recording', 'approved-asset'];
const digestPattern = /^[a-f0-9]{64}$/;
const MiB = 1024 * 1024;

function requireValue(condition, message) {
  if (!condition) throw new Error(message);
}
function words(value, label) {
  requireValue(typeof value === 'string' && value.trim().length > 0 && value.length <= 4096, `invalid ${label}`);
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}
function list(value, min, max, label) {
  requireValue(Array.isArray(value) && value.length >= min && value.length <= max, `invalid ${label} count`);
  return value;
}
function unique(values, label) {
  requireValue(new Set(values).size === values.length, `duplicate ${label}`);
}
function confined(root, path, limit) {
  const actual = realpathSync(path);
  const rel = relative(root, actual);
  requireValue(rel && !isAbsolute(rel) && rel !== '..' && !rel.startsWith('..' + sep), 'file outside evidence root');
  const info = statSync(actual);
  requireValue(info.isFile() && info.size > 0 && info.size <= limit, 'expected nonempty regular file within size limit');
  return actual;
}
function fileIn(root, path, limit = 128 * MiB) {
  words(path, 'file path');
  requireValue(!isAbsolute(path) && !path.includes('\\') && !path.split('/').includes('..'), 'expected root-relative evidence path');
  return confined(root, resolve(root, path), limit);
}
function evidenceReader(root) {
  let remaining = 256 * MiB;
  return (item, limit) => {
    requireValue(typeof item?.sha256 === 'string' && digestPattern.test(item.sha256), 'invalid evidence digest');
    const file = fileIn(root, item.path, limit);
    remaining -= statSync(file).size;
    requireValue(remaining >= 0, 'combined evidence exceeds 256 MiB');
    const bytes = readFileSync(file);
    requireValue(createHash('sha256').update(bytes).digest('hex') === item.sha256, 'evidence digest mismatch');
    return bytes;
  };
}
function mediaType(bytes) {
  const header = bytes.subarray(0, 4096).toString();
  if (bytes.length >= 45 && bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a' &&
      bytes.toString('ascii', 12, 16) === 'IHDR' && bytes.readUInt32BE(16) && bytes.readUInt32BE(20) &&
      bytes.toString('ascii', bytes.length - 8, bytes.length - 4) === 'IEND') return 'raster';
  if (bytes.length > 4 && bytes.subarray(0, 3).toString('hex') === 'ffd8ff' && bytes.subarray(-2).toString('hex') === 'ffd9') return 'raster';
  if (bytes.length >= 30 && bytes.toString('ascii', 0, 4) === 'RIFF' &&
      bytes.toString('ascii', 8, 12) === 'WEBP' && bytes.readUInt32LE(4) === bytes.length - 8) return 'raster';
  if (/^\s*(?:<\?xml[^>]*>\s*)?<svg[\s>]/i.test(header) && bytes.includes('</svg>')) return 'vector';
  if (bytes.subarray(0, 4).toString('hex') === '1a45dfa3' && bytes.includes('webm') && bytes.includes('V_')) return 'video';
  if (bytes.toString('ascii', 4, 8) === 'ftyp' && bytes.includes('moov') && bytes.includes('vide')) return 'video';
  return 'other';
}
function httpsUrl(value) {
  const url = new URL(value);
  requireValue(url.protocol === 'https:' && !url.username && !url.password, 'expected credential-free HTTPS source');
  return url;
}
function reference(root, entry, readEvidence) {
  const {kind, source, owner, observed, use, evidence} = entry;
  requireValue(kinds.includes(kind), 'unknown reference kind');
  for (const [label, value] of Object.entries({source, owner, observed})) words(value, label);
  requireValue(use === 'analysis' || (kind === 'approved-asset' && use === 'production'), 'invalid reference use');
  let url;
  if (/^[a-z][a-z\d+.-]*:/i.test(source)) url = httpsUrl(source);
  else fileIn(root, source);
  if (kind === 'refero') requireValue(url?.hostname.replace(/^www\./, '') === 'refero.design' && url.pathname.split('/').filter(Boolean).length >= 2, 'expected a specific Refero item');
  if (kind === 'figma') requireValue(url?.hostname.replace(/^www\./, '') === 'figma.com' && /^\/(?:design|file|proto)\/[^/]+/.test(url.pathname) && url.searchParams.has('node-id') && url.searchParams.get('node-id'), 'expected a Figma node');
  if (kind === 'approved-asset') {
    words(entry.approval?.owner, 'asset approver');
    readEvidence(entry.approval?.record, MiB);
  }
  requireValue(entry.private_witness === undefined || typeof entry.private_witness === 'boolean', 'invalid witness flag');
  // Owners may prohibit redistribution. A local, digest-bound witness identifies the
  // governed bytes and their revision. Byte inspection then remains a reviewer duty.
  const bytes = readEvidence(evidence, entry.private_witness ? MiB : 128 * MiB);
  if (entry.private_witness === true) {
    const witness = JSON.parse(bytes);
    requireValue(witness.source === source && typeof witness.observed_sha256 === 'string' && digestPattern.test(witness.observed_sha256), 'invalid private witness binding');
    for (const key of ['observer', 'revision', 'observation']) words(witness[key], 'witness ' + key);
    requireValue(witness.observation === observed, 'witness observation mismatch');
    requireValue(typeof witness.mime === 'string' && /^(image|video|application|text)\/[\w.+-]+$/.test(witness.mime), 'invalid witnessed mime');
    if (kind === 'figma' || kind === 'refero') requireValue(/^(image|video)\//.test(witness.mime), 'expected witnessed visual source');
    if (kind === 'recording') requireValue(witness.mime.startsWith('video/'), 'expected witnessed video');
    if (kind === 'screenshot') requireValue(/^image\/(png|jpeg|webp)$/.test(witness.mime), 'expected witnessed screenshot');
  } else {
    const type = mediaType(bytes);
    if (kind === 'recording') requireValue(type === 'video', 'expected recorded interaction video');
    if (kind === 'screenshot') requireValue(type === 'raster', 'expected raster screenshot');
    if (kind === 'refero' || kind === 'figma') requireValue(['raster','vector','video'].includes(type), 'expected visual reference capture');
  }
}
export function verifyDecision(recordPath, rootPath = dirname(resolve(recordPath))) {
  const root = realpathSync(rootPath);
  const record = JSON.parse(readFileSync(confined(root, resolve(recordPath), MiB), 'utf8'));
  requireValue(record?.schema_version === 'starlight.design_decision.v1', 'unexpected design decision version');
  for (const field of ['surface', 'job', 'owner']) words(record[field], field);
  const readEvidence = evidenceReader(root);
  for (const key of ['brand', 'visual']) readEvidence(record.contract?.[key], 32 * MiB);
  for (const key of ['components', 'motion']) fileIn(root, record.contract?.[key]);
  const references = list(record.references, kinds.length, 32, 'reference');
  for (const kind of kinds) requireValue(references.some(ref => ref?.kind === kind), 'missing reference ' + kind);
  for (const ref of references) reference(root, ref, readEvidence);
  const criteria = list(record.criteria, 3, 12, 'criteria').map(value => words(value, 'criterion'));
  unique(criteria, 'criterion');
  const directions = list(record.directions, 3, 3, 'direction');
  for (const key of ['id', 'composition', 'interaction']) unique(directions.map(d => words(d[key], key)), key);
  unique(directions.map(d => d.board?.sha256), 'board bytes');
  const totals = new Map();
  for (const direction of directions) {
    const type = mediaType(readEvidence(direction.board, 32 * MiB));
    requireValue(type === 'vector' || type === 'raster', 'expected rendered board');
    const scores = list(direction.scores, criteria.length, criteria.length, 'score');
    requireValue(scores.every(n => Number.isInteger(n) && n >= 1 && n <= 5), 'score outside 1..5');
    totals.set(direction.id, scores.reduce((sum, score) => sum + score, 0));
  }
  const selected = record.selection;
  words(selected?.reason, 'selection reason');
  requireValue(totals.get(selected.id) === Math.max(...totals.values()), 'selection must be a highest-scoring direction');
  const rejected = list(selected.rejections, 2, 2, 'rejection');
  unique(rejected.map(r => r.id), 'rejected direction');
  for (const row of rejected) {
    requireValue(totals.has(row.id) && row.id !== selected.id, 'invalid rejected direction');
    words(row.reason, 'rejection reason');
    words(row.reopen_when, 'reopening condition');
  }
  return {surface: record.surface, selected: selected.id, reference_count: references.length,
    private_witness_count: references.filter(ref => ref.private_witness === true).length};
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const args = process.argv.slice(2);
    requireValue(args.length === 1 || (args.length === 3 && args[1] === '--root'), 'Usage: verify-design-decision.mjs <record> [--root <evidence-root>]');
    console.log(JSON.stringify(verifyDecision(args[0], args[2])));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
