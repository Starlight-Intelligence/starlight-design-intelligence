/**
 * Grounding catalog for the 15 checks.
 *
 * Every record was measured live on 2026-12-21 by the spawning session
 * (HTTP 200): title, url, publisher, grounding timestamp and status are
 * recorded here and cited verbatim in every emitted check. The audit itself
 * never re-fetches these URLs at runtime — `scripts/verify-sources.mjs` is the
 * tool that re-fetches them and exits non-zero on any non-200.
 *
 * Gap vs PRD §4.2: the PRD also asks for a content hash per record. Hashes are
 * measured facts and none were handed to this lane, so the field is omitted
 * rather than invented. Recorded as an open gap in the lane report.
 */

export const GROUNDING_DATE = '2026-12-21T00:00:00.000Z';
export const GROUNDING_STATUS = 200;

const WCAG_URL = 'https://www.w3.org/TR/WCAG22/';

export const SOURCES = {
  H1: {
    title: 'WCAG 2.2 — 1.4.4 Resize text',
    url: WCAG_URL,
    publisher: 'W3C',
    fetchedAt: GROUNDING_DATE,
    status: GROUNDING_STATUS,
  },
  H2: {
    title: 'CSS Custom Properties for Cascading Variables Module Level 1',
    url: 'https://www.w3.org/TR/css-variables-1/',
    publisher: 'W3C',
    fetchedAt: GROUNDING_DATE,
    status: GROUNDING_STATUS,
  },
  H3: {
    title: 'WCAG 2.2 — 1.4.4 Resize text',
    url: WCAG_URL,
    publisher: 'W3C',
    fetchedAt: GROUNDING_DATE,
    status: GROUNDING_STATUS,
  },
  H4: {
    title: 'WCAG 2.2 — 2.4.7 Focus Visible / 2.4.11 Focus Not Obscured',
    url: WCAG_URL,
    publisher: 'W3C',
    fetchedAt: GROUNDING_DATE,
    status: GROUNDING_STATUS,
  },
  H5: {
    title: 'WCAG 2.2 — 3.1.1 Language of Page / 2.4.2 Page Titled',
    url: WCAG_URL,
    publisher: 'W3C',
    fetchedAt: GROUNDING_DATE,
    status: GROUNDING_STATUS,
  },
  A1: {
    title: 'llms.txt standard v2.1 (llmstxt.org)',
    url: 'https://llmstxt.org/',
    publisher: 'llmstxt.org',
    fetchedAt: GROUNDING_DATE,
    status: GROUNDING_STATUS,
  },
  A2: {
    title: 'RFC 9309 — Robots Exclusion Protocol',
    url: 'https://www.rfc-editor.org/rfc/rfc9309.txt',
    publisher: 'IETF',
    fetchedAt: GROUNDING_DATE,
    status: GROUNDING_STATUS,
  },
  A3: {
    title: 'Sitemaps protocol',
    url: 'https://www.sitemaps.org/protocol.html',
    publisher: 'sitemaps.org',
    fetchedAt: GROUNDING_DATE,
    status: GROUNDING_STATUS,
  },
  A4: {
    title: 'Schema.org',
    url: 'https://schema.org/',
    publisher: 'Schema.org',
    fetchedAt: GROUNDING_DATE,
    status: GROUNDING_STATUS,
  },
  A5: {
    title: 'A2A Protocol v1.0.0 — AgentCard',
    url: 'https://a2a-protocol.org/latest/specification/',
    publisher: 'A2A Protocol',
    fetchedAt: GROUNDING_DATE,
    status: GROUNDING_STATUS,
  },
  A6: {
    title: 'Model Context Protocol specification 2025-06-18 — Lifecycle',
    url: 'https://modelcontextprotocol.io/specification/2025-06-18/basic/lifecycle',
    publisher: 'modelcontextprotocol.io',
    fetchedAt: GROUNDING_DATE,
    status: GROUNDING_STATUS,
  },
  A7: {
    title: 'Model Context Protocol specification 2025-06-18 — Authorization',
    url: 'https://modelcontextprotocol.io/specification/2025-06-18/basic/authorization',
    publisher: 'modelcontextprotocol.io',
    fetchedAt: GROUNDING_DATE,
    status: GROUNDING_STATUS,
  },
  A8: {
    title: 'RFC 9116 — A File Format to Aid in Security Vulnerability Disclosure',
    url: 'https://www.rfc-editor.org/rfc/rfc9116.txt',
    publisher: 'IETF',
    fetchedAt: GROUNDING_DATE,
    status: GROUNDING_STATUS,
  },
  A9: {
    title: 'RFC 9728 — OAuth 2.0 Protected Resource Metadata',
    url: 'https://www.rfc-editor.org/rfc/rfc9728.txt',
    publisher: 'IETF',
    fetchedAt: GROUNDING_DATE,
    status: GROUNDING_STATUS,
  },
  A10: {
    title: 'WebMCP (Web Machine Learning Community Group)',
    url: 'https://webmachinelearning.github.io/webmcp/',
    publisher: 'W3C Web Machine Learning CG',
    fetchedAt: GROUNDING_DATE,
    status: GROUNDING_STATUS,
  },
};

/** Contract-shaped source object emitted inside every check. */
export function sourceFor(checkId) {
  const s = SOURCES[checkId];
  if (!s) throw new Error(`sourceFor: unknown check id ${checkId}`);
  return { title: s.title, url: s.url, fetchedAt: s.fetchedAt, status: s.status };
}

/**
 * Distinct grounding URLs for scripts/verify-sources.mjs (deduplicated — the
 * four WCAG-backed checks share one URL).
 */
export function uniqueSourceUrls() {
  const seen = new Map();
  for (const [id, s] of Object.entries(SOURCES)) {
    if (!seen.has(s.url)) seen.set(s.url, { id, title: s.title, url: s.url });
  }
  return [...seen.values()];
}
