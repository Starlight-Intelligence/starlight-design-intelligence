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
  collectRules(String(css ?? ''), rules, 0);
  return rules;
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
  const smallDecls = [];
  const baseDecls = [];
  const focusRules = [];

  for (const { label, css } of cssItems) {
    if (!css) continue;
    if (TOKEN_DECL_RE.test(css)) {
      for (const m of css.matchAll(/(?:^|[;{\n])\s*(--[\w-]+)\s*:/g)) {
        tokenNames.add(m[1]);
      }
    }

    for (const rule of splitRules(css)) {
      if (isContainer(rule)) continue;
      const { selector, body } = rule;
      const fs = body.match(/(?:^|[;{\s])font-size\s*:\s*([^;{}]+)/i);
      if (fs) {
        const raw = fs[1].trim().replace(/!important$/i, '').trim();
        const px = parseFontSizePx(raw);
        if (px != null) {
          const decl = { label, selector, value: raw, px };
          fontDecls.push(decl);
          if (isBaseSelector(selector)) baseDecls.push(decl);
          if (px < 12) smallDecls.push(decl);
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
    baseDecls,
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
