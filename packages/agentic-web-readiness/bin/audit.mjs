#!/usr/bin/env node
/**
 * Starlight Agentic Web Readiness Audit — CLI entry point.
 * All behavior lives in src/cli.mjs (runCli is exported for tests).
 */
import { runCli } from '../src/cli.mjs';

runCli(process.argv.slice(2))
  .then(({ exitCode }) => {
    process.exitCode = exitCode;
  })
  .catch((error) => {
    console.error(`runtime failure: [internal] ${error?.stack || error}`);
    process.exitCode = 3;
  });
