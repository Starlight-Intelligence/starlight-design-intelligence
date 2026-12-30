/**
 * createFetcher — the only network seam of the audit engine.
 *
 * Production uses `defaultHttpFetch` (node:http/https.request) with the
 * validated DNS address pinned into the socket connection via `lookup`, so the
 * connection goes to exactly the address `resolvedHostGuard` approved — a
 * second DNS answer cannot rebind the request. Tests inject `fetchImpl` (a
 * mock) and additionally stub globalThis.fetch to throw, proving no live
 * network call happens (tests/helpers.mjs sets that stub at module load).
 *
 * Behaviour:
 * - `retries` extra attempts on network errors only (fetch throws, timeout,
 *   body read failure). Default 2 retries → 3 attempts. HTTP 4xx/5xx statuses
 *   are results, never retried.
 * - Body is read with a hard byte cap (`capBytes`): oversized bodies are
 *   truncated and flagged so the report can say so honestly.
 * - Every request hop is guarded: redirects are always followed manually and
 *   checked against `redirectGuard` (default: public http(s) guard for the
 *   requested origin), and the hostname is resolved (`resolveHost`, default
 *   real DNS) so a public-facing name that resolves to a private, loopback,
 *   link-local or reserved address is rejected before any request is made.
 * - Returns a result object instead of throwing:
 *     { url, effectiveUrl, status, ok, headers, body, bytes, truncated, error }
 *   `url` is the requested URL; `effectiveUrl` is the final URL after redirects
 *   (`res.url` when the fetch implementation exposes it, otherwise `url`).
 *   `status: 0` + non-null `error` marks a network failure after all attempts.
 */
import { lookup } from 'node:dns/promises';
import http from 'node:http';
import https from 'node:https';
import net from 'node:net';
import { Readable } from 'node:stream';
import { guardEndpointUrl, resolvedHostGuard } from './url-guard.mjs';

async function defaultResolveHost(hostname) {
  const rows = await lookup(hostname, { all: true, verbatim: true });
  return rows.map((row) => row.address);
}

/**
 * Build an http.request-compatible `lookup` that returns only the addresses
 * already validated by resolvedHostGuard. The socket therefore connects to the
 * validated address (closing the DNS-rebinding TOCTOU gap) and never performs
 * a second, independent DNS resolution.
 */
export function pinnedLookup(addresses) {
  const list = (Array.isArray(addresses) ? addresses : [addresses])
    .map((entry) => (typeof entry === 'string' ? entry : entry && entry.address))
    .filter((address) => typeof address === 'string' && net.isIP(address) !== 0);
  return (hostname, options, callback) => {
    const cb = typeof options === 'function' ? options : callback;
    const opts = typeof options === 'object' && options !== null ? options : {};
    if (list.length === 0) {
      cb(new Error(`no validated address for ${hostname}`));
      return;
    }
    if (opts.all) {
      cb(null, list.map((address) => ({ address, family: net.isIP(address) })));
      return;
    }
    cb(null, list[0], net.isIP(list[0]));
  };
}

/**
 * Default production transport: node:http/https.request with the validated
 * address pinned via `lookup`, manual redirects (http requests never follow
 * them), timeout via AbortSignal, and a web ReadableStream body so the
 * caller's byte cap applies to the live byte stream.
 */
export function defaultHttpFetch(url, opts = {}) {
  const target = new URL(url);
  const mod = target.protocol === 'https:' ? https : http;
  const { method = 'GET', headers = {}, signal, lookup: pinned } = opts;
  return new Promise((resolve, reject) => {
    const req = mod.request(
      target,
      {
        method,
        headers,
        signal,
        lookup: typeof pinned === 'function' ? pinned : undefined,
        ...(target.protocol === 'https:' ? { servername: target.hostname } : {}),
      },
      (res) => {
        const status = res.statusCode ?? 0;
        resolve({
          status,
          ok: status >= 200 && status < 300,
          url: target.href,
          headers: res.headers,
          body: Readable.toWeb(res),
        });
      },
    );
    req.on('error', reject);
    req.end();
  });
}

export const USER_AGENT =
  'StarlightAgenticWebReadinessAudit/0.1.0 (+https://github.com/Starlight-Intelligence/starlight-design-intelligence)';

const MAX_REDIRECTS = 5;

function failed(url, effectiveUrl, error) {
  return {
    url,
    effectiveUrl,
    status: 0,
    ok: false,
    headers: {},
    body: null,
    bytes: 0,
    truncated: false,
    error,
  };
}

export function headersToObject(headers) {
  const out = {};
  if (!headers) return out;
  if (typeof headers.forEach === 'function') {
    headers.forEach((value, key) => {
      out[String(key).toLowerCase()] = String(value);
    });
    return out;
  }
  if (typeof headers === 'object') {
    for (const [key, value] of Object.entries(headers)) {
      out[String(key).toLowerCase()] = String(value);
    }
  }
  return out;
}

