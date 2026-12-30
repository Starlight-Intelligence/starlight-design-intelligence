# @starlight/agentic-web-readiness

One deterministic CLI run scores how well a live site works for **AI agents** as well as it
works for **humans**, emits a stable JSON report, and cites a live official spec for every
check. Built for Frank's three properties first (agenticincome.ai, frankx.ai,
realityarchitect.ai) and for any operator or stranger auditing any site.

Zero runtime dependencies — Node 24 built-ins only (`fetch`, `fs`, `path`, `url`,
`node:test`, `assert`). No `node_modules`, no Playwright, no XML/CSS libraries. Tests make
**zero live network calls**: the engine takes an injected fetch function and the test suite
stubs `globalThis.fetch` to throw, so any accidental real request fails the test.

## Quickstart

```pwsh
node packages/agentic-web-readiness/bin/audit.mjs agenticincome.ai frankx.ai realityarchitect.ai --json out.json
node packages/agentic-web-readiness/bin/audit.mjs https://example.com --json report.json --html report.html
```

Bare domains default to `https://`. Page-layer checks (H1–H5) audit the exact URL given
(default `/`); agent-layer well-known checks always audit the origin. When the homepage
redirects, the **final URL after redirects** is the audited target: relative stylesheet
hrefs resolve against it, well-known paths are probed on its origin, and the report's
`url`/`origin` name it.

## CLI

```
node bin/audit.mjs <url> [url2 url3 ...] [--url <url>]... [--json <path>] [--html <path>] [--gift] [--timeout <ms>] [--fail-fast]
```

| Option | Meaning |
|---|---|
| `-h`, `--help` | print usage to stdout and exit **0** (no network call) |
| `--url <url>` | additional target (repeatable) |
| `--json <path>` | write the report JSON to `<path>` (2-space indent + trailing newline) |
| `--html <path>` | render a standalone HTML report from the same JSON (renderer module: `src/render-html.mjs`, built by the renderer lane; if it is missing or throws the run exits **3** with stage `html-render` — no placeholder renderer is shipped here) |
| `--gift` | include the staged waitlist-gift section in the HTML report (off by default; an honest carved-out slice — no fake counts, no prices, no dead links) |
| `--timeout <ms>` | per-request timeout in milliseconds (default 15000; must be a positive integer) |
| `--fail-fast` | stop at the first runtime failure |

An option that takes a value rejects an option-looking next argument (`--json --html out.html`
is a usage error, exit 2) so a missing path can never write a file named like a flag. `--json` and
`--html` naming the same resolved file is also a usage error (exit 2).

Programmatic use: `runCli(argv, inject)` from `src/cli.mjs` accepts `inject.fetchImpl`
(mock fetch), `inject.retries` (default 2 retries → 3 attempts on **network errors only**;
HTTP 4xx/5xx are results and are never retried), `inject.renderHtml` (test seam) and
`inject.stdout`/`inject.stderr` (stream collectors).

### Exit codes

| Code | Meaning |
|---|---|
| **0** | every requested audit was performed — each target either completed or is reported as `unreachable`. Findings never affect the exit code. |
| **2** | usage/input error: no URL, invalid URL or scheme, non-positive/non-numeric `--timeout`, missing option value, unknown option. No network call is made. |
| **3** | runtime failure: a target's sub-resource fetch failed after retries, an internal error escaped, or `--html` rendering failed. stderr names the failing target and the check id (or stage: `homepage-fetch`, `html-render`, `json-write`, `internal`). Also exit 3 when **no target completed** (all unreachable) — PRD §4.2. |

Semantics (documented interpretation): an unreachable homepage — network failure after retries
**or a non-2xx HTTP status** — is a *finding*; the target stays in the report as `unreachable`
with every check `not-applicable` and the run exits 0 as long as at least one target completed.
A sub-resource (well-known file, MCP endpoint, stylesheet) failing at the network level after
retries is a *tool failure*: exit 3. If other targets completed, their report is still written
(`--json`/`--html`) and stderr says the run is incomplete; if no target completed, nothing is
written. The one optional resource `/llms-full.txt` never aborts; its evidence line says
"not probed". A run that audited every target writes the file even when the exit is 3
(all-unreachable). Redirects are guarded: homepage redirects and declared MCP endpoint
redirects must target public `http(s)` hosts; same-origin stylesheets and well-known probes
must stay on the same origin (and public). A blocked redirect on a sub-resource is a runtime
failure (exit 3); on the homepage it yields `unreachable`.

