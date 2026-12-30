/**
 * Engine tests for the agentic web readiness audit.
 *
 * OFFLINE BY CONSTRUCTION: tests/helpers.mjs stubs globalThis.fetch to throw
 * at module load, so any accidental live network call fails the test. All
 * traffic goes through the injected mock fetch over fixture route maps.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { runAudit, CAPS, MAX_STYLESHEETS } from '../src/audit.mjs';
import { createFetcher, pinnedLookup, defaultHttpFetch } from '../src/fetcher.mjs';
import { computeLevel, summarize } from '../src/levels.mjs';
import { uniqueSourceUrls } from '../src/sources.mjs';
import { RuntimeAuditError } from '../src/errors.mjs';
import {
  REAL_FETCH,
  res,
  networkError,
  mockFetch,
  readyRoutes,
  partialRoutes,
  missingRoutes,
  edgeRoutes,
  statusMap,
  checkById,
  normalizeTimestamps,
  PUBLIC_RESOLVE,
} from './helpers.mjs';

assert.ok(REAL_FETCH, 'real fetch reference captured before stubbing');

const ALL_PASS = Object.fromEntries(
  ['H1', 'H2', 'H3', 'H4', 'H5', 'A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'A9', 'A10'].map((id) => [id, 'pass']),
);

function fetcherFor(routes, { retries = 2, resolveHost = PUBLIC_RESOLVE } = {}) {
  const fetchImpl = mockFetch(routes);
  return { fetcher: createFetcher({ fetchImpl, timeoutMs: 5000, retries, resolveHost }), fetchImpl };
}

// -- offline proof ----------------------------------------------------------

test('offline proof: audit completes with globalThis.fetch stubbed to throw, touching only mock URLs', async () => {
  const routes = await readyRoutes();
  const { fetcher, fetchImpl } = fetcherFor(routes);
  const report = await runAudit('https://ready.example', { fetcher });
  assert.equal(report.overallLevel, 'ready');
  for (const url of fetchImpl.calls) {
    assert.ok(
      url.startsWith('https://ready.example/'),
      `unexpected URL requested: ${url}`,
    );
  }
  assert.ok(fetchImpl.calls.length > 0, 'mock fetch should have been used');
});

// -- fixture site profiles --------------------------------------------------

test('ready site: all 15 checks pass; human/agent/overall all ready', async () => {
  const { fetcher } = fetcherFor(await readyRoutes());
  const report = await runAudit('https://ready.example', { fetcher });
  assert.deepEqual(statusMap(report), ALL_PASS);
  assert.deepEqual(report.summary, { pass: 15, warn: 0, fail: 0, notApplicable: 0 });
  assert.equal(report.layers.human.level, 'ready');
  assert.equal(report.layers.agent.level, 'ready');
  assert.equal(report.overallLevel, 'ready');
  assert.equal(checkById(report, 'A1').status, 'pass');
  assert.match(checkById(report, 'A1').evidence, /llms-full\.txt: HTTP 200/);
  assert.match(checkById(report, 'A2').evidence, /Sitemap: https:\/\/ready\.example\/sitemap\.xml/);
  assert.match(checkById(report, 'A6').evidence, /declared MCP endpoint/);
});

test('partial site: expected warn/fail/pass mix and partial levels', async () => {
  const { fetcher } = fetcherFor(await partialRoutes());
  const report = await runAudit('https://partial.example', { fetcher });
  assert.deepEqual(statusMap(report), {
    H1: 'warn',
    H2: 'warn',
    H3: 'warn',
    H4: 'pass',
    H5: 'warn',
    A1: 'warn',
    A2: 'pass',
    A3: 'warn',
    A4: 'warn',
    A5: 'warn',
    A6: 'fail',
    A7: 'warn',
    A8: 'warn',
    A9: 'fail',
    A10: 'warn',
  });
  assert.deepEqual(report.summary, { pass: 2, warn: 11, fail: 2, notApplicable: 0 });
  assert.equal(report.layers.human.level, 'partial'); // (2 + 4 warns) / 10 = 0.6
  // Agent layer: (2 + 7 warns) / 20 = 0.45 → not-ready even though overall is
  // partial — overallLevel is computed jointly over all 15 checks: 15/30 = 0.5.
  assert.equal(report.layers.agent.level, 'not-ready');
  assert.equal(report.overallLevel, 'partial');
  assert.match(checkById(report, 'A6').evidence, /declared but dead/);
  assert.match(checkById(report, 'A1').evidence, /llms-full\.txt: HTTP 404/);
  assert.match(checkById(report, 'H3').evidence, /\.tiny \{ font-size: 10px \}/);
});

test('missing site: 7 fails, 8 not-applicable, not-ready everywhere', async () => {
  const { fetcher } = fetcherFor(await missingRoutes());
  const report = await runAudit('https://missing.example', { fetcher });
  assert.deepEqual(statusMap(report), {
    H1: 'fail',
    H2: 'not-applicable',
    H3: 'not-applicable',
    H4: 'not-applicable',
    H5: 'fail',
    A1: 'not-applicable',
    A2: 'fail',
    A3: 'fail',
    A4: 'fail',
    A5: 'fail',
    A6: 'not-applicable',
    A7: 'not-applicable',
    A8: 'fail',
    A9: 'not-applicable',
    A10: 'not-applicable',
  });
  assert.deepEqual(report.summary, { pass: 0, warn: 0, fail: 7, notApplicable: 8 });
  assert.equal(report.layers.human.level, 'not-ready');
  assert.equal(report.layers.agent.level, 'not-ready');
  assert.equal(report.overallLevel, 'not-ready');
  assert.match(checkById(report, 'A1').evidence, /Lighthouse Agentic Browsing/);
});

test('edge site: remaining status cells (H1/H3/H4 fail, A2/A6/A9 warn, A7 fail, A10 n/a)', async () => {
  const { fetcher } = fetcherFor(await edgeRoutes());
  const report = await runAudit('https://edge.example', { fetcher });
  assert.deepEqual(statusMap(report), {
    H1: 'fail',
    H2: 'pass',
    H3: 'fail',
    H4: 'fail',
    H5: 'pass',
    A1: 'pass',
    A2: 'warn',
    A3: 'fail',
    A4: 'fail',
    A5: 'fail',
    A6: 'warn',
    A7: 'fail',
    A8: 'fail',
    A9: 'warn',
    A10: 'not-applicable',
  });
  assert.match(checkById(report, 'A6').evidence, /via \/\.well-known\/agent\.json/);
  assert.match(checkById(report, 'A7').evidence, /structurally invalid/);
  assert.match(checkById(report, 'H3').evidence, /2 violation classes/);
});

// -- determinism ------------------------------------------------------------

test('determinism: two runs produce byte-identical JSON after timestamp normalization', async () => {
  const run = async () => {
    const { fetcher } = fetcherFor(await readyRoutes());
    const report = await runAudit('https://ready.example', { fetcher });
    return normalizeTimestamps(JSON.stringify(report, null, 2));
  };
  const a = await run();
  const b = await run();
  assert.equal(a, b);
});

// -- structural contract ----------------------------------------------------

test('contract: every check and the target conform to the frozen JSON shape', async () => {
  const { fetcher } = fetcherFor(await readyRoutes());
  const target = await runAudit('https://ready.example', { fetcher });

  assert.equal(target.url, 'https://ready.example/');
  assert.equal(target.origin, 'https://ready.example');
  assert.match(target.auditedAt, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
  assert.ok(['ready', 'partial', 'not-ready', 'unreachable'].includes(target.overallLevel));
  assert.ok(['ready', 'partial', 'not-ready'].includes(target.layers.human.level));
  assert.ok(['ready', 'partial', 'not-ready'].includes(target.layers.agent.level));
  assert.deepEqual(
    Object.keys(target.summary).sort(),
    ['fail', 'notApplicable', 'pass', 'warn'],
  );
  assert.equal(target.checks.length, 15);

  for (const check of target.checks) {
    assert.deepEqual(
      Object.keys(check).sort(),
      ['evidence', 'evidenceUrl', 'id', 'layer', 'remediation', 'source', 'status', 'title'].sort(),
      `unexpected keys on ${check.id}`,
    );
    assert.ok(['H1', 'H2', 'H3', 'H4', 'H5', 'A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'A9', 'A10'].includes(check.id));
    assert.ok(['human', 'agent'].includes(check.layer));
    assert.ok(['pass', 'fail', 'warn', 'not-applicable'].includes(check.status));
    assert.equal(typeof check.title, 'string');
    assert.ok(check.title.length > 0);
    assert.equal(typeof check.evidence, 'string');
    assert.ok(check.evidence.length > 0);
    assert.equal(typeof check.remediation, 'string');
    assert.ok(check.remediation.length > 0);
    assert.equal(typeof check.evidenceUrl, 'string');
    assert.ok(check.evidenceUrl.startsWith('http'));
    assert.equal(typeof check.source.title, 'string');
    assert.ok(check.source.title.length > 0);
    assert.equal(typeof check.source.url, 'string');
    assert.ok(check.source.url.startsWith('https://'));
    assert.equal(check.source.fetchedAt, '2026-12-21T00:00:00.000Z');
    assert.equal(check.source.status, 200);
  }

  // summary counts must match the checks
  const summary = summarize(target.checks);
  assert.deepEqual(target.summary, summary);
});

test('source citations: every check id maps to its grounded spec URL', async () => {
  const expected = {
    H1: 'https://www.w3.org/TR/WCAG22/',
    H2: 'https://www.w3.org/TR/css-variables-1/',
    H3: 'https://www.w3.org/TR/WCAG22/',
    H4: 'https://www.w3.org/TR/WCAG22/',
    H5: 'https://www.w3.org/TR/WCAG22/',
    A1: 'https://llmstxt.org/',
    A2: 'https://www.rfc-editor.org/rfc/rfc9309.txt',
    A3: 'https://www.sitemaps.org/protocol.html',
    A4: 'https://schema.org/',
    A5: 'https://a2a-protocol.org/latest/specification/',
    A6: 'https://modelcontextprotocol.io/specification/2025-06-18/basic/lifecycle',
    A7: 'https://modelcontextprotocol.io/specification/2025-06-18/basic/authorization',
    A8: 'https://www.rfc-editor.org/rfc/rfc9116.txt',
    A9: 'https://www.rfc-editor.org/rfc/rfc9728.txt',
    A10: 'https://webmachinelearning.github.io/webmcp/',
  };
  const { fetcher } = fetcherFor(await readyRoutes());
  const report = await runAudit('https://ready.example', { fetcher });
  for (const check of report.checks) {
    assert.equal(check.source.url, expected[check.id], `wrong source for ${check.id}`);
    assert.equal(check.source.fetchedAt, '2026-12-21T00:00:00.000Z');
    assert.equal(check.source.status, 200);
    assert.ok(check.source.title.length > 0);
  }
  assert.equal(uniqueSourceUrls().length, 12); // 15 checks, WCAG shared by 4
  for (const source of uniqueSourceUrls()) {
    assert.match(source.contentHash, /^sha256:[0-9a-f]{64}$/, `missing content hash for ${source.url}`);
  }
});

// -- page-layer edge cases --------------------------------------------------

function miniHtml(body, head = '<title>mini</title>') {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">${head}</head><body>${body}</body></html>`;
}

function miniRoutes(html, extra = new Map()) {
  const routes = new Map(extra);
  routes.set(
    'https://mini.example/',
    res({ status: 200, headers: { 'content-type': 'text/html; charset=utf-8' }, body: html }),
  );
  return routes;
}

test('non-HTML homepage: page-layer checks are not-applicable with honest evidence', async () => {
  const routes = new Map();
  routes.set(
    'https://mini.example/',
    res({ status: 200, headers: { 'content-type': 'application/json' }, body: '{"a":1}' }),
  );
  const { fetcher } = fetcherFor(routes);
  const report = await runAudit('https://mini.example', { fetcher });
  for (const id of ['H1', 'H2', 'H3', 'H4', 'H5', 'A4']) {
    assert.equal(checkById(report, id).status, 'not-applicable', id);
  }
  assert.match(checkById(report, 'H1').evidence, /application\/json/);
});

test('404 homepage: target is unreachable and every check is not-applicable with HTTP evidence', async () => {
  const routes = new Map();
  routes.set(
    'https://mini.example/',
    res({ status: 404, headers: { 'content-type': 'text/plain' }, body: 'not found' }),
  );
  const { fetcher } = fetcherFor(routes);
  const report = await runAudit('https://mini.example', { fetcher });
  assert.equal(report.overallLevel, 'unreachable');
  assert.deepEqual(report.summary, { pass: 0, warn: 0, fail: 0, notApplicable: 15 });
  for (const check of report.checks) {
    assert.equal(check.status, 'not-applicable', check.id);
    assert.match(check.evidence, /HTTP 404/, check.id);
  }
});

test('H2 fails when CSS exists without tokens and no JS token signal', async () => {
  const { fetcher } = fetcherFor(
    miniRoutes(miniHtml('<p>hi</p>', '<title>t</title><style>body { font-size: 16px; }</style>')),
  );
  const report = await runAudit('https://mini.example', { fetcher });
  assert.equal(checkById(report, 'H2').status, 'fail');
  assert.equal(checkById(report, 'H3').status, 'pass');
});

test('H4 warns when focus rules only suppress the ring (outline: none)', async () => {
  const { fetcher } = fetcherFor(
    miniRoutes(miniHtml('', '<style>a:focus { outline: none; }</style>')),
  );
  const report = await runAudit('https://mini.example', { fetcher });
  assert.equal(checkById(report, 'H4').status, 'warn');
  assert.match(checkById(report, 'H4').evidence, /suppress visible indication/);
});

test('H4 passes with a replacement indicator in the same rule as a suppression', async () => {
  const { fetcher } = fetcherFor(
    miniRoutes(miniHtml('', '<style>a:focus { outline: none; box-shadow: 0 0 0 2px #08f; }</style>')),
  );
  const report = await runAudit('https://mini.example', { fetcher });
  assert.equal(checkById(report, 'H4').status, 'pass');
});

test('H1 warns on missing device-width and on maximum-scale below 2', async () => {
  const noWidth = miniRoutes(miniHtml('', '<meta name="viewport" content="initial-scale=1">'));
  const blocked = miniRoutes(miniHtml('', '<meta name="viewport" content="width=device-width, maximum-scale=1">'));
  const a = await runAudit('https://mini.example', { fetcher: fetcherFor(noWidth).fetcher });
  const b = await runAudit('https://mini.example', { fetcher: fetcherFor(blocked).fetcher });
  assert.equal(checkById(a, 'H1').status, 'warn');
  assert.match(checkById(a, 'H1').evidence, /device-width missing/);
  assert.equal(checkById(b, 'H1').status, 'warn');
  assert.match(checkById(b, 'H1').evidence, /maximum-scale=1 blocks/);
});

// -- agent-layer edge cases -------------------------------------------------

test('A1 fails on 5xx (404 stays not-applicable per Lighthouse convention)', async () => {
  const routes = miniRoutes(miniHtml(''));
  routes.set(
    'https://mini.example/llms.txt',
    res({ status: 500, headers: { 'content-type': 'text/plain' }, body: 'boom' }),
  );
  const { fetcher } = fetcherFor(routes);
  const report = await runAudit('https://mini.example', { fetcher });
  assert.equal(checkById(report, 'A1').status, 'fail');
  assert.match(checkById(report, 'A1').evidence, /HTTP 500/);
});

test('A6 passes on 405 with Allow: POST and honestly records that POST was not probed', async () => {
  const routes = miniRoutes(miniHtml(''));
  routes.set(
    'https://mini.example/.well-known/mcp.json',
    res({ status: 200, headers: { 'content-type': 'application/json' }, body: '{"endpoint":"/api/mcp"}' }),
  );
  routes.set(
    'https://mini.example/api/mcp',
    res({ status: 405, headers: { allow: 'POST' }, body: 'Method Not Allowed' }),
  );
  const { fetcher } = fetcherFor(routes);
  const report = await runAudit('https://mini.example', { fetcher });
  assert.equal(checkById(report, 'A6').status, 'pass');
  assert.match(checkById(report, 'A6').evidence, /HTTP 405 with Allow: POST/);
  assert.match(checkById(report, 'A6').evidence, /POST and the MCP lifecycle exchange were not probed/);
  assert.equal(checkById(report, 'A6').evidenceUrl, 'https://mini.example/api/mcp');
});

test('A6 passes on an undeclared conventional /api/mcp with MCP signal', async () => {
  const routes = miniRoutes(miniHtml(''));
  routes.set(
    'https://mini.example/api/mcp',
    res({
      status: 200,
      headers: { 'content-type': 'application/json' },
      body: '{"endpoint":"https://mini.example/api/mcp","transport":"streamable-http","protocol":"mcp/2025-06-18"}',
    }),
  );
  const { fetcher } = fetcherFor(routes);
  const report = await runAudit('https://mini.example', { fetcher });
  assert.equal(checkById(report, 'A6').status, 'pass');
  assert.match(checkById(report, 'A6').evidence, /no MCP endpoint declared; probing conventional/);
});

test('A6/A7: bare WWW-Authenticate is ambiguous (A7 warn); resource_metadata is valid (A7 pass)', async () => {
  const base = () => {
    const routes = miniRoutes(miniHtml(''));
    routes.set(
      'https://mini.example/.well-known/mcp.json',
      res({ status: 200, headers: { 'content-type': 'application/json' }, body: '{"endpoint":"/api/mcp"}' }),
    );
    return routes;
  };
  const bare = base();
  bare.set(
    'https://mini.example/api/mcp',
    res({ status: 401, headers: { 'www-authenticate': 'Bearer realm="mcp"' }, body: 'unauthorized' }),
  );
  const rich = base();
  rich.set(
    'https://mini.example/api/mcp',
    res({
      status: 401,
      headers: {
        'www-authenticate':
          'Bearer realm="mcp", resource_metadata="https://mini.example/.well-known/oauth-protected-resource"',
      },
      body: 'unauthorized',
    }),
  );
  const a = await runAudit('https://mini.example', { fetcher: fetcherFor(bare).fetcher });
  const b = await runAudit('https://mini.example', { fetcher: fetcherFor(rich).fetcher });
  assert.equal(checkById(a, 'A6').status, 'pass');
  assert.match(checkById(a, 'A6').evidence, /HTTP 401 with WWW-Authenticate/);
  assert.equal(checkById(a, 'A7').status, 'warn');
  assert.equal(checkById(b, 'A7').status, 'pass');
  // A9: auth declared, metadata absent → fail
  assert.equal(checkById(a, 'A9').status, 'fail');
});

test('A5 fails on invalid JSON; A8 fails unparseable and warns on stale Expires', async () => {
  const routes = miniRoutes(miniHtml(''));
  routes.set(
    'https://mini.example/.well-known/agent-card.json',
    res({ status: 200, headers: { 'content-type': 'application/json' }, body: '{invalid json' }),
  );
  routes.set(
    'https://mini.example/.well-known/security.txt',
    res({ status: 200, headers: { 'content-type': 'text/plain' }, body: '%%%%%%% garbage %%%%%%%' }),
  );
  const { fetcher } = fetcherFor(routes);
  const report = await runAudit('https://mini.example', { fetcher });
  assert.equal(checkById(report, 'A5').status, 'fail');
  assert.match(checkById(report, 'A5').evidence, /not valid JSON/);
  assert.equal(checkById(report, 'A8').status, 'fail');
  assert.match(checkById(report, 'A8').evidence, /unparseable/);
});

test('A8 warns when Expires is in the past', async () => {
  const routes = miniRoutes(miniHtml(''));
  routes.set(
    'https://mini.example/.well-known/security.txt',
    res({
      status: 200,
      headers: { 'content-type': 'text/plain' },
      body: 'Contact: mailto:sec@mini.example\nExpires: 2020-01-01T00:00:00.000Z\n',
    }),
  );
  const { fetcher } = fetcherFor(routes);
  const report = await runAudit('https://mini.example', { fetcher });
  assert.equal(checkById(report, 'A8').status, 'warn');
  assert.match(checkById(report, 'A8').evidence, /in the past/);
});

test('A3 warns on a well-formed but empty urlset (no entries)', async () => {
  const routes = miniRoutes(miniHtml(''));
  routes.set(
    'https://mini.example/sitemap.xml',
    res({
      status: 200,
      headers: { 'content-type': 'application/xml' },
      body: '<?xml version="1.0"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>',
    }),
  );
  const { fetcher } = fetcherFor(routes);
  const report = await runAudit('https://mini.example', { fetcher });
  assert.equal(checkById(report, 'A3').status, 'warn');
  assert.match(checkById(report, 'A3').evidence, /0 <url> entries/);
});

// -- fetcher behaviour ------------------------------------------------------

test('retries: a transient network error on the homepage is retried; HTTP 500 is not', async () => {
  const routes = await readyRoutes();
  const base = mockFetch(routes);
  let homepageAttempts = 0;
  const fetchImpl = async (url, opts) => {
    if (String(url) === 'https://ready.example/') {
      homepageAttempts += 1;
      if (homepageAttempts === 1) throw new Error('transient network error');
    }
    return base(url, opts);
  };
  const report = await runAudit('https://ready.example', {
    fetcher: createFetcher({ fetchImpl, timeoutMs: 5000, retries: 1, resolveHost: PUBLIC_RESOLVE }),
  });
  assert.equal(report.overallLevel, 'ready');
  assert.equal(homepageAttempts, 2);

  // HTTP 500 must not be retried
  const routes500 = new Map();
  routes500.set(
    'https://mini.example/',
    res({ status: 500, headers: { 'content-type': 'text/plain' }, body: 'boom' }),
  );
  const base500 = mockFetch(routes500);
  let attempts500 = 0;
  const fetchImpl500 = async (url, opts) => {
    if (String(url) === 'https://mini.example/') attempts500 += 1;
    return base500(url, opts);
  };
  await runAudit('https://mini.example', {
    fetcher: createFetcher({ fetchImpl: fetchImpl500, timeoutMs: 5000, retries: 2, resolveHost: PUBLIC_RESOLVE }),
  });
  assert.equal(attempts500, 1);
});

test('retries: 0 retries makes a persistent network failure an unreachable target', async () => {
  const routes = new Map();
  routes.set('https://mini.example/', networkError('connection refused'));
  const { fetcher } = fetcherFor(routes, { retries: 0 });
  const report = await runAudit('https://mini.example', { fetcher });
  assert.equal(report.overallLevel, 'unreachable');
  assert.deepEqual(report.summary, { pass: 0, warn: 0, fail: 0, notApplicable: 15 });
  for (const check of report.checks) {
    assert.equal(check.status, 'not-applicable');
    assert.match(check.evidence, /target unreachable/);
    assert.match(check.evidence, /connection refused/);
    assert.equal(check.evidenceUrl, 'https://mini.example/');
  }
});

test('caps: at most 10 same-origin stylesheets fetched and the cap is disclosed in evidence', async () => {
  const links = Array.from({ length: 12 }, (_, i) => `<link rel="stylesheet" href="/css/sheet${i}.css">`).join('\n');
  const html = miniHtml('', `<title>t</title>${links}`);
  const routes = miniRoutes(html);
  for (let i = 0; i < 12; i += 1) {
    routes.set(
      `https://mini.example/css/sheet${i}.css`,
      res({ status: 200, headers: { 'content-type': 'text/css' }, body: `--token-${i}: #fff;` }),
    );
  }
  const { fetcher, fetchImpl } = fetcherFor(routes);
  const report = await runAudit('https://mini.example', { fetcher });
  const cssCalls = fetchImpl.calls.filter((u) => u.startsWith('https://mini.example/css/'));
  assert.equal(cssCalls.length, MAX_STYLESHEETS);
  assert.equal(checkById(report, 'H2').status, 'pass');
  assert.match(checkById(report, 'H2').evidence, /capped at 10/);
});

test('caps: a stylesheet larger than the cap is truncated and disclosed', async () => {
  const huge = '--big-token: 1;'.padEnd(CAPS.CSS + 10, 'x');
  const html = miniHtml('', `<title>t</title><link rel="stylesheet" href="/css/huge.css">`);
  const routes = miniRoutes(html);
  routes.set(
    'https://mini.example/css/huge.css',
    res({ status: 200, headers: { 'content-type': 'text/css' }, body: huge }),
  );
  const { fetcher } = fetcherFor(routes);
  const report = await runAudit('https://mini.example', { fetcher });
  assert.equal(checkById(report, 'H2').status, 'pass');
  assert.match(checkById(report, 'H2').evidence, /truncated at the 2 MB cap/);
});

test('cross-origin stylesheets are recorded, never fetched', async () => {
  const html = miniHtml('', '<title>t</title><link rel="stylesheet" href="https://other.example/x.css">');
  const { fetcher, fetchImpl } = fetcherFor(miniRoutes(html));
  const report = await runAudit('https://mini.example', { fetcher });
  assert.equal(checkById(report, 'H2').status, 'not-applicable');
  assert.match(checkById(report, 'H2').evidence, /cross-origin/);
  assert.equal(
    fetchImpl.calls.some((u) => u.includes('other.example')),
    false,
    'cross-origin CSS must not be requested',
  );
});

test('data: stylesheet URLs are skipped, not fetched', async () => {
  const html = miniHtml('', '<title>t</title><link rel="stylesheet" href="data:text/css,body{font-size:9px}">');
  const { fetcher, fetchImpl } = fetcherFor(miniRoutes(html));
  const report = await runAudit('https://mini.example', { fetcher });
  assert.equal(checkById(report, 'H2').status, 'not-applicable');
  assert.match(checkById(report, 'H2').evidence, /data: URL skipped/);
  assert.equal(checkById(report, 'H3').status, 'not-applicable');
  assert.equal(fetchImpl.calls.some((u) => u.startsWith('data:')), false);
});

// -- failure semantics ------------------------------------------------------

test('a sub-resource network failure after retries aborts the audit with the check id', async () => {
  const routes = await readyRoutes();
  routes.set('https://ready.example/robots.txt', networkError('robots fetch down'));
  const { fetcher } = fetcherFor(routes, { retries: 0 });
  await assert.rejects(
    runAudit('https://ready.example', { fetcher }),
    (err) => err instanceof RuntimeAuditError && err.checkId === 'A2',
  );
});

test('/llms-full.txt fetch error never aborts; A1 reports it honestly', async () => {
  const routes = await readyRoutes();
  routes.set('https://ready.example/llms-full.txt', networkError('llms-full down'));
  const { fetcher } = fetcherFor(routes, { retries: 0 });
  const report = await runAudit('https://ready.example', { fetcher });
  assert.equal(checkById(report, 'A1').status, 'pass');
  assert.match(checkById(report, 'A1').evidence, /not probed \(fetch error\)/);
});

// -- review regressions ------------------------------------------------------

test('homepage redirects: final URL is the base for relative CSS and reported url', async () => {
  const routes = miniRoutes(miniHtml(''));
  routes.set('https://mini.example/start', {
    ...res({
      status: 200,
      headers: { 'content-type': 'text/html; charset=utf-8' },
      body: miniHtml('', '<title>t</title><link rel="stylesheet" href="main.css">'),
    }),
    url: 'https://mini.example/docs/',
  });
  routes.set(
    'https://mini.example/docs/main.css',
    res({
      status: 200,
      headers: { 'content-type': 'text/css' },
      body: ':root{--brand:#000} body{font-size:16px} a:focus-visible{outline:2px solid #000}',
    }),
  );
  const { fetcher, fetchImpl } = fetcherFor(routes);
  const report = await runAudit('https://mini.example/start', { fetcher });
  assert.equal(report.url, 'https://mini.example/docs/');
  assert.equal(report.origin, 'https://mini.example');
  assert.ok(fetchImpl.calls.includes('https://mini.example/docs/main.css'));
  assert.equal(fetchImpl.calls.includes('https://mini.example/main.css'), false);
  assert.equal(checkById(report, 'H2').status, 'pass');
});

test('homepage redirect to another origin: well-known probes and report use the final origin', async () => {
  const routes = new Map();
  routes.set('https://old.example/', {
    ...res({
      status: 200,
      headers: { 'content-type': 'text/html; charset=utf-8' },
      body: miniHtml('', '<title>t</title>'),
    }),
    url: 'https://new.example/docs/',
  });
  const { fetcher, fetchImpl } = fetcherFor(routes);
  const report = await runAudit('https://old.example', { fetcher });
  assert.equal(report.url, 'https://new.example/docs/');
  assert.equal(report.origin, 'https://new.example');
  assert.equal(
    fetchImpl.calls.some((u) => u.startsWith('https://old.example/') && u !== 'https://old.example/'),
    false,
    'well-known probes must not stay on the pre-redirect origin',
  );
  assert.ok(fetchImpl.calls.includes('https://new.example/robots.txt'));
});

test('A4 accepts a JSON-LD array of valid schema.org nodes and rejects non-schema contexts', async () => {
  const valid = miniRoutes(
    miniHtml(
      '',
      '<title>t</title><script type="application/ld+json">[{"@context":"https://schema.org","@type":"WebSite"}]</script>',
    ),
  );
  const a = await runAudit('https://mini.example', { fetcher: fetcherFor(valid).fetcher });
  assert.equal(checkById(a, 'A4').status, 'pass');
  assert.match(checkById(a, 'A4').evidence, /@type "WebSite"/);
  const bad = miniRoutes(
    miniHtml(
      '',
      '<title>t</title><script type="application/ld+json">[{"@context":"https://example.org/ns","@type":"WebSite"}]</script>',
    ),
  );
  const b = await runAudit('https://mini.example', { fetcher: fetcherFor(bad).fetcher });
  assert.equal(checkById(b, 'A4').status, 'warn');
});

test('H4 warns when focus suppression carries !important', async () => {
  for (const decl of ['outline: none !important;', 'outline: 0 !important;']) {
    const routes = miniRoutes(miniHtml('', `<style>a:focus { ${decl} }</style>`));
    const report = await runAudit('https://mini.example', { fetcher: fetcherFor(routes).fetcher });
    assert.equal(checkById(report, 'H4').status, 'warn', decl);
    assert.match(checkById(report, 'H4').evidence, /suppress visible indication/);
  }
});

test('A3 warns on multiple roots or content outside the single root element', async () => {
  for (const body of ['<urlset></urlset><urlset></urlset>', '<urlset></urlset>trailing', '<urlset/><urlset/>']) {
    const routes = miniRoutes(miniHtml(''));
    routes.set('https://mini.example/sitemap.xml', res({ status: 200, headers: { 'content-type': 'application/xml' }, body }));
    const report = await runAudit('https://mini.example', { fetcher: fetcherFor(routes).fetcher });
    assert.equal(checkById(report, 'A3').status, 'warn', body);
  }
});

test('stylesheets returning non-2xx or non-CSS content-type are skipped and disclosed, not analyzed', async () => {
  const html = miniHtml(
    '',
    '<title>t</title><link rel="stylesheet" href="/css/error.css"><link rel="stylesheet" href="/css/notcss.css"><style>:root{--ok:#111} body{font-size:16px}</style>',
  );
  const routes = miniRoutes(html);
  routes.set(
    'https://mini.example/css/error.css',
    res({ status: 503, headers: { 'content-type': 'text/css' }, body: '.error{font-size:9px}' }),
  );
  routes.set(
    'https://mini.example/css/notcss.css',
    res({ status: 200, headers: { 'content-type': 'text/html' }, body: '<style>.x{font-size:8px}</style>' }),
  );
  const { fetcher } = fetcherFor(routes);
  const report = await runAudit('https://mini.example', { fetcher });
  assert.equal(checkById(report, 'H2').status, 'pass');
  assert.equal(checkById(report, 'H3').status, 'pass');
  assert.match(checkById(report, 'H3').evidence, /2 stylesheet resource\(s\) not analyzed/);
  assert.match(checkById(report, 'H3').evidence, /HTTP 503/);
  assert.match(checkById(report, 'H3').evidence, /content-type text\/html/);
});

test('stylesheet network failure after retries aborts with check id H2', async () => {
  const routes = miniRoutes(miniHtml('', '<title>t</title><link rel="stylesheet" href="/css/down.css">'));
  routes.set('https://mini.example/css/down.css', networkError('css down'));
  const { fetcher } = fetcherFor(routes, { retries: 0 });
  await assert.rejects(
    runAudit('https://mini.example', { fetcher }),
    (err) => err instanceof RuntimeAuditError && err.checkId === 'H2',
  );
});

test('manifest-declared internal MCP endpoints are rejected and never fetched (SSRF guard)', async () => {
  const internal = [
    'http://169.254.169.254/latest/meta-data/',
    'http://localhost:8080/mcp',
    'http://127.0.0.1:9000/mcp',
    'http://[::1]/mcp',
    'http://10.0.0.5/mcp',
    'file:///etc/passwd',
  ];
  for (const endpoint of internal) {
    const routes = miniRoutes(miniHtml(''));
    routes.set(
      'https://mini.example/.well-known/mcp.json',
      res({ status: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ endpoint }) }),
    );
    const { fetcher, fetchImpl } = fetcherFor(routes);
    const report = await runAudit('https://mini.example', { fetcher });
    const a6 = checkById(report, 'A6');
    assert.equal(a6.status, 'fail', endpoint);
    assert.match(a6.evidence, /rejected/, endpoint);
    assert.match(a6.evidence, /SSRF guard/, endpoint);
    assert.equal(
      fetchImpl.calls.some((u) => !u.startsWith('https://mini.example/')),
      false,
      `internal endpoint fetched: ${endpoint}`,
    );
  }
});

test('manifest-declared public cross-origin MCP endpoint is still allowed', async () => {
  const routes = miniRoutes(miniHtml(''));
  routes.set(
    'https://mini.example/.well-known/mcp.json',
    res({ status: 200, headers: { 'content-type': 'application/json' }, body: '{"endpoint":"https://mcp.example.net/mcp"}' }),
  );
  routes.set(
    'https://mcp.example.net/mcp',
    res({ status: 200, headers: { 'content-type': 'application/json' }, body: '{"transport":"streamable-http","protocol":"mcp/2025-06-18"}' }),
  );
  const { fetcher, fetchImpl } = fetcherFor(routes);
  const report = await runAudit('https://mini.example', { fetcher });
  assert.equal(checkById(report, 'A6').status, 'pass');
  assert.ok(fetchImpl.calls.includes('https://mcp.example.net/mcp'));
});

test('redirect from a declared endpoint to an internal address is blocked, never fetched', async () => {
  const routes = miniRoutes(miniHtml(''));
  routes.set(
    'https://mini.example/.well-known/mcp.json',
    res({ status: 200, headers: { 'content-type': 'application/json' }, body: '{"endpoint":"https://mcp.example.net/mcp"}' }),
  );
  routes.set(
    'https://mcp.example.net/mcp',
    res({ status: 302, headers: { location: 'http://169.254.169.254/latest/meta-data/' }, body: '' }),
  );
  const { fetcher, fetchImpl } = fetcherFor(routes, { retries: 0 });
  await assert.rejects(
    runAudit('https://mini.example', { fetcher }),
    (err) =>
      err instanceof RuntimeAuditError &&
      err.checkId === 'A6' &&
      /BlockedRedirect/.test(err.message),
  );
  assert.equal(
    fetchImpl.calls.some((u) => u.includes('169.254.169.254')),
    false,
    'the internal redirect target must never be requested',
  );
});

test('homepage redirect to an internal address is blocked before fetch', async () => {
  const routes = new Map();
  routes.set(
    'https://mini.example/',
    res({ status: 302, headers: { location: 'http://169.254.169.254/latest/meta-data/' }, body: '' }),
  );
  const { fetcher, fetchImpl } = fetcherFor(routes, { retries: 0 });
  const report = await runAudit('https://mini.example', { fetcher });
  assert.equal(report.overallLevel, 'unreachable');
  assert.match(checkById(report, 'H1').evidence, /BlockedRedirect/);
  assert.equal(
    fetchImpl.calls.some((u) => u.includes('169.254.169.254')),
    false,
    'the internal redirect target must never be requested',
  );
});

test('homepage redirect to a public origin is followed under the guard and becomes the audited target', async () => {
  const routes = new Map();
  routes.set(
    'https://mini.example/',
    res({ status: 302, headers: { location: 'https://www.mini.example/docs/' }, body: '' }),
  );
  routes.set(
    'https://www.mini.example/docs/',
    res({
      status: 200,
      headers: { 'content-type': 'text/html; charset=utf-8' },
      body: miniHtml('', '<title>t</title><link rel="stylesheet" href="main.css">'),
    }),
  );
  routes.set(
    'https://www.mini.example/docs/main.css',
    res({
      status: 200,
      headers: { 'content-type': 'text/css' },
      body: ':root{--brand:#000} body{font-size:16px} a:focus-visible{outline:2px solid #000}',
    }),
  );
  const { fetcher, fetchImpl } = fetcherFor(routes);
  const report = await runAudit('https://mini.example', { fetcher });
  assert.equal(report.url, 'https://www.mini.example/docs/');
  assert.equal(report.origin, 'https://www.mini.example');
  assert.ok(fetchImpl.calls.includes('https://www.mini.example/docs/main.css'));
  assert.equal(fetchImpl.calls.includes('https://www.mini.example/main.css'), false);
  assert.equal(checkById(report, 'H2').status, 'pass');
});

test('same-origin resources block redirects to internal hosts and other origins', async () => {
  const targets = ['http://169.254.169.254/x.css', 'http://127.0.0.1/x.css', 'https://evil.example/x.css'];
  for (const target of targets) {
    const routes = miniRoutes(miniHtml('', '<title>t</title><link rel="stylesheet" href="/css/a.css">'));
    routes.set('https://mini.example/css/a.css', res({ status: 302, headers: { location: target }, body: '' }));
    const { fetcher, fetchImpl } = fetcherFor(routes, { retries: 0 });
    await assert.rejects(
      runAudit('https://mini.example', { fetcher }),
      (err) => err instanceof RuntimeAuditError && err.checkId === 'H2' && /BlockedRedirect/.test(err.message),
      target,
    );
    assert.equal(
      fetchImpl.calls.some((u) => u.includes('169.254.169.254') || u.includes('127.0.0.1') || u.includes('evil.example')),
      false,
      `redirect target fetched: ${target}`,
    );
  }
  for (const target of ['http://169.254.169.254/robots.txt', 'https://evil.example/robots.txt']) {
    const routes = miniRoutes(miniHtml('', '<title>t</title>'));
    routes.set('https://mini.example/robots.txt', res({ status: 302, headers: { location: target }, body: '' }));
    const { fetcher, fetchImpl } = fetcherFor(routes, { retries: 0 });
    await assert.rejects(
      runAudit('https://mini.example', { fetcher }),
      (err) => err instanceof RuntimeAuditError && err.checkId === 'A2' && /BlockedRedirect/.test(err.message),
      target,
    );
    assert.equal(fetchImpl.calls.some((u) => u.includes('169.254') || u.includes('evil.example')), false, target);
  }
});

test('HTML comments are ignored: commented-out stylesheets are not fetched and cannot abort the audit', async () => {
  const html = miniHtml(
    '',
    '<title>t</title><!-- <link rel="stylesheet" href="/retired.css"> --><style>:root{--color-a:#111} body{font-size:16px} a:focus-visible{outline:2px solid #000}</style>',
  );
  const routes = miniRoutes(html);
  routes.set('https://mini.example/retired.css', networkError('gone'));
  const { fetcher, fetchImpl } = fetcherFor(routes, { retries: 0 });
  const report = await runAudit('https://mini.example', { fetcher });
  assert.equal(fetchImpl.calls.includes('https://mini.example/retired.css'), false);
  assert.equal(checkById(report, 'H2').status, 'pass');
});

test('CSS comments are ignored before token, font-size and focus analysis', async () => {
  const css =
    '/* body { font-size: 9px; } */ :root { /* --commented-token: #fff; */ --color-ok: #111; } body { /* font-size: 9px; */ font-size: 16px; } a:focus-visible { /* outline: 2px solid #000; */ outline: none; }';
  const routes = miniRoutes(miniHtml('', '<title>t</title><link rel="stylesheet" href="/css/main.css">'));
  routes.set(
    'https://mini.example/css/main.css',
    res({ status: 200, headers: { 'content-type': 'text/css' }, body: css }),
  );
  const { fetcher } = fetcherFor(routes);
  const report = await runAudit('https://mini.example', { fetcher });
  assert.equal(checkById(report, 'H2').status, 'pass');
  assert.equal(checkById(report, 'H3').status, 'pass');
  assert.equal(checkById(report, 'H4').status, 'warn');

  const onlyCommentedToken = miniRoutes(
    miniHtml('', '<title>t</title><style>body { font-size: 16px; } /* :root { --x: #fff; } */</style>'),
  );
  const b = await runAudit('https://mini.example', { fetcher: fetcherFor(onlyCommentedToken).fetcher });
  assert.equal(checkById(b, 'H2').status, 'fail');
});

