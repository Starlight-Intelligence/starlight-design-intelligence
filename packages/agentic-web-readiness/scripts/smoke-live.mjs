#!/usr/bin/env node
/**
 * Live smoke run (network-dependent, run manually — not part of the test
 * suite). Audits the given URLs, defaulting to the three estate properties,
 * and writes report JSON (and HTML once the renderer module has landed) under
 * <home>/starlight/logs/agentic-web-readiness/<date>/ (override the logs root
 * with STARLIGHT_LOGS_DIR) unless --out names another directory.
 *
 * Run: node packages/agentic-web-readiness/scripts/smoke-live.mjs [url ...] [--out <dir>] [--gift]
 * Exit: 0 on success, 3 on audit runtime failure (per the CLI contract).
 */
import { existsSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { runCli } from '../src/cli.mjs';

const DEFAULT_URLS = ['agenticincome.ai', 'frankx.ai', 'realityarchitect.ai'];
const args = process.argv.slice(2);

const urls = [];
let outDir = null;
const passthrough = [];
for (let i = 0; i < args.length; i += 1) {
  const arg = args[i];
  if (arg === '--out') {
    const value = args[i + 1];
    if (!value) {
      console.error('usage error: --out requires a directory path');
      process.exitCode = 2;
      process.exit(2);
    }
    outDir = value;
    i += 1;
    continue;
  }
  (arg.startsWith('--') ? passthrough : urls).push(arg);
}

const logsRoot = process.env.STARLIGHT_LOGS_DIR || path.join(os.homedir(), 'starlight', 'logs');
const defaultDir = path.join(
  logsRoot,
  'agentic-web-readiness',
  new Date().toISOString().slice(0, 10),
);
const dir = outDir ?? defaultDir;

const rendererPath = new URL('../src/render-html.mjs', import.meta.url);
const rendererLanded = existsSync(rendererPath);
if (!rendererLanded) {
  console.log('note: src/render-html.mjs not present yet — HTML output skipped (renderer lane pending)');
}

const targetUrls = urls.length > 0 ? urls : DEFAULT_URLS;
const argv = [
  ...targetUrls,
  '--json',
  path.join(dir, 'report.json'),
  ...(rendererLanded ? ['--html', path.join(dir, 'report.html')] : []),
  '--timeout',
  '20000',
  ...passthrough,
];

console.log(`smoke-live: auditing ${targetUrls.join(', ')}`);
console.log(`output dir: ${dir}`);

const { exitCode, report } = await runCli(argv);

if (report) {
  for (const target of report.targets) {
    console.log(
      `  ${target.url} — ${target.overallLevel} (pass ${target.summary.pass}, warn ${target.summary.warn}, fail ${target.summary.fail}, n/a ${target.summary.notApplicable})`,
    );
  }
}
console.log(`smoke-live exit code: ${exitCode}`);
process.exitCode = exitCode;
