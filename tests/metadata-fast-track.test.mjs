import test from "node:test";
import assert from "node:assert/strict";
import {
  ALLOWED_METADATA_KEYS,
  FAST_TRACK_MANIFEST_PATH,
  FAST_TRACK_MANIFEST_SCHEMA,
  LIMITS,
  evaluateMetadataFastTrack,
  eventFromPayload,
  extractMetadata,
  parseFastTrackManifest
} from "../scripts/classify-metadata-fast-track.mjs";

const BASE_SHA = "a".repeat(40);
const HEAD_SHA = "b".repeat(40);
const REPO = "example/site";
const PATH = "app/page.tsx";
const PREFIX = "import type { Metadata } from 'next'\nimport Link from 'next/link'\n\n";
const SUFFIX = "\n\nexport default function Page() {\n  return <main>Hello</main>\n}\n";
const BASE_META = `{
  title: 'Evidence-backed offers',
  description: 'A short description.',
  alternates: { canonical: '/' },
  openGraph: { url: '/' },
}`;
const HEAD_META = `{
  title: 'Evidence-backed offers',
  description: 'A short description.',
  alternates: { canonical: '/' },
  verification: {
    other: {
      'business-profile-verification': 'token',
    },
  },
  openGraph: { url: '/' },
}`;
const MANIFEST = JSON.stringify({
  schema_version: FAST_TRACK_MANIFEST_SCHEMA,
  paths: ["app/page.tsx", "app/layout.tsx"]
});

const source = (meta, prefix = PREFIX, suffix = SUFFIX) =>
  `${prefix}export const metadata: Metadata = ${meta}${suffix}`;

function pr(files, labels = []) {
  return {
    number: 238,
    state: "open",
    head: { sha: HEAD_SHA },
    base: { sha: BASE_SHA, ref: "main", repo: { full_name: REPO, private: false, default_branch: "main" } },
    changed_files: files.length,
    labels
  };
}

function fileEntry(overrides = {}) {
  return { status: "modified", filename: PATH, additions: 5, deletions: 0, ...overrides };
}

function run({
  baseMeta = BASE_META,
  headMeta = HEAD_META,
  prefix = PREFIX,
  headPrefix = prefix,
  suffix = SUFFIX,
  headSuffix = suffix,
  files = [fileEntry()],
  labels = [],
  manifest = MANIFEST,
  contents = { [PATH]: { base: source(baseMeta, prefix, suffix), head: source(headMeta, headPrefix, headSuffix) } },
  before = pr(files, labels),
  after = pr(files, labels)
} = {}) {
  const event = {
    number: after.number,
    head: { sha: after.head.sha },
    base: { sha: after.base.sha, ref: after.base.ref, repo: { full_name: after.base.repo.full_name } }
  };
  return evaluateMetadataFastTrack({
    event, before, after, pages: [files], baseManifestText: manifest, contents
  });
}

test("PR 238 style verification tag addition is fast-tracked", () => {
  const result = run();
  assert.equal(result.fastTrack, true);
  assert.deepEqual(result.files, [{ path: PATH, keys: ["verification"] }]);
});

test("allowed nonvisual metadata keys can change", () => {
  for (const [name, value] of [
    ["title", "'New title'"],
    ["description", "'New description'"],
    ["keywords", "['ai', 'agents']"],
    ["robots", "{ index: true, follow: false }"],
    ["alternates", "{ canonical: '/new' }"],
    ["authors", "[{ name: 'Frank' }]"],
    ["creator", "'Frank'"],
    ["publisher", "'Starlight'"],
    ["category", "'technology'"],
    ["applicationName", "'Site'"],
    ["referrer", "'origin'"],
    ["formatDetection", "{ email: false }"],
    ["verification", "{ other: { x: 'y' } }"]
  ]) {
    assert.ok(ALLOWED_METADATA_KEYS.includes(name));
    const baseMeta = `{ ${name}: 'old' }`;
    const headMeta = `{ ${name}: ${value} }`;
    const result = run({ baseMeta, headMeta });
    assert.equal(result.fastTrack, true, name);
    assert.deepEqual(result.files[0].keys, [name], name);
  }
});