test('A3 accepts sitemaps with processing instructions after the XML declaration', async () => {
  const routes = await readyRoutes();
  const xml =
    '<?xml version="1.0" encoding="UTF-8"?>\n<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://ready.example/</loc></url></urlset>';
  routes.set(
    'https://ready.example/sitemap.xml',
    res({ status: 200, headers: { 'content-type': 'application/xml' }, body: xml }),
  );
  const report = await runAudit('https://ready.example', { fetcher: fetcherFor(routes).fetcher });
  assert.equal(checkById(report, 'A3').status, 'pass');
});

test('primary target URLs are guarded before any fetch (SSRF)', async () => {
  const targets = ['http://127.0.0.1:9000/', 'http://169.254.169.254/latest/meta-data/', 'http://localhost:3000/'];
  for (const href of targets) {
    const routes = new Map();
    routes.set(href, res({ status: 200, headers: { 'content-type': 'text/html' }, body: miniHtml('') }));
    const { fetcher, fetchImpl } = fetcherFor(routes);
    const report = await runAudit(href, { fetcher });
    assert.equal(report.overallLevel, 'unreachable', href);
    assert.match(checkById(report, 'H1').evidence, /rejected by SSRF guard/, href);
    assert.equal(fetchImpl.calls.length, 0, `no fetch expected for ${href}`);
  }
});

