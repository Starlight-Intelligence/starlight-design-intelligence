import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { auditVariant } from '../lib/checks.mjs';
import { applyUnknown, toMarkdown } from '../surface/audit.mjs';
import { FACTORY_ROOT } from '../lib/job.mjs';

const fixture = (name) => readFile(join(FACTORY_ROOT, 'fixtures', 'gate-demo', 'variants', name), 'utf8');

test('CSS-dependent checks become unknown instead of passed or failed', async () => {
  const raw = auditVariant(await fixture('b.html'), { id: 'b' });
  const surface = applyUnknown(raw);

  for (const id of ['no-100vh', 'reduced-motion', 'font-identity', 'self-contained']) {
    const r = surface.results.find((x) => x.id === id);
    assert.equal(r.unknown, true, `${id} should be unknown on a live surface`);
    assert.equal(r.ok, null, `${id} should carry no verdict`);
  }
  assert.equal(surface.total, raw.total - surface.unknown.length);
  assert.ok(surface.score > 0);
});

test('a markup-only failure still fails the gate', async () => {
  const surface = applyUnknown(auditVariant(await fixture('b.html'), { id: 'b' }));
  // b.html has no viewport-fit and locks zoom; both are readable from markup.
  assert.equal(surface.gate, 'fail');
  assert.ok(surface.blocking.includes('viewport-cover'));
  assert.ok(surface.blocking.includes('no-zoom-lock'));
  assert.ok(!surface.blocking.includes('no-100vh'), 'the 100vh failure is CSS-only and must not be claimed');
});

test('a compliant fixture passes once CSS checks are set aside', async () => {
  const surface = applyUnknown(auditVariant(await fixture('a.html'), { id: 'a' }));
  assert.equal(surface.gate, 'pass');
  assert.deepEqual(surface.blocking, []);
});

test('surface markdown states its limits', () => {
  const md = toMarkdown({
    generatedAt: '2026-12-01T00:00:00.000Z',
    source: 'graph/properties.graph.json',
    summary: { targets: 1, reachable: 1, unreachable: 0, gateFail: 1, clean: 0, tier1Failing: 1, tier1Total: 1 },
    limits: ['only served HTML is read'],
    commonFailures: [{ id: 'viewport-cover', count: 1 }],
    results: [{
      tier: 'tier-1', domain: 'x.ai', httpStatus: 200, ms: 10, gate: 'fail',
      score: 0.8, blocking: ['viewport-cover'],
    }],
  });
  assert.match(md, /only served HTML is read/);
  assert.match(md, /viewport-cover/);
});
