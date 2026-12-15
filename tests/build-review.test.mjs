import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, writeFileSync, readFileSync, copyFileSync, readdirSync, unlinkSync, rmdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const tool = join(root, 'scripts', 'build-review.mjs');
const kernel = execFileSync('git', ['rev-parse', 'HEAD'], {cwd: root, encoding: 'utf8'}).trim();
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const folder = mkdtempSync(join(tmpdir(), 'build-review-'));
after(() => {
  for (const name of readdirSync(folder)) unlinkSync(join(folder, name));
  rmdirSync(folder);
});
const input = ['--kernel', kernel, '--brand', 'frankx', '--mode', 'product',
  '--repo', 'frankxai/frankx.ai-vercel-website', '--base', '1'.repeat(40),
  '--job', 'A reader exports an edited checklist.', '--target', '/worksheet', '--maker', 'Maker'];
function run(script, ...args) {
  return spawnSync(process.execPath, [script, ...args], {cwd: folder, encoding: 'utf8', timeout: 20000});
}
function prepare(kind, args = [], overrides = {}) {
  const options = input.map((v, i) => overrides[input[i - 1]] ?? v);
  const out = join(folder, (overrides['--brand'] ?? '') + kind + '.json');
  const result = run(tool, 'prepare', ...options, '--kind', kind, '--out', out, ...args);
  assert.equal(result.status, 0, result.stderr);
  const bytes = readFileSync(out);
  const digest = JSON.parse(result.stdout).packet_sha256;
  assert.equal(digest, sha(bytes));
  return {out, digest, packet: JSON.parse(bytes)};
}

test('offline recipient reads the exact brand and evidence rules without Git or a checkout', () => {
  const {out, digest, packet} = prepare('component');
  const reader = join(folder, 'offline.mjs');
  copyFileSync(tool, reader);
  const result = run(reader, 'open', '--packet', out, '--expect', digest, '--read', 'brand-packs/frankx/DESIGN.md');
  assert.equal(result.status, 0, result.stderr);
  const view = JSON.parse(result.stdout);
  assert.equal(view.source.content, execFileSync('git', ['show', kernel + ':brand-packs/frankx/DESIGN.md'], {cwd: root, encoding: 'utf8'}));
  assert.equal(view.source.sha256, sha(view.source.content));
  assert.match(packet.brief.exercise, /consum/);
  assert.equal(packet.brief.mapping, 'listed');
  assert.equal(packet.brief.audit, null);
  assert.match(packet.brief.holds.join(' '), /Brief only/);
  assert.ok(packet.sources.some(s => s.path === 'evals/frontier-experience-review.md'));
  assert.ok(!packet.sources.some(s => s.path.startsWith('brand-packs/arcanea/')));
  assert.equal(packet.brief.release, 'unassessed');
  assert.equal(run(reader, 'open', '--packet', out, '--expect', digest, '--read', '../other').status, 1);
  writeFileSync(out, JSON.stringify(packet).replace('checklist', 'list'));
  assert.equal(run(reader, 'open', '--packet', out, '--expect', digest).status, 1);
});

test('bad copy is held even if a packet was made, and changed CSS or omitted files cannot match', () => {
  const html = join(folder, 'demo.html'), css = join(folder, 'demo.css');
  writeFileSync(html, '<main><h1>Unlock the power</h1></main>');
  writeFileSync(css, 'h1 {color: navy}');
  const files = ['--html', html, '--css', css];
  const {out, digest, packet} = prepare('html', files);
  assert.ok(packet.brief.holds.length);
  assert.notEqual(packet.brief.audit.verdict, 'pass');
  assert.equal(JSON.stringify(packet).includes('demo.html'), false);
  assert.equal(JSON.stringify(packet).includes('demo.css'), false);
  assert.equal(JSON.stringify(packet).includes('Unlock the power'), false);
  const open = ['open', '--packet', out, '--expect', digest];
  assert.equal(run(tool, ...open, ...files).status, 0);
  assert.equal(run(tool, ...open).status, 1);
  writeFileSync(html, 'Other revision');
  assert.match(run(tool, ...open, ...files).stderr, /exact HTML/);
  writeFileSync(html, '<main><h1>Unlock the power</h1></main>');
  writeFileSync(css, 'h1 {color: green}');
  assert.equal(run(tool, ...open, ...files).status, 1);
  assert.equal(run(tool, 'prepare', ...input, '--kind', 'html', '--out', out).status, 1);
  assert.equal(sha(readFileSync(out)), digest);
});

test('unmapped owners stay visible and different tasks get different trials', () => {
  const {packet} = prepare('kit', [], {'--repo': 'example/other'});
  assert.equal(packet.brief.mapping, 'unconfirmed');
  assert.match(packet.brief.holds.join(' '), /ownership/i);
  assert.match(packet.brief.exercise, /edition/);
  const site = prepare('site').packet;
  const flow = prepare('flow').packet;
  assert.notEqual(site.brief.exercise, flow.brief.exercise);
  assert.ok(flow.sources.some(s => s.path === 'skills/product-ui-polish/SKILL.md'));
  assert.ok(site.sources.some(s => s.path === 'skills/design-orchestrator/SKILL.md'));
});

test('reject moving pins, missing pack, bad mode, unknown surface and CSS without HTML', () => {
  for (const [key, value] of [['--kernel','main'],['--base','HEAD'],['--brand','../frankx'],['--mode','fictional'],['--kind','fax']]) {
    const params = [...input, '--kind', 'site'];
    params[params.indexOf(key) + 1] = value;
    assert.equal(run(tool, 'prepare', ...params, '--out', 'invalid.json').status, 1);
  }
  assert.equal(run(tool, 'prepare', ...input, '--kind', 'site', '--css', 'demo.css', '--out', 'other.json').status, 1);
});
test('a passing static scan still requires independent inspection', () => {
  const page = join(folder, 'draft.html');
  writeFileSync(page, '<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width, initial-scale=1"><title>Schedule</title></head><body><main><h1>Print your schedule</h1><p>Choose an appointment.</p></main></body></html>');
  const {packet} = prepare('flow', ['--html',page], {'--brand':'gencreator','--mode':'product-intelligence','--repo':'frankxai/gencreator.ai'});
  assert.equal(packet.brief.audit.verdict, 'pass');
  assert.equal(packet.brief.release, 'unassessed');
  assert.match(packet.brief.pending.join(' '), /independent design/);
  assert.ok(packet.sources.some(s => s.path === 'brand-packs/gencreator/DESIGN.md'));
});
