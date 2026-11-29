// The vendorable set is shared by the vendor CLI and the reference worker, so a
// component that cannot be vendored cannot appear on the reference site either.
// These tests hold that contract to the disk.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { COMPONENTS, COMPONENT_DOCS, DEMOS } from '../src/vendor/components.mjs';

const src = join(dirname(fileURLToPath(import.meta.url)), '..', 'src');

test('every component has files that exist and a documented contract', () => {
  for (const [name, spec] of Object.entries(COMPONENTS)) {
    assert.ok(COMPONENT_DOCS[name], `${name} has no doc entry`);
    assert.ok(spec.files.length >= 1, `${name} lists no files`);
    for (const file of spec.files) {
      assert.ok(existsSync(join(src, file)), `${name}: src/${file} does not exist`);
    }
  }
});

test('docs are one honest sentence, not marketing', () => {
  for (const [name, doc] of Object.entries(COMPONENT_DOCS)) {
    assert.ok(doc.length > 20 && doc.length < 220, `${name} doc is not one sentence`);
    assert.ok(!/\b(seamless|unleash|next-gen|revolutionary)\b/i.test(doc), `${name} doc has a slop word`);
  }
});

test('every component has demos, and each demo is one named state', () => {
  for (const name of Object.keys(COMPONENTS)) {
    const demos = DEMOS[name];
    assert.ok(Array.isArray(demos) && demos.length >= 2, `${name} needs at least two demo states`);
    for (const demo of demos) {
      assert.ok(typeof demo.name === 'string' && demo.name.length > 8, `${name}: demo name missing`);
      // exactly one of props/usage — the renderer treats them differently
      const hasProps = demo.props !== undefined;
      const hasUsage = demo.usage !== undefined;
      assert.ok(hasProps !== hasUsage, `${name}: demo "${demo.name}" must carry exactly one of props or usage`);
    }
  }
});

test('provenance demos pin now, so rendered states cannot drift with the calendar', () => {
  for (const demo of DEMOS['provenance-stamp']) {
    assert.ok(demo.props.now instanceof Date, 'a provenance demo without a pinned now goes stale on the live page');
  }
});

test('material-budget demos carry usage, never a hand-typed result', () => {
  for (const demo of DEMOS['material-budget']) {
    assert.ok(demo.props === undefined, 'the budget result is computed by materialBudget(), not typed');
    assert.ok(Number.isInteger(demo.usage.glass) && demo.usage.glass >= 0, 'glass usage must be a non-negative integer');
    assert.ok(Number.isInteger(demo.usage.metal) && demo.usage.metal >= 0, 'metal usage must be a non-negative integer');
  }
});

test('a component is self-contained: only its own directory is read', () => {
  for (const [name, spec] of Object.entries(COMPONENTS)) {
    const dirs = new Set(spec.files.map((f) => f.split('/')[0]));
    assert.equal(dirs.size, 1, `${name} reaches into more than one directory: ${[...dirs].join(', ')}`);
    // every file must resolve its imports inside the same component set or from node/bare specifiers
    for (const file of spec.files) {
      const source = readFileSync(join(src, file), 'utf8');
      for (const m of source.matchAll(/from\s+'([^']+)'/g)) {
        const spec_ = m[1];
        if (spec_.startsWith('.')) {
          const target = spec_.replace(/^\.\//, '').replace(/\.(ts|tsx)$/, '');
          const base = file.split('/').pop();
          assert.ok(
            spec.files.some((f) => f.endsWith(`${target}.ts`) || f.endsWith(`${target}.tsx`)),
            `${name}: src/${file} imports '${spec_}' which is outside the component`,
          );
        }
      }
    }
  }
});
