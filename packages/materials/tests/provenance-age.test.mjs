import { test } from 'node:test';
import assert from 'node:assert/strict';
import { provenanceAge } from '../src/provenance/age.ts';

const now = new Date('2026-11-28T12:00:00Z');

test('a recent date is fresh and reports its age', () => {
  assert.deepEqual(provenanceAge('2026-11-01', now, 90), { tone: 'fresh', days: 27 });
});

test('a date past the window is stale', () => {
  assert.equal(provenanceAge('2026-09-15', now, 30).tone, 'stale');
  assert.equal(provenanceAge('2026-09-15', now, 90).tone, 'fresh');
  assert.equal(provenanceAge('2026-06-01', now, 90).tone, 'stale');
});

test('a missing date is stale, not fresh', () => {
  assert.deepEqual(provenanceAge('', now), { tone: 'stale', days: null, reason: 'no date' });
  assert.equal(provenanceAge('not-a-date', now).tone, 'stale');
});

test('a future date is stale, because it is wrong rather than new', () => {
  const result = provenanceAge('2027-01-01', now, 90);
  assert.equal(result.tone, 'stale');
  assert.equal(result.reason, 'future date');
});

test('a full timestamp is read as a timestamp', () => {
  assert.equal(provenanceAge('2026-11-28T11:00:00Z', now, 90).days, 0);
});
