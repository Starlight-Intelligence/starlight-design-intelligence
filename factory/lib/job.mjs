import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile, readdir, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, dirname, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

export const FACTORY_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const JOBS_DIR = join(FACTORY_ROOT, 'jobs');

export const ID_RE = /^[a-z0-9][a-z0-9-]{1,63}$/;

export function sha256(text) {
  return createHash('sha256').update(text, 'utf8').digest('hex');
}

export function nowIso() {
  return new Date().toISOString();
}

export function jobsPath(id) {
  return join(JOBS_DIR, id);
}

export function jobFile(id) {
  return join(jobsPath(id), 'job.json');
}

export async function readJob(id) {
  const file = jobFile(id);
  if (!existsSync(file)) {
    throw new Error(`no job "${id}" at ${file}. Run: node factory/factory.mjs init --id ${id} --brief <file>`);
  }
  return JSON.parse(await readFile(file, 'utf8'));
}

export async function writeJob(job) {
  job.updated = nowIso();
  await mkdir(jobsPath(job.id), { recursive: true });
  await writeFile(jobFile(job.id), JSON.stringify(job, null, 2) + '\n', 'utf8');
  return job;
}

export async function listVariants(id) {
  const dir = join(jobsPath(id), 'variants');
  if (!existsSync(dir)) return [];
  const names = (await readdir(dir)).filter((n) => n.endsWith('.html')).sort();
  const out = [];
  for (const name of names) {
    const full = join(dir, name);
    const html = await readFile(full, 'utf8');
    const s = await stat(full);
    out.push({
      id: name.replace(/\.html$/, ''),
      path: relative(FACTORY_ROOT, full).replace(/\\/g, '/'),
      full,
      html,
      bytes: s.size,
      sha256: sha256(html),
    });
  }
  return out;
}

const REQUIRED_BRIEF = ['job', 'audience', 'surface', 'brand'];
const SURFACES = new Set(['landing-page', 'product-ui', 'dashboard', 'deck', 'document', 'email']);

export function validateJob(job) {
  const errors = [];
  if (job.schema !== 'starlight.design_factory_job.v1') errors.push('schema must be starlight.design_factory_job.v1');
  if (!ID_RE.test(job.id ?? '')) errors.push('id must match ^[a-z0-9][a-z0-9-]{1,63}$');
  if (!job.created) errors.push('created is required');
  if (!['init', 'variants', 'audit', 'promote', 'ship'].includes(job.stage)) errors.push('stage is invalid');
  for (const k of REQUIRED_BRIEF) {
    if (!job.brief?.[k] || String(job.brief[k]).trim().length < 2) errors.push(`brief.${k} is required`);
  }
  if (job.brief?.surface && !SURFACES.has(job.brief.surface)) {
    errors.push(`brief.surface must be one of ${[...SURFACES].join(', ')}`);
  }
  if (job.brief?.job && job.brief.job.trim().length < 8) errors.push('brief.job must state the actual job in at least 8 characters');
  if (!Array.isArray(job.variants)) errors.push('variants must be an array');
  return errors;
}

export function parseBrief(text) {
  // A brief is markdown with a small front block. Keep it boring so a person
  // can edit it without a tool.
  const lines = text.split(/\r?\n/);
  const out = {};
  const body = [];
  let inBody = false;
  for (const line of lines) {
    if (!inBody) {
      const m = line.match(/^([a-zA-Z][a-zA-Z0-9]*)\s*:\s*(.*)$/);
      if (m) {
        out[m[1]] = m[2].trim();
        continue;
      }
      if (line.trim() === '' || line.startsWith('#')) continue;
      inBody = true;
    }
    body.push(line);
  }
  const list = (v) => (v ? v.split('|').map((s) => s.trim()).filter(Boolean) : []);
  return {
    job: out.job ?? '',
    audience: out.audience ?? '',
    surface: out.surface ?? 'landing-page',
    brand: out.brand ?? '',
    referenceBar: list(out.referenceBar).map((s) => {
      const [name, dimension] = s.split('>').map((x) => x?.trim());
      return name ? { name, dimension: dimension ?? '' } : null;
    }).filter(Boolean),
    constraints: list(out.constraints),
    acceptance: list(out.acceptance),
    body: body.join('\n').trim(),
  };
}
