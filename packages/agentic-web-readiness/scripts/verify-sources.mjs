#!/usr/bin/env node
/**
 * Re-fetches every grounding source URL, retries transient failures, compares
 * the measured SHA-256 of the response body with the recorded content hash,
 * and exits non-zero unless all URLs return HTTP 200 within 3 attempts.
 *
 * This is the only place the audit's spec citations touch the network — the
 * audit itself never re-fetches sources at runtime, and tests never fetch
 * anything (globalThis.fetch is stubbed to throw there).
 *
 * Run: node packages/agentic-web-readiness/scripts/verify-sources.mjs
 * Optional: SOURCE_CHECK_TIMEOUT_MS=30000
 */
import { createHash } from 'node:crypto';
import { uniqueSourceUrls } from '../src/sources.mjs';
import { USER_AGENT } from '../src/fetcher.mjs';

const timeoutMs = Number(process.env.SOURCE_CHECK_TIMEOUT_MS ?? 30000);
const MAX_ATTEMPTS = 3;

async function probe(source) {
  let lastError = null;
  let lastStatus = null;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    try {
      const res = await fetch(source.url, {
        signal: AbortSignal.timeout(timeoutMs),
        headers: { 'user-agent': USER_AGENT, accept: '*/*' },
        redirect: 'follow',
      });
      lastStatus = res.status;
      if (res.status === 200) {
        const bytes = Buffer.from(await res.arrayBuffer());
        const measured = `sha256:${createHash('sha256').update(bytes).digest('hex')}`;
        return { ok: true, status: res.status, measured, attempts: attempt };
      }
    } catch (err) {
      lastError = err;
    }
  }
  return { ok: false, status: lastStatus, error: lastError, attempts: MAX_ATTEMPTS };
}

let failed = 0;
let drifted = 0;
for (const source of uniqueSourceUrls()) {
  const result = await probe(source);
  if (result.ok) {
    const hashNote = result.measured === source.contentHash
      ? 'hash match'
      : `hash drift (recorded ${source.contentHash}, measured ${result.measured})`;
    if (result.measured !== source.contentHash) drifted += 1;
    console.log(`ok    ${result.status} ${source.url} — ${source.title} [${hashNote}]`);
  } else {
    failed += 1;
    const reason = result.status ? `HTTP ${result.status}` : result.error?.message || result.error || 'fetch failed';
    console.log(`FAIL  ${reason} ${source.url} — ${source.title} (expected HTTP 200 after ${MAX_ATTEMPTS} attempts)`);
  }
}

if (failed > 0) {
  console.error(`\n${failed} source(s) did not return HTTP 200`);
  process.exitCode = 1;
} else {
  console.log(`\nall ${uniqueSourceUrls().length} grounding sources returned HTTP 200${drifted ? ` (${drifted} content-hash drift note(s))` : ' with matching content hashes'}`);
}
