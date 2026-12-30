// Tests for the standalone HTML report renderer.
// String assertions only: this worktree has zero node_modules, so no jsdom.
// Run: node --test packages/agentic-web-readiness/tests/render-html.test.mjs

import test from "node:test";
import assert from "node:assert/strict";

import { renderHtml } from "../src/render-html.mjs";

const source = (title, url, over = {}) => ({
  title,
  url,
  fetchedAt: "2026-12-20T09:12:00.000Z",
  status: 200,
  ...over,
});

const check = (id, layer, title, status, evidence, remediation, source, evidenceUrl) => ({
  id,
  layer,
  title,
  status,
  evidence,
  remediation,
  source,
  evidenceUrl,
});

const SRC = {
  wcag: source('WCAG 2.2 "Resize text"', "https://www.w3.org/TR/WCAG22/"),
  llms: source("llms.txt v2.1 & the Lighthouse audit", "https://llmstxt.org/"),
  robots: source("Robots exclusion protocol (RFC 9309)", "https://www.rfc-editor.org/rfc/rfc9309.html"),
  evil: source("Not a real source", "javascript:alert(1)"),
};

const targetReady = {
  url: "https://frankx.ai/",
  origin: "https://frankx.ai",
  auditedAt: "2026-12-21T10:01:02.000Z",
  overallLevel: "partial",
  layers: { human: { level: "ready" }, agent: { level: "partial" } },
  summary: { pass: 4, warn: 2, fail: 0, notApplicable: 0 },
  checks: [
    check(
      "H1",
      "human",
      "Viewport meta present",
      "pass",
      'meta[name=viewport] content="width=device-width, initial-scale=1"',
      "None. The viewport is set correctly.",
      SRC.wcag,
      "https://frankx.ai/",
    ),
    check(
      "H4",
      "human",
      ":focus-visible styles declared",
      "pass",
      "Found 3 :focus-visible rules in the served stylesheet",
      "None.",
      SRC.wcag,
      null,
    ),
    check(
      "H5",
      "human",
      "Language, title and description",
      "warn",
      'html lang="en" and <title> present; meta[name=description] missing',
      "Add one sentence describing the page for link previews and agents.",
      SRC.wcag,
      "https://frankx.ai/",
    ),
    check(
      "A1",
      "agent",
      "/llms.txt reachable",
      "pass",
      "GET /llms.txt returned 200 with 412 bytes and a heading plus link list",
      "None. Note that /llms-full.txt is also served.",
      SRC.llms,
      "https://frankx.ai/llms.txt",
    ),
    check(
      "A2",
      "agent",
      "robots.txt parseable",
      "pass",
      "GET /robots.txt returned 200 and parsed as valid RFC 9309 records",
      "None.",
      SRC.robots,
      "https://frankx.ai/robots.txt",
    ),
    check(
      "A4",
      "agent",
      "Schema.org JSON-LD",
      "warn",
      "1 JSON-LD block found; @graph parses but one node lacks @type",
      "Give every node a @type.",
      SRC.evil,
      "https://frankx.ai/",
    ),
  ],
};

const targetPartial = {
  url: "https://agenticincome.ai/",
  origin: "https://agenticincome.ai",
  auditedAt: "2026-12-21T10:02:03.000Z",
  overallLevel: "partial",
  layers: { human: { level: "partial" }, agent: { level: "not-ready" } },
  summary: { pass: 2, warn: 1, fail: 1, notApplicable: 0 },
  checks: [
    check(
      "H1",
      "human",
      "Viewport meta present",
      "pass",
      'meta[name=viewport] content="width=device-width, initial-scale=1"',
      "None. The viewport is set correctly.",
      SRC.wcag,
      "https://agenticincome.ai/",
    ),
    check(
      "H2",
      "human",
      "Design tokens declared",
      "warn",
      "<img src=x onerror=alert(1)> plus 14 of 22 tokens set at runtime via JS",
      "Move theme tokens into the served stylesheet so agents and no-JS clients read them.",
      SRC.wcag,
      null,
    ),
    check(
      "A1",
      "agent",
      "/llms.txt reachable",
      "pass",
      "GET /llms.txt returned 200 with a heading plus link list",
      "None.",
      SRC.llms,
      "https://agenticincome.ai/llms.txt",
    ),
    check(
      "A2",
      "agent",
      "robots.txt parseable",
      "fail",
      "GET /robots.txt returned 500",
      "Restore robots.txt or return 404; a 5xx on a public path reads as a broken site.",
      SRC.robots,
      "https://agenticincome.ai/robots.txt",
    ),
  ],
};

