import { test } from 'node:test';
import assert from 'node:assert/strict';
import { materialBudget, COCKPIT_LIMITS } from '../src/budget/material-budget.ts';

test('the cockpit spends exactly its allowance', () => {
  const result = materialBudget({ glass: 3, metal: 1 });
  assert.equal(result.ok, true);
  assert.deepEqual(result.violations, []);
});

test('a fourth glass surface is a violation with the count', () => {
  const result = materialBudget({ glass: 4, metal: 1 });
  assert.equal(result.ok, false);
  assert.deepEqual(result.violations, ['glass 4 > 3']);
  assert.equal(result.glass.over, 1);
});

test('a second metal accent is a violation', () => {
  assert.deepEqual(materialBudget({ glass: 1, metal: 2 }).violations, ['metal 2 > 1']);
});

test('a surface may set its own limits', () => {
  assert.equal(materialBudget({ glass: 6, metal: 2 }, { glass: 6, metal: 2 }).ok, true);
});

test('negative and fractional counts are not trusted', () => {
  const result = materialBudget({ glass: -2.4, metal: 0.5 });
  assert.equal(result.glass.used, 0);
  assert.equal(result.metal.used, 0);
  assert.equal(result.ok, true);
});

test('the default limits are the cockpit example', () => {
  assert.deepEqual(COCKPIT_LIMITS, { glass: 3, metal: 1 });
});
