/**
 * CSS corpus analysis for H2 (design tokens), H3 (font sizes) and H4 (focus
 * styles). Regex-based static analysis of served CSS — an approximation of
 * real rendering (PRD R4) and labeled as such in the evidence.
 */

/**
 * Split CSS text into { selector, body } rule pairs.
 *
 * Implemented as a linear brace-walk (NOT a regex scan): a regex like
 * /([^{}]+)\{([^{}]*)\}/g catastrophically backtracks on long brace-free runs
 * (measured: a 2 MB token sheet hung the audit). Nested blocks (@media,
 * @supports, CSS nesting) are recursed into so their inner rules are
 * collected; the container rule itself is not inspected for declarations.
 */
const MAX_NESTING_DEPTH = 12;

export function splitRules(css) {
  const rules = [];
  collectRules(stripCssComments(css), rules, 0);
  return rules;
}

/**
 * Remove CSS comments before analysis so commented-out declarations never
 * count as active tokens, font sizes or focus rules. String contents are kept
 * intact (a `/*` inside quotes is not a comment).
 */
function stripCssComments(css) {
  const text = String(css ?? '');
  let out = '';
  let i = 0;
  let quote = null;
  while (i < text.length) {
    const ch = text[i];
    if (quote) {
      out += ch;
      if (ch === '\\' && i + 1 < text.length) {
        out += text[i + 1];
        i += 2;
        continue;
      }
      if (ch === quote) quote = null;
      i += 1;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      out += ch;
      i += 1;
      continue;
    }
    if (ch === '/' && text[i + 1] === '*') {
      const end = text.indexOf('*/', i + 2);
      if (end === -1) break; // unterminated comment: drop the remainder
      out += ' ';
      i = end + 2;
      continue;
    }
    out += ch;
    i += 1;
  }
  return out;
}

function collectRules(text, out, depth) {
  let depthCurrent = 0;
  let segmentStart = 0;
  let openIdx = -1;
  let pendingSelector = '';
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === '{') {
      if (depthCurrent === 0) {
        pendingSelector = text.slice(segmentStart, i).trim();
        openIdx = i + 1;
      }
      depthCurrent += 1;
    } else if (ch === '}' && depthCurrent > 0) {
      depthCurrent -= 1;
      if (depthCurrent === 0) {
        const body = text.slice(openIdx, i);
        out.push({ selector: pendingSelector, body });
        segmentStart = i + 1;
        openIdx = -1;
        if (depth < MAX_NESTING_DEPTH && body.includes('{')) {
          collectRules(body, out, depth + 1);
        }
      }
    }
  }
  // Unterminated trailing block: ignored (static approximation).
}

/** Container blocks (@media/@supports/@layer/nesting) hold inner rules, not declarations. */
function isContainer(rule) {
  return rule.body.includes('{');
}

/**
 * A custom-property declaration must open a block or follow a previous
 * declaration — this keeps `.btn--primary:hover` (BEM selector) from reading
 * as a token declaration.
 */
