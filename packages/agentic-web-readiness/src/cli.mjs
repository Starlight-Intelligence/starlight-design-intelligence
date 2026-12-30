/**
 * CLI front door. runCli is exported for tests (injected fetch/streams); the
 * executable wrapper lives in bin/audit.mjs.
 *
 * Exit codes:
 *   0 — every requested audit was performed (each target either completed or
 *       is reported as "unreachable"); findings never affect the exit code.
 *   2 — usage/input error: no URL, invalid URL or scheme, non-positive or
 *       non-numeric --timeout, missing option value, unknown option.
 *   3 — runtime failure: a target's sub-resource fetch failed after retries,
 *       an internal error escaped, or --html rendering failed. stderr names
 *       the failing target and the check id (or stage). When every target is
 *       unreachable the run also exits 3 ("no target completed", PRD §4.2).
 *
 * Determinism: checks run and appear in fixed order; JSON is emitted with a
 * 2-space indent and trailing newline; only generatedAt/auditedAt vary.
 */
import fs from 'node:fs/promises';
import fsSync from 'node:fs';
import path from 'node:path';
import { createFetcher } from './fetcher.mjs';
import { runAudit } from './audit.mjs';
import { UsageError, RuntimeAuditError, HtmlRenderError } from './errors.mjs';
import { normalizeTargetUrl } from './normalize.mjs';

export const TOOL_NAME = 'Starlight Agentic Web Readiness Audit';
export const TOOL_VERSION = '0.1.0';
export const SCHEMA_VERSION = '0.1.0';
export const DEFAULT_TIMEOUT_MS = 15000;

const USAGE_TEXT = [
  'Usage: node bin/audit.mjs <url> [url2 url3 ...] [--url <url>]... [--json <path>] [--html <path>] [--gift] [--timeout <ms>] [--fail-fast]',
  '  -h, --help       show this help and exit 0',
  '  --url <url>      additional target (repeatable)',
  '  --json <path>    write the report JSON to <path>',
  '  --html <path>    render a standalone HTML report to <path>',
  '  --gift           include the staged waitlist-gift section in the HTML report',
  '  --timeout <ms>   per-request timeout in milliseconds (default 15000)',
  '  --fail-fast      stop at the first runtime failure',
  '',
  'With no --json or --html the summary is printed to stdout.',
  'Exit codes: 0 every requested audit ran (findings never change the exit code);',
  '            2 usage or input error; 3 runtime failure or every target unreachable.',
  '',
].join('\n');

const KNOWN_OPTIONS = new Set(['--url', '--json', '--html', '--gift', '--timeout', '--fail-fast']);

export function parseArgs(argv) {
  const positional = [];
  let jsonPath = null;
  let htmlPath = null;
  let gift = false;
  let timeoutMs = DEFAULT_TIMEOUT_MS;
  let failFast = false;
  let endOfOptions = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (endOfOptions) {
      positional.push(arg);
      continue;
    }
    if (arg === '--help' || arg === '-h') {
      return { help: true, urls: [], jsonPath: null, htmlPath: null, gift: false, timeoutMs: DEFAULT_TIMEOUT_MS, failFast: false };
    }
    if (arg === '--') {
      endOfOptions = true;
      continue;
    }
    if (arg.startsWith('--')) {
      if (!KNOWN_OPTIONS.has(arg)) throw new UsageError(`unknown option: ${arg}`);
      if (arg === '--gift') {
        gift = true;
        continue;
      }
      if (arg === '--fail-fast') {
        failFast = true;
        continue;
      }
      const value = i + 1 < argv.length ? argv[i + 1] : undefined;
      if (value === undefined || value === '') throw new UsageError(`missing value for ${arg}`);
      if (value.startsWith('-')) {
        throw new UsageError(`missing value for ${arg} (option-looking argument "${value}" rejected)`);
      }
      i += 1;
      if (arg === '--url') positional.push(value);
      else if (arg === '--json') jsonPath = value;
      else if (arg === '--html') htmlPath = value;
      else if (arg === '--timeout') {
        if (!/^\d+$/.test(String(value)) || Number(value) <= 0) {
          throw new UsageError(`--timeout must be a positive integer (milliseconds), got "${value}"`);
        }
        timeoutMs = Number(value);
      }
      continue;
    }
    if (arg.startsWith('-') && arg.length > 1) throw new UsageError(`unknown option: ${arg}`);
    positional.push(arg);
  }

  if (positional.length === 0) {
    throw new UsageError('no target URL provided (pass one or more URLs, e.g. node bin/audit.mjs example.com)');
  }

  if (jsonPath && htmlPath && sameOutputPath(jsonPath, htmlPath)) {
    throw new UsageError(`--json and --html must not name the same output file: ${jsonPath}`);
  }

  const urls = [];
  const seen = new Set();
  for (const raw of positional) {
    const target = normalizeTargetUrl(raw);
    if (!seen.has(target.href)) {
      seen.add(target.href);
      urls.push(target.href);
    }
  }
  return { urls, jsonPath, htmlPath, gift, timeoutMs, failFast };
}

/**
 * Canonical form of an output path for aliasing detection: resolve to an
 * absolute path, resolve symlinks/junctions/8.3 names for the deepest existing
 * ancestor (keeping any not-yet-created tail), and lowercase on Windows.
 */
function canonicalOutputPath(p) {
  const abs = path.resolve(p);
  let current = abs;
  const tail = [];
  for (;;) {
    try {
      const real = fsSync.realpathSync.native
        ? fsSync.realpathSync.native(current)
        : fsSync.realpathSync(current);
      const joined = tail.length > 0 ? path.join(real, ...tail.reverse()) : real;
      return process.platform === 'win32' ? joined.toLowerCase() : joined;
    } catch {
      const parent = path.dirname(current);
      if (parent === current) break;
      tail.push(path.basename(current));
      current = parent;
    }
  }
  return process.platform === 'win32' ? abs.toLowerCase() : abs;
}