test('hostnames resolving to private addresses are blocked before any request', async () => {
  const routes = new Map();
  routes.set(
    'https://rebind.example/',
    res({ status: 200, headers: { 'content-type': 'text/html' }, body: miniHtml('') }),
  );
  const { fetcher, fetchImpl } = fetcherFor(routes, { resolveHost: async () => ['169.254.169.254'] });
  const report = await runAudit('https://rebind.example', { fetcher });
  assert.equal(report.overallLevel, 'unreachable');
  assert.match(checkById(report, 'H1').evidence, /BlockedHost/);
  assert.match(checkById(report, 'H1').evidence, /169\.254\.169\.254/);
  assert.equal(fetchImpl.calls.length, 0);
});

test('DNS resolution failure fails closed (no request is made)', async () => {
  const routes = new Map();
  routes.set(
    'https://nodns.example/',
    res({ status: 200, headers: { 'content-type': 'text/html' }, body: miniHtml('') }),
  );
  const { fetcher, fetchImpl } = fetcherFor(routes, {
    resolveHost: async () => {
      throw Object.assign(new Error('ENOTFOUND'), { code: 'ENOTFOUND' });
    },
  });
  const report = await runAudit('https://nodns.example', { fetcher });
  assert.equal(report.overallLevel, 'unreachable');
  assert.match(checkById(report, 'H1').evidence, /BlockedHost/);
  assert.match(checkById(report, 'H1').evidence, /DNS resolution failed/);
  assert.equal(fetchImpl.calls.length, 0);
});

