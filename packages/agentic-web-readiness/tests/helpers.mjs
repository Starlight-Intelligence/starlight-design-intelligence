/**
 * Test helpers: an offline guard, a mock-fetch factory and fixture route
 * builders. Zero live network calls — globalThis.fetch is stubbed to throw at
 * module load, and every engine call goes through the injected fetchImpl.
 */
import { readFile } from 'node:fs/promises';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

// ---- offline guard --------------------------------------------------------

export const REAL_FETCH = globalThis.fetch;

globalThis.fetch = function blockedFetch() {
  throw new Error('LIVE NETWORK CALL BLOCKED IN TESTS (globalThis.fetch stubbed to throw)');
};

/**
 * Offline DNS resolver for tests: treats every test hostname as a public
 * address so hostname resolution never touches the network.
 */
export const PUBLIC_RESOLVE = async () => ['93.184.216.34'];

// ---- mock responses -------------------------------------------------------

export function res({ status = 200, headers = {}, body = '' } = {}) {
  return { ok: status >= 200 && status < 300, status, headers, text: async () => body };
}

export function networkError(message = 'simulated network failure') {
  return new Error(message);
}

/**
 * mockFetch(routes) — exact-URL map. Unmapped URLs answer HTTP 404 (plain
 * text). A route value that is an Error is thrown (network failure, retried).
 * `fetchImpl.calls` records every requested URL.
 */
export function mockFetch(routes = new Map(), { onUrl } = {}) {
  const calls = [];
  async function fetchImpl(url) {
    const key = String(url);
    calls.push(key);
    if (onUrl) onUrl(key);
    const route = routes.get(key);
    if (route === undefined) {
      return res({ status: 404, headers: { 'content-type': 'text/plain' }, body: 'not found' });
    }
    if (route instanceof Error) throw route;
    return route;
  }
  fetchImpl.calls = calls;
  return fetchImpl;
}

// ---- fixture loading ------------------------------------------------------

function fixtureUrl(name) {
  return new URL(`../fixtures/${name}`, import.meta.url);
}

function guessType(name) {
  if (name.endsWith('.html')) return 'text/html; charset=utf-8';
  if (name.endsWith('.css')) return 'text/css; charset=utf-8';
  if (name.endsWith('.json')) return 'application/json';
  if (name.endsWith('.xml')) return 'application/xml; charset=utf-8';
  return 'text/plain; charset=utf-8';
}

async function textRoute(name, { status = 200, type } = {}) {
  const body = await readFile(fixtureUrl(name), 'utf8');
  return res({ status, headers: { 'content-type': type ?? guessType(name) }, body });
}

/**
 * Each builder returns a Map<url, response-ish> for one fixture site. Anything
 * not listed answers 404 via mockFetch's default.
 */
export async function readyRoutes() {
  const map = new Map();
  const add = (urlPath, name, opts) => map.set(`https://ready.example${urlPath}`, textRoute(name, opts));
  await Promise.all([
    add('/', 'ready-site.html'),
    add('/css/main.css', 'ready-main.css'),
    add('/llms.txt', 'ready-llms.txt'),
    add('/llms-full.txt', 'ready-llms-full.txt'),
    add('/robots.txt', 'ready-robots.txt'),
    add('/sitemap.xml', 'ready-sitemap.xml'),
    add('/.well-known/mcp.json', 'ready-mcp.json'),
    add('/.well-known/agent.json', 'ready-agent.json'),
    add('/.well-known/agent-card.json', 'ready-agent-card.json'),
    add('/.well-known/security.txt', 'ready-security.txt'),
    add('/.well-known/oauth-protected-resource', 'ready-oauth.json'),
    add('/api/mcp', 'ready-mcp-endpoint.json'),
  ]);
  const routes = new Map();
  for (const [key, promise] of map.entries()) routes.set(key, await promise);
  return routes;
}

export async function partialRoutes() {
  const map = new Map();
  const add = (urlPath, name, opts) => map.set(`https://partial.example${urlPath}`, textRoute(name, opts));
  await Promise.all([
    add('/', 'partial-site.html'),
    add('/llms.txt', 'partial-llms.txt'),
    add('/robots.txt', 'partial-robots.txt'),
    add('/sitemap.xml', 'partial-sitemap.xml'),
    add('/.well-known/mcp.json', 'partial-mcp.json'),
    add('/.well-known/agent.json', 'partial-agent.json'),
    add('/.well-known/agent-card.json', 'partial-agent-card.json'),
    add('/.well-known/security.txt', 'partial-security.txt'),
  ]);
  const routes = new Map();
  for (const [key, promise] of map.entries()) routes.set(key, await promise);
  return routes;
}

export async function missingRoutes() {
  const map = new Map();
  map.set('https://missing.example/', await textRoute('missing-site.html'));
  return map;
}

export async function edgeRoutes() {
  const map = new Map();
  const add = (urlPath, name, opts) => map.set(`https://edge.example${urlPath}`, textRoute(name, opts));
  await Promise.all([
    add('/', 'edge-site.html'),
    add('/llms.txt', 'edge-llms.txt'),
    add('/robots.txt', 'edge-robots.txt'),
    add('/.well-known/agent.json', 'edge-agent.json'),
    add('/.well-known/oauth-protected-resource', 'edge-oauth.json'),
    add('/api/mcp', 'edge-mcp-endpoint.json'),
  ]);
  const routes = new Map();
  for (const [key, promise] of map.entries()) routes.set(key, await promise);
  return routes;
}

// ---- assertions helpers ---------------------------------------------------

/** { H1: 'pass', ... } keyed by check id, in fixed order. */
export function statusMap(report) {
  return Object.fromEntries(report.checks.map((c) => [c.id, c.status]));
}

export function checkById(report, id) {
  return report.checks.find((c) => c.id === id);
}

export function normalizeTimestamps(text) {
  return text
    .replace(/"generatedAt":\s*"[^"]*"/g, '"generatedAt": "<ts>"')
    .replace(/"auditedAt":\s*"[^"]*"/g, '"auditedAt": "<ts>"');
}

export function collector() {
  const chunks = [];
  return {
    chunks,
    write(chunk) {
      chunks.push(String(chunk));
    },
    text() {
      return chunks.join('');
    },
  };
}

export async function tempDir(prefix = 'awr-test-') {
  return mkdtemp(path.join(tmpdir(), prefix));
}