const targetUnreachable = {
  url: "https://realityarchitect.ai/",
  origin: "https://realityarchitect.ai",
  auditedAt: "2026-12-21T10:03:04.000Z",
  overallLevel: "unreachable",
  layers: { human: { level: "not-ready" }, agent: { level: "not-ready" } },
  summary: { pass: 0, warn: 0, fail: 0, notApplicable: 3 },
  checks: [
    check(
      "H1",
      "human",
      "Viewport meta present",
      "not-applicable",
      "Homepage fetch failed: getaddrinfo ENOTFOUND realityarchitect.ai",
      "Fix DNS or the server before auditing. Checks resume once the origin responds.",
      SRC.wcag,
      null,
    ),
    check(
      "A1",
      "agent",
      "/llms.txt reachable",
      "not-applicable",
      "Not audited: the target origin did not respond.",
      "Retry when the origin is reachable.",
      SRC.llms,
      null,
    ),
    check(
      "A2",
      "agent",
      "robots.txt parseable",
      "not-applicable",
      "Not audited: the target origin did not respond.",
      "Retry when the origin is reachable.",
      SRC.robots,
      null,
    ),
  ],
};

const report = {
  schemaVersion: "0.1.0",
  generatedAt: "2026-12-21T10:04:05.000Z",
  tool: { name: "agentic-web-readiness", version: "0.1.0" },
  targets: [targetReady, targetPartial, targetUnreachable],
};

const html = renderHtml(report);

test("document shape: doctype, language, landmarks, headings", () => {
  assert.ok(html.startsWith("<!doctype html>"));
  assert.ok(/<html lang="en">/.test(html));
  assert.equal((html.match(/<main[\s>]/g) ?? []).length, 1);
  assert.equal((html.match(/<h1[\s>]/g) ?? []).length, 1);
  assert.ok((html.match(/<h2[\s>]/g) ?? []).length >= 4); // contents + 3 targets
  assert.ok(/<h3[\s>]/.test(html)); // layer sections
  assert.ok(/<h4[\s>]/.test(html)); // checks
  assert.equal((html.match(/<section class="target"/g) ?? []).length, 3);
  assert.ok(html.includes('id="t1"'));
  assert.ok(html.includes('id="t3"'));
  assert.ok(html.includes('href="#report"')); // skip link
  assert.ok(html.includes('aria-label="Report contents"'));
});