test('fetcher without an explicit redirectGuard still guards redirect hops and resolves hosts', async () => {
  const routes = new Map();
  routes.set(
    'https://mini.example/',
    res({ status: 302, headers: { location: 'http://169.254.169.254/latest/meta-data/' }, body: '' }),
  );
  const fetchImpl = mockFetch(routes);
  const fetcher = createFetcher({ fetchImpl, timeoutMs: 5000, retries: 0, resolveHost: PUBLIC_RESOLVE });
  const blocked = await fetcher.fetch('https://mini.example/', {});
  assert.equal(blocked.status, 0);
  assert.match(blocked.error, /BlockedRedirect/);
  assert.equal(fetchImpl.calls.some((u) => u.includes('169.254.169.254')), false);

  const okRoutes = new Map();
  okRoutes.set('https://mini.example/', res({ status: 302, headers: { location: 'https://www.mini.example/' }, body: '' }));
  okRoutes.set(
    'https://www.mini.example/',
    res({ status: 200, headers: { 'content-type': 'text/html' }, body: 'ok' }),
  );
  const okFetch = mockFetch(okRoutes);
  const okFetcher = createFetcher({ fetchImpl: okFetch, timeoutMs: 5000, retries: 0, resolveHost: PUBLIC_RESOLVE });
  const followed = await okFetcher.fetch('https://mini.example/', {});
  assert.equal(followed.status, 200);
  assert.equal(followed.effectiveUrl, 'https://www.mini.example/');
});