test("visual or disallowed metadata keys force full review", () => {
  for (const key of ["openGraph", "twitter", "icons", "themeColor", "viewport", "metadataBase", "manifest", "appleWebApp", "other"]) {
    const result = run({
      baseMeta: "{ title: 'Same' }",
      headMeta: `{ title: 'Same', ${key}: { url: '/x' } }`
    });
    assert.equal(result.fastTrack, false, key);
  }
  const mixed = run({
    baseMeta: "{ title: 'Same' }",
    headMeta: "{ title: 'Changed', openGraph: { title: 'Share' } }"
  });
  assert.equal(mixed.fastTrack, false);
});

test("bytes outside the metadata literal must be byte-identical", () => {
  assert.equal(run({ headPrefix: PREFIX.replace("Link", "Image") }).fastTrack, false);
  assert.equal(run({ headSuffix: SUFFIX.replace("Hello", "Hi") }).fastTrack, false);
  assert.equal(run({ headSuffix: `${SUFFIX}\nconst x = 1;\n` }).fastTrack, false);
  assert.equal(run({
    prefix: PREFIX,
    headPrefix: PREFIX,
    baseMeta: BASE_META,
    headMeta: HEAD_META
  }).fastTrack, true);
});

test("metadata declaration header, type annotation and trailing modifiers must match", () => {
  const base = `${PREFIX}export const metadata: Metadata = ${BASE_META}${SUFFIX}`;
  const head = `${PREFIX}export const metadata = ${HEAD_META}${SUFFIX}`;
  const result = run({ contents: { [PATH]: { base, head } } });
  assert.equal(result.fastTrack, false);
  const trailingBase = `${PREFIX}export const metadata: Metadata = ${BASE_META};\n${SUFFIX}`;
  const trailingHead = `${PREFIX}export const metadata: Metadata = ${HEAD_META} as const;\n${SUFFIX}`;
  assert.equal(run({ contents: { [PATH]: { base: trailingBase, head: trailingHead } } }).fastTrack, false);
});

test("metadata object must be a static literal and fully parse", () => {
  const invalid = [
    "{ title: process.env.TITLE }",
    "{ title: getTitle() }",
    "{ ...shared, title: 'x' }",
    "{ title: `template ${value}` }",
    "{ [key]: 'x' }",
    "{ title: 'x', description: }",
    "{ title: 'unterminated }"
  ];
  for (const meta of invalid) {
    const result = run({ baseMeta: "{ title: 'Base' }", headMeta: meta });
    assert.equal(result.fastTrack, false, meta);
  }
  assert.equal(run({ baseMeta: "{ title: getName() }", headMeta: "{ title: 'x' }" }).fastTrack, false);
  assert.equal(extractMetadata(source("{ title: 'x', }")).value.title, "x");
  assert.equal(extractMetadata(source("{ 'quoted-key': \"value\\u0021\" }")).value["quoted-key"], "value!");
});

test("metadata export discovery rejects missing and duplicate declarations", () => {
  const missing = `${PREFIX}export const layout = { title: 'x' };${SUFFIX}`;
  const duplicate = `${PREFIX}export const metadata: Metadata = { title: 'a' };\nexport const metadata: Metadata = { title: 'b' };${SUFFIX}`;
  for (const head of [missing, duplicate]) {
    const result = run({ contents: { [PATH]: { base: source(BASE_META), head } } });
    assert.equal(result.fastTrack, false);
  }
  const commented = `${PREFIX}// export const metadata = { title: 'fake' };\nexport const metadata: Metadata = ${BASE_META}${SUFFIX}`;
  const commentedHead = commented.replace("Evidence-backed offers", "Updated offer title");
  assert.equal(run({ contents: { [PATH]: { base: commented, head: commentedHead } } }).fastTrack, true);
  const nonObject = run({ contents: { [PATH]: { base: source("['a']"), head: source("['b']") } } });
  assert.equal(nonObject.fastTrack, false);
});

test("dangerous and duplicate keys are rejected", () => {
  for (const meta of [
    "{ title: 'x', constructor: 'y' }",
    "{ title: 'x', prototype: {} }",
    "{ title: 'x', title: 'y' }"
  ]) {
    assert.equal(run({ baseMeta: "{ title: 'x' }", headMeta: meta }).fastTrack, false, meta);
  }
  assert.equal(run({
    baseMeta: "{ title: 'x' }",
    headMeta: "{ title: 'x', '__proto__': { polluted: true } }"
  }).fastTrack, false);
});