## JSON contract (frozen)

```json
{
  "schemaVersion": "0.1.0",
  "generatedAt": "<ISO>",
  "tool": { "name": "Starlight Agentic Web Readiness Audit", "version": "0.1.0" },
  "targets": [
    {
      "url", "origin", "auditedAt",
      "overallLevel": "ready | partial | not-ready | unreachable",
      "layers": { "human": { "level" }, "agent": { "level" } },
      "summary": { "pass", "warn", "fail", "notApplicable" },
      "checks": [
        {
          "id", "layer": "human|agent", "title",
          "status": "pass|fail|warn|not-applicable",
          "evidence", "remediation",
          "source": { "title", "url", "fetchedAt", "status" },
          "evidenceUrl"
        }
      ]
    }
  ]
}
```

No numeric scores anywhere — levels only. Determinism: fixed check order, stable JSON
formatting, only `generatedAt`/`auditedAt` vary between identical runs.

### Level thresholds (also in `src/levels.mjs`)

Weights: `pass = 2`, `warn = 1`, `fail = 0`; `not-applicable` checks are excluded entirely.
`share = earned / (scored × 2)`, computed per layer and (jointly, over all 15 checks) for
`overallLevel` — the overall level is **not** min/max of the layers.

| Level | Condition |
|---|---|
| `ready` | share ≥ 0.85 **and** no fails |
| `partial` | share ≥ 0.5 |
| `not-ready` | anything else, including zero scored checks |
| `unreachable` | homepage fetch failed after retries or returned a non-2xx status; every check `not-applicable` with the reason as evidence |

## The 15 checks (fixed order, PRD §3)

| # | Layer | Check | Primary source |
|---|---|---|---|
| H1 | human | viewport meta: `width=device-width`, zoom not blocked | WCAG 2.2, 1.4.4 — <https://www.w3.org/TR/WCAG22/> |
| H2 | human | CSS custom properties (design tokens) declared in served CSS | CSS Custom Properties L1 — <https://www.w3.org/TR/css-variables-1/> |
| H3 | human | base font-size ≥ 16px; no text selector < 12px | WCAG 2.2, 1.4.4 — <https://www.w3.org/TR/WCAG22/> |
| H4 | human | focus styles declared (suppression without replacement = warn) | WCAG 2.2, 2.4.7/2.4.11 — <https://www.w3.org/TR/WCAG22/> |
| H5 | human | `<html lang>`, `<title>`, `<meta name="description">` | WCAG 2.2, 3.1.1/2.4.2 — <https://www.w3.org/TR/WCAG22/> |
| A1 | agent | `/llms.txt` reachable, non-empty, format hints (notes `/llms-full.txt`) | llmstxt.org v2.1 — <https://llmstxt.org/> |
| A2 | agent | `/robots.txt` valid, parseable | RFC 9309 — <https://www.rfc-editor.org/rfc/rfc9309.txt> |
| A3 | agent | `/sitemap.xml` well-formed XML | sitemaps.org — <https://www.sitemaps.org/protocol.html> |
| A4 | agent | Schema.org JSON-LD with parseable `@context` + typed graph | <https://schema.org/> |
| A5 | agent | `/.well-known/agent-card.json` with all 8 required A2A v1.0 fields | A2A v1.0.0 — <https://a2a-protocol.org/latest/specification/> |
| A6 | agent | MCP discovery/endpoint responds MCP-valid | MCP 2025-06-18 lifecycle — <https://modelcontextprotocol.io/specification/2025-06-18/basic/lifecycle> |
| A7 | agent | MCP authorization declaration (optional — absence is N/A, never fail) | MCP 2025-06-18 authorization — <https://modelcontextprotocol.io/specification/2025-06-18/basic/authorization> |
| A8 | agent | `/.well-known/security.txt` with `Contact` + `Expires` | RFC 9116 — <https://www.rfc-editor.org/rfc/rfc9116.txt> |
| A9 | agent | `/.well-known/oauth-protected-resource` with `resource` | RFC 9728 — <https://www.rfc-editor.org/rfc/rfc9728.txt> |
| A10 | agent | WebMCP signal (experimental; absence is expected → N/A) | WebMCP — <https://webmachinelearning.github.io/webmcp/> |

Grounding: every source was measured live on **2026-12-21** (HTTP 200) and is recorded with
title, url, publisher, timestamp, status and a measured SHA-256 content hash in `src/sources.mjs`.
The audit never re-fetches sources at runtime; `scripts/verify-sources.mjs` re-fetches them with
up to 3 attempts, reports hash match or drift, and exits non-zero on any non-200.

Check-specific conventions (mirroring the grounded sources):

- **A1** follows the Lighthouse Agentic Browsing convention: a **404** llms.txt is
  `not-applicable`, not a failure (said in the evidence and remediation); 5xx/other 4xx fail.
- **A6** resolves the endpoint from `/.well-known/mcp.json` (`endpoint`, or
  `remotes[0].url` for a SEP-2127 server card), else `mcp.endpoint`/`discovery.mcpEndpoint`
  in `/.well-known/agent.json`, else the conventional `https://<origin>/api/mcp`. GET 200
  with an MCP-shaped body passes; **405 passes with honest evidence that POST was not
  probed** (v0 limitation, PRD R3); 401/403 with `WWW-Authenticate` passes as auth-gated;
  404 fails when declared and is N/A when nothing was declared; 5xx fails. Manifest-declared
  endpoints must be public `http(s)` URLs: loopback, private, link-local/metadata addresses and
  internal hostnames are rejected before any request (SSRF guard, `src/url-guard.mjs`) and A6
  fails without probing; redirects on guarded requests are checked against the same guard
  (public hosts for homepage and declared endpoints; same origin for well-known probes and
  stylesheets). The primary target URL is guarded the same way before any fetch (a literal
  private address or internal hostname yields `unreachable`, never a request). Every request
  hop also resolves the hostname via DNS (injectable `resolveHost`, real lookup by default)
  and rejects the request fail-closed when any resolved address is private, loopback,
  link-local, reserved, or when resolution fails. The production transport is
  `defaultHttpFetch` (`node:http`/`node:https` `request`) and the socket is **pinned** to the
  validated address via `pinnedLookup`, so no second DNS resolution happens at connect time
  (DNS-rebinding TOCTOU closed); the request timeout (`AbortSignal.timeout`) also aborts the
  body stream. Redirects are always followed manually (never implicitly), even when no
  explicit guard is passed to the fetcher, and `res.url` is re-guarded before it becomes the
  audited target.
- **A7** looks for `authorization`/`oauth`/`securitySchemes`/`auth` in the manifests and
  `WWW-Authenticate` on the endpoint. Valid declaration passes; ambiguous (auth hinted, not
  verifiable — e.g. bare `Bearer` without `resource_metadata`) warns; structurally invalid
  fails; absence is N/A because authorization is optional in MCP.
- **A3** passes only when the XML is well-formed **and** its root element is `<urlset>` or
  `<sitemapindex>` with at least one active `<url>`/`<sitemap>` entry; arbitrary well-formed
  XML, wrong roots and empty sitemaps warn. Comments, processing instructions and CDATA are
  stripped before counting, so commented-out entries do not count.
- **A8** validates every `Contact:` value as an absolute URI (`mailto:`, `https:`, `tel:`,
  …); non-URI contacts warn instead of passing.
- **A9** is N/A when absent and nothing declared auth (A7 N/A); when auth **is** declared,
  an absent protected-resource metadata file fails. A present `resource` value passes only
  when it is an absolute `http(s)` URL without credentials whose origin matches the audited
  origin (RFC 9728 protected-resource identifier); anything else warns.
- **A10** passes only on a real API signature in the comment-stripped HTML
  (`document.modelContext`, `navigator.modelContext`, `window.toolManager`, or
  `registerTool` alongside `modelContext`); commented-out code does not count, a manifest
  claiming webMCP without a script signal warns, and otherwise A10 is N/A. A10 has no fail
  state by design (experimental surface, PRD R2).

## Static-signal limitation (honest by design, PRD R4)