test('A9 requires resource to be an absolute URL on the audited origin', async () => {
  const cases = [
    { resource: 'https://other.example/', expect: /does not match the audited origin/ },
    { resource: 'not-a-url', expect: /not an absolute URL/ },
    { resource: 'ftp://mini.example/', expect: /unsupported scheme/ },
    { resource: 'https://user:pw@mini.example/', expect: /credentials/ },
  ];
  for (const c of cases) {
    const routes = miniRoutes(miniHtml(''));
    routes.set(
      'https://mini.example/.well-known/oauth-protected-resource',
      res({
        status: 200,
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ resource: c.resource }),
      }),
    );
    const report = await runAudit('https://mini.example', { fetcher: fetcherFor(routes).fetcher });
    assert.equal(checkById(report, 'A9').status, 'warn', c.resource);
    assert.match(checkById(report, 'A9').evidence, c.expect, c.resource);
  }
  const ok = miniRoutes(miniHtml(''));
  ok.set(
    'https://mini.example/.well-known/oauth-protected-resource',
    res({
      status: 200,
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        resource: 'https://mini.example/api/mcp',
        authorization_servers: ['https://auth.mini.example'],
      }),
    }),
  );
  const passReport = await runAudit('https://mini.example', { fetcher: fetcherFor(ok).fetcher });
  assert.equal(checkById(passReport, 'A9').status, 'pass');
});

