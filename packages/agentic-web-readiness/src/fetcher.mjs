/**
 * createFetcher — the only network seam of the audit engine.
 *
 * Production uses globalThis.fetch. Tests inject `fetchImpl` (a mock) and
 * additionally stub globalThis.fetch to throw, proving no live network call
 * happens (tests/helpers.mjs sets that stub at module load).
 *
 * Behaviour:
 * - `retries` extra attempts on network errors only (fetch throws, timeout,
 *   body read failure). Default 2 retries → 3 attempts. HTTP 4xx/5xx statuses
 *   are results, never retried.
 * - Body is read with a hard byte cap (`capBytes`): oversized bodies are
 *   truncated and flagged so the report can say so honestly.
 * - Returns a result object instead of throwing:
 *     { url, status, ok, headers, body, bytes, truncated, error }
 *   `status: 0` + non-null `error` marks a network failure after all attempts.
 */

export const USER_AGENT =
  'StarlightAgenticWebReadinessAudit/0.1.0 (+https://github.com/Starlight-Intelligence/starlight-design-intelligence)';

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

export function createFetcher({ fetchImpl, timeoutMs = 15000, retries = 2 } = {}) {
  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) {
    throw new Error('createFetcher: timeoutMs must be a positive number of milliseconds');
  }
  const doFetch = fetchImpl ?? ((url, opts) => globalThis.fetch(url, opts));
  const attempts = Math.max(0, Math.floor(retries)) + 1;

  const fetchResource = async function (url, { capBytes = 1024 * 1024, method = 'GET', headers } = {}) {
    let lastError = null;
    for (let attempt = 0; attempt < attempts; attempt += 1) {
      try {
        const opts = {
          method,
          redirect: 'follow',
          headers: { 'user-agent': USER_AGENT, accept: '*/*', ...(headers ?? {}) },
        };
        if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
          opts.signal = AbortSignal.timeout(timeoutMs);
        }
        const res = await doFetch(url, opts);
        const { text, bytes, truncated } = await readBody(res, capBytes);
        return {
          url,
          status: res.status,
          ok: Boolean(res.ok),
          headers: headersToObject(res.headers),
          body: text,
          bytes,
          truncated,
          error: null,
        };
      } catch (err) {
        lastError = err; // network-level failure: retry, never a status retry
      }
    }
    const name = lastError && lastError.name ? lastError.name : 'Error';
    const message = lastError && lastError.message ? lastError.message : String(lastError);
    return {
      url,
      status: 0,
      ok: false,
      headers: {},
      body: null,
      bytes: 0,
      truncated: false,
      error: `${name}: ${message}`,
    };
  };

  return { fetch: fetchResource };
}
