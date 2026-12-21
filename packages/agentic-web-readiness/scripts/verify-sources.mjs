#!/usr/bin/env node
/**
 * Re-fetches every grounding source URL and exits non-zero unless all return
 * HTTP 200. This is the only place the audit's spec citations touch the
 * network — the audit itself never re-fetches sources at runtime, and tests
 * never fetch anything (globalThis.fetch is stubbed to throw there).
 *
 * Run: node packages/agentic-web-readiness/scripts/verify-sources.mjs
 * Optional: SOURCE_CHECK_TIMEOUT_MS=30000
 */
import { uniqueSourceUrls } from '../src/sources.mjs';
import { USER_AGENT } from '../src/fetcher.mjs';

const timeoutMs = Number(process.env.SOURCE_CHECK_TIMEOUT_MS ?? 30000);

let failed = 0;
for (const source of uniqueSourceUrls()) {
  try {
    const res = await fetch(source.url, {
      signal: AbortSignal.timeout(timeoutMs),
      headers: { 'user-agent': USER_AGENT, accept: '*/*' },
      redirect: 'follow',
    });
    const ok = res.status === 200;
    if (ok) {
      console.log(`ok    ${res.status} ${source.url} — ${source.title}`);
    } else {
      failed += 1;
      console.log(`FAIL  ${res.status} ${source.url} — ${source.title} (expected HTTP 200)`);
    }
  } catch (err) {
    failed += 1;
    console.log(`FAIL  error ${source.url} — ${source.title}: ${err?.message || err}`);
  }
}

if (failed > 0) {
  console.error(`\n${failed} source(s) did not return HTTP 200`);
  process.exitCode = 1;
} else {
  console.log(`\nall ${uniqueSourceUrls().length} grounding sources returned HTTP 200`);
}
