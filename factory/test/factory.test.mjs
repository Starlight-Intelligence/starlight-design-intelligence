import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { auditVariant, rank, CHECKS } from '../lib/checks.mjs';
import { parseBrief, validateJob } from '../lib/job.mjs';
import { FACTORY_ROOT } from '../lib/job.mjs';

const fixtures = join(FACTORY_ROOT, 'fixtures', 'gate-demo', 'variants');
const load = (name) => readFile(join(fixtures, name), 'utf8');

test('check table is non-empty and every check has a reason', () => {
  assert.ok(CHECKS.length >= 15);
  for (const c of CHECKS) {
    assert.ok(c.id && c.why && c.severity, `check ${c.id} is incomplete`);
    assert.ok(['blocking', 'warning'].includes(c.severity));
  }
});

test('fixture A passes the gate cleanly', async () => {
  const a = auditVariant(await load('a.html'), { id: 'a' });
  assert.equal(a.gate, 'pass', `A should pass, blocking: ${a.blocking.join(', ')}`);
  assert.deepEqual(a.blocking, []);
  assert.equal(a.pass, a.total);
  assert.equal(a.score, 1);
});

test('fixture B fails on the four defects it carries', async () => {
  const b = auditVariant(await load('b.html'), { id: 'b' });
  assert.equal(b.gate, 'fail');
  assert.deepEqual(
    [...b.blocking].sort(),
    ['no-100vh', 'no-placeholder-copy', 'no-zoom-lock', 'viewport-cover'],
  );
});

test('fixture C fails on motion and vocabulary, not on layout', async () => {
  const c = auditVariant(await load('c.html'), { id: 'c' });
  assert.equal(c.gate, 'fail');
  assert.deepEqual([...c.blocking].sort(), ['reduced-motion', 'slop-budget']);
  assert.ok(!c.blocking.includes('no-100vh'));
});

test('ranking puts a passing variant above a higher-scoring failing one', async () => {
  const audits = [
    auditVariant(await load('b.html'), { id: 'b' }),
    auditVariant(await load('c.html'), { id: 'c' }),
    auditVariant(await load('a.html'), { id: 'a' }),
  ];
  const ranked = rank(audits);
  assert.equal(ranked[0].id, 'a');
  assert.equal(ranked.at(-1).id, 'b');
});

test('score is passed over total, never an invented number', async () => {
  const b = auditVariant(await load('b.html'), { id: 'b' });
  assert.equal(b.score, b.results.filter((r) => r.ok).length / b.results.length);
});

test('brief parsing reads the front block and keeps the body', () => {
  const brief = parseBrief([
    'job: Ship a pricing page that states the real number',
    'audience: solo founders',
    'surface: landing-page',
    'brand: starlight',
    'constraints: no remote assets | one h1',
    'acceptance: passes the gate',
    '',
    'Body prose lives here.',
  ].join('\n'));
  assert.equal(brief.surface, 'landing-page');
  assert.deepEqual(brief.constraints, ['no remote assets', 'one h1']);
  assert.match(brief.body, /Body prose/);
});

test('an incomplete job is rejected rather than written', () => {
  const errors = validateJob({
    schema: 'starlight.design_factory_job.v1',
    id: 'x',
    created: new Date().toISOString(),
    stage: 'init',
    brief: { job: 'short', audience: '', surface: 'nope', brand: '' },
    variants: [],
  });
  assert.ok(errors.length >= 3);
  assert.ok(errors.some((e) => e.includes('brief.surface')));
});

test('a fixture with working inline script passes the parse check', async () => {
  const a = auditVariant(await load('a.html'), { id: 'a' });
  const r = a.results.find((x) => x.id === 'script-parses');
  assert.equal(r.ok, true);
});

test('an inline script that does not parse blocks the variant', () => {
  const broken = [
    '<!doctype html><html lang="en"><head>',
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
    '<meta name="description" content="A page whose only defect is a script that cannot parse.">',
    '<title>Broken script</title></head><body><h1>One heading</h1>',
    '<script>function broken( {</script>',
    '</body></html>',
  ].join('');
  const audit = auditVariant(broken, { id: 'broken' });
  assert.equal(audit.gate, 'fail');
  assert.deepEqual(audit.blocking, ['script-parses']);
});

test('structured data and module scripts are not parsed as classic scripts', () => {
  const page = [
    '<!doctype html><html lang="en"><head>',
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
    '<meta name="description" content="A page that ships JSON-LD, which is data and not JavaScript.">',
    '<title>Structured data</title></head><body><h1>One heading</h1>',
    '<script type="application/ld+json">{"@context":"https://schema.org","@type":"WebSite"}</script>',
    '<script type="module">import x from "y"; export default x;</script>',
    '<script>var ok = true;</script>',
    '</body></html>',
  ].join('');
  const audit = auditVariant(page, { id: 'jsonld' });
  const r = audit.results.find((x) => x.id === 'script-parses');
  assert.equal(r.ok, true, 'JSON-LD must not be parsed as JavaScript');
});

test('external and module scripts are not judged by the parse check', () => {
  const page = [
    '<!doctype html><html lang="en"><head>',
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
    '<meta name="description" content="A page that loads both of its scripts from somewhere else.">',
    '<title>External scripts</title></head><body><h1>One heading</h1>',
    '<script type="module">import x from "y"; export default x;</script>',
    '<script src="./app.js"></script>',
    '</body></html>',
  ].join('');
  const audit = auditVariant(page, { id: 'ext' });
  const r = audit.results.find((x) => x.id === 'script-parses');
  assert.equal(r.ok, true);
});
