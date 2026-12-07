import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildEntry,
  checksum,
  readStamp,
  rewriteImports,
  stampFile,
  stripHeader,
  verifyManifest,
} from '../src/vendor/core.ts';

const BODY = "export function add(a: number, b: number): number {\n  return a + b;\n}\n";

function stamped(commit) {
  return stampFile(BODY, { component: 'x', commit, sourcePath: 'src/x/add.ts' });
}

test('stamping preserves the body byte for byte and replaces an older header', () => {
  const first = stamped('1111111111111111111111111111111111111111');
  const second = stampFile(first, { component: 'x', commit: '2222222222222222222222222222222222222222', sourcePath: 'src/x/add.ts' });
  assert.equal(stripHeader(first), stripHeader(second));
  assert.equal(stripHeader(second), BODY);
  assert.equal(readStamp(second)?.commit, '2222222222222222222222222222222222222222');
});

test('the checksum describes the body, not the provenance', () => {
  assert.equal(checksum(stamped('1111111111111111111111111111111111111111')), checksum(stamped('2222222222222222222222222222222222222222')));
  assert.notEqual(checksum(stamped('1111111111111111111111111111111111111111')), checksum(BODY.replace('a + b', 'a - b')));
});

test('verify passes an untouched vendored file and fails an edited one', () => {
  const files = { 'components/x/add.ts': stamped('abcabcabcabcabcabcabcabcabcabcabcabcabca') };
  const manifest = {
    package: 'test',
    components: { x: buildEntry('abcabcabcabcabcabcabcabcabcabcabcabcabca', files) },
  };
  assert.equal(verifyManifest(manifest, files, 'components').ok, true);

  const edited = { 'components/x/add.ts': files['components/x/add.ts'].replace('a + b', 'a - b') };
  const failed = verifyManifest(manifest, edited, 'components');
  assert.equal(failed.ok, false);
  assert.match(failed.errors[0], /does not match its manifest checksum/);
});

test('verify fails a missing file and a header that disagrees with the manifest', () => {
  const files = { 'components/x/add.ts': stamped('9999999999999999999999999999999999999999') };
  const manifest = {
    package: 'test',
    components: { x: buildEntry('1231231231231231231231231231231231231231', files) },
  };
  const result = verifyManifest(manifest, files, 'components');
  assert.equal(result.ok, false);
  assert.match(result.errors.join('; '), /header says commit/);

  const missing = verifyManifest(manifest, {}, 'components');
  assert.match(missing.errors[0], /missing/);
});

test('an unmanifested vendored copy is an error', () => {
  const stray = { 'components/starlight-materials/x/stray.ts': stamped('abc') };
  const manifest = { package: 'test', components: {} };
  const result = verifyManifest(manifest, stray, 'components/starlight-materials');
  assert.match(result.errors.join('; '), /unmanifested vendored file/);
});

test('import rewriting drops extensions exactly once and never twice', () => {
  const once = rewriteImports("import { a } from './x.ts';\nexport { b } from './y.tsx';\n");
  assert.equal(once, "import { a } from './x';\nexport { b } from './y';\n");
  assert.equal(rewriteImports(once), once);
});

test('stripHeader also clears hand-written predecessor headers', () => {
  const handWritten = "/**\n * Vendored from @starlight/materials at merge commit 05e3627,\n * packages/materials/src/provenance/ProvenanceStamp.tsx. Do not edit here.\n */\n" + BODY;
  assert.equal(stripHeader(handWritten), BODY);
});