/**
 * True when two output paths name the same file: identical canonical path, the
 * same existing inode (hardlinks), or symlinked/junction aliases.
 */
function sameOutputPath(a, b) {
  if (canonicalOutputPath(a) === canonicalOutputPath(b)) return true;
  try {
    const sa = fsSync.statSync(a, { bigint: true });
    const sb = fsSync.statSync(b, { bigint: true });
    if (sa.ino !== 0n && sa.dev === sb.dev && sa.ino === sb.ino) return true;
  } catch {
    // a missing path cannot be aliased through an existing inode
  }
  return false;
}

async function writeTextFile(filePath, content) {
  const abs = path.isAbsolute(filePath) ? filePath : path.resolve(filePath);
  await fs.mkdir(path.dirname(abs), { recursive: true });
  await fs.writeFile(abs, content, 'utf8');
  return abs;
}

/**
 * The test seam for --html. Production imports src/render-html.mjs (built by
 * the renderer lane); if that module is missing or broken the run fails with
 * exit 3 and stage "html-render" — this lane does not ship a placeholder.
 */
async function renderReport(report, { includeGift, inject }) {
  if (typeof inject.renderHtml === 'function') {
    return inject.renderHtml(report, { includeGift });
  }
  let mod;
  try {
    mod = await import('./render-html.mjs');
  } catch (err) {
    throw new HtmlRenderError(
      `src/render-html.mjs could not be imported (renderer lane may not have landed yet): ${err?.message || err}`,
    );
  }
  if (typeof mod.renderHtml !== 'function') {
    throw new HtmlRenderError('src/render-html.mjs does not export a renderHtml function');
  }
  return mod.renderHtml(report, { includeGift });
}

export async function runCli(argv, inject = {}) {
  const stdout = inject.stdout ?? process.stdout;
  const stderr = inject.stderr ?? process.stderr;

  let parsed;
  try {
    parsed = parseArgs(argv);
  } catch (err) {
    if (err instanceof UsageError) {
      stderr.write(`usage error: ${err.message}\n${USAGE_TEXT}`);
      return { exitCode: 2 };
    }
    throw err;
  }

  if (parsed.help) {
    stdout.write(USAGE_TEXT);
    return { exitCode: 0 };
  }

  const fetcher = createFetcher({
    fetchImpl: inject.fetchImpl,
    timeoutMs: parsed.timeoutMs,
    retries: inject.retries ?? 2,
    resolveHost: inject.resolveHost,
  });

  const targets = [];
  const runtimeFailures = [];
  for (const url of parsed.urls) {
    try {
      const report = await runAudit(url, { fetcher });
      targets.push(report);
      if (report.overallLevel === 'unreachable') {
        stderr.write(`target unreachable: ${url} [homepage-fetch] ${report.checks[0].evidence}\n`);
        if (parsed.failFast) return { exitCode: 3 };
      }
    } catch (err) {
      if (err instanceof RuntimeAuditError) {
        stderr.write(`runtime failure: ${url} [${err.checkId}] ${err.message}\n`);
        if (parsed.failFast) return { exitCode: 3 };
        runtimeFailures.push({ url, stage: err.checkId });
      } else {
        stderr.write(`runtime failure: ${url} [internal] ${err?.stack || String(err)}\n`);
        return { exitCode: 3 };
      }
    }
  }

  if (runtimeFailures.length > 0 && targets.length === 0) {
    stderr.write(`audit aborted: ${runtimeFailures.length} target(s) failed at runtime; no report written\n`);
    return { exitCode: 3 };
  }

  const report = {
    schemaVersion: SCHEMA_VERSION,
    generatedAt: new Date().toISOString(),
    tool: { name: TOOL_NAME, version: TOOL_VERSION },
    targets,
  };

  stdout.write(`${TOOL_NAME} ${TOOL_VERSION}\n`);
  for (const t of targets) {
    stdout.write(
      `  ${t.url} — ${t.overallLevel} (pass ${t.summary.pass}, warn ${t.summary.warn}, fail ${t.summary.fail}, n/a ${t.summary.notApplicable})\n`,
    );
  }

  if (parsed.jsonPath) {
    try {
      const abs = await writeTextFile(parsed.jsonPath, `${JSON.stringify(report, null, 2)}\n`);
      stdout.write(`json written: ${abs}\n`);
    } catch (err) {
      stderr.write(`runtime failure: json write [json-write] ${err?.message || err}\n`);
      return { exitCode: 3 };
    }
  }

  if (parsed.htmlPath) {
    try {
      const html = await renderReport(report, { includeGift: parsed.gift, inject });
      const abs = await writeTextFile(parsed.htmlPath, html);
      stdout.write(`html written: ${abs}\n`);
    } catch (err) {
      stderr.write(`runtime failure: html render [html-render] ${err?.message || err}\n`);
      return { exitCode: 3 };
    }
  }

  if (runtimeFailures.length > 0) {
    stderr.write(
      `audit incomplete: ${runtimeFailures.length} target(s) failed at runtime; report covers ${targets.length} completed target(s)\n`,
    );
    return { exitCode: 3, report };
  }

  if (targets.every((t) => t.overallLevel === 'unreachable')) {
    stderr.write('audit failed: no target completed (all targets unreachable)\n');
    return { exitCode: 3, report };
  }

  return { exitCode: 0, report };
}