test("self-contained: inline styles only, no scripts, no external assets", () => {
  assert.ok(html.includes("<style>"));
  assert.ok(!/<link(?![^>]*rel="icon"[^>]*href="data:,")/i.test(html)); // only the inline data icon
  assert.ok(!html.includes("<script"));
  assert.ok(!html.includes("@import"));
  assert.ok(!/(googleapis|gstatic|typekit|unpkg|jsdelivr|cdnjs)\.com/.test(html));
  assert.ok(!/https?:\/\/[^"<\s]*\.(woff2?|ttf|otf)/i.test(html)); // no font URLs at all
  assert.ok(html.includes('http-equiv="Content-Security-Policy"'));
  assert.ok(html.includes("default-src 'none'"));
});

test("accessibility hooks: viewport, focus ring, reduced motion, tap targets", () => {
  assert.ok(html.includes('<meta name="viewport"'));
  assert.ok(html.includes(":focus-visible"));
  assert.ok(html.includes("prefers-reduced-motion"));
  assert.ok(html.includes("min-height: 44px"));
  assert.ok(html.includes("@media (hover: hover)"));
});

test("all report data appears: urls, ids, titles, statuses, evidence, sources", () => {
  // Untrusted text is escaped in the document, so assert the escaped forms.
  const esc = (v) =>
    String(v).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);

  for (const target of report.targets) {
    assert.ok(html.includes(target.url));
  }
  for (const target of report.targets) {
    for (const c of target.checks) {
      assert.ok(html.includes(esc(c.title)));
      assert.ok(html.includes(esc(c.evidence)));
      if (c.status === "pass") {
        assert.ok(html.includes("No action.")); // pass cards stay compact
      } else {
        assert.ok(html.includes(esc(c.remediation)));
      }
      assert.ok(html.includes(esc(c.source.title)));
      if (c.evidenceUrl) assert.ok(html.includes(c.evidenceUrl));
      assert.ok(html.includes(c.source.url));
    }
  }
  // Source hrefs are real links.
  assert.ok(html.includes('href="https://llmstxt.org/"'));
  assert.ok(html.includes('href="https://www.rfc-editor.org/rfc/rfc9309.html"'));
});

test("levels are labels, never a numeric overall score", () => {
  for (const label of ["Ready", "Partial", "Not ready", "Unreachable"]) {
    assert.ok(html.includes(label));
  }
  for (const status of ["Pass", "Warn", "Fail", "Not applicable"]) {
    assert.ok(html.includes(status));
  }
  assert.ok(!/overall\s+score\s*:?\s*\d/i.test(html));
  assert.ok(html.includes("Static signals from live pages."));
  assert.ok(html.includes("There is no numeric overall score in v0."));
});

test("untrusted strings are escaped", () => {
  assert.ok(!html.includes("<img src=x"));
  assert.ok(html.includes("&lt;img src=x onerror=alert(1)&gt;"));
  assert.ok(html.includes("&quot;Resize text&quot;"));
  assert.ok(html.includes("&amp; the Lighthouse audit")); // & in a source title
});

test("only http/https urls become hrefs", () => {
  assert.ok(!html.includes('href="javascript:'));
  assert.ok(!html.includes("javascript:alert(1)\">")); // no attribute injection
});

test("gift section: absent by default, staged and honest when enabled", () => {
  const withoutGift = renderHtml(report);
  assert.ok(!withoutGift.includes('id="gift"'));
  assert.ok(!withoutGift.includes("Field Guide"));
  assert.ok(!withoutGift.includes('href="#"'));

  const withGift = renderHtml(report, { includeGift: true });
  assert.ok(withGift.includes('id="gift"'));
  assert.ok(withGift.includes("Staged &middot; not published"));
  assert.ok(withGift.includes("Agentic Web Readiness Field Guide"));
  assert.ok(withGift.includes("Waitlist not open yet"));
  assert.ok(withGift.includes('<button type="button" disabled>'));
  assert.ok(!withGift.includes('href="#"'));
  assert.ok(!/\$\s?\d/.test(withGift)); // no price
  assert.ok(!/join\s+\d+\s+others/i.test(withGift)); // no seeded count
});

test("verdict strip comes before the contents and links the first actions", () => {
  const verdictAt = html.indexOf('class="verdict wrap"');
  const tocAt = html.indexOf('class="toc wrap"');
  assert.ok(verdictAt > 0 && tocAt > verdictAt);
  assert.match(html, /<section class="verdict wrap" aria-label="Verdict and first actions">/);
  assert.ok(html.includes("Start with"));
  assert.ok(html.includes("No fail or warn checks recorded.")); // targetReady has no fails
  // Fail checks are listed before warn checks in the targetPartial verdict.
  const partialVerdict = html.slice(html.indexOf('href="#t2"') - 400, html.indexOf('href="#t2"') + 400);
  assert.match(partialVerdict, /fail 1 &middot; warn 1/);
  // Deep links from the verdict resolve to a check article id in the document.
  const hrefs = [...html.matchAll(/class="start"[\s\S]*?<\/ol>/g)].flatMap((m) => [...m[0].matchAll(/href="#([^"]+)"/g)].map((x) => x[1]));
  assert.ok(hrefs.length > 0);
  for (const id of hrefs) assert.ok(html.includes(`id="${id}"`), `verdict link #${id} has no target`);
});

test("level chips carry the shared .level base class and pass cards collapse detail", () => {
  assert.ok(html.includes('class="level level-partial"'));
  assert.ok(html.includes('class="level level-ready"'));
  assert.ok(html.includes('class="level level-not-ready"'));
  assert.ok(html.includes('class="level level-unreachable"'));
  assert.ok(html.includes('<details class="more"><summary>Source and evidence</summary>'));
  assert.ok(html.includes('<main id="report" class="wrap report" tabindex="-1">'));
});

test("deterministic: same report renders byte-identical output", () => {
  assert.equal(renderHtml(report), renderHtml(report));
  assert.equal(renderHtml(report, { includeGift: true }), renderHtml(report, { includeGift: true }));
});

test("renderer rejects unusable report objects", () => {
  assert.throws(() => renderHtml(null), TypeError);
  assert.throws(() => renderHtml({}), /targets/);
  assert.throws(() => renderHtml({ targets: [] }), /targets/);
});