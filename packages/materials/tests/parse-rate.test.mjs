import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseRate } from '../src/metrics/parse-rate.ts';

test('a single plain percentage is settled', () => {
  assert.deepEqual(parseRate('60% lifetime recurring'), { kind: 'percent', value: 60 });
  assert.deepEqual(parseRate('22% of first 12 months (11% on Business)').kind, 'unsettled');
  assert.deepEqual(parseRate('35% of first 3 months'), { kind: 'percent', value: 35 });
});

test('a duration cap is not a rate cap', () => {
  assert.deepEqual(parseRate('20% of every payment for up to 12 months'), { kind: 'percent', value: 20 });
  assert.deepEqual(parseRate('25% for up to 12 months'), { kind: 'percent', value: 25 });
});

test('a rate cap, a range and tiers stay unsettled', () => {
  assert.equal(parseRate('up to 25% (rate rises with qualifying revenue)').kind, 'unsettled');
  assert.equal(parseRate('20 to 30% of qualifying subscriptions').kind, 'unsettled');
  assert.equal(parseRate('20% of the first year, 5% after').kind, 'unsettled');
});

test('seller-set and platform-default rates are not this product commission', () => {
  assert.equal(parseRate("Seller-set per product (Whop's default global rate is 30%)").kind, 'unsettled');
  assert.equal(parseRate('Rate not published officially').kind, 'unsettled');
});

test('a flat fee reads as flat, not as a percentage', () => {
  assert.deepEqual(parseRate('$25 flat per new subscription'), { kind: 'flat' });
  assert.equal(parseRate('').kind, 'unsettled');
});

test('a decimal percentage keeps its value', () => {
  assert.deepEqual(parseRate('12.5% recurring'), { kind: 'percent', value: 12.5 });
});
