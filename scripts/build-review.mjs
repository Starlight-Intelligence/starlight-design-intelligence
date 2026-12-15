#!/usr/bin/env node
// Prepare beside the trusted toolkit. A reviewer only needs this file and the
// approved inputs. "open" neither imports the project nor runs the supplied HTML.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { lstatSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs, isDeepStrictEqual } from 'node:util';

const exercises = {
  html: 'Open the delivered file in its intended environment. Follow the first link and finish the task. Reopen offline if portability was promised. Inspect the printed or downloaded result.',
  site: 'Start on the real entry page. Identify the offer, its evidence and the next step before scrolling. Follow that step to a real result. Try back, a direct link and a missing resource.',
  kit: 'Give a second builder the export. Change the story, long labels, media and tokens. Rebuild without the demo environment. Open two editions on one origin. Verify that data and styles stay separate.',
  component: 'Mount in a consuming screen. Exercise narrow and long content, keyboard and touch, focus return, disabled, busy, error and recovery states where relevant. Check a second consumer before sharing.',
  flow: 'Create a useful output, edit it and export it. Interrupt midway, reload, recover and retry. Compare the reopened result with the input and check what survives a failed save or delete.'
};
const schema = 'starlight.build_review.v1';
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const normalized = bytes => bytes.toString('utf8').replace(/\r\n/g, '\n');
const toolHash = sha(normalized(readFileSync(fileURLToPath(import.meta.url))));
const maxBytes = 4 * 1024 * 1024;
function check(condition, message) {
  if (!condition) throw new Error(message);
}
function read(path) {
  const stat = lstatSync(path);
  check(stat.isFile() && stat.size > 0 && stat.size <= maxBytes, 'Expected a nonempty regular file up to 4 MiB');
  return readFileSync(path);
}
function candidate({html, css}) {
  check(!css || html, 'CSS requires HTML');
  const bytes = {}, hashes = {};
  for (const [type, path] of Object.entries({html, css})) {
    if (path === undefined) continue;
    check(path.toLowerCase().endsWith('.' + type) || (type === 'html' && /\.htm$/i.test(path)), 'Use an exported ' + type + ' file');
    const data = read(path);
    hashes[type] = sha(data);
    bytes[type] = data.toString('utf8');
  }
  return {bytes, hashes};
}

