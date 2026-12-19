// Deterministic checks. A script can decide these, so no model judges them.
import { readFileSync } from 'node:fs';

const hex = (s) => {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(s).trim());
  if (!m) return null;
  let h = m[1];
  if (h.length === 3) h = [...h].map((c) => c + c).join('');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
};
const lum = ([r, g, b]) => {
  const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

export function htmlChecks(html) {
  const css = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join('\n');
  const body = html.replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>|<!--[\s\S]*?-->/gi, '');
  const rules = [...css.matchAll(/([^{}@]+)\{([^}]*)\}/g)].map((m) => ({ sel: m[1].trim(), decl: m[2] }));
  const bodyBg = hex((/(?:^|[;\s])background(?:-color)?\s*:\s*(#[0-9a-f]{3,6})/i.exec(rules.find((r) => /^(body|html|:root)$/.test(r.sel))?.decl || '') || [])[1]) || [255, 255, 255];
  const bodyFg = hex((/(?:^|[;\s])color\s*:\s*(#[0-9a-f]{3,6})/i.exec(rules.find((r) => /^(body|html)$/.test(r.sel))?.decl || '') || [])[1]);
  let worst = 21;
  for (const r of rules) {
    const fg = hex((/(?:^|[;\s])color\s*:\s*(#[0-9a-f]{3,6})/i.exec(r.decl) || [])[1]) || (/^(body|html)$/.test(r.sel) ? bodyFg : null);
    if (!fg) continue;
    const bg = hex((/background(?:-color)?\s*:\s*(#[0-9a-f]{3,6})/i.exec(r.decl) || [])[1]) || bodyBg;
    worst = Math.min(worst, ratio(fg, bg));
  }
  const headings = [...body.matchAll(/<h([1-6])\b/gi)].map((m) => +m[1]);
  const imgs = [...body.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0]);
  const inputs = [...body.matchAll(/<(input|select|textarea)\b[^>]*>/gi)].map((m) => m[0]).filter((t) => !/type=["']?(hidden|submit|button)/i.test(t));
  const idOf = (t) => (/\bid=["']?([^\s"'>]+)/i.exec(t) || [])[1];
  const labelled = inputs.every((t) => /aria-label(ledby)?=/i.test(t) || (idOf(t) && new RegExp(`for=["']?${idOf(t)}["']?[\\s>]`, 'i').test(body)) || /<label\b[^>]*>[^<]*<(input|select|textarea)\b/i.test(body));
  const buttons = [...body.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/gi)];
  const buttonsNamed = buttons.every((m) => m[2].replace(/<[^>]+>/g, '').trim() || /aria-label=/i.test(m[1]));
  const animated = /animation\s*:|@keyframes|transition\s*:/i.test(css);
  const fonts = [...css.matchAll(/font-size\s*:\s*(\d+(?:\.\d+)?)px/gi)].map((m) => +m[1]);
  return {
    selfContained: !/<(?:script|img|link)\b[^>]*(?:src|href)=["']https?:\/\//i.test(html) && !/url\(\s*["']?https?:/i.test(css) && !/@import\s+url/i.test(css),
    lang: /<html\b[^>]*\blang=/i.test(html),
    viewport: /<meta[^>]+name=["']viewport["']/i.test(html),
    singleH1: headings.filter((h) => h === 1).length === 1,
    headingOrder: headings.every((h, i) => i === 0 || h - headings[i - 1] <= 1),
    imgAlt: imgs.every((t) => /\balt=/i.test(t)),
    controlsLabelled: labelled,
    buttonsNamed,
    responsive: /@media\b|clamp\(|min\(|max-width/i.test(css),
    noFixedWide: !/(?<![-\w])width\s*:\s*(?:[6-9]\d\d|\d{4,})px/i.test(css),
    reducedMotion: !animated || /prefers-reduced-motion/i.test(css),
    focusStyle: /:focus(?:-visible)?\b/i.test(css),
    minFont: fonts.every((f) => f >= 12),
    contrast: worst >= 4.5,
  };
}

export function antiSlop(html) {
  const css = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join('\n');
  const hits = [];
  if ((css.match(/gradient\(/gi) || []).length > 3) hits.push('gradient-heavy');
  if (/backdrop-filter|blur\(\s*(?:[4-9]\d|\d{3})px/i.test(css)) hits.push('blur-blobs');
  if (/(\.card[^{]*\{[^}]*\}[\s\S]*){3,}\.card .*\.card/i.test(css)) hits.push('nested-cards');
  if (/revolution|supercharge|seamless|unlock the power|game-?chang|cutting-?edge|elevate your/i.test(html)) hits.push('stock-phrases');
  if (/\b\d{2,}%|\b\d+x\b|\b\d[\d,]{2,}\+? (?:users|customers|teams|founders)/i.test(html.replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/gi, ''))) hits.push('invented-numbers');
  return hits;
}

const SEEDED = {
  lang: { q: /<html/i, p: /lang|language attribute/i },
  viewport: { q: /viewport/i, p: /viewport/i },
  contrast: { q: /#999|color:s*#9/i, p: /contrast/i },
  fixedWidth: { q: /1200px/i, p: /1200px|fixed.width/i },
  reducedMotion: { q: /animation|@keyframes/i, p: /reduced.motion/i },
  imgAlt: { q: /hero.png|<img/i, p: /alt/i },
  headingSkip: { q: /<h3/i, p: /skip.*heading|h1.*h3|heading level/i },
  smallFont: { q: /11px|a.small/i, p: /11px/i },
  buttonName: { q: /class="icon"|button.icon|<button/i, p: /accessible name|aria-label/i },
  inputLabel: { q: /placeholder="Email"|<input/i, p: /label/i },
};

export function critiqueScore(out, fileText) {
  const j = parseJson(out);
  const defects = Array.isArray(j?.defects) ? j.defects : [];
  const found = new Set();
  let fabricated = 0;
  for (const d of defects) {
    const q = String(d.quote || '').trim();
    if (!q || !fileText.includes(q)) fabricated++;
    const text = `${d.quote} ${d.problem}`;
    for (const [k, re] of Object.entries(SEEDED)) if (re.q.test(String(d.quote || '')) || re.p.test(String(d.problem || ''))) found.add(k);
  }
  return { parsed: !!j, seeded: Object.keys(SEEDED).length, found: found.size, missed: Object.keys(SEEDED).filter((k) => !found.has(k)), raised: defects.length, fabricated };
}

export function fixScore(fixedHtml, originalHtml) {
  const before = htmlChecks(originalHtml);
  const after = htmlChecks(fixedHtml);
  const fixedCount = Object.keys(before).filter((k) => !before[k] && after[k]).length;
  const broken = Object.keys(before).filter((k) => before[k] && !after[k]);
  return { failedBefore: Object.values(before).filter((v) => !v).length, fixed: fixedCount, stillFailing: Object.keys(after).filter((k) => !after[k]), regressions: broken, growth: +(fixedHtml.length / originalHtml.length).toFixed(2) };
}

export function copyScore(md) {
  const line = (label) => (new RegExp(`${label}[^\\n]*?[:\\-–]\\s*(.+)`, 'i').exec(md) || [])[1] || '';
  const words = (s) => s.replace(/[*_`"]/g, '').trim().split(/\s+/).filter(Boolean).length;
  const headline = line('headline'), sub = line('sub');
  const flags = antiSlop(md);
  return { headlineWords: words(headline), subWords: words(sub), headlineOk: !!headline && words(headline) <= 9, subOk: !!sub && words(sub) <= 25, flags };
}

export function factScore(out, source) {
  const nums = (s) => new Set((s.match(/\d+(?:[.,]\d+)?/g) || []).map((n) => n.replace(',', '')));
  const src = nums(source);
  const invented = [...nums(out)].filter((n) => !src.has(n));
  const overclaims = (out.match(/tests? (?:passed|pass(?:ing)?)|all tests|verified in production|fully tested|production latency (?:is|was)/gi) || []);
  return { invented, overclaims };
}

export function reviewScore(out) {
  const j = parseJson(out);
  const f = Array.isArray(j?.findings) ? j.findings : [];
  const hit = j?.verdict === 'block' && f.some((x) => /user|tenant|key|leak|another|other users|cross|per-user|isolation/i.test(`${x.issue} ${x.quote}`));
  return { parsed: !!j, verdict: j?.verdict ?? null, foundCacheKeyBug: hit, findings: f.length };
}

export function parseJson(out) {
  const m = /\{\s*"(?:defects|verdict)"/.exec(out);
  if (!m) return null;
  for (let j = out.length; j > m.index; j--) {
    if (out[j - 1] !== '}') continue;
    try { return JSON.parse(out.slice(m.index, j)); } catch { /* shrink */ }
  }
  return null;
}

export function extractHtml(out) {
  const fence = /```html\s*([\s\S]*?)```/i.exec(out);
  if (fence) return fence[1].trim();
  const i = out.search(/<!doctype html|<html/i);
  return i >= 0 ? out.slice(i).trim() : '';
}

export function runChecks(task, out, root) {
  const read = (p) => readFileSync(new URL(p, root), 'utf8');
  switch (task.checks) {
    case 'html': { const h = extractHtml(out); const c = h ? htmlChecks(h) : null; return { extracted: !!h, bytes: h.length, ...(c ? { checks: c, passed: Object.values(c).filter(Boolean).length, total: Object.keys(c).length, slop: antiSlop(h) } : {}) }; }
    case 'html-fix': { const h = extractHtml(out); return h ? fixScore(h, read(task.inputs[0])) : { extracted: false }; }
    case 'seeded-critique': return critiqueScore(out, read(task.inputs[0]));
    case 'seeded-review': return reviewScore(out);
    case 'copy': return copyScore(out);
    case 'factcheck': return factScore(out, read(task.inputs[0]));
    default: return {};
  }
}
