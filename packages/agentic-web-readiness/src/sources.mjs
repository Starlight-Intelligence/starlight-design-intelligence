/**
 * Grounding catalog for the 15 checks.
 *
 * Every record was measured live on 2026-12-21 by the spawning session
 * (HTTP 200): title, url, publisher, grounding timestamp, status and content
 * hash are recorded here and cited verbatim in every emitted check. The audit
 * itself never re-fetches these URLs at runtime — `scripts/verify-sources.mjs`
 * is the tool that re-fetches them, checks the recorded content hash and exits
 * non-zero on any non-200.
 *
 * `contentHash` is the SHA-256 of the response body bytes as returned on
 * 2026-12-21 (redirect followed, `accept: *`). Web specs change; a drift note
 * from verify-sources means the page moved, not that the citation is invalid.
 */

export const GROUNDING_DATE = '2026-12-21T00:00:00.000Z';
export const GROUNDING_STATUS = 200;

const WCAG_URL = 'https://www.w3.org/TR/WCAG22/';
const WCAG_HASH = 'sha256:6e3c5fe397257cae509a2fb4752b73062cf8cbeb92c2cec618989b17e4cf7057';

export const SOURCES = {
  H1: {
    title: 'WCAG 2.2 — 1.4.4 Resize text',
    url: WCAG_URL,
    publisher: 'W3C',
    fetchedAt: GROUNDING_DATE,
    status: GROUNDING_STATUS,
    contentHash: WCAG_HASH,
  },
  H2: {
    title: 'CSS Custom Properties for Cascading Variables Module Level 1',
    url: 'https://www.w3.org/TR/css-variables-1/',
    publisher: 'W3C',
    fetchedAt: GROUNDING_DATE,
    status: GROUNDING_STATUS,
    contentHash: 'sha256:5ce7b2c106af576328f222dd622598f847881f2ba9a64d53d6681d27d07ea0db',
  },
  H3: {
    title: 'WCAG 2.2 — 1.4.4 Resize text',
    url: WCAG_URL,
    publisher: 'W3C',
    fetchedAt: GROUNDING_DATE,
    status: GROUNDING_STATUS,
    contentHash: WCAG_HASH,
  },
  H4: {
    title: 'WCAG 2.2 — 2.4.7 Focus Visible / 2.4.11 Focus Not Obscured',
    url: WCAG_URL,
    publisher: 'W3C',
    fetchedAt: GROUNDING_DATE,
    status: GROUNDING_STATUS,
    contentHash: WCAG_HASH,
  },
  H5: {
    title: 'WCAG 2.2 — 3.1.1 Language of Page / 2.4.2 Page Titled',
    url: WCAG_URL,
    publisher: 'W3C',
    fetchedAt: GROUNDING_DATE,
    status: GROUNDING_STATUS,
    contentHash: WCAG_HASH,
  },
  A1: {
    title: 'llms.txt standard v2.1 (llmstxt.org)',
    url: 'https://llmstxt.org/',
    publisher: 'llmstxt.org',
    fetchedAt: GROUNDING_DATE,
    status: GROUNDING_STATUS,
    contentHash: 'sha256:3299d9729253e68c2cf334b46d10940b353f3d126f405571acc934b22bf8a684',
  },
  A2: {
    title: 'RFC 9309 — Robots Exclusion Protocol',
    url: 'https://www.rfc-editor.org/rfc/rfc9309.txt',
    publisher: 'IETF',
    fetchedAt: GROUNDING_DATE,
    status: GROUNDING_STATUS,
    contentHash: 'sha256:f633915daaa15b943cae56545d333bcf3ba4d156599e4555499686d6699fb207',
  },
  A3: {
    title: 'Sitemaps protocol',
    url: 'https://www.sitemaps.org/protocol.html',
    publisher: 'sitemaps.org',
    fetchedAt: GROUNDING_DATE,
    status: GROUNDING_STATUS,
    contentHash: 'sha256:5e7570590fcb92d473d7015c88940a830383b6a61bc6c16be4df51e97f471654',
  },
  A4: {
    title: 'Schema.org',
    url: 'https://schema.org/',
    publisher: 'Schema.org',
    fetchedAt: GROUNDING_DATE,
    status: GROUNDING_STATUS,
    contentHash: 'sha256:0d4711ae645560e0f714fff0f6b133aedce12d3b80cea03ae4073f5d29fb1253',
  },
  A5: {
    title: 'A2A Protocol v1.0.0 — AgentCard',
    url: 'https://a2a-protocol.org/latest/specification/',
    publisher: 'A2A Protocol',
    fetchedAt: GROUNDING_DATE,
    status: GROUNDING_STATUS,
    contentHash: 'sha256:7915508d95c507ed7db0c211bda80f3e3fab10e201879ad70cda31d6b0366be3',
  },
  A6: {
    title: 'Model Context Protocol specification 2025-06-18 — Lifecycle',
    url: 'https://modelcontextprotocol.io/specification/2025-06-18/basic/lifecycle',
    publisher: 'modelcontextprotocol.io',
    fetchedAt: GROUNDING_DATE,
    status: GROUNDING_STATUS,
    contentHash: 'sha256:44e33963993bace334ee39eb1174c893e49976365bbbf784472d877afa594a37',
  },
  A7: {
    title: 'Model Context Protocol specification 2025-06-18 — Authorization',
    url: 'https://modelcontextprotocol.io/specification/2025-06-18/basic/authorization',
    publisher: 'modelcontextprotocol.io',
    fetchedAt: GROUNDING_DATE,
    status: GROUNDING_STATUS,
    contentHash: 'sha256:9a3e5fea05129feb1a918b3e90494bd1019616e514ec33160d3d6098f6baac63',
  },
  A8: {
    title: 'RFC 9116 — A File Format to Aid in Security Vulnerability Disclosure',
    url: 'https://www.rfc-editor.org/rfc/rfc9116.txt',
    publisher: 'IETF',
    fetchedAt: GROUNDING_DATE,
    status: GROUNDING_STATUS,
    contentHash: 'sha256:79d19ce7a4a35496981095a27fd992797a9fc4d6f3649c2a1e14f494607c61f9',
  },
  A9: {
    title: 'RFC 9728 — OAuth 2.0 Protected Resource Metadata',
    url: 'https://www.rfc-editor.org/rfc/rfc9728.txt',
    publisher: 'IETF',
    fetchedAt: GROUNDING_DATE,
    status: GROUNDING_STATUS,
    contentHash: 'sha256:b65bcd0d9daf90fd7006a42cf48e0ac3ba24b7f5637d5197f2de41c6b91c8a89',
  },
  A10: {
    title: 'WebMCP (Web Machine Learning Community Group)',
    url: 'https://webmachinelearning.github.io/webmcp/',
    publisher: 'W3C Web Machine Learning CG',
    fetchedAt: GROUNDING_DATE,
    status: GROUNDING_STATUS,
    contentHash: 'sha256:435d03500d7e3e384a4006b3792b8359dac951e0098a60e23db9151bab0212dd',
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
    if (!seen.has(s.url)) {
      seen.set(s.url, { id, title: s.title, url: s.url, contentHash: s.contentHash });
    }
  }
  return [...seen.values()];
}
