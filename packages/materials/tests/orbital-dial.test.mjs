import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dialPoints } from '../src/glass/orbital-dial.ts';

test('twelve marks land on a 400-unit ring and exactly one is active', () => {
  const points = dialPoints({ marks: 12, active: 11 });
  assert.equal(points.length, 12);
  assert.equal(points.filter((p) => p.active).length, 1);
  assert.equal(points[11].active, true);
});

test('the first mark sits at twelve o clock', () => {
  const [first] = dialPoints({ marks: 12 });
  assert.equal(first.x, 200);
  assert.equal(first.y, 50);
});

test('marks are evenly spaced around the centre', () => {
  const points = dialPoints({ marks: 4 });
  assert.deepEqual(
    points.map((p) => [p.x, p.y]),
    [
      [200, 50],
      [350, 200],
      [200, 350],
      [50, 200],
    ],
  );
});

test('an out-of-range active index marks nothing', () => {
  assert.equal(dialPoints({ marks: 5, active: 9 }).some((p) => p.active), false);
  assert.equal(dialPoints({ marks: 5, active: -1 }).some((p) => p.active), false);
});

test('a record with no marks has no dial', () => {
  assert.deepEqual(dialPoints({ marks: 0 }), []);
  assert.deepEqual(dialPoints({ marks: -3 }), []);
});

test('a count above the cap renders nothing rather than millions of circles', () => {
  assert.deepEqual(dialPoints({ marks: 1e7 }), []);
  assert.equal(dialPoints({ marks: 360 }).length, 360);
});

test('a custom radius moves the ring, not the count', () => {
  const points = dialPoints({ marks: 12, active: 3, radius: 186 });
  assert.equal(points.length, 12);
  assert.equal(points[3].active, true);
  assert.ok(Math.abs(points[0].y - (200 - 186)) < 0.01);
});
