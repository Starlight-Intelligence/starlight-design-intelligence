// Starlight Agentic Web Readiness Audit v0: standalone HTML report renderer.
//
// Reads the frozen JSON contract from PRD section 4.2 and emits one complete
// document string: inline CSS, system fonts, zero scripts, zero network.
// Deterministic: the same report renders byte-identically (no clock, no
// randomness). Every untrusted string is HTML-escaped, and only http/https
// URLs become hrefs; anything else renders as visible text.

import { reportStyles } from "./report-styles.mjs";

const ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (ch) => ESCAPES[ch]);

const LEVEL_LABELS = {
  ready: "Ready",
  partial: "Partial",
  "not-ready": "Not ready",
  unreachable: "Unreachable",
};
const STATUS_LABELS = {
  pass: "Pass",
  warn: "Warn",
  fail: "Fail",
  "not-applicable": "Not applicable",
};
const COUNT_KEYS = [
  ["pass", "Pass"],
  ["warn", "Warn"],
  ["fail", "Fail"],
  ["notApplicable", "Not applicable"],
];
const LAYERS = [
  { key: "human", label: "Human craft", blurb: "What a person can read, resize and reach on the served page." },
  { key: "agent", label: "Agent readiness", blurb: "What a visiting agent can discover and use without a browser." },
];

const levelLabel = (level) =>
  LEVEL_LABELS[level] ?? String(level ?? "").replace(/[-_]+/g, " ");
const levelClass = (level) => `level-${LEVEL_LABELS[level] ? level : "other"}`;
const statusClass = (status) => `badge-${STATUS_LABELS[status] ? status : "other"}`;

