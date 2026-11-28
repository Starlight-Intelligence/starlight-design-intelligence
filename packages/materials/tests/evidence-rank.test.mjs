import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evidenceRank, EVIDENCE_STATES } from '../src/evidence/rank.ts';

test('the four published states rank in their declared order', () => {
  assert.deepEqual(evidenceRank('inferred'), { index: 0, total: 4, known: true });
  assert.deepEqual(evidenceRank('source-backed'), { index: 1, total: 4, known: true });
  assert.deepEqual(evidenceRank('hands-on'), { index: 2, total: 4, known: true });
  assert.deepEqual(evidenceRank('owned-and-tested'), { index: 3, total: 4, known: true });
});

test('states are normalised, so prose and snake case still rank', () => {
  assert.equal(evidenceRank('Source Backed').index, 1);
  assert.equal(evidenceRank('owned_and_tested').index, 3);
  assert.equal(evidenceRank('  HANDS-ON  ').index, 2);
});

test('an unknown or missing state has no rank and draws nothing', () => {
  assert.equal(evidenceRank('rumoured').known, false);
  assert.equal(evidenceRank('').known, false);
  assert.equal(evidenceRank(undefined).known, false);
});

test('the list is the authority on length', () => {
  assert.equal(EVIDENCE_STATES.length, 4);
});