test("manifest must be exact, literal and on the base branch", () => {
  assert.equal(parseFastTrackManifest(MANIFEST)?.has(PATH), true);
  const manifestShapes = [
    "",
    "{}",
    JSON.stringify({ schema_version: FAST_TRACK_MANIFEST_SCHEMA }),
    JSON.stringify({ schema_version: FAST_TRACK_MANIFEST_SCHEMA, paths: [] }),
    JSON.stringify({ schema_version: "v2", paths: [PATH] }),
    JSON.stringify({ schema_version: FAST_TRACK_MANIFEST_SCHEMA, paths: [PATH], extra: true }),
    JSON.stringify({ schema_version: FAST_TRACK_MANIFEST_SCHEMA, paths: ["app/"] }),
    JSON.stringify({ schema_version: FAST_TRACK_MANIFEST_SCHEMA, paths: ["**/page.tsx"] }),
    JSON.stringify({ schema_version: FAST_TRACK_MANIFEST_SCHEMA, paths: ["../app/page.tsx"] }),
    JSON.stringify({ schema_version: FAST_TRACK_MANIFEST_SCHEMA, paths: ["README.md"] }),
    JSON.stringify({ schema_version: FAST_TRACK_MANIFEST_SCHEMA, paths: ["app/types.d.ts"] }),
    JSON.stringify({ schema_version: FAST_TRACK_MANIFEST_SCHEMA, paths: [PATH, PATH] })
  ];
  for (const manifest of manifestShapes) {
    assert.equal(parseFastTrackManifest(manifest), null, manifest);
    assert.equal(run({ manifest }).fastTrack, false, manifest);
  }
  const tamperedManifest = JSON.stringify({ schema_version: FAST_TRACK_MANIFEST_SCHEMA, paths: [FAST_TRACK_MANIFEST_PATH] });
  assert.equal(run({ manifest: tamperedManifest }).fastTrack, false);
});

test("complete inventory limits and in-place modifications only", () => {
  assert.equal(run({ files: [fileEntry()] }).fastTrack, true);
  const nonManifest = [fileEntry(), fileEntry({ filename: "components/Card.tsx" })];
  assert.equal(run({ files: nonManifest, contents: {
    [PATH]: { base: source(BASE_META), head: source(HEAD_META) },
    "components/Card.tsx": { base: "export const Card = 1;", head: "export const Card = 2;" }
  } }).fastTrack, false);
  assert.equal(run({ files: [fileEntry({ status: "added" })] }).fastTrack, false);
  assert.equal(run({ files: [fileEntry({ status: "removed" })] }).fastTrack, false);
  assert.equal(run({ files: [fileEntry({ status: "renamed", previous_filename: "app/old.tsx" })] }).fastTrack, false);
  assert.equal(run({ files: [fileEntry(), fileEntry({ filename: "app/layout.tsx" })], contents: {
    [PATH]: { base: source(BASE_META), head: source(HEAD_META) },
    "app/layout.tsx": { base: source(BASE_META), head: source(HEAD_META) }
  } }).fastTrack, true);
  assert.equal(run({ files: [fileEntry({ additions: LIMITS.maxChangedLines + 1 })] }).fastTrack, false);
  const huge = "x".repeat(LIMITS.maxFileBytes + 1);
  assert.equal(run({ contents: { [PATH]: { base: `${source(BASE_META)}${huge}`, head: source(HEAD_META) } } }).fastTrack, false);
  const tooMany = Array.from({ length: LIMITS.maxFiles + 1 }, (_, i) => fileEntry({ filename: `app/page${i}.tsx` }));
  assert.equal(run({ files: tooMany }).fastTrack, false);
});