// Only http/https may become an href. Everything else stays plain text.
function safeHref(raw) {
  if (typeof raw !== "string") return null;
  const url = raw.trim();
  if (!/^https?:\/\//i.test(url)) return null;
  if (/[\u0000-\u001f\u007f<>"]/g.test(url)) return null;
  return url;
}

// ISO 8601 in, readable UTC out. String slicing only, so it stays deterministic.
function fmtWhen(iso) {
  const raw = String(iso ?? "");
  const m = /^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})/.exec(raw);
  return m ? `${m[1]} ${m[2]} UTC` : raw;
}

function timeTag(iso) {
  const raw = String(iso ?? "");
  return `<time datetime="${escapeHtml(raw)}">${escapeHtml(fmtWhen(raw))}</time>`;
}

// A padded action chip with a 44px tap target. Invalid URLs degrade to a
// dashed, non-interactive chip so the text is still inspectable.
function actionChip(url, text) {
  const href = safeHref(url);
  if (href) {
    return `<a class="act" href="${escapeHtml(href)}">${escapeHtml(text)}</a>`;
  }
  return `<span class="act act-plain">${escapeHtml(text)}</span>`;
}

function checkAnchor(check, targetNumber, index) {
  const id = String(check?.id ?? `check-${index + 1}`);
  return `t${targetNumber}-${id.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
}

function renderCheck(check, targetNumber, index) {
  const anchor = checkAnchor(check, targetNumber, index);
  const status = String(check?.status ?? "not-applicable");
  const isPass = status === "pass";

  const rows = [];
  rows.push(
    `<div class="row"><dt>Observed</dt><dd class="ev">${escapeHtml(check?.evidence ?? "")}</dd></div>`,
  );
  if (check?.remediation) {
    rows.push(
      `<div class="row"><dt>Remediation</dt><dd>${escapeHtml(isPass ? "No action." : check.remediation)}</dd></div>`,
    );
  }

  const extra = [];
  const source = check?.source ?? {};
  const sourceUrl = String(source.url ?? "");
  const sourceBits = [];
  if (source.title || sourceUrl) {
    sourceBits.push(actionChip(sourceUrl, String(source.title ?? sourceUrl)));
  }
  if (sourceUrl) {
    sourceBits.push(`<span class="u">${escapeHtml(sourceUrl)}</span>`);
  }
  if (source.fetchedAt) {
    sourceBits.push(`<span class="srcmeta">fetched ${timeTag(source.fetchedAt)}</span>`);
  }
  if (source.status !== undefined && source.status !== null) {
    sourceBits.push(`<span class="srcmeta">HTTP ${escapeHtml(source.status)}</span>`);
  }
  if (sourceBits.length) {
    extra.push(`<div class="row"><dt>Source</dt><dd class="src">${sourceBits.join(" ")}</dd></div>`);
  }

  const evidenceUrl = String(check?.evidenceUrl ?? "");
  if (evidenceUrl) {
    const evHref = safeHref(evidenceUrl);
    const evChip = evHref
      ? `<a class="act" href="${escapeHtml(evHref)}">Open evidence</a>`
      : `<span class="act act-plain">Evidence</span>`;
    extra.push(
      `<div class="row"><dt>Evidence</dt><dd class="src">${evChip} <span class="u">${escapeHtml(evidenceUrl)}</span></dd></div>`,
    );
  }

  // Pass cards keep their detail one click away; fail and warn cards stay
  // fully open so the first screenful of an issue carries its source.
  const extrasHtml = extra.length
    ? isPass
      ? `<details class="more"><summary>Source and evidence</summary><dl class="fields">${extra.join("")}</dl></details>`
      : extra.join("")
    : "";

  return `<li>
<article class="check check-${escapeHtml(status)}" id="${escapeHtml(anchor)}" data-status="${escapeHtml(status)}">
<header class="check-head">
<h4><span class="cid">${escapeHtml(String(check?.id ?? `check-${index + 1}`))}</span><span class="ct">${escapeHtml(check?.title ?? "")}</span></h4>
<p class="badge ${statusClass(status)}">${escapeHtml(STATUS_LABELS[status] ?? status)}</p>
</header>
<dl class="fields">${rows.join("")}</dl>
${extrasHtml}
</article>
</li>`;
}

function renderTarget(target, index) {
  const n = index + 1;
  const num = String(n).padStart(2, "0");
  const url = String(target?.url ?? "");
  const origin = String(target?.origin ?? url);
  const overall = String(target?.overallLevel ?? "");
  const summary = target?.summary ?? {};
  const layers = target?.layers ?? {};
  const checks = Array.isArray(target?.checks) ? target.checks : [];

  const counts = COUNT_KEYS.map(([key, label]) => {
    const value = Number(summary[key] ?? 0);
    return `<li class="count count-${key}"><b>${escapeHtml(value)}</b><span>${label}</span></li>`;
  }).join("");

  const layerLines = LAYERS.map(({ key, label }) => {
    const level = layers[key]?.level;
    return `<li><span class="lname">${label}</span>${
      level != null ? `<span class="level ${levelClass(level)}">${escapeHtml(levelLabel(level))}</span>` : ""
    }</li>`;
  }).join("");

  const layerSections = LAYERS.map(({ key, label, blurb }) => {
    const level = layers[key]?.level;
    const own = checks.filter((check) => (check && check.layer) === key);
    const heading = `<h3 id="t${n}-${key}-h"><span>${label}</span>${
      level != null ? `<span class="level ${levelClass(level)}">${escapeHtml(levelLabel(level))}</span>` : ""
    }</h3>`;
    const body = own.length
      ? `<ol class="checks" role="list">${own.map((check, i) => renderCheck(check, n, i)).join("\n")}</ol>`
      : `<p class="empty">No checks recorded for this layer.</p>`;
    return `<section class="layersec" aria-labelledby="t${n}-${key}-h">
${heading}
<p class="layer-blurb">${blurb}</p>
${body}
</section>`;
  }).join("\n");

  return `<section class="target" id="t${n}" data-level="${escapeHtml(overall)}" aria-labelledby="t${n}-h">
<div class="t-side">
<p class="t-num">${num}</p>
<h2 class="t-h" id="t${n}-h">${escapeHtml(url)}</h2>
<p class="t-meta">Audited ${timeTag(target?.auditedAt)}${
    origin && origin !== url ? ` &middot; origin <span class="u">${escapeHtml(origin)}</span>` : ""
  }</p>
<p class="t-overall"><span class="lbl">Overall</span><span class="level ${levelClass(overall)}">${escapeHtml(levelLabel(overall))}</span></p>
<ul class="counts" role="list" aria-label="Check tally">${counts}</ul>
<ul class="t-layers" role="list">${layerLines}</ul>
</div>
<div class="t-main">
${layerSections}
</div>
</section>`;
}

// The staged gift: an honest carved-out slice, never a published offer.
// No price, no count, no date, no dead link. Off unless includeGift is set.
function renderGift() {
  return `<aside id="gift" class="gift" aria-labelledby="gift-h">
<div class="wrap gift-in">
<p class="eyebrow">Staged &middot; not published</p>
<h2 id="gift-h">A first slice of the field guide</h2>
<p class="gift-lead">Agentic Web Readiness Field Guide: the grounded check catalog with source citations and copy-ready remediation briefs.</p>
<p class="gift-body">Every check above names its evidence and its fix. The field guide turns the same catalog into a working document you can carry into your own audit: one brief per check, with its source citation, ready to paste into a ticket. It is a carved-out piece of this product, staged here so the offer can be inspected before anything is asked of you.</p>
<p class="gift-note"><button type="button" disabled>Waitlist not open yet</button><span>No price is set, no seat count is claimed, and no date is promised on this page.</span></p>
</div>
</aside>`;
}

export function renderHtml(report, options = {}) {
  if (!report || typeof report !== "object") {
    throw new TypeError("renderHtml(report): report must be an object");
  }
  const targets = Array.isArray(report.targets) ? report.targets : [];
  if (targets.length === 0) {
    throw new TypeError("renderHtml(report): report.targets must contain at least one target");
  }
  const tool = report.tool ?? {};
  const toolName = String(tool.name ?? "agentic-web-readiness");
  const toolVersion = String(tool.version ?? "");
  const schemaVersion = String(report.schemaVersion ?? "");
  const generatedAt = String(report.generatedAt ?? "");
  const includeGift = Boolean(options.includeGift);

  const origins = targets.map((target, i) => {
    const origin = String(target?.origin ?? target?.url ?? `target ${i + 1}`);
    const level = String(target?.overallLevel ?? "");
    return `<li><a href="#t${i + 1}"><span class="num">${String(i + 1).padStart(2, "0")}</span><span>${escapeHtml(origin)}</span><span class="lvl">${escapeHtml(levelLabel(level))}</span></a></li>`;
  }).join("");

  const sections = targets.map((target, i) => renderTarget(target, i)).join("\n");

  const verdictItems = targets.map((target, i) => {
    const level = String(target?.overallLevel ?? "");
    const summary = target?.summary ?? {};
    const checks = Array.isArray(target?.checks) ? target.checks : [];
    const starts = [
      ...checks.map((c, idx) => ({ c, idx })).filter(({ c }) => c?.status === "fail"),
      ...checks.map((c, idx) => ({ c, idx })).filter(({ c }) => c?.status === "warn"),
    ].slice(0, 3);
    const origin = String(target?.origin ?? target?.url ?? "");
    const countLine = `fail ${escapeHtml(Number(summary.fail ?? 0))} &middot; warn ${escapeHtml(Number(summary.warn ?? 0))}`;
    const actions = starts.length
      ? `<p class="verdict-sub">Start with</p><ol class="start" role="list">${starts
          .map(
            ({ c, idx }) =>
              `<li><a href="#${escapeHtml(checkAnchor(c, i + 1, idx))}"><span class="cid">${escapeHtml(String(c?.id ?? ""))}</span> ${escapeHtml(String(c?.title ?? ""))}</a></li>`,
          )
          .join("")}</ol>`
      : `<p class="verdict-sub">No fail or warn checks recorded.</p>`;
    return `<li class="vrow">
<p class="verdict-line"><span class="level ${levelClass(level)}">${escapeHtml(levelLabel(level))}</span> <a class="t-link" href="#t${i + 1}">${escapeHtml(origin)}</a> <span class="vcounts">${countLine}</span></p>
${actions}
</li>`;
  }).join("");

  const firstOrigin = String(targets[0]?.origin ?? targets[0]?.url ?? "");
  const more = targets.length - 1;
  const titleText = `Agentic web readiness audit &middot; ${escapeHtml(firstOrigin)}${more > 0 ? ` (+${more} more)` : ""}`;

  const description = `Static readiness signals for ${targets.length} live target${targets.length === 1 ? "" : "s"}. Each check cites the governing source it answers to. Rendered layout, contrast and interaction are not measured in v0.`;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:">
<link rel="icon" href="data:,">
<meta name="generator" content="${escapeHtml(toolName)} ${escapeHtml(toolVersion)}">
<meta name="description" content="${escapeHtml(description)}">
<title>${titleText}</title>
<style>${reportStyles}</style>
</head>
<body>
<a class="skip" href="#report">Skip to the report</a>
<header class="mast">
<div class="wrap mast-in">
<p class="eyebrow">Starlight Intelligence &middot; operations dossier</p>
<h1>Agentic web readiness audit</h1>
<p class="sub">Live pages, checked for human craft and agent readiness. Every check names what it saw, what to do about it, and the governing source it answers to.</p>
<p class="mast-meta">Tool ${escapeHtml(toolName)} ${escapeHtml(toolVersion)} &middot; schema ${escapeHtml(schemaVersion)} &middot; generated ${timeTag(generatedAt)} &middot; ${targets.length} target${targets.length === 1 ? "" : "s"}</p>
</div>
</header>
<section class="verdict wrap" aria-label="Verdict and first actions">
<h2 class="verdict-h">Verdict</h2>
<ol class="verdict-list" role="list">${verdictItems}</ol>
</section>
<nav class="toc wrap" aria-label="Report contents">
<h2 class="toc-h">Contents</h2>
<ol role="list">${origins}</ol>
</nav>
<main id="report" class="wrap report" tabindex="-1">
<section class="scope" aria-label="What this measures">
<p>Static signals from live pages. Rendered layout, contrast and interaction are not measured in v0.</p>
</section>
${sections}
</main>
${includeGift ? renderGift() : ""}
<footer class="foot">
<div class="wrap">
<p>Levels are labels derived from pass, warn and fail counts per layer. There is no numeric overall score in v0.</p>
<p>Report schema <span class="u">${escapeHtml(schemaVersion)}</span> &middot; ${escapeHtml(toolName)} ${escapeHtml(toolVersion)} &middot; generated ${timeTag(generatedAt)} &middot; rendered locally, no external assets.</p>
</div>
</footer>
</body>
</html>`;
}

export { reportStyles };