async function prepare(o) {
  for (const key of ['brand', 'mode', 'repo', 'maker', 'job', 'target', 'kind', 'base', 'kernel', 'out']) {
    check(o[key]?.trim() && o[key].length <= 500 && !/[\u0000-\u001f]/.test(o[key]), 'Supply a single line for --' + key);
  }
  check(Object.hasOwn(exercises, o.kind), 'Choose html, site, kit, component or flow');
  check(/^[\w.-]+\/[\w.-]+$/.test(o.repo), 'Use owner/repository');
  check(/^[a-z0-9][a-z0-9-]*$/.test(o.brand), 'Bad brand ID');
  check([o.kernel,o.base].every(s => /^[a-f0-9]{40}$/.test(s)), 'Supply full kernel and product base commit IDs');
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const git = (...args) => execFileSync('git', ['--no-replace-objects', '-C', root, ...args],
    {stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: maxBytes});
  const origin = git('remote', 'get-url', 'origin').toString().trim();
  check(/^(?:https:\/\/github\.com\/|git@github\.com:)(?:Starlight-Intelligence|frankxai)\/starlight-design-intelligence(?:\.git)?$/i.test(origin),
    'Prepare in the trusted design repository');
  const blob = path => git('cat-file', 'blob', o.kernel + ':' + path);
  // Never describe the current checkout's adapter as belonging to a different pin.
  for (const path of ['scripts/design-toolkit.mjs', 'scripts/living-craft-audit.mjs']) {
    check(normalized(read(resolve(root, path))) === normalized(blob(path)), 'Check out the pinned adapter for ' + path);
  }
  const {readDesignSources} = await import('./design-toolkit.mjs');
  const {auditLivingCraft} = await import('./living-craft-audit.mjs');
  const stage = o.kind === 'site' ? 'visual-design' : 'product-journey';
  const docs = new Map();
  for (const route of [stage, 'interface-review']) {
    for (const source of readDesignSources(route, o.kernel, root).sources) docs.set(source.path, source);
  }
  function include(path) {
    const data = blob(path);
    docs.set(path, {path, sha256: sha(data), content: data.toString('utf8')});
    return data;
  }
  const pack = JSON.parse(include('brand-image-system/runtime/brands/' + o.brand + '/brand-pack.json'));
  check(pack.brandId === o.brand && pack.surfaceModes.includes(o.mode), 'Check brand and mode against the pinned brand pack');
  for (const path of pack.sourceDocs) {
    check(path.startsWith('brand-packs/' + o.brand + '/') && !path.includes('..') && path.endsWith('.md'), 'Unexpected brand source');
    include(path);
  }
  for (const path of ['playbooks/design-decision.md', 'evals/web-release-gate.md', 'evals/web-visual-quality-rubric.md',
    'evals/editorial-articulation-gate.md', 'evals/typography-quality-gate.md', 'evals/motion-purpose-gate.md']) include(path);
  const {bytes, hashes} = candidate(o);
  const audit = bytes.html ? auditLivingCraft({...bytes, surfaceName: o.target, brandId: o.brand}) : null;
  const listed = pack.canonicalRepos.some(name => name.toLowerCase() === o.repo.toLowerCase());
  const holds = [];
  if (!bytes.html) holds.push('Brief only. Attach an exact candidate before evaluating implementation.');
  if (!listed) holds.push('Check ownership and brand adoption with the product owner. Preserve existing tokens until resolved.');
  if (audit && audit.verdict !== 'pass') holds.push('Resolve the static audit findings and regenerate this packet.');
  const brief = {
    maker: o.maker, job: o.job, target: o.target, kind: o.kind, repo: o.repo, product_base: o.base,
    kernel: o.kernel, stage, brand: o.brand, mode: o.mode, mapping: listed ? 'listed' : 'unconfirmed',
    principles: pack.visual?.principles, proof: pack.positioning?.proof, avoid: pack.positioning?.failureModes,
    exercise: exercises[o.kind], holds, files: hashes, audit,
    next: 'Review the owning contract and previous decision. Compare real content at 375, 768 and 1440 px. Record what to keep, remove and repair, with a reason and a retest.',
    pending: ['product revision and preview binding', 'rendered comparison', 'interaction and recovery',
      'accessibility and performance', 'rights', 'independent design, technical and identity reviews'],
    release: 'unassessed'
  };
  return {schema, tool_sha256_lf: toolHash, brief, sources: [...docs.values()]};
}

function open(o) {
  check(o.packet && /^[a-f0-9]{64}$/.test(o.expect ?? ''), 'Supply --packet and a trusted SHA-256 via --expect');
  const bytes = read(o.packet);
  check(sha(bytes) === o.expect, 'Packet mismatch. Get the exact assignment again.');
  const packet = JSON.parse(bytes);
  check(packet.schema === schema && packet.tool_sha256_lf === toolHash, 'Use the same reader revision');
  const {brief, sources} = packet;
  check(isDeepStrictEqual(brief.files, candidate(o).hashes), 'Supply the exact HTML and CSS from the assignment');
  for (const source of sources) check(sha(source.content) === source.sha256, 'Source differs: ' + source.path);
  const receipt = {packet_sha256: o.expect, status: 'inputs-match', scope: 'File comparison only', brief};
  if (o.read !== undefined) {
    const source = sources.find(entry => entry.path === o.read);
    check(source, 'Choose a path from the packet source list');
    return {...receipt, source};
  }
  return {...receipt, available: sources.map(s => s.path)};
}

async function main([command, ...args]) {
  const common = ['html','css'];
  const names = command === 'prepare'
    ? ['kernel','repo','base','brand','mode','maker','job','target','kind','out']
    : ['packet','expect','read'];
  check(command === 'prepare' || command === 'open', 'Use prepare or open. See playbooks/build-review.md');
  const options = Object.fromEntries([...common,...names].map(name => [name, {type: 'string'}]));
  const {values, tokens} = parseArgs({args, options, tokens: true});
  check(new Set(tokens.map(t => t.name)).size === tokens.length, 'Use each flag once');
  if (command === 'open') return open(values);
  const packet = await prepare(values);
  const data = Buffer.from(JSON.stringify(packet, null, 2) + '\n');
  check(data.length <= maxBytes, 'Packet exceeds 4 MiB');
  writeFileSync(values.out, data, {flag: 'wx', mode: 0o600});
  return {packet_sha256: sha(data), status: 'prepared', brief: packet.brief};
}

try { console.log(JSON.stringify(await main(process.argv.slice(2)), null, 2)); }
catch (error) { console.error(error.message); process.exitCode = 1; }