test("missing, duplicated or mismatched inventory is rejected", () => {
  const files = [fileEntry(), fileEntry({ filename: "app/layout.tsx" })];
  const contents = {
    [PATH]: { base: source(BASE_META), head: source(HEAD_META) },
    "app/layout.tsx": { base: source(BASE_META), head: source(HEAD_META) }
  };
  const before = pr(files);
  const after = pr(files);
  const event = { number: 238, head: { sha: HEAD_SHA }, base: { sha: BASE_SHA, ref: "main", repo: { full_name: REPO } } };
  // Only one of two files supplied.
  assert.equal(evaluateMetadataFastTrack({
    event, before, after, pages: [[files[0]]], baseManifestText: MANIFEST, contents
  }).fastTrack, false);
  // Duplicate entries.
  assert.equal(evaluateMetadataFastTrack({
    event, before, after, pages: [[files[0], files[0]]], baseManifestText: MANIFEST, contents
  }).fastTrack, false);
  // Missing contents.
  assert.equal(evaluateMetadataFastTrack({
    event, before, after, pages: [files], baseManifestText: MANIFEST, contents: {}
  }).fastTrack, false);
});

test("opt-in label, changed revision and mismatched event or base deny fast track", () => {
  assert.equal(run({ labels: [{ name: "frontier-review" }] }).fastTrack, false);
  const after = pr([fileEntry()]);
  const event = { number: 238, head: { sha: HEAD_SHA }, base: { sha: BASE_SHA, ref: "main", repo: { full_name: REPO } } };
  const contents = { [PATH]: { base: source(BASE_META), head: source(HEAD_META) } };
  const baseInput = { event, before: after, after, pages: [[fileEntry()]], baseManifestText: MANIFEST, contents };
  assert.equal(evaluateMetadataFastTrack(baseInput).fastTrack, true);
  assert.equal(evaluateMetadataFastTrack({ ...baseInput, event: { ...event, head: { sha: "c".repeat(40) } } }).fastTrack, false);
  assert.equal(evaluateMetadataFastTrack({ ...baseInput, event: { ...event, number: 239 } }).fastTrack, false);
  assert.equal(evaluateMetadataFastTrack({ ...baseInput, event: { ...event, base: { ...event.base, ref: "preview" } } }).fastTrack, false);
  assert.equal(evaluateMetadataFastTrack({ ...baseInput, after: { ...after, state: "closed" } }).fastTrack, false);
  assert.equal(evaluateMetadataFastTrack({ ...baseInput, before: { ...after, changed_files: 2 } }).fastTrack, false);
});

test("formatting-only changes inside metadata remain nonvisual", () => {
  const baseMeta = "{ title: 'Same', description: 'Same' }";
  const headMeta = "{\n  title: 'Same',\n  description: \"Same\", // comment\n}";
  const result = run({ baseMeta, headMeta });
  assert.equal(result.fastTrack, true);
  assert.deepEqual(result.files[0].keys, []);
});

test("regular expression literals cannot impersonate or hide the metadata export", () => {
  const regexPath = "app/page.js";
  const regexManifest = JSON.stringify({
    schema_version: FAST_TRACK_MANIFEST_SCHEMA,
    paths: [regexPath]
  });
  const base = `const validator = /export const metadata = { title: 'old' } {/;\nexport const metadata = { title: 'Real metadata' };\nexport default function Page() { return validator.source; }\n`;
  const head = base.replace("'old'", "'new'");
  const files = [fileEntry({ filename: regexPath, additions: 1, deletions: 1 })];
  const result = run({
    files,
    manifest: regexManifest,
    contents: { [regexPath]: { base, head } }
  });
  assert.equal(result.fastTrack, false);
  assert.equal(extractMetadata(base).value.title, "Real metadata");
});

test("regular expressions inside template expressions stay balanced", () => {
  const base = "export const metadata = { title: 'x' };\nconst s = `value ${/}/.test(x) ? 'a' : 'b'}`;\n";
  const head = "export const metadata = { title: 'y' };\nconst s = `value ${/}/.test(x) ? 'a' : 'b'}`;\n";
  assert.equal(extractMetadata(base).value.title, "x");
  assert.equal(run({
    contents: { [PATH]: { base, head } }
  }).fastTrack, true);
});

