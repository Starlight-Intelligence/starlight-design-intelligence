// The vendor layer: how a repo consumes @starlight/materials before the package
// is published to npm.
//
// Six repos currently carry hand-copied files with hand-typed commit hashes and
// no drift check. Every one of those hashes was typed by an agent, and one wrong
// character makes the provenance a lie. This module makes vendoring mechanical:
//
//   stamp    — every vendored file gets a header naming the component, the
//              package commit and the source path, plus the one rule (do not
//              edit here; re-vendor);
//   checksum — sha256 of the file with any vendor header stripped, so re-vendor
//              at a newer commit only changes the checksum when the code itself
//              changed;
//   verify   — recomputes the checksum and checks the header's commit against
//              the manifest, so both silent code drift and provenance drift
//              fail loudly.
//
// Pure by design: no fs, no network. The CLI and the CI check are thin wrappers
// over these functions, and the tests cover the rules without touching a disk.

import { createHash } from 'node:crypto';

export const VENDOR_MARKER = '@starlight/materials vendored:';

export interface StampInfo {
  component: string;
  commit: string;
  sourcePath: string;
}

/** The header this layer writes at the top of a vendored file. */
export function stampHeader(info: StampInfo): string {
  return [
    `// ${VENDOR_MARKER} component=${info.component} commit=${info.commit} file=${info.sourcePath}`,
    '// Vendored, not imported: the package is not on npm yet. Do not edit here;',
    '// fix the package, then re-vendor. Run: node bin/vendor.mjs check --at .',
  ].join('\n');
}

/**
 * Strip any vendor header (ours, a JSDoc predecessor, or hand-written prose) and
 * any leading blank lines, so checksums describe the code alone. A predecessor
 * block is recognised by containing the package name; anything else is kept.
 */
export function stripHeader(content: string): string {
  // JSDoc-style predecessor headers: /** ... Vendored from @starlight/materials ... */
  const withoutBlock = content.replace(/^\/\*\*[\s\S]*?@starlight\/materials[\s\S]*?\*\/\n?/, '');
  const lines = withoutBlock.split('\n');
  const out: string[] = [];
  let seenCode = false;
  for (const line of lines) {
    if (!seenCode) {
      const isHeader =
        line.trim() === '' ||
        line.startsWith(`// ${VENDOR_MARKER}`) ||
        line.startsWith('// Vendored from @starlight/materials') ||
        line.startsWith('// Vendored, not imported') ||
        line.startsWith('// fix the package') ||
        line.startsWith('// Do not edit here');
      if (isHeader) continue;
    }
    seenCode = true;
    out.push(line);
  }
  return out.join('\n');
}

/** (Re)stamp a file: replace any existing vendor header, keep the body byte-for-byte. */
export function stampFile(content: string, info: StampInfo): string {
  const body = stripHeader(content);
  const stamped = `${stampHeader(info)}\n${body.startsWith('\n') ? body.slice(1) : body}`;
  return stamped;
}

/** The commit recorded in a file's vendor header, if the header is ours. */
export function readStamp(content: string): StampInfo | null {
  const m = content.match(
    new RegExp(
      `^// ${VENDOR_MARKER.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} component=([^ ]+) commit=([0-9a-f]+) file=(.+)$`,
      'm',
    ),
  );
  if (!m) return null;
  return { component: m[1], commit: m[2], sourcePath: m[3] };
}

export function checksum(content: string): string {
  return createHash('sha256').update(stripHeader(content), 'utf8').digest('hex');
}

/**
 * Consumers' tsconfigs differ from the package's: most do not set
 * allowImportingTsExtensions, so relative imports must lose the extension. The
 * rewrite is deterministic and covered by a test.
 */
export function rewriteImports(content: string): string {
  return content.replace(/(from\s+')([^']+)\.(ts|tsx)(')/g, '$1$2$4');
}

export interface ManifestEntry {
  commit: string;
  files: Record<string, string>; // repo-relative path -> checksum of body
}

export interface Manifest {
  package: string;
  components: Record<string, ManifestEntry>;
}

export interface VerifyResult {
  ok: boolean;
  errors: string[];
}

/**
 * The whole CI check in one function. `files` maps repo-relative path to the
 * file's current content. Verifies three things, in order of severity:
 *
 * 1. every file the manifest names still exists and its body checksum matches —
 *    a mismatch means someone edited a vendored file, which this layer forbids;
 * 2. every manifest file's header commit equals the manifest commit — a mismatch
 *    means provenance drift: the header claims a version the manifest does not;
 * 3. no vendored file exists that the manifest does not name — a stray copy of
 *    a component file is the same bug with no record at all.
 */
export function verifyManifest(manifest: Manifest, files: Record<string, string>, vendoredDir: string): VerifyResult {
  const errors: string[] = [];
  const known = new Set<string>();

  for (const [component, entry] of Object.entries(manifest.components)) {
    for (const [path, expected] of Object.entries(entry.files)) {
      known.add(path);
      const content = files[path];
      if (content === undefined) {
        errors.push(`${component}: ${path} is missing`);
        continue;
      }
      const actual = checksum(content);
      if (actual !== expected) {
        errors.push(`${component}: ${path} does not match its manifest checksum (edited, or vendored from a different code state)`);
        continue;
      }
      const stamp = readStamp(content);
      if (!stamp) {
        errors.push(`${component}: ${path} has no vendor header`);
      } else if (stamp.commit !== entry.commit) {
        errors.push(`${component}: ${path} header says commit ${stamp.commit}, manifest says ${entry.commit}`);
      }
    }
  }

  for (const path of Object.keys(files)) {
    if (!known.has(path) && path.startsWith(`${vendoredDir}/`)) {
      const content = files[path];
      if (content && content.includes(VENDOR_MARKER)) {
        errors.push(`unmanifested vendored file: ${path}`);
      }
    }
  }

  return { ok: errors.length === 0, errors };
}

/** Build a manifest entry from stamped file contents. */
export function buildEntry(commit: string, files: Record<string, string>): ManifestEntry {
  const hashes: Record<string, string> = {};
  for (const [path, content] of Object.entries(files)) {
    hashes[path] = checksum(content);
  }
  return { commit, files: hashes };
}
