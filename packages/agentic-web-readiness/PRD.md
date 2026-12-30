# Starlight Agentic Web Readiness Audit v0

**Author:** opencode (PRD lane `opencode-292213df`)
**Date:** 2026-12-21
**Revision:** v1
**Repo:** Starlight-Intelligence/starlight-design-intelligence (worktree `starlight-design-intelligence-metadata-fast-track`)
**Base revision:** `c031593` (`origin/main`, 2026-12-21)
**Owner of this PRD:** the lane owner (opencode-292213df) until first independent review
**Review state:** draft, reformatted contract v1.1

## 1. Job

- **Who:** Any operator or stranger auditing whether a live site works for AI agents as well as it
  works for humans — first used on Frank's own three properties (agenticincome.ai, frankx.ai,
  realityarchitect.ai).
- **What they do today:** Manually poking `/.well-known/*` paths with curl, eyeballing
  `<meta name="viewport">` and CSS variables by hand, with no score, no evidence trail and no
  reference to the governing spec. Cost: per-site guesswork, inconsistent between sites and between
  auditors; competitors ship purpose-built auditors (Lighthouse's Agentic Browsing `llms.txt` audit
  already exists, Chrome-only and browser-dependent).
- **What this changes:** One deterministic CLI run (`audit <url>`) scores human craft and agent
  readiness on a live site, emits stable JSON and a polished standalone HTML report, and cites a
  live official spec for every check.
- **Why now:** MCP discovery (2026-07-28 spec, SEP-2127 server cards), A2A 1.0.0 agent cards and
  WebMCP are landing while the estate's sites already expose partial surfaces (probe 2026-12-21) —
  the gap is measurable today and nobody is scoring it for this estate.

## 2. Current state

| Claim | Evidence | Date |
|---|---|---|
| Probe of 3 estate URLs: all have llms.txt, llms-full.txt, robots.txt, sitemap.xml, custom `/.well-known/agent.json`; GET /api/mcp 200 (frankx) / 405 (others) | live fetch by spawning session | 2026-12-21 |
| frankx.ai has `security.txt`, `mcp.json`, `starlight.json`; agenticincome.ai has `mcp.json` only; realityarchitect.ai has neither | live fetch | 2026-12-21 |
| No estate site has `/.well-known/agent-card.json` or `/.well-known/oauth-protected-resource` | live fetch | 2026-12-21 |
| No audit tooling for this exists in this repo; repo is Node ESM, `node --test`, no audit scripts under `packages/` (directory does not yet exist) | `package.json` read this session | 2026-12-21 |
| Playwright 1.62.1 is a repo devDependency but v0 must not require it at audit runtime | `package.json` read this session | 2026-12-21 |

## 3. Scope

**In:** one new package `packages/agentic-web-readiness/` — CLI + check engine + fixtures-based
tests + report renderer, everything below.

### In-scope checks (all pass/fail/warn/not-applicable, each citing a primary source)

