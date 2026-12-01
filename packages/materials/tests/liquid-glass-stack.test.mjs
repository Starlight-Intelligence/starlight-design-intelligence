import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  glassLeaves,
  MAX_LEAVES,
  overlapPx,
  paddingBottomPx,
  LEAF_PADDING_Y,
} from '../src/glass/liquid-glass-stack.ts';

test('no layers draws nothing', () => {
  assert.deepEqual(glassLeaves(), { leaves: [], hidden: 0 });
  assert.deepEqual(glassLeaves([]), { leaves: [], hidden: 0 });
});

test('three layers draw three leaves, front first, nothing hidden', () => {
  const { leaves, hidden } = glassLeaves([
    { title: 'One', body: 'a' },
    { title: 'Two', body: 'b' },
    { title: 'Three', body: 'c' },
  ]);
  assert.equal(leaves.length, 3);
  assert.equal(hidden, 0);
  // Front leaf: index 0, crispest blur, no offset, most present.
  assert.deepEqual(
    leaves.map((l) => l.index),
    [0, 1, 2],
  );
  assert.equal(leaves[0].blurPx, 24);
  assert.equal(leaves[0].offsetPx, 0);
  assert.equal(leaves[0].insetPx, 0);
  // Depth frosts, recedes and narrows monotonically.
  for (let i = 1; i < leaves.length; i += 1) {
    assert.ok(leaves[i].blurPx > leaves[i - 1].blurPx, 'blur grows with depth');
    assert.ok(leaves[i].offsetPx > leaves[i - 1].offsetPx, 'offset grows with depth');
    assert.ok(leaves[i].insetPx > leaves[i - 1].insetPx, 'inset grows with depth');
    assert.ok(leaves[i].opacity < leaves[i - 1].opacity, 'opacity fades with depth');
  }
});

test('more layers than the maximum are counted, never dropped silently', () => {
  const six = Array.from({ length: 6 }, (_, i) => ({ title: `T${i}` }));
  const { leaves, hidden } = glassLeaves(six);
  assert.equal(leaves.length, MAX_LEAVES);
  assert.equal(hidden, 2);
  assert.equal(MAX_LEAVES, 4);
});

test('the honest maximum draws everything and hides nothing', () => {
  const four = Array.from({ length: MAX_LEAVES }, (_, i) => ({ title: `T${i}` }));
  const { leaves, hidden } = glassLeaves(four);
  assert.equal(leaves.length, 4);
  assert.equal(hidden, 0);
});

test('the overlap a panel applies never reaches the content beneath it', () => {
  const { leaves } = glassLeaves(
    Array.from({ length: MAX_LEAVES }, (_, i) => ({ title: `T${i}`, body: `body ${i}` })),
  );
  for (const leaf of leaves) {
    // The panel in front pulls up by overlapPx(leaf); the leaf's own bottom
    // padding has to absorb all of it, or body text is covered.
    assert.ok(
      paddingBottomPx(leaf) >= overlapPx(leaf),
      `leaf ${leaf.index}: bottom padding ${paddingBottomPx(leaf)} < overlap ${overlapPx(leaf)}`,
    );
    assert.ok(paddingBottomPx(leaf) > overlapPx(leaf), 'a lip of padding stays visible');
  }
  // The deepest leaf of the three-layer demo: overlap 44px, padding 58px.
  const three = glassLeaves([
    { title: 'One', body: 'a' },
    { title: 'Two', body: 'b' },
    { title: 'Three', body: 'c' },
  ]).leaves;
  assert.equal(overlapPx(three[2]), 44);
  assert.equal(paddingBottomPx(three[2]), 58);
  assert.equal(paddingBottomPx(three[0]), LEAF_PADDING_Y + 16);
});