async function readBody(res, capBytes) {
  // Real fetch responses (Node 24 undici) expose a byte stream: read with the
  // cap enforced for real. Mock responses in tests expose `.text()`: read and
  // slice (the cap is still honoured for the report).
  if (res && res.body && typeof res.body.getReader === 'function') {
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let text = '';
    let bytes = 0;
    let truncated = false;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > capBytes) {
        truncated = true;
        const keep = value.byteLength - (bytes - capBytes);
        if (keep > 0) text += decoder.decode(value.subarray(0, keep), { stream: true });
        try {
          await reader.cancel();
        } catch {
          // cancelling an already-consumed stream is fine
        }
        break;
      }
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
    return { text, bytes: Math.min(bytes, capBytes), truncated };
  }
  const raw = res && typeof res.text === 'function' ? await res.text() : '';
  if (raw.length > capBytes) {
    return { text: raw.slice(0, capBytes), bytes: capBytes, truncated: true };
  }
  return { text: raw, bytes: raw.length, truncated: false };
}

export function createFetcher({ fetchImpl, timeoutMs = 15000, retries = 2, resolveHost = defaultResolveHost } = {}) {
  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) {
    throw new Error('createFetcher: timeoutMs must be a positive number of milliseconds');
  }
  const usesDefaultTransport = typeof fetchImpl !== 'function';
  const doFetch = usesDefaultTransport ? defaultHttpFetch : fetchImpl;
  const attempts = Math.max(0, Math.floor(retries)) + 1;

  const fetchResource = async function (
    url,
    { capBytes = 1024 * 1024, method = 'GET', headers, redirectGuard } = {},
  ) {
    // Never follow redirects implicitly: even without an explicit guard, every
    // hop must pass the public-endpoint guard of the requested origin.
    const guard = redirectGuard ?? ((next) => guardEndpointUrl(next, url));
    let lastError = null;
    for (let attempt = 0; attempt < attempts; attempt += 1) {
      try {
        let currentUrl = url;
        for (let hop = 0; ; hop += 1) {
          if (hop === 0) {
            const firstHop = guard(currentUrl);
            if (!firstHop || !firstHop.ok) {
              return failed(
                url,
                currentUrl,
                `BlockedHost: target URL ${currentUrl} rejected (${firstHop?.reason || 'rejected'})`,
              );
            }
            if (typeof firstHop.url === 'string' && firstHop.url !== '') currentUrl = firstHop.url;
          }
          const hostCheck = await resolvedHostGuard(currentUrl, resolveHost);
          if (!hostCheck.ok) {
            return failed(url, currentUrl, `BlockedHost: ${hostCheck.reason}`);
          }
          const opts = {
            method,
            redirect: 'manual',
            headers: { 'user-agent': USER_AGENT, accept: '*/*', ...(headers ?? {}) },
          };
          if (usesDefaultTransport) {
            // Pin the socket to the addresses resolvedHostGuard just approved.
            opts.lookup = pinnedLookup(hostCheck.addresses);
          }
          if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
            opts.signal = AbortSignal.timeout(timeoutMs);
          }
          const res = await doFetch(currentUrl, opts);
          const resHeaders = headersToObject(res.headers);
          if (
            [301, 302, 303, 307, 308].includes(res.status) &&
            typeof resHeaders.location === 'string' &&
            resHeaders.location !== ''
          ) {
            // Redirect targets on guarded requests must pass the same SSRF
            // guard as the manifest-declared URL itself.
            try {
              if (res.body && typeof res.body.cancel === 'function') await res.body.cancel();
            } catch {
              // body cancellation is best effort
            }
            if (hop >= MAX_REDIRECTS) {
              return failed(url, currentUrl, `TooManyRedirects: more than ${MAX_REDIRECTS} redirects`);
            }
            let nextUrl;
            try {
              nextUrl = new URL(resHeaders.location, currentUrl).href;
            } catch {
              return failed(url, currentUrl, `InvalidRedirect: cannot parse Location "${resHeaders.location}"`);
            }
            const check = guard(nextUrl);
            if (!check || !check.ok) {
              return failed(
                url,
                currentUrl,
                `BlockedRedirect: redirect to ${nextUrl} rejected (${check?.reason || 'rejected'})`,
              );
            }
            currentUrl = check.url || nextUrl;
            continue;
          }
          const { text, bytes, truncated } = await readBody(res, capBytes);
          return {
            url,
            effectiveUrl:
              typeof res.url === 'string' && res.url !== '' ? res.url : currentUrl,
            status: res.status,
            ok: Boolean(res.ok),
            headers: resHeaders,
            body: text,
            bytes,
            truncated,
            error: null,
          };
        }
      } catch (err) {
        lastError = err; // network-level failure: retry, never a status retry
      }
    }
    const name = lastError && lastError.name ? lastError.name : 'Error';
    const message = lastError && lastError.message ? lastError.message : String(lastError);
    return failed(url, url, `${name}: ${message}`);
  };

  return { fetch: fetchResource };
}