| # | Layer | Check | Source (primary) | Pass means | Warn means | Fail means | N/A means |
|---|---|---|---|---|---|---|---|
| H1 | Human | `<meta name="viewport">` present, `width=device-width`, no `user-scalable=no`/`maximum-scale=1` | WCAG 2.2, https://www.w3.org/TR/WCAG22/ (1.4.4 Resize text) | valid viewport meta | viewport present but malformed values | missing viewport | page has no HTML |
| H2 | Human | CSS custom properties / design tokens declared in served stylesheets or inline `<style>` | WCAG 2.2 + schema.org contrast intent (1.4.3/1.4.11) | ≥1 token block found in fetched CSS | tokens only in JS bundles | none found | no CSS fetched |
| H3 | Human | base font-size ≥16px for body copy; no font-size <12px on text selectors | WCAG 2.2 | declared sizes OK | one violation class only | systematic <12px | unmeasurable |
| H4 | Human | `:focus-visible` or focus styles declared in CSS | WCAG 2.2 (2.4.11) | focus rule found | default-only | none | no CSS |
| H5 | Human | `<html lang>`, `<title>`, `<meta name="description">` present | WCAG 2.2 (3.1.1) | all three | partial | none | — |
| A1 | Agent | `/llms.txt` (and note `/llms-full.txt`) reachable, non-empty | llmstxt.org v2.1 + Lighthouse audit https://developer.chrome.com/docs/lighthouse/agentic-browsing/llms-txt | 200, non-empty, format hints (H1 + link list) | 200 but empty/minimal | 404/5xx | 404 → N/A per Lighthouse convention [see R1] |
| A2 | Agent | `/robots.txt` valid, parseable | RFC 9309 | 200, parseable | present but malformed | 404 on a public site | — |
| A3 | Agent | `/sitemap.xml` reachable and a well-formed sitemap (`<urlset>`/`<sitemapindex>` with entries) | sitemaps.org protocol (referenced via robots.txt RFC 9309 §"Sitemaps") | 200, parses as sitemap | reachable, malformed / wrong root / empty | 404 | — |
| A4 | Agent | Schema.org JSON-LD `<script type="application/ld+json">` with parseable `@context` | https://schema.org/ | ≥1 valid JSON-LD | parses, empty graph | none | — |
| A5 | Agent | `/.well-known/agent-card.json` with required A2A 1.0 AgentCard fields (`name`, `description`, `supportedInterfaces`, `version`, `capabilities`, `defaultInputModes`, `defaultOutputModes`, `skills`) | https://a2a-protocol.org/latest/specification/ | 200, all required fields | 200, missing ≥1 required field | 404/invalid | — |
| A6 | Agent | MCP discovery surface: `GET /api/mcp` or declared endpoint (mcp.json), responds MCP-valid (405 acceptable for GET-only tools) | https://modelcontextprotocol.io/specification/2025-06-18/basic/lifecycle + /server/tools; SEP-2127 cards https://modelcontextprotocol.io/seps/2127-mcp-server-cards.md | endpoint responds (200/405 POST-only) with recognizable MCP signal | endpoint exists, unrecognizable response | declared but dead | no endpoint declared |
| A7 | Agent | MCP auth declaration: OAuth protected resource metadata or auth info in MCP surface | RFC 9728 + MCP authorization spec (authorization is optional → absence is N/A, never fail) | metadata present/valid | declaration ambiguous | present-and-invalid | auth optional, not declared |
| A8 | Agent | `/.well-known/security.txt` valid (URI `Contact`, future `Expires` required) | RFC 9116 | valid | present, missing/invalid field | 404 | — |
| A9 | Agent | `/.well-known/oauth-protected-resource` presence/validity | RFC 9728 | valid JSON whose `resource` is an absolute http(s) URL on the audited origin | present, invalid or foreign `resource` | absent → N/A unless A7 declares auth | — |
| A10 | Agent | WebMCP signal: tool registration markup/API hints detectable | https://webmachinelearning.github.io/webmcp/ + https://developer.chrome.com/docs/ai/webmcp/imperative-api | detected signal | experimental API hinted | none | experimental — absence is expected [R2] |

**Out (explicit):** Chromium/Playwright at audit runtime (optional later enhancement); any paid
service, API, registry, deployment or price change; browser-based rendering fidelity checks;
screenshots; cookies/authenticated crawling; sitemap-internal page deep-crawl beyond the target
URL itself; score simulation or "what-if"; new product-graph rows or waitlist capture beyond the
one placeholder gift section; the gap-fix preview demo (separate lane, see §6).

## 4. Contracts

### 4.1 CLI contract

- `node packages/agentic-web-readiness/bin/audit.mjs <url> [url2 url3 ...]` — at least three URLs in
  one invocation; also repeatable `--url` flags.
- Options: `--json <path>` (write report JSON), `--html <path>` (render standalone HTML from the
  same JSON), `--gift` (include the staged waitlist-gift section in the HTML; off by default),
  `--timeout <ms>` (default 15000), `--fail-fast`.
- Deterministic output: checks run and appear in the fixed order of the table above; identical
  target + identical response fixtures ⇒ byte-identical JSON except `generatedAt`/`auditedAt`
  timestamps (ISO 8601).
- Exit codes: **0** all requested audits completed, regardless of findings; **2** usage/input error
  (bad URL, missing required arg); **3** audit runtime failure (network unreachable after retries,
  unhandled internal error). Exit 3 prints the failing target and check id.

### 4.2 JSON contract (stable; renderer built from it)

Top level: `schemaVersion` (string, starts `"0.1"`), `generatedAt`, `tool {name, version}`,
`targets[]` — one per URL:
`url`, `origin`, `auditedAt`, `overallLevel` (one of `ready / partial / not-ready / unreachable`;
no numeric overall score), per-layer `layers: { human: {level}, agent: {level} }`,
`summary: { pass, warn, fail, notApplicable }`, and `checks[]`, each:
`id`, `layer` (`human|agent`), `title`, `status` (`pass|fail|warn|not-applicable`), `evidence`
(observed value, string), `remediation` (string), `source {title, url, fetchedAt, status}`,
`evidenceUrl` (the well-known URL or page anchor). Levels are computed from counts of pass/warn/fail
per layer; thresholds stated in code and in the README.
- For a target whose homepage cannot be fetched (network failure after retries or a non-2xx HTTP
  status), `overallLevel: "unreachable"` and every check is `not-applicable` with the fetch
  error/status as evidence; the CLI exits 3 if no target completed.
