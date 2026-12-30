/**
 * CLI tests: arg parsing, exit codes 0/2/3, file outputs, fail-fast, HTML
 * seam. Same offline guard as audit.test.mjs (globalThis.fetch throws).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, writeFile, link } from 'node:fs/promises';
import path from 'node:path';

import { runCli, parseArgs, SCHEMA_VERSION, TOOL_NAME, TOOL_VERSION, DEFAULT_TIMEOUT_MS } from '../src/cli.mjs';
import { HtmlRenderError } from '../src/errors.mjs';
import {
  res,
  networkError,
  mockFetch,
  readyRoutes,
  partialRoutes,
  missingRoutes,
  collector,
  tempDir,
  PUBLIC_RESOLVE,
} from './helpers.mjs';

/** runCli with the offline DNS resolver pre-injected (tests never resolve DNS). */
const cli = (argv, opts = {}) => runCli(argv, { resolveHost: PUBLIC_RESOLVE, ...opts });

async function cliFetch() {
  const routes = new Map([
    ...(await readyRoutes()).entries(),
    ...(await partialRoutes()).entries(),
    ...(await missingRoutes()).entries(),
  ]);
  return mockFetch(routes);
}

const out = () => collector();
const err = () => collector();

test('exit 0 on a single completed target; stdout names the tool and the level', async () => {
  const fetchImpl = await cliFetch();
  const stdout = out();
  const stderr = err();
  const { exitCode, report } = await cli(['https://ready.example'], { fetchImpl, stdout, stderr });
  assert.equal(exitCode, 0);
  assert.equal(report.targets.length, 1);
  assert.equal(report.targets[0].overallLevel, 'ready');
  assert.match(stdout.text(), new RegExp(TOOL_NAME));
  assert.match(stdout.text(), /ready \(pass 15/);
  assert.equal(stderr.text(), '');
});

test('three URLs in one invocation produce three targets (AC3)', async () => {
  const fetchImpl = await cliFetch();
  const { exitCode, report } = await cli(
    ['https://ready.example', 'https://partial.example', 'https://missing.example'],
    { fetchImpl, stdout: out(), stderr: err() },
  );
  assert.equal(exitCode, 0);
  assert.equal(report.targets.length, 3);
  assert.deepEqual(report.targets.map((t) => t.overallLevel), ['ready', 'partial', 'not-ready']);
});

test('top-level JSON contract on the CLI report', async () => {
  const fetchImpl = await cliFetch();
  const { exitCode, report } = await cli(['https://ready.example'], { fetchImpl, stdout: out(), stderr: err() });
  assert.equal(exitCode, 0);
  assert.equal(report.schemaVersion, SCHEMA_VERSION);
  assert.match(report.generatedAt, /^\d{4}-\d{2}-\d{2}T/);
  assert.deepEqual(report.tool, { name: TOOL_NAME, version: TOOL_VERSION });
  assert.equal(Array.isArray(report.targets), true);
});

test('exit 2 on usage errors, with no network calls', async () => {
  const cases = [
    [],
    ['not a url'],
    ['ftp://example.com'],
    ['example.com', '--timeout', '0'],
    ['example.com', '--timeout', 'abc'],
    ['example.com', '--timeout', '-5'],
    ['example.com', '--json'],
    ['example.com', '--html'],
    ['example.com', '--json', '--html', 'out.html'],
    ['example.com', '--json', 'out/report.json', '--html', 'out/report.json'],
    ['example.com', '--json', './report.json', '--html', 'report.json'],
    ['example.com', '--url', '--json'],
    ['example.com', '--url'],
    ['example.com', '--wat'],
    ['example.com', '-x'],
  ];
  for (const argv of cases) {
    const fetchImpl = await cliFetch();
    const stderr = err();
    const { exitCode } = await cli(argv, { fetchImpl, stdout: out(), stderr });
    assert.equal(exitCode, 2, `expected exit 2 for ${JSON.stringify(argv)}`);
    assert.match(stderr.text(), /^usage error:/);
    assert.equal(fetchImpl.calls.length, 0, `no fetch for ${JSON.stringify(argv)}`);
  }
});

test('exit 3 when every target is unreachable; report still written when --json asked', async () => {
  const failing = async () => {
    throw networkError('connection refused');
  };
  const dir = await tempDir();
  const jsonPath = path.join(dir, 'report.json');
  const stdout = out();
  const stderr = err();
  const { exitCode, report } = await cli(
    ['https://down.example', '--json', jsonPath],
    { fetchImpl: failing, stdout, stderr },
  );
  assert.equal(exitCode, 3);
  assert.equal(report.targets.length, 1);
  assert.equal(report.targets[0].overallLevel, 'unreachable');
  assert.match(stderr.text(), /target unreachable: https:\/\/down\.example\/ \[homepage-fetch\]/);
  assert.match(stderr.text(), /no target completed/);
  const written = await readFile(jsonPath, 'utf8');
  assert.equal(JSON.parse(written).targets[0].overallLevel, 'unreachable');
});

/** Wrap a route mock so one host prefix throws (network failure) and all calls are recorded. */
function withFailingHost(base, badPrefix) {
  const calls = [];
  const failingFor = async (url, opts) => {
    calls.push(String(url));
    if (String(url).startsWith(badPrefix)) throw networkError('connection refused');
    return base(url, opts);
  };
  failingFor.calls = calls;
  return failingFor;
}

test('--fail-fast stops at the first unreachable target (second never requested)', async () => {
  const base = await cliFetch();
  const fetchImpl = withFailingHost(base, 'https://down.example');
  const stderr = err();
  const { exitCode } = await cli(
    ['https://down.example', 'https://ready.example', '--fail-fast'],
    { fetchImpl, stdout: out(), stderr },
  );
  assert.equal(exitCode, 3);
  assert.equal(
    fetchImpl.calls.some((u) => u.startsWith('https://ready.example')),
    false,
    'fail-fast must not audit the second target',
  );
});

test('mixed run: one unreachable + one complete exits 0 with a stderr warning', async () => {
  const base = await cliFetch();
  const fetchImpl = withFailingHost(base, 'https://down.example');
  const stderr = err();
  const { exitCode, report } = await cli(['https://down.example', 'https://ready.example'], {
    fetchImpl,
    stdout: out(),
    stderr,
  });
  assert.equal(exitCode, 0);
  assert.equal(report.targets.length, 2);
  assert.equal(report.targets[0].overallLevel, 'unreachable');
  assert.equal(report.targets[1].overallLevel, 'ready');
  assert.match(stderr.text(), /target unreachable: https:\/\/down\.example\//);
});

test('exit 3 on a sub-resource runtime failure; stderr names target and check id; no report written', async () => {
  const routes = await readyRoutes();
  routes.set('https://ready.example/robots.txt', networkError('robots down'));
  const fetchImpl = mockFetch(routes);
  const dir = await tempDir();
  const jsonPath = path.join(dir, 'should-not-exist.json');
  const stderr = err();
  const { exitCode } = await cli(['https://ready.example', '--json', jsonPath], {
    fetchImpl,
    stdout: out(),
    stderr,
  });
  assert.equal(exitCode, 3);
  assert.match(stderr.text(), /runtime failure: https:\/\/ready\.example\/ \[A2\]/);
  await assert.rejects(readFile(jsonPath, 'utf8'), /ENOENT/);
});

test('mixed run: one completed + one runtime failure exits 3 and keeps the completed report', async () => {
  const routes = new Map([
    ...(await readyRoutes()).entries(),
    ...(await partialRoutes()).entries(),
  ]);
  routes.set('https://partial.example/robots.txt', networkError('robots down'));
  const fetchImpl = mockFetch(routes);
  const dir = await tempDir();
  const jsonPath = path.join(dir, 'partial.json');
  const stderr = err();
  const { exitCode, report } = await cli(
    ['https://ready.example', 'https://partial.example', '--json', jsonPath],
    { fetchImpl, stdout: out(), stderr },
  );
  assert.equal(exitCode, 3);
  assert.equal(report.targets.length, 1);
  assert.equal(report.targets[0].url, 'https://ready.example/');
  assert.match(stderr.text(), /runtime failure: https:\/\/partial\.example\/ \[A2\]/);
  assert.match(stderr.text(), /audit incomplete: 1 target\(s\) failed at runtime; report covers 1 completed target\(s\)/);
  const written = JSON.parse(await readFile(jsonPath, 'utf8'));
  assert.equal(written.targets.length, 1);
  assert.equal(written.targets[0].overallLevel, 'ready');
});

test('--fail-fast stops at the first runtime failure', async () => {
  const routes = await readyRoutes();
  routes.set('https://ready.example/robots.txt', networkError('robots down'));
  const fetchImpl = mockFetch(routes);
  const stderr = err();
  const { exitCode } = await cli(
    ['https://ready.example', 'https://partial.example', '--fail-fast'],
    { fetchImpl, stdout: out(), stderr },
  );
  assert.equal(exitCode, 3);
  assert.equal(
    fetchImpl.calls.some((u) => u.startsWith('https://partial.example')),
    false,
  );
});

test('--json writes valid JSON (2-space indent, trailing newline) to a temp dir', async () => {
  const fetchImpl = await cliFetch();
  const dir = await tempDir();
  const jsonPath = path.join(dir, 'nested', 'report.json');
  const { exitCode } = await cli(['https://ready.example', '--json', jsonPath], {
    fetchImpl,
    stdout: out(),
    stderr: err(),
  });
  assert.equal(exitCode, 0);
  const text = await readFile(jsonPath, 'utf8');
  assert.ok(text.endsWith('\n'));
  const parsed = JSON.parse(text);
  assert.equal(parsed.schemaVersion, SCHEMA_VERSION);
  assert.equal(parsed.targets.length, 1);
  assert.ok(text.includes('\n  "schemaVersion"'), '2-space indentation expected');
});

test('--html calls the renderer with the report and writes its output', async () => {
  const fetchImpl = await cliFetch();
  const dir = await tempDir();
  const htmlPath = path.join(dir, 'report.html');
  const seen = [];
  const renderHtml = (report, options) => {
    seen.push(options);
    return `<html>targets=${report.targets.length}</html>`;
  };
  const { exitCode } = await cli(['https://ready.example', '--html', htmlPath], {
    fetchImpl,
    stdout: out(),
    stderr: err(),
    renderHtml,
  });
  assert.equal(exitCode, 0);
  assert.deepEqual(seen, [{ includeGift: false }]);
  assert.equal(await readFile(htmlPath, 'utf8'), '<html>targets=1</html>');
});

test('--gift passes includeGift: true to the renderer', async () => {
  const fetchImpl = await cliFetch();
  const dir = await tempDir();
  const htmlPath = path.join(dir, 'gift.html');
  const seen = [];
  const renderHtml = (report, options) => {
    seen.push(options);
    return '<html>gift</html>';
  };
  const { exitCode } = await cli(['https://ready.example', '--html', htmlPath, '--gift'], {
    fetchImpl,
    stdout: out(),
    stderr: err(),
    renderHtml,
  });
  assert.equal(exitCode, 0);
  assert.deepEqual(seen, [{ includeGift: true }]);
});

test('--html exits 3 when the renderer throws; stderr names the stage', async () => {
  const fetchImpl = await cliFetch();
  const dir = await tempDir();
  const stderr = err();
  const renderHtml = () => {
    throw new HtmlRenderError('renderer exploded');
  };
  const { exitCode } = await cli(['https://ready.example', '--html', path.join(dir, 'broken.html')], {
    fetchImpl,
    stdout: out(),
    stderr,
    renderHtml,
  });
  assert.equal(exitCode, 3);
  assert.match(stderr.text(), /\[html-render\]/);
});

test('duplicate URLs are audited once; bare domains normalize to https origin', async () => {
  const fetchImpl = await cliFetch();
  const { exitCode, report } = await cli(
    ['https://ready.example', 'ready.example', '--url', 'https://ready.example/'],
    { fetchImpl, stdout: out(), stderr: err() },
  );
  assert.equal(exitCode, 0);
  assert.equal(report.targets.length, 1);
  assert.equal(report.targets[0].url, 'https://ready.example/');
});

test('parseArgs rejects aliased output paths (hardlink alias of the same file)', async () => {
  const dir = await tempDir();
  const a = path.join(dir, 'report.json');
  const b = path.join(dir, 'alias.json');
  await writeFile(a, 'x', 'utf8');
  try {
    await link(a, b);
  } catch {
    // filesystem without hardlink support: same-path detection is covered elsewhere
    return;
  }
  assert.throws(
    () => parseArgs(['example.com', '--json', a, '--html', b]),
    /must not name the same output file/,
  );
});

test('--help and -h print usage to stdout and exit 0, with no network calls', async () => {
  for (const flag of ['--help', '-h']) {
    const fetchImpl = await cliFetch();
    const stdout = out();
    const stderr = err();
    const { exitCode } = await cli([flag], { fetchImpl, stdout, stderr });
    assert.equal(exitCode, 0, flag);
    assert.match(stdout.text(), /^Usage: node bin\/audit\.mjs/);
    assert.match(stdout.text(), /--gift/);
    assert.match(stdout.text(), /Exit codes:/);
    assert.equal(stderr.text(), '');
    assert.equal(fetchImpl.calls.length, 0);
  }
});

test('parseArgs: option matrix', () => {
  const parsed = parseArgs(['a.example', 'b.example', '--url', 'c.example', '--json', 'j.json', '--html', 'h.html', '--gift', '--timeout', '2500', '--fail-fast']);
  assert.deepEqual(parsed.urls, ['https://a.example/', 'https://b.example/', 'https://c.example/']);
  assert.equal(parsed.jsonPath, 'j.json');
  assert.equal(parsed.htmlPath, 'h.html');
  assert.equal(parsed.gift, true);
  assert.equal(parsed.timeoutMs, 2500);
  assert.equal(parsed.failFast, true);

  const defaults = parseArgs(['a.example']);
  assert.equal(defaults.timeoutMs, DEFAULT_TIMEOUT_MS);
  assert.equal(defaults.gift, false);
  assert.equal(defaults.failFast, false);

  const dashDash = parseArgs(['--', '--weird-url.example']);
  assert.deepEqual(dashDash.urls, ['https://--weird-url.example/']);

  assert.throws(() => parseArgs(['--timeout', '0']), /positive integer/);
  assert.throws(() => parseArgs(['--bogus']), /unknown option/);
  assert.throws(() => parseArgs([]), /no target URL/);
  assert.throws(() => parseArgs(['a.example', '--json', '--html', 'x.html']), /missing value for --json/);
  assert.throws(() => parseArgs(['a.example', '--url', '--json']), /missing value for --url/);
});
