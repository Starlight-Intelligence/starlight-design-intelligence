#!/usr/bin/env node
/**
 * living-craft-audit.mjs — Executable Living-Material, Liquid-Glass & Anti-Slop Quality Gate
 * (`starlight.living-craft-audit.v1`) aligned to DESIGN.md's 28/30 visual rubric and _intelligence/taste.md.
 *
 * Pure Node ESM with zero external dependencies so it runs cleanly on low-RAM hosts before Clef-2 Playwright QA.
 */
import { readFileSync, realpathSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

export const LIVING_CRAFT_SCHEMA_VERSION = 'starlight.living-craft-audit.v1';
export const RUBRIC_MAX_SCORE = 30;
export const RUBRIC_PASS_THRESHOLD = 28;

const HYPE_SLOP_COPY_RE =
  /\b(?:ai-powered solution|unlock the power|revolutionize your|supercharge your|transform your workflow with ai|next-gen ai platform|lorem ipsum)\b/i;
const STYLE_TAG_RE = /<style\b[^>]*>([\s\S]*?)<\/style>/gi;
const INLINE_STYLE_ATTR_RE = /\bstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
const CSS_COMMENT_RE = /\/\*[\s\S]*?\*\//g;
const HTML_COMMENT_RE = /<!--[\s\S]*?-->/g;
const PURPLE_NAMED_RE = /\b(?:violet|indigo|purple|fuchsia)\b/i;
const TAILWIND_PURPLE_GRADIENT_RE = /\b(?:from|via|to)-(?:indigo|violet|purple|fuchsia)-\d{2,3}\b/i;
const LAYOUT_THRASH_PROP_RE =
  /(?<![a-z-])(?:top|left|right|bottom|width|min-width|max-width|height|min-height|max-height|margin(?:-(?:top|right|bottom|left))?|padding(?:-(?:top|right|bottom|left))?|gap|font-size|all)(?![a-z-])/i;
const REDUCED_MOTION_QUERY_RE = /@media\b[^{}]*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)[^{]*\{/gi;

function extractFunctionCalls(text, fnNames) {
  const out = [];
  const re = new RegExp(`(?<![a-z-])(?:${fnNames.join('|')})\\(`, 'gi');
  let m;
  while ((m = re.exec(text)) !== null) {
    let depth = 0;
    for (let i = m.index + m[0].length - 1; i < text.length; i += 1) {
      if (text[i] === '(') depth += 1;
      else if (text[i] === ')') {
        depth -= 1;
        if (depth === 0) {
          out.push(text.slice(m.index, i + 1));
          re.lastIndex = i + 1;
          break;
        }
      }
    }
  }
  return out;
}

function isPurpleHex(hex) {
  let raw = hex.slice(1);
  if (raw.length === 3 || raw.length === 4) {
    raw = [...raw.slice(0, 3)].map((c) => c + c).join('');
  } else if (raw.length >= 6) {
    raw = raw.slice(0, 6);
  } else {
    return false;
  }
  const r = Number.parseInt(raw.slice(0, 2), 16);
  const g = Number.parseInt(raw.slice(2, 4), 16);
  const b = Number.parseInt(raw.slice(4, 6), 16);
  return b >= 140 && r >= 70 && b - g >= 35;
}

function hasPurpleSlopColor(str) {
  if (PURPLE_NAMED_RE.test(str)) return true;
  for (const hex of str.match(/#[0-9a-f]{3,8}\b/gi) ?? []) {
    if (isPurpleHex(hex)) return true;
  }
  for (const fn of extractFunctionCalls(str, ['rgba', 'rgb'])) {
    const nums = fn.slice(fn.indexOf('(') + 1, -1).trim().split(/[\s,/]+/).map(Number.parseFloat);
    if (nums.length >= 3 && nums.slice(0, 3).every(Number.isFinite)) {
      const [r, g, b] = nums;
      if (b >= 140 && r >= 70 && b - g >= 35) return true;
    }
  }
  for (const fn of extractFunctionCalls(str, ['hsla', 'hsl'])) {
    const nums = fn.slice(fn.indexOf('(') + 1, -1).replace(/deg|%/gi, '').trim().split(/[\s,/]+/).map(Number.parseFloat);
    if (nums.length >= 3 && nums.slice(0, 3).every(Number.isFinite)) {
      const [h, s, l] = nums;
      const hue = ((h % 360) + 360) % 360;
      if (hue >= 245 && hue <= 315 && s >= 35 && l >= 12 && l <= 88) return true;
    }
  }
  return false;
}

function splitTopLevelCommas(str) {
  const parts = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < str.length; i += 1) {
    if (str[i] === '(') depth += 1;
    else if (str[i] === ')') depth = Math.max(0, depth - 1);
    else if (str[i] === ',' && depth === 0) {
      parts.push(str.slice(start, i).trim());
      start = i + 1;
    }
  }
  parts.push(str.slice(start).trim());
  return parts.filter(Boolean);
}

function isLowChromaShadow(layer) {
  if (/\b(?:black|white|transparent)\b/i.test(layer)) return true;
  for (const fn of extractFunctionCalls(layer, ['rgba', 'rgb'])) {
    const nums = fn.slice(fn.indexOf('(') + 1, -1).trim().split(/[\s,/]+/).map(Number.parseFloat);
    if (nums.length >= 3 && nums.slice(0, 3).every(Number.isFinite)) {
      const [r, g, b] = nums;
      if (Math.max(r, g, b) - Math.min(r, g, b) <= 24) return true;
    }
  }
  for (const fn of extractFunctionCalls(layer, ['hsla', 'hsl'])) {
    const nums = fn.slice(fn.indexOf('(') + 1, -1).replace(/deg|%/gi, '').trim().split(/[\s,/]+/).map(Number.parseFloat);
    if (nums.length >= 3 && Number.isFinite(nums[1]) && nums[1] <= 12) return true;
  }
  const hexMatch = /#([0-9a-f]{3,8})\b/i.exec(layer);
  if (hexMatch) {
    let h = hexMatch[1];
    if (h.length === 3 || h.length === 4) h = [...h.slice(0, 3)].map((c) => c + c).join('');
    if (h.length >= 6) {
      const r = Number.parseInt(h.slice(0, 2), 16);
      const g = Number.parseInt(h.slice(2, 4), 16);
      const b = Number.parseInt(h.slice(4, 6), 16);
      if (Math.max(r, g, b) - Math.min(r, g, b) <= 24) return true;
    }
  }
  return false;
}

function isNeonShadowLayer(layer) {
  if (/\binset\b/i.test(layer)) return false;
  if (isLowChromaShadow(layer)) return false;
  const noFuncs = layer.replace(/[a-z-]+\([^)]*\)/gi, ' ');
  const lengths = noFuncs
    .trim()
    .split(/\s+/)
    .filter((tok) => /^(?:0|-?\d+(?:\.\d+)?(?:px|rem))$/i.test(tok));
  if (lengths.length < 3) return false;
  const tok = lengths[2].toLowerCase();
  const raw = Number.parseFloat(tok);
  const blurPx = tok.endsWith('rem') ? raw * 16 : raw;
  return Number.isFinite(blurPx) && blurPx >= 24;
}

function findBalancedBraceEnd(css, openIdx) {
  let depth = 0;
  let quote = null;
  for (let i = openIdx; i < css.length; i += 1) {
    const ch = css[i];
    if (quote) {
      if (ch === '\\') {
        i += 1;
        continue;
      }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === '{') {
      depth += 1;
    } else if (ch === '}') {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function extractBraceBlocks(css, headerRegex) {
  const blocks = [];
  const re = new RegExp(headerRegex.source, headerRegex.flags.includes('g') ? headerRegex.flags : `${headerRegex.flags}g`);
  let m;
  while ((m = re.exec(css)) !== null) {
    const braceStart = m.index + m[0].length - 1;
    const close = findBalancedBraceEnd(css, braceStart);
    if (close !== -1) {
      blocks.push({ header: m[0], body: css.slice(braceStart + 1, close) });
    }
  }
  return blocks;
}

function stripNestedSubBlocks(body) {
  let own = '';
  let i = 0;
  while (i < body.length) {
    const open = body.indexOf('{', i);
    if (open === -1) {
      own += body.slice(i);
      break;
    }
    const lastSep = Math.max(body.lastIndexOf(';', open), body.lastIndexOf('}', open));
    own += body.slice(i, lastSep + 1);
    const close = findBalancedBraceEnd(body, open);
    if (close === -1) break;
    i = close + 1;
  }
  return own.trim();
}

function parsePlainCssRules(css) {
  const rules = [];
  let i = 0;
  while (i < css.length) {
    while (i < css.length && /[\s;]/.test(css[i])) i += 1;
    if (i >= css.length) break;
    if (css[i] === '@') {
      const open = css.indexOf('{', i);
      const semi = css.indexOf(';', i);
      // Block-less statement at-rule (@import ..., @layer a,b;, @charset ...;)
      if (semi !== -1 && (open === -1 || semi < open)) {
        i = semi + 1;
        continue;
      }
      if (open === -1) break;
      const header = css.slice(i, open).trim();
      const close = findBalancedBraceEnd(css, open);
      if (close === -1) break;
      const inner = css.slice(open + 1, close);
      // Unwrap conditional/cascade at-rules; skip animation keyframe / property blocks
      if (/^@(?:media|supports|layer|container|scope|starting-style)\b/i.test(header)) {
        rules.push(...parsePlainCssRules(inner));
      }
      i = close + 1;
      continue;
    }
    const nextOpen = css.indexOf('{', i);
    if (nextOpen === -1) break;
    const selector = css.slice(i, nextOpen).trim();
    const close = findBalancedBraceEnd(css, nextOpen);
    if (close === -1) break;
    const rawBody = css.slice(nextOpen + 1, close);
    const ownBody = rawBody.includes('{') ? stripNestedSubBlocks(rawBody) : rawBody.trim();
    if (selector) rules.push({ selector, body: ownBody });
    // Extract nested child rules (&:hover { ... }) so nested declarations stay visible
    if (rawBody.includes('{')) {
      const nestedMatches = rawBody.match(/[^{};]+\{[^{}]*\}/g) ?? [];
      for (const nm of nestedMatches) {
        const idx = nm.indexOf('{');
        const subSel = nm.slice(0, idx).trim();
        const subBody = nm.slice(idx + 1, -1).trim();
        if (subSel) rules.push({ selector: `${selector} ${subSel}`.trim(), body: subBody });
      }
    }
    i = close + 1;
  }
  return rules;
}

function extractInlineElementStyles(htmlWithoutComments) {
  const rules = [];
  INLINE_STYLE_ATTR_RE.lastIndex = 0;
  let m;
  let idx = 0;
  while ((m = INLINE_STYLE_ATTR_RE.exec(htmlWithoutComments)) !== null) {
    const decl = (m[1] ?? m[2] ?? '').trim();
    if (decl) {
      idx += 1;
      rules.push({ selector: `[data-inline-style="${idx}"]`, body: decl });
    }
  }
  return rules;
}

function extractCombinedCss(cleanHtml, externalCss) {
  const inlineBlocks = [];
  STYLE_TAG_RE.lastIndex = 0;
  let match;
  while ((match = STYLE_TAG_RE.exec(cleanHtml)) !== null) {
    inlineBlocks.push(match[1]);
  }
  const inlineRules = extractInlineElementStyles(cleanHtml);
  const inlineSerialized = inlineRules.map((r) => `${r.selector} { ${r.body} }`).join('\n');
  return `${externalCss}\n${inlineBlocks.join('\n')}\n${inlineSerialized}`.replace(CSS_COMMENT_RE, '');
}

function stripTagsAndComments(cleanHtml) {
  return cleanHtml
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ');
}

function visibleText(fragment) {
  return fragment
    .replace(/&nbsp;/gi, ' ')
    .replace(/&#160;/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractHeroBlocks(html) {
  const blocks = [];
  const headerRe = /<header\b[^>]*>([\s\S]*?)<\/header>/gi;
  let m;
  while ((m = headerRe.exec(html)) !== null) {
    blocks.push(m[1]);
  }
  const heroOpenRe = /<(?:section|div)\b[^>]*class\s*=\s*["'][^"']*\bhero\b[^"']*["'][^>]*>/gi;
  while ((m = heroOpenRe.exec(html)) !== null) {
    const tag = m[0].slice(1, m[0].search(/[\s>]/));
    const closeRe = new RegExp(`</?${tag}\\b[^>]*>`, 'gi');
    closeRe.lastIndex = m.index + m[0].length;
    let depth = 1;
    let step;
    while ((step = closeRe.exec(html)) !== null) {
      if (step[0].startsWith('</')) {
        depth -= 1;
        if (depth === 0) {
          blocks.push(html.slice(m.index + m[0].length, step.index));
          break;
        }
      } else {
        depth += 1;
      }
    }
  }
  return blocks;
}

export function auditLivingCraft({
  html = '',
  css = '',
  surfaceName = 'surface',
  brandId = null,
  commit = null,
} = {}) {
  const findings = [];
  const cleanHtml = html.replace(HTML_COMMENT_RE, '');
  const combinedCss = extractCombinedCss(cleanHtml, css);
  const htmlWithoutScriptStyle = stripTagsAndComments(cleanHtml);
  const bodyVisibleText = visibleText(htmlWithoutScriptStyle);
  const rules = parsePlainCssRules(combinedCss);

  const globalVars = new Map();
  for (const r of rules) {
    if (!/(?:^|[\s,])(?::root|:host|html|body|\[data-theme)/i.test(r.selector)) continue;
    const varRe = /(--[a-zA-Z0-9_-]+)\s*:\s*([^;]+)/g;
    let vm;
    while ((vm = varRe.exec(r.body)) !== null) {
      globalVars.set(vm[1], vm[2].trim());
    }
  }
  const resolveVars = (text, localSrc = text) => {
    const localVars = new Map();
    const varRe = /(--[a-zA-Z0-9_-]+)\s*:\s*([^;]+)/g;
    let vm;
    while ((vm = varRe.exec(localSrc)) !== null) {
      localVars.set(vm[1], vm[2].trim());
    }
    let out = text;
    for (let pass = 0; pass < 2; pass += 1) {
      out = out.replace(/var\(\s*(--[a-zA-Z0-9_-]+)(?:\s*,[^)]*)?\)/g, (m, k) => localVars.get(k) ?? globalVars.get(k) ?? m);
    }
    return out;
  };

  const addFinding = (pillar, code, severity, message) => {
    findings.push({ pillar, code, severity, message });
  };

  // 1. Anti-Slop Purity (0..6)
  let antiSlop = 6;
  const resolvedCssForGradient = rules.map((r) => `${r.selector} { ${resolveVars(r.body)} }`).join('\n');
  const gradients = extractFunctionCalls(`${resolvedCssForGradient}\n${htmlWithoutScriptStyle}`, ['linear-gradient', 'radial-gradient', 'conic-gradient']);
  if (gradients.some(hasPurpleSlopColor) || TAILWIND_PURPLE_GRADIENT_RE.test(htmlWithoutScriptStyle)) {
    antiSlop -= 2;
    addFinding('anti_slop_purity', 'generic-purple-gradient', 'high', 'Banned generic purple/indigo SaaS gradient detected.');
  }
  if (HYPE_SLOP_COPY_RE.test(bodyVisibleText)) {
    antiSlop -= 2;
    addFinding('anti_slop_purity', 'generic-ai-hype-copy', 'high', 'Generic AI marketing slop copy or Lorem ipsum placeholder detected.');
  }
  const shadowDecls = combinedCss.match(/(?<![a-z-])box-shadow\s*:\s*[^;{}]+/gi) ?? [];
  const neonLayerCount = shadowDecls.reduce((count, decl) => {
    const val = resolveVars(decl.replace(/^[^:]+:/, ''));
    return count + splitTopLevelCommas(val).filter(isNeonShadowLayer).length;
  }, 0);
  if (neonLayerCount >= 4) {
    antiSlop -= 2;
    addFinding('anti_slop_purity', 'neon-glow-card-spam', 'medium', `Found ${neonLayerCount} colored glow shadow layers (max 3 allowed).`);
  }
  antiSlop = Math.max(0, antiSlop);

  // 2. Optical Liquid-Glass & Living Materiality (0..6)
  let livingMaterial = 6;
  const resolvedRules = rules.map((r) => ({ ...r, expanded: resolveVars(r.body) }));
  const blurredRules = resolvedRules.filter((r) =>
    /(?:^|[;\s])(?:-webkit-)?backdrop-filter\s*:\s*[^;{}]*(?:\bblur\(|var\()/i.test(` ${r.expanded}`),
  );
  let exceededBlur = false;
  let unboundedBlur = false;
  let activeBlurLayers = 0;
  let hasUnbackedGlassRule = false;

  for (const r of blurredRules) {
    const expanded = r.expanded;
    const exprs = [...expanded.matchAll(/(?:^|[;\s])(?:-webkit-)?backdrop-filter\s*:\s*([^;{}]+)/gi)].map((m) => m[1]);
    let ruleHasNonZeroBlur = false;
    for (const blurExpr of exprs) {
      if (/\bblur\(\s*0(?:px|rem)?\s*\)/i.test(blurExpr)) continue;
      if (!/\bblur\(/i.test(blurExpr) && !/\bvar\(/i.test(blurExpr)) continue;
      ruleHasNonZeroBlur = true;
      const pxMatch = /\bblur\(\s*(\d+(?:\.\d+)?)px\s*\)/i.exec(blurExpr);
      const remMatch = /\bblur\(\s*(\d+(?:\.\d+)?)rem\s*\)/i.exec(blurExpr);
      const effectivePx = pxMatch ? Number.parseFloat(pxMatch[1]) : remMatch ? Number.parseFloat(remMatch[1]) * 16 : null;
      if (effectivePx === null && !unboundedBlur) {
        unboundedBlur = true;
        livingMaterial -= 2;
        addFinding('living_materiality', 'unbounded-backdrop-blur', 'medium', 'Dynamic CSS var/calc backdrop blur cannot guarantee <= 40px optical ceiling.');
      } else if (effectivePx !== null && effectivePx > 40 && !exceededBlur) {
        exceededBlur = true;
        livingMaterial -= 2;
        addFinding('living_materiality', 'excessive-backdrop-blur', 'medium', `Backdrop blur (${effectivePx}px) exceeds 40px optical-legibility ceiling.`);
      }
    }
    if (!ruleHasNonZeroBlur) continue;
    activeBlurLayers += 1;

    const bgDecls = expanded.match(/(?<![a-z-])background(?:-color)?\s*:\s*[^;{}]+/gi) ?? [];
    const bgVals = bgDecls.map((d) => d.replace(/^[^:]+:/, '')).join(' ');
    const hasAlphaParen = [...extractFunctionCalls(bgVals, ['rgba', 'hsla', 'rgb', 'hsl'])].some((fn) => {
      const inner = fn.slice(fn.indexOf('(') + 1, -1).trim();
      let alphaToken = null;
      const slashParts = inner.split('/');
      if (slashParts.length === 2) {
        alphaToken = slashParts[1].trim();
      } else {
        const commaParts = inner.split(',');
        if (commaParts.length === 4) alphaToken = commaParts[3].trim();
      }
      if (!alphaToken) return false;
      const a = alphaToken.endsWith('%') ? Number.parseFloat(alphaToken) / 100 : Number.parseFloat(alphaToken);
      return Number.isFinite(a) && a > 0 && a < 1;
    });
    const hasHexAlpha = [...(bgVals.matchAll(/#([0-9a-f]{4}|[0-9a-f]{8})\b/gi))].some((m) => {
      const tail = m[1].length === 4 ? m[1][3] + m[1][3] : m[1].slice(6, 8);
      return Number.parseInt(tail, 16) < 255;
    });
    const hasTranslucentBg = hasAlphaParen || hasHexAlpha || /\bcolor-mix\(/i.test(bgVals);

    const borderDecls = expanded.match(/(?<![a-z-])border(?:-(?:top|bottom|left|right))?\s*:\s*[^;{}]+/gi) ?? [];
    const hasRealBorder = borderDecls.some((d) => {
      const val = d.replace(/^[^:]+:/, '').trim();
      return !/^(?:none|hidden|0(?:px)?|transparent)$/i.test(val) && !/\b(?:none|hidden|transparent)\b/i.test(val);
    });
    const hasInsetEdge = /(?<![a-z-])box-shadow\s*:[^;{}]*\binset\b/i.test(expanded);
    if (!hasTranslucentBg || (!hasRealBorder && !hasInsetEdge)) {
      hasUnbackedGlassRule = true;
    }
  }

  if (activeBlurLayers > 6) {
    livingMaterial -= 1;
    addFinding('living_materiality', 'blur-layer-overuse', 'medium', `${activeBlurLayers} active backdrop-filter glass layers exceed 6 GPU compositing cap.`);
  }
  if (hasUnbackedGlassRule) {
    livingMaterial -= 2;
    addFinding(
      'living_materiality',
      'unbacked-glass-surface',
      'high',
      'Each blurred backdrop-filter surface must pair its own translucent background fill and real border/inset edge.',
    );
  }
  const hasMaterialTextureOrDepth =
    /(?:feTurbulence|--surface|--glass|--grain|noise|backdrop-filter|radial-gradient|box-shadow\s*:\s*inset)/i.test(combinedCss) ||
    /<feTurbulence\b/i.test(cleanHtml);
  if (combinedCss.trim().length > 0 && !hasMaterialTextureOrDepth) {
    livingMaterial -= 1;
    addFinding('living_materiality', 'flat-digital-surface', 'low', 'Styles lack atmospheric surface depth, inset light edges, or organic noise/grain tokens.');
  }
  livingMaterial = Math.max(0, livingMaterial);

  // 3. Motion Restraint & Biomimetic Fluidity (0..6)
  let motion = 6;
  const activeMotionDecls = [...combinedCss.matchAll(/(?<![a-z-])(?:animation(?:-name|-duration)?|transition(?:-property|-duration)?)\s*:\s*([^;{}]+)/gi)].filter(
    (m) => !/^(?:none|0m?s)$/i.test(m[1].trim()),
  );
  const hasMotion = /@keyframes\b/i.test(combinedCss) || activeMotionDecls.length > 0;
  if (hasMotion) {
    const reducedBlocks = extractBraceBlocks(combinedCss, REDUCED_MOTION_QUERY_RE).filter(
      (b) => !/\bnot\b/i.test(b.header),
    );
    const hasEffectiveReducedMotion = reducedBlocks.some((b) =>
      parsePlainCssRules(b.body).some((r) => /(?:animation(?:-name|-duration)?|transition(?:-property|-duration)?|scroll-behavior)\s*:/i.test(r.body)),
    );
    if (!hasEffectiveReducedMotion) {
      motion -= 2;
      addFinding('motion_restraint', 'missing-reduced-motion', 'high', 'Animations/transitions declared without effective @media (prefers-reduced-motion: reduce) motion override.');
    }

    const transitionDecls = combinedCss.match(/(?<![a-z-])transition(?:-property)?\s*:\s*[^;{}]+/gi) ?? [];
    const keyframeBlocks = extractBraceBlocks(combinedCss, /@keyframes\s+[^{]+\{/i);
    const keyframeBodyHasThrash = keyframeBlocks.some((kb) =>
      /(?:^|[{;\s])(?:top|left|right|bottom|width|min-width|max-width|height|min-height|max-height|margin(?:-(?:top|right|bottom|left))?|padding(?:-(?:top|right|bottom|left))?|gap|font-size)\s*:/i.test(kb.body),
    );
    const transitionHasThrash = transitionDecls.some((decl) => {
      const value = decl.replace(/^[^:]+:/, '');
      return LAYOUT_THRASH_PROP_RE.test(value);
    });
    if (keyframeBodyHasThrash || transitionHasThrash) {
      motion -= 2;
      addFinding('motion_restraint', 'layout-thrashing-motion', 'high', 'Motion animates layout geometry instead of compositor transform/opacity.');
    }

    const badLinearRule = rules.some(
      (r) =>
        !/(?:^|[\s,])\.(?:progress|marquee)(?=[\s.:,{]|$)/i.test(r.selector) &&
        /(?<![a-z-])transition(?:-timing-function)?\s*:[^;{}]*\blinear\b(?!\s*\()/i.test(r.body),
    );
    if (badLinearRule) {
      motion -= 2;
      addFinding('motion_restraint', 'linear-ui-easing', 'medium', 'Robotic linear easing detected in UI transition; use organic cubic-bezier physics.');
    }
  }
  motion = Math.max(0, motion);

  // 4. Apple HIG Accessibility & Interaction Precision (0..6)
  let accessibility = 6;
  if (!/<html\b[^>]*\s+lang\s*=\s*["']?[a-z]{2}/i.test(cleanHtml)) {
    accessibility -= 1;
    addFinding('apple_hig_accessibility', 'missing-html-lang', 'medium', 'Root <html> element requires an explicit lang attribute.');
  }
  if (!/<meta\b[^>]*\sname\s*=\s*(?:["']viewport["']|viewport\b)/i.test(cleanHtml)) {
    accessibility -= 1;
    addFinding('apple_hig_accessibility', 'missing-viewport-meta', 'medium', 'Document <head> requires a responsive viewport meta tag.');
  }
  const hasInteractiveControls = /<(?:button|a|input|select|textarea)\b/i.test(htmlWithoutScriptStyle);
  const focusVisibleRule = rules.some((r) => {
    if (!/:focus-visible\b/i.test(r.selector) || !r.body.trim()) return false;
    const expanded = resolveVars(r.body);
    const outlines = [...expanded.matchAll(/(?<![a-z-])outline\s*:\s*([^;{}]+)/gi)].map((m) => m[1].trim());
    const shadows = [...expanded.matchAll(/(?<![a-z-])box-shadow\s*:\s*([^;{}]+)/gi)].map((m) => m[1].trim());
    const borders = [...expanded.matchAll(/(?<![a-z-])border(?:-color)?\s*:\s*([^;{}]+)/gi)].map((m) => m[1].trim());
    const hasVisibleOutline = outlines.some((v) => !/^(?:none|0(?:px)?|transparent)$/i.test(v));
    const hasVisibleShadow = shadows.some((v) => !/^(?:none|0)$/i.test(v));
    const hasVisibleBorder = borders.some((v) => !/^(?:none|0(?:px)?|transparent)$/i.test(v) && !/\btransparent\b/i.test(v));
    const suppressesOutline = outlines.some((v) => /^(?:none|0(?:px)?)$/i.test(v));
    return suppressesOutline ? hasVisibleShadow || hasVisibleBorder : hasVisibleOutline || hasVisibleShadow || hasVisibleBorder;
  });
  if (hasInteractiveControls && !focusVisibleRule) {
    accessibility -= 2;
    addFinding('apple_hig_accessibility', 'missing-focus-visible', 'high', 'Interactive controls present without visible :focus-visible keyboard indicator styles.');
  }
  const imgs = htmlWithoutScriptStyle.match(/<img\b[^>]*>/gi) ?? [];
  if (imgs.some((tag) => !/\salt\s*=/i.test(tag))) {
    accessibility -= 2;
    addFinding('apple_hig_accessibility', 'img-missing-alt', 'high', 'Every <img> element must carry a descriptive or explicitly empty alt attribute.');
  }
  const interactiveRules = rules.filter((r) => /(?:^|[\s,])(?:button|a|input|\.btn(?:-[a-z0-9-]+)?|\.cta(?:-[a-z0-9-]+)?)(?=[\s.:,{]|$)/i.test(r.selector));
  const parsePxDecl = (body, propName) => {
    const m = new RegExp(`(?<![a-z-])${propName}\\s*:\\s*(\\d+(?:\\.\\d+)?)(px|rem)\\b`, 'i').exec(body);
    if (!m) return null;
    const val = Number.parseFloat(m[1]);
    return m[2].toLowerCase() === 'rem' ? val * 16 : val;
  };
  const undersizedTouch = interactiveRules.some((r) => {
    const explicitH = parsePxDecl(r.body, 'height');
    const minH = parsePxDecl(r.body, 'min-height');
    if (explicitH !== null) return explicitH < 40;
    return minH !== null && minH < 40;
  });
  if (undersizedTouch) {
    accessibility -= 1;
    addFinding('apple_hig_accessibility', 'undersized-touch-target', 'medium', 'Interactive button/CTA height below 40px undermines touch ergonomics.');
  }
  accessibility = Math.max(0, accessibility);

  // 5. Editorial Typography & Visual Silence (0..6)
  let silence = 6;
  const h1Count = (htmlWithoutScriptStyle.match(/<h1\b[^>]*>/gi) ?? []).length;
  if (h1Count !== 1) {
    silence -= 2;
    addFinding('editorial_silence', 'h1-hierarchy-violation', 'high', `Expected exactly 1 <h1> focal headline per surface, found ${h1Count}.`);
  }
  if (!/<main\b[^>]*>/i.test(htmlWithoutScriptStyle)) {
    silence -= 2;
    addFinding('editorial_silence', 'missing-main-landmark', 'medium', 'Semantic <main> landmark is missing.');
  }
  const heroBlocks = extractHeroBlocks(htmlWithoutScriptStyle);
  for (const hb of heroBlocks) {
    const heroParagraphs = hb.match(/<p\b[^>]*>([\s\S]*?)<\/p>/gi) ?? [];
    if (heroParagraphs.some((p) => visibleText(p).length > 260)) {
      silence -= 2;
      addFinding('editorial_silence', 'uncompressed-hero-copy', 'medium', 'Hero paragraph exceeds 260 visible characters; compress prose to protect visual silence.');
      break;
    }
  }
  silence = Math.max(0, silence);

  const pillars = {
    anti_slop_purity: antiSlop,
    living_materiality: livingMaterial,
    motion_restraint: motion,
    apple_hig_accessibility: accessibility,
    editorial_silence: silence,
  };
  const score = antiSlop + livingMaterial + motion + accessibility + silence;
  const hasBlockingSeverity = findings.some((f) => f.severity === 'high' || f.severity === 'medium');
  const verdict = score >= RUBRIC_PASS_THRESHOLD && !hasBlockingSeverity ? 'pass' : score >= 22 ? 'revise' : 'block';

  return {
    schema_version: LIVING_CRAFT_SCHEMA_VERSION,
    surface: surfaceName,
    brand_id: brandId,
    commit,
    verdict,
    score,
    max_score: RUBRIC_MAX_SCORE,
    rubric_pass_threshold: RUBRIC_PASS_THRESHOLD,
    ready_for_clef2_visual_qa: verdict === 'pass',
    pillars,
    findings,
  };
}

function isMainModule() {
  if (!process.argv[1]) return false;
  const invoked = realpathSync(resolve(process.argv[1]));
  const current = realpathSync(fileURLToPath(import.meta.url));
  return process.platform === 'win32' ? invoked.toLowerCase() === current.toLowerCase() : invoked === current;
}

if (isMainModule()) {
  try {
    const { values } = parseArgs({
      options: {
        html: { type: 'string' },
        css: { type: 'string' },
        brand: { type: 'string' },
        surface: { type: 'string' },
        commit: { type: 'string' },
        json: { type: 'boolean', default: true },
      },
    });
    if (!values.html) {
      console.error('Usage: node scripts/living-craft-audit.mjs --html <file> [--css <file>] [--brand <id>] [--surface <name>]');
      process.exit(2);
    }
    const html = readFileSync(values.html, 'utf8');
    const css = values.css ? readFileSync(values.css, 'utf8') : '';
    const receipt = auditLivingCraft({
      html,
      css,
      surfaceName: values.surface ?? values.html,
      brandId: values.brand ?? null,
      commit: values.commit ?? null,
    });
    console.log(JSON.stringify(receipt, null, 2));
    process.exit(receipt.verdict === 'pass' ? 0 : 1);
  } catch (err) {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(2);
  }
}