- The source catalog lives in `src/sources.mjs` with URLs, titles, grounding date, HTTP status and
  content hash measured 2026-12-21. `source.fetchedAt` is the grounding timestamp; a
  `scripts/verify-sources.mjs` check re-fetches every source URL and exits non-zero on any non-200.

### 4.3 HTML report requirements

- Standalone single file, self-contained CSS, system fonts only, no CDN, no JS required to read.
- Responsive, accessible (semantic headings, contrast ≥ WCAG 2.2, focus-visible, no fake precision:
  levels/labels, not fabricated decimals).
- One waitlist-gift section, staged as a toggleable placeholder (honest carved-out slice, no fake
  counts, no prices, no dead link, clearly labeled staged); renders off by default and appears with
  `--gift`.

## 5. Acceptance criteria

| # | Criterion | Check (command or observable state) | Evidence lands at |
|---|---|---|---|
| 1 | Fixtures tests pass offline | `node --test packages/agentic-web-readiness/tests/` exits 0 with zero network calls (verifier inspects for fetch interception) | test output in PR |
| 2 | Determinism | Two runs on the same fixture produce identical JSON except `generatedAt` (diff check in test) | test output |
| 3 | Three URLs, one invocation | `node bin/audit.mjs a b c --json out.json` produces `targets.length === 3` | test output |
| 4 | Exit-code contract | Fixture tests assert 0/2/3 behavior including a runtime-failure case | test output |
| 5 | JSON schema conformance | Every check object has id/layer/title/status/evidence/remediation/source/evidenceUrl; `schemaVersion` present (structural validation with Node built-ins; no dependency install) | test output |
| 6 | Every check cites a live source | Script test asserts every check's `source.url` is one of the table's URLs and `fetchedAt` is set | test output |
| 7 | HTML self-contained | `--html` output contains no `http` scheme in `<link>`/`<script>`/`@import` (grep test) | test output |
| 8 | Live smoke (optional, not a test) | `node packages/agentic-web-readiness/scripts/smoke-live.mjs agenticincome.ai` exits 0 and produces JSON+HTML; run manually, marked as network-dependent | report in PR body |
| 9 | Report is readable by a stranger | Independent verifier opens the HTML and confirms levels are labeled, no numeric overall score | verifier note |

## 6. Lanes

| Lane | Owner | Write paths | Validation | Depends on |
|---|---|---|---|---|
| CLI + checks + JSON engine | opencode-292213df (this lane) | `packages/agentic-web-readiness/**` (engine, bin, tests, fixtures) | AC 1–6, 8 | — |
| HTML renderer | assigned separately, same package dir only after lane 1 lands | `packages/agentic-web-readiness/src/render-html.mjs`, `tests/render-html.test.mjs` | AC 7, 9 | JSON contract frozen |
| Gap-fix preview demo | separate lane (named here, NOT this PRD's deliverable) | preview branch on a target site | before/after screenshots, separate acceptance evidence | audit output |

## 7. Stop condition

Work stops when AC 1–8 pass, the JSON contract is frozen (renderer lane may start), and the live
smoke has been run once on at least one estate URL with its report attached. Not when time runs out.

## 8. Independent verification plan (maker ≠ checker)

- Maker: opencode-292213df implements and self-runs the test suite.
- Checker: a different provider/harness (per estate §5 / CROSS-MODEL-GATE) re-runs
  `node --test packages/agentic-web-readiness/tests/` from a clean checkout, verifies AC 1–8
  independently, spot-checks two sources against the live spec URLs, and opens AC 9's HTML.
- Same-provider review counts as missing (estate craft rule); verdict recorded in the PR.

## 9. Risks and open questions

- **R1** Lighthouse treats a 404 llms.txt as N/A; we mirror that convention for A1 but a 404 could
  argue for fail. Decision: follow Lighthouse (N/A), noted in remediation text. Reviewer may veto.
- **R2** WebMCP is experimental and origin-trial-gated; absence on nearly all real sites means A10
  is mostly warn/N-A. Kept because the spec is live and the surface is emerging; may downgrade to
  informational in v0.1.
- **R3** MCP endpoint detection via GET status codes is weak (405 vs 200 tells little); v0 accepts
  either with an honest evidence string. A POST probe is out of scope v0 to avoid side effects.
- **R4** HTML/CSS regex checks are approximations of real rendering; v0 accepts this explicitly and
  the report labels human-layer evidence as "static signals".
- **R5** Node version: repo engine is `>=24.14.0 <25`; fetch, CSS parsing via regex only. No new
  runtime dependency may be added without re-checking this window.
- **Q1** [OPEN] Exact HEAD SHA of the worktree at PRD time — recorded at first commit.
- **Q2** [OPEN] Whether `/.well-known/agent.json` (estate custom) should map to an A2A check —
  not a spec surface; treated as evidence string only, not scored, until Frank rules.