All human-layer checks are **regex-based static reads** of the served HTML and CSS — they
approximate rendering and say so in every evidence string ("static signal"). Concretely:

- HTML comments and CSS comments are removed before extraction, so inactive markup cannot
  trigger requests or count as tokens, font sizes or focus rules; XML processing instructions
  (for example `xml-stylesheet`) are skipped by the sitemap scan.
- CSS is read from inline `<style>` blocks, `style=""` attributes and **same-origin**
  stylesheets only (max 10 files, 2 MB each; cross-origin links are recorded, never fetched;
  `data:` URLs are skipped; `@import` is not followed). A stylesheet response that is non-2xx
  or whose declared content-type is not `text/css` is skipped (never analyzed) and disclosed in
  the evidence; a stylesheet network failure after retries aborts the audit (exit 3, check id
  H2). Capping and truncation are disclosed in the evidence.
- Relative font sizes (`em`/`rem`/`%`/`calc`/`clamp`/keywords/`var()`) are not resolved;
  `px`/`pt` are. The `font` shorthand (e.g. `font: 8px/1.2 Arial`) is read for its size
  token too; system-font keywords such as `caption` and any valid shorthand whose size
  cannot be read statically (`font: var(--body-font)`, `font: calc(8px + 0px) Arial`) are
  recorded as unresolved, so they never read as absent declarations; CSS-wide keywords like
  `inherit` are not size declarations. When only relative/unresolvable declarations exist
  (or a base size is relative), H3 warns that sizes are not fully verifiable rather than
  reporting the UA default as the measured size.
- Media-query context is ignored: a declaration inside any `@media` block counts as if
  unconditional.
- A `maximum-scale` below 2 is flagged as zoom-blocking (WCAG 1.4.4 requires 200% resize) —
  a superset of the PRD's literal `maximum-scale=1`.
- The sitemap XML check is a structural scan (single root element, balanced tags, quoted
  attributes, no raw `&`), not a full parser; the root-element and entry-count rules above
  are applied on top of it.
- `--json` and `--html` naming the same file are rejected with exit 2, including aliases
  through symlinks/junctions (`realpath`) and hardlinks (same device+inode).

## Development

```pwsh
cd packages/agentic-web-readiness
node --test                      # offline, zero network: 93 tests (engine, CLI, renderer)
node scripts/verify-sources.mjs  # re-fetch the 12 grounding URLs (network; manual)
node scripts/smoke-live.mjs      # live audit of the three estate properties (network; manual)
```

From the repo root the same suite runs as
`node --test "packages/agentic-web-readiness/tests/*.test.mjs"` (Node 24 on Windows treats a
directory argument to `--test` as a module, so pass the glob or run from the package directory).

- **Tests**: 93 tests, zero network (helpers stub `globalThis.fetch` to throw and supply an
  offline `PUBLIC_RESOLVE` DNS resolver; the pinned-transport test uses a loopback HTTP
  server only). Fixtures
  under `fixtures/` model four sites:
  `ready.example` (all pass), `partial.example` (warn-heavy), `missing.example`
  (fails + N/A), `edge.example` (remaining status cells). The mock fetch maps exact URLs and
  answers 404 for anything unmapped. `tests/render-html.test.mjs` covers the renderer
  (escaping, href allow-list, determinism, and the staged gift section).
- **HTML renderer**: `src/render-html.mjs` + `src/report-styles.mjs`. `--html` imports
  `renderHtml(report, { includeGift })` dynamically; a missing or throwing renderer exits 3
  with stage `html-render`. The report opens with a verdict strip (level, fail/warn counts,
  deep links to the first fail then warn checks), keeps fail and warn cards fully open while
  pass cards collapse source and evidence behind a `<details>`, carries a CSP `default-src
  'none'` meta and an inline `data:` icon so a hosted copy makes no request, and meets WCAG
  AA contrast on every text token (`--ink-3` #646970 measures ≥4.6:1 on paper, card and rail).
- **smoke-live** writes to `<home>/starlight/logs/agentic-web-readiness/<date>/` by default
  (`STARLIGHT_LOGS_DIR` overrides the logs root; `--out` overrides the whole directory); pass
  `--gift` to include the staged waitlist-gift band.
