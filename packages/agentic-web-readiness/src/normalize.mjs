import { UsageError } from './errors.mjs';

/**
 * Normalize a CLI target into { href, origin }.
 *
 * Accepts bare domains ("agenticincome.ai") and absolute http(s) URLs. Bare
 * domains default to https. A path on the input is kept: page-layer checks
 * (H1–H5) audit that exact URL, agent-layer well-known checks always audit the
 * origin. Non-http(s) schemes are usage errors (exit 2), not runtime failures.
 */
export function normalizeTargetUrl(input) {
  if (typeof input !== 'string' || input.trim() === '') {
    throw new UsageError(`invalid target URL: ${JSON.stringify(input ?? null)}`);
  }
  const raw = input.trim();
  const withScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(raw) ? raw : `https://${raw}`;
  let url;
  try {
    url = new URL(withScheme);
  } catch {
    throw new UsageError(`invalid target URL: ${input}`);
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new UsageError(`unsupported URL scheme "${url.protocol}" — audit targets must be http(s): ${input}`);
  }
  // Drop credentials; they would end up in the report.
  if (url.username || url.password) {
    throw new UsageError(`target URL must not carry credentials: ${input}`);
  }
  let href = url.origin + url.pathname;
  if (url.search) href += url.search;
  return { href, origin: url.origin };
}