const TOKEN_DECL_RE = /(?:^|[;{\n])\s*(--[\w-]+)\s*:/;

export function analyzeCss(cssItems) {
  const tokenNames = new Set();
  const fontDecls = [];
  const unresolvedFontDecls = [];
  const smallDecls = [];
  const baseDecls = [];
  const unresolvedBaseDecls = [];
  const focusRules = [];

  for (const { label, css } of cssItems) {
    if (!css) continue;
    const clean = stripCssComments(css);
    if (TOKEN_DECL_RE.test(clean)) {
      for (const m of clean.matchAll(/(?:^|[;{\n])\s*(--[\w-]+)\s*:/g)) {
        tokenNames.add(m[1]);
      }
    }

    for (const rule of splitRules(clean)) {
      if (isContainer(rule)) continue;
      const { selector, body } = rule;
      for (const fs of body.matchAll(/(?:^|[;{\s])font-size\s*:\s*([^;{}]+)/gi)) {
        const raw = fs[1].trim().replace(/!important$/i, '').trim();
        if (raw === '') continue;
        const px = parseFontSizePx(raw);
        if (px != null) {
          const decl = { label, selector, value: raw, px };
          fontDecls.push(decl);
          if (isBaseSelector(selector)) baseDecls.push(decl);
          if (px < 12) smallDecls.push(decl);
        } else {
          // Relative units (em/rem/%/calc/vw/clamp), keywords and var() cannot
          // be resolved statically; record them so the check never reports
          // them as the UA default.
          const decl = { label, selector, value: raw };
          unresolvedFontDecls.push(decl);
          if (isBaseSelector(selector)) unresolvedBaseDecls.push(decl);
        }
      }

      // `font` shorthand (e.g. `font: 8px/1.2 Arial`) also sets font-size and
      // must be counted, otherwise explicit tiny shorthand text reads as the
      // UA default.
      for (const sh of body.matchAll(/(?:^|[;{\s])font\s*:\s*([^;{}]+)/gi)) {
        const raw = sh[1].trim();
        if (raw === '') continue;
        const parsed = parseFontShorthand(raw);
        if (parsed.kind === 'none') continue;
        if (parsed.kind === 'system' || parsed.kind === 'unresolved') {
          const decl = { label, selector, value: raw };
          unresolvedFontDecls.push(decl);
          if (isBaseSelector(selector)) unresolvedBaseDecls.push(decl);
          continue;
        }
        const px = parseFontSizePx(parsed.size);
        if (px != null) {
          const decl = { label, selector, value: parsed.size, px };
          fontDecls.push(decl);
          if (isBaseSelector(selector)) baseDecls.push(decl);
          if (px < 12) smallDecls.push(decl);
        } else {
          const decl = { label, selector, value: parsed.size };
          unresolvedFontDecls.push(decl);
          if (isBaseSelector(selector)) unresolvedBaseDecls.push(decl);
        }
      }

      if (/:focus(-visible|-within)?\b/i.test(selector)) {
        focusRules.push({ label, selector, body });
      }
    }
  }

  // Distinct small-text violations (same selector+value on several sheets is
  // one violation class for the warn/fail threshold).
  const seen = new Set();
  const distinctSmall = [];
  for (const d of smallDecls) {
    const key = `${d.selector} { font-size: ${d.value} }`;
    if (!seen.has(key)) {
      seen.add(key);
      distinctSmall.push(d);
    }
  }

  const baseEffective = baseDecls.length > 0 ? baseDecls[baseDecls.length - 1] : null;
  const baseViolation = baseEffective != null && baseEffective.px < 16;

  return {
    tokenNames: [...tokenNames].sort(),
    fontDecls,
    unresolvedFontDecls,
    baseDecls,
    unresolvedBaseDecls,
    baseEffective,
    baseViolation,
    smallDecls: distinctSmall,
    focusRules,
  };
}

export function isBaseSelector(selector) {
  const parts = String(selector).split(',');
  return parts.some((p) => /^(?:html|body|:root)$/i.test(p.trim()));
}

/** Resolve px/pt font-size values; relative units (em/rem/%/calc) return null. */
export function parseFontSizePx(value) {
  const m = String(value).match(/^([+-]?[\d.]+)\s*(px|pt)\b/i);
  if (!m) return null;
  let n = Number.parseFloat(m[1]);
  if (m[2].toLowerCase() === 'pt') n = (n * 96) / 72;
  return n;
}

const SIZE_TOKEN_RE =
  /^(?:[+-]?(?:\d+\.?\d*|\.\d+))(px|pt|em|rem|%|ex|ch|vw|vh|vmin|vmax|cm|mm|in|pc|q)$/i;
const SIZE_KEYWORD_RE = /^(?:xx-small|x-small|small|medium|large|x-large|xx-large|xxx-large|smaller|larger)$/i;
const SYSTEM_FONT_RE = /^(?:caption|icon|menu|message-box|small-caption|status-bar)$/i;
const CSS_WIDE_RE = /^(?:inherit|initial|unset|revert|revert-layer)$/i;

/**
 * Extract the font-size part of a CSS `font` shorthand (e.g. `italic 600
 * 14px/1.5 Arial` → `14px`). Returns:
 *   'size'       — a literal size token found (incl. relative units/keywords)
 *   'system'     — system-font keyword such as `caption` (an actual font)
 *   'unresolved' — a valid shorthand whose size cannot be read statically,
 *                  e.g. `font: var(--body-font)` or `font: calc(8px + 0px) Arial`;
 *                  it sets font-size, so it must not be treated as absent
 *   'none'       — an empty value or a CSS-wide keyword (`inherit`, `initial`,
 *                  `unset`, `revert`, `revert-layer`), which is not a size
 */
export function parseFontShorthand(value) {
  const raw = String(value ?? '')
    .trim()
    .replace(/\s*!important\s*$/i, '')
    .trim();
  if (raw === '' || CSS_WIDE_RE.test(raw)) return { kind: 'none', size: null };
  if (SYSTEM_FONT_RE.test(raw)) return { kind: 'system', size: raw };
  for (const token of raw.split(/\s+/)) {
    const size = token.split('/')[0];
    if (SIZE_TOKEN_RE.test(size) || SIZE_KEYWORD_RE.test(size)) {
      return { kind: 'size', size };
    }
  }
  return { kind: 'unresolved', size: null };
}

const VISIBLE_INDICATORS = [
  'outline',
  'outline-color',
  'outline-style',
  'outline-width',
  'box-shadow',
  'border-color',
  'border',
  'background',
  'background-color',
  'text-decoration',
  'text-decoration-color',
  'color',
];

function suppressedValue(value) {
  const v = value
    .trim()
    .toLowerCase()
    .replace(/\s*!important\s*$/i, '')
    .trim();
  return v === 'none' || v === '0' || v === '0px' || v === 'transparent';
}

/**
 * Classify focus rules: 'indicates' (a visible indication is declared),
 * 'suppressive' (focus rules exist but only remove the default ring),
 * or 'none' (no focus rules at all).
 */
export function classifyFocusRules(focusRules) {
  if (focusRules.length === 0) return { verdict: 'none', rule: null };
  for (const rule of focusRules) {
    for (const prop of VISIBLE_INDICATORS) {
      const re = new RegExp(`(?:^|[;{\\s])${prop}\\s*:\\s*([^;}]+)`, 'i');
      const m = rule.body.match(re);
      if (m && !suppressedValue(m[1])) {
        return { verdict: 'indicates', rule };
      }
    }
  }
  return { verdict: 'suppressive', rule: focusRules[0] };
}