test("webhook payloads resolve the pull_request envelope", () => {
  const flat = pr([fileEntry()]);
  assert.equal(eventFromPayload({ action: "synchronize", pull_request: flat }), flat);
  assert.equal(eventFromPayload({ action: "synchronize" }), null);
  assert.equal(eventFromPayload(null), null);
  const event = {
    number: 238,
    head: { sha: HEAD_SHA },
    base: { sha: BASE_SHA, ref: "main", repo: { full_name: REPO } }
  };
  const contents = { [PATH]: { base: source(BASE_META), head: source(HEAD_META) } };
  const result = evaluateMetadataFastTrack({
    event: eventFromPayload({ action: "submitted", pull_request: flat }),
    before: flat,
    after: flat,
    pages: [[fileEntry()]],
    baseManifestText: MANIFEST,
    contents
  });
  assert.equal(result.fastTrack, true);
  assert.equal(evaluateMetadataFastTrack({
    event: eventFromPayload({ action: "submitted", pull_request: { ...flat, number: 999 } }),
    before: flat,
    after: flat,
    pages: [[fileEntry()]],
    baseManifestText: MANIFEST,
    contents
  }).fastTrack, false);
});

test("line budget accumulates across the complete inventory", () => {
  const files = [
    fileEntry({ filename: "app/page.tsx", additions: 60, deletions: 60 }),
    fileEntry({ filename: "app/layout.tsx", additions: 1, deletions: 0 })
  ];
  const result = run({
    files,
    contents: {
      "app/page.tsx": { base: source(BASE_META), head: source(HEAD_META) },
      "app/layout.tsx": { base: source(BASE_META), head: source(HEAD_META) }
    }
  });
  assert.equal(result.fastTrack, false);
  const within = run({
    files: [
      fileEntry({ filename: "app/page.tsx", additions: 50, deletions: 50 }),
      fileEntry({ filename: "app/layout.tsx", additions: 10, deletions: 10 })
    ],
    contents: {
      "app/page.tsx": { base: source(BASE_META), head: source(HEAD_META) },
      "app/layout.tsx": { base: source(BASE_META), head: source(HEAD_META) }
    }
  });
  assert.equal(within.fastTrack, true);
});

test("file size budget counts UTF-8 bytes rather than code units", () => {
  const prefix = `// ${"😀".repeat(70000)}\n`;
  const base = `${prefix}export const metadata = { title: 'old' };`;
  const head = `${prefix}export const metadata = { title: 'new' };`;
  assert.ok(base.length <= LIMITS.maxFileBytes);
  assert.ok(Buffer.byteLength(base, "utf8") > LIMITS.maxFileBytes);
  const result = run({ contents: { [PATH]: { base, head } } });
  assert.equal(result.fastTrack, false);
});

test("content-identical modifications are not fast-tracked", () => {
  const same = source(BASE_META);
  const result = run({
    files: [fileEntry({ additions: 0, deletions: 0 })],
    contents: { [PATH]: { base: same, head: same } }
  });
  assert.equal(result.fastTrack, false);
});

test("Unicode line separators terminate comments instead of hiding executable code", () => {
  for (const separator of ["\u2028", "\u2029"]) {
    const base = `export const metadata = { title: 'old' // c${separator}\n};\n`;
    const head = `export const metadata = { title: 'new' // c${separator}, description: globalThis.__metadataFastTrackPwned = true\n};\n`;
    assert.equal(extractMetadata(base).value.title, "old");
    const result = run({ contents: { [PATH]: { base, head } } });
    assert.equal(result.fastTrack, false);
    assert.throws(() => extractMetadata(head));
  }
});

test("Unicode line separators inside template expression comments stay balanced", () => {
  for (const separator of ["\u2028", "\u2029"]) {
    const sourceText = `export const metadata = { title: 'value' };\nconst s = \`\${1 // c${separator}\n + 2}\`;\n`;
    assert.equal(extractMetadata(sourceText).value.title, "value");
    const headText = `export const metadata = { title: 'other' };\nconst s = \`\${1 // c${separator}\n + 2}\`;\n`;
    assert.equal(run({
      contents: { [PATH]: { base: sourceText, head: headText } }
    }).fastTrack, true);
    const changedTemplate = `export const metadata = { title: 'other' };\nconst s = \`\${1 // c${separator}\n + 3}\`;\n`;
    assert.equal(run({
      contents: { [PATH]: { base: sourceText, head: changedTemplate } }
    }).fastTrack, false);
  }
});