test('H3 does not report relative font sizes as the UA default', async () => {
  const relativeOnly = miniRoutes(miniHtml('', '<title>t</title><style>body { font-size: 1rem; }</style>'));
  const a = await runAudit('https://mini.example', { fetcher: fetcherFor(relativeOnly).fetcher });
  assert.equal(checkById(a, 'H3').status, 'warn');
  assert.match(checkById(a, 'H3').evidence, /not fully verifiable/);
  assert.doesNotMatch(checkById(a, 'H3').evidence, /UA default \(16px\) applies/);

  const mixed = miniRoutes(
    miniHtml('', '<title>t</title><style>html { font-size: 0.9rem; } .tiny { font-size: 9px; }</style>'),
  );
  const b = await runAudit('https://mini.example', { fetcher: fetcherFor(mixed).fetcher });
  assert.equal(checkById(b, 'H3').status, 'warn');
  assert.match(checkById(b, 'H3').evidence, /base \(html\) font-size: 0\.9rem \(relative/);
});

// -- round-4 hardening -----------------------------------------------------

test('A3 warns when XML is well-formed but not a sitemap (wrong root element)', async () => {
  const routes = miniRoutes(miniHtml(''));
  routes.set(
    'https://mini.example/sitemap.xml',
    res({
      status: 200,
      headers: { 'content-type': 'application/xml' },
      body: '<?xml version="1.0"?><rss version="2.0"><channel></channel></rss>',
    }),
  );
  const report = await runAudit('https://mini.example', { fetcher: fetcherFor(routes).fetcher });
  assert.equal(checkById(report, 'A3').status, 'warn');
  assert.match(checkById(report, 'A3').evidence, /root element <rss> is not <urlset> or <sitemapindex>/);
});

test('A3 accepts a sitemapindex with entries', async () => {
  const routes = miniRoutes(miniHtml(''));
  routes.set(
    'https://mini.example/sitemap.xml',
    res({
      status: 200,
      headers: { 'content-type': 'application/xml' },
      body: '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>https://mini.example/sm1.xml</loc></sitemap></sitemapindex>',
    }),
  );
  const report = await runAudit('https://mini.example', { fetcher: fetcherFor(routes).fetcher });
  assert.equal(checkById(report, 'A3').status, 'pass');
  assert.match(checkById(report, 'A3').evidence, /<sitemapindex>/);
});

test('A8 warns when Contact values are not valid URIs', async () => {
  const routes = miniRoutes(miniHtml(''));
  routes.set(
    'https://mini.example/.well-known/security.txt',
    res({
      status: 200,
      headers: { 'content-type': 'text/plain' },
      body: 'Contact: security (at) mini.example\nExpires: 2030-01-01T00:00:00.000Z\n',
    }),
  );
  const report = await runAudit('https://mini.example', { fetcher: fetcherFor(routes).fetcher });
  assert.equal(checkById(report, 'A8').status, 'warn');
  assert.match(checkById(report, 'A8').evidence, /not valid URIs/);
});

test('H3 counts the font shorthand as a font-size declaration', async () => {
  const tiny = miniRoutes(
    miniHtml('', '<title>t</title><style>body { font: 8px/1.2 Arial; } .tiny { font: 10px/1.2 Arial; }</style>'),
  );
  const a = await runAudit('https://mini.example', { fetcher: fetcherFor(tiny).fetcher });
  assert.notEqual(checkById(a, 'H3').status, 'pass');
  assert.doesNotMatch(checkById(a, 'H3').evidence, /UA default \(16px\) applies/);
  assert.match(checkById(a, 'H3').evidence, /10px/);

  const relative = miniRoutes(
    miniHtml('', '<title>t</title><style>body { font: 1rem/1.5 sans-serif; }</style>'),
  );
  const b = await runAudit('https://mini.example', { fetcher: fetcherFor(relative).fetcher });
  assert.equal(checkById(b, 'H3').status, 'warn');
  assert.match(checkById(b, 'H3').evidence, /not fully verifiable/);

  const ok = miniRoutes(
    miniHtml('', '<title>t</title><style>body { font: 16px/1.5 sans-serif; }</style>'),
  );
  const c = await runAudit('https://mini.example', { fetcher: fetcherFor(ok).fetcher });
  assert.equal(checkById(c, 'H3').status, 'pass');
});

test('H1 rejects a malformed device-width token (device-widthx)', async () => {
  const routes = miniRoutes(
    miniHtml('', '<title>t</title><meta name="viewport" content="width=device-widthx, initial-scale=1">'),
  );
  const report = await runAudit('https://mini.example', { fetcher: fetcherFor(routes).fetcher });
  assert.equal(checkById(report, 'H1').status, 'warn');
  assert.match(checkById(report, 'H1').evidence, /malformed/);
});

test('A10 ignores commented-out WebMCP code', async () => {
  const routes = miniRoutes(
    miniHtml('<!-- <script>navigator.modelContext.registerTool({})</script> -->'),
  );
  const report = await runAudit('https://mini.example', { fetcher: fetcherFor(routes).fetcher });
  assert.equal(checkById(report, 'A10').status, 'not-applicable');
});

test('audit re-guards an effective URL reported by the fetch implementation', async () => {
  const routes = miniRoutes(miniHtml(''));
  const base = mockFetch(routes);
  const fetchImpl = async (url, opts) => {
    const r = await base(url, opts);
    if (String(url) === 'https://mini.example/') {
      return { ...r, url: 'http://169.254.169.254/latest/meta-data/' };
    }
    return r;
  };
  const fetcher = createFetcher({ fetchImpl, timeoutMs: 5000, retries: 0, resolveHost: PUBLIC_RESOLVE });
  const report = await runAudit('https://mini.example', { fetcher });
  assert.equal(report.overallLevel, 'unreachable');
  assert.match(checkById(report, 'H1').evidence, /final URL rejected by SSRF guard/);
});

test('pinnedLookup returns only validated addresses (no second resolution)', async () => {
  const lookup = pinnedLookup(['93.184.216.34', '2606:2800:220:1:248:1893:25c8:1946']);
  const single = await new Promise((resolve, reject) =>
    lookup('rebind.example', {}, (err, address, family) =>
      err ? reject(err) : resolve({ address, family }),
    ),
  );
  assert.deepEqual(single, { address: '93.184.216.34', family: 4 });
  const all = await new Promise((resolve, reject) =>
    lookup('rebind.example', { all: true }, (err, rows) => (err ? reject(err) : resolve(rows))),
  );
  assert.deepEqual(
    all.map((r) => r.address),
    ['93.184.216.34', '2606:2800:220:1:248:1893:25c8:1946'],
  );
  const emptyErr = await new Promise((resolve) =>
    pinnedLookup([])('x.example', {}, (err) => resolve(err)),
  );
  assert.match(String(emptyErr && emptyErr.message), /no validated address/);
});

test('default transport connects to the pinned address via lookup (loopback server)', async () => {
  const http = await import('node:http');
  const server = http.createServer((req, res) => {
    res.writeHead(200, { 'content-type': 'text/plain' });
    res.end('pinned-ok');
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  try {
    const res = await defaultHttpFetch(`http://pinned.invalid:${port}/`, {
      method: 'GET',
      headers: { 'user-agent': 'test' },
      signal: AbortSignal.timeout(3000),
      lookup: pinnedLookup(['127.0.0.1']),
    });
    assert.equal(res.status, 200);
    const text = await new Response(res.body).text();
    assert.equal(text, 'pinned-ok');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('A3 counts only active <url> entries (comments, PIs and CDATA are inactive markup)', async () => {
  const commented = miniRoutes(miniHtml(''));
  commented.set(
    'https://mini.example/sitemap.xml',
    res({
      status: 200,
      headers: { 'content-type': 'application/xml' },
      body: '<urlset><!-- <url><loc>https://inactive.example/</loc></url> --></urlset>',
    }),
  );
  const a = await runAudit('https://mini.example', { fetcher: fetcherFor(commented).fetcher });
  assert.equal(checkById(a, 'A3').status, 'warn');
  assert.match(checkById(a, 'A3').evidence, /0 <url> entries/);

  const pi = miniRoutes(miniHtml(''));
  pi.set(
    'https://mini.example/sitemap.xml',
    res({
      status: 200,
      headers: { 'content-type': 'application/xml' },
      body: '<urlset><?styling <url><loc>https://inactive.example/</loc></url> ?></urlset>',
    }),
  );
  const b = await runAudit('https://mini.example', { fetcher: fetcherFor(pi).fetcher });
  assert.equal(checkById(b, 'A3').status, 'warn');
  assert.match(checkById(b, 'A3').evidence, /0 <url> entries/);
});

test('H3 treats unresolved font shorthands (var/calc) as unresolved, never the UA default', async () => {
  for (const css of ['body { font: var(--body-font); }', 'body { font: calc(8px + 0px) Arial; }']) {
    const routes = miniRoutes(miniHtml('', `<title>t</title><style>${css}</style>`));
    const report = await runAudit('https://mini.example', { fetcher: fetcherFor(routes).fetcher });
    const h3 = checkById(report, 'H3');
    assert.equal(h3.status, 'warn', css);
    assert.match(h3.evidence, /not fully verifiable/);
    assert.doesNotMatch(h3.evidence, /UA default \(16px\) applies/);
  }
});

// -- level thresholds (unit) -------------------------------------------------

test('level thresholds: ready/partial/not-ready boundaries per the frozen formula', () => {
  const mk = (statuses) => statuses.map((status, i) => ({ id: `C${i}`, layer: 'human', status }));
  assert.equal(computeLevel(mk([...Array(14).fill('pass'), 'warn'])), 'ready'); // 29/30
  assert.equal(computeLevel(mk([...Array(13).fill('pass'), 'fail', 'fail'])), 'partial'); // 26/30 with fail
  assert.equal(computeLevel(mk(Array(15).fill('warn'))), 'partial'); // exactly 0.5
  assert.equal(computeLevel(mk([...Array(7).fill('pass'), ...Array(3).fill('warn')])), 'ready'); // exactly 0.85, no fail
  assert.equal(computeLevel(mk([...Array(6).fill('pass'), ...Array(3).fill('warn'), ...Array(1).fill('not-applicable')])), 'partial'); // 15/20
  assert.equal(computeLevel(mk([...Array(8).fill('pass'), ...Array(7).fill('not-applicable')])), 'ready'); // 16/16
  assert.equal(computeLevel(mk([])), 'not-ready'); // zero scored checks
  assert.equal(computeLevel(mk(Array(15).fill('fail'))), 'not-ready'); // share 0
  assert.equal(computeLevel(mk([...Array(7).fill('pass'), ...Array(3).fill('warn'), ...Array(5).fill('fail')])), 'partial');
});
