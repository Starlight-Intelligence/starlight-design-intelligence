import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slug, compact, parseDesignSystemsYaml, toMarkdown } from '../align/align.mjs';

test('slug lowercases and hyphenates', () => {
  assert.equal(slug('Starlight Intelligence'), 'starlight-intelligence');
  assert.equal(slug('FrankX'), 'frankx');
  assert.equal(slug('  RIAL Energy  '), 'rial-energy');
});

test('compact collapses hyphenation differences between registries', () => {
  assert.equal(compact('vibe-clubs'), compact('vibeclubs'));
  assert.equal(compact('anime-legends'), compact('animelegends'));
  assert.equal(compact('agentic-income'), compact('agenticincome'));
  assert.notEqual(compact('frankx'), compact('arcanea'));
});

test('yaml subset parser reads header, shared lists and items', () => {
  const text = [
    'schema_version: "1.0.0"',
    'updated_on: "2026-08-04"',
    '',
    'shared_kernel:',
    '  id: design_kernel_starlight',
    '  shared_requirements:',
    '    - pinned_design_contract',
    '    - asset_provenance',
    '',
    'items:',
    '  - id: design_frankx',
    '    brand_id: brand_frankx',
    '    pack_id: frankx',
    '    pack_status: available',
    '    surface_modes: [editorial, product, soul]',
    '',
    '  - id: design_missing',
    '    brand_id: brand_missing',
    '    pack_id: null',
    '    pack_status: missing',
  ].join('\n');

  const { doc, errors } = parseDesignSystemsYaml(text);
  assert.deepEqual(errors, []);
  assert.equal(doc.header.schema_version, '1.0.0');
  assert.equal(doc.sharedKernel.id, 'design_kernel_starlight');
  assert.deepEqual(doc.sharedKernel.shared_requirements, ['pinned_design_contract', 'asset_provenance']);
  assert.equal(doc.items.length, 2);
  assert.equal(doc.items[0].pack_id, 'frankx');
  assert.deepEqual(doc.items[0].surface_modes, ['editorial', 'product', 'soul']);
  assert.equal(doc.items[1].pack_id, null);
});

test('yaml parser reports lines it cannot read instead of guessing', () => {
  const { errors } = parseDesignSystemsYaml('items:\n  - id: x\n    weird line with no colon\n');
  assert.equal(errors.length, 1);
});

test('markdown output always states it is an index, not an authority', () => {
  const md = toMarkdown({
    generatedAt: '2026-12-01T00:00:00.000Z',
    summary: {
      brands: 1, withPack: 1, withDesignSystem: 0, packsOnDisk: 1, designSystemRows: 0,
      liveProperties: 1, products: 0, repos: 0, findings: 1,
      bySeverity: { blocker: 1, major: 0, minor: 0 },
    },
    findings: [{ severity: 'blocker', kind: 'k', subject: 's', detail: 'd', fix: 'f' }],
    brands: [],
    stackCounts: {},
  });
  assert.match(md, /This is an index, not an authority/);
  assert.match(md, /Findings, worst first/);
});
