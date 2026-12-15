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
const PURPLE_COLOR_RE =
  /#(?:7c3aed|6366f1|a855f7|8b5cf6|9333ea|4f46e5)(?:[0-9a-f]{2})?\b|\b(?:violet|indigo|purple|fuchsia)\b|(?:rgb|hsl)a?\(\s*(?:12[0-9]|13[0-9]|14[0-9]|16[0-9]|99)\s*,/i;
const TAILWIND_PURPLE_GRADIENT_RE = /\bfrom-(?:indigo|violet|purple|fuchsia)-\d{3}\b/i;
const LAYOUT_THRASH_PROP_RE = /(?<![a-z-])(?:top|left|right|bottom|width|height|margin|padding|all)(?![a-z-])/i;
const REDUCED_MOTION_QUERY_RE = /@media\b[^{}]*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)\s*\{/gi;

function extractFunctionCalls(text, fnNames) {
  const out = [];
  const lower = text.toLowerCase();
  for (const name of fnNames) {
    const token = `${name}(`;
    let idx = lower.indexOf(token);
    while (idx !== -1) {
      let depth = 0;
      let end = idx + name.length;
      for (let i = end; i < text.length; i += 1) {
        if (text[i] === '(') depth += 1;
        else if (text[i] === ')') {
          depth -= 1;
          if (depth === 0) {
            out.push(text.slice(idx, i + 1));
            end = i + 1;
            break;
          }
        }
      }
      idx = lower.indexOf(token, Math.max(end, idx + token.length));
    }
  }
  return out;
}

function extractBraceBlocks(css, headerRegex) {
  const blocks = [];
  const re = new RegExp(headerRegex.source, headerRegex.flags.includes('g') ? headerRegex.flags : `${headerRegex.flags}g`);
  let m;
  while ((m = re.exec(css)) !== null) {
    const braceStart = m.index + m[0].length - 1;
    let depth = 0;
    for (let i = braceStart; i < css.length; i += 1) {
      if (css[i] === '{') depth += 1;
      else if (css[i] === '}') {
        depth -= 1;
        if (depth === 0) {
          blocks.push({ header: m[0], body: css.slice(braceStart + 1, i) });
          break;
        }
      }
    }
  }
  return blocks;
}

function parsePlainCssRules(css) {
  // Remove balanced @media / @keyframes at-blocks first so plain selector:declarations are cleanly scanned
  let stripped = '';
  let i = 0;
  while (i < css.length) {
    if (css[i] === '@' && /^@(?:media|keyframes|supports)\b/i.test(css.slice(i))) {
      const open = css.indexOf('{', i);
      if (open === -1) break;
      let depth = 0;
      let j = open;
      for (; j < css.length; j += 1) {
        if (css[j] === '{') depth += 1;
        else if (css[j] === '}') {
          depth -= 1;
          if (depth === 0) {
            i = j + 1;
            break;
          }
        }
      }
      if (depth !== 0) break;
      continue;
    }
    stripped += css[i];
    i += 1;
  }
  const rules = [];
  const ruleRe = /([^{}]+)\{([^{}]*)\}/g;
  let m;
  while ((m = ruleRe.exec(stripped)) !== null) {
    rules.push({ selector: m[1].trim(), body: m[2].trim() });
  }
  return rules;
}

function extractInlineElementStyles(htmlWithoutComments) {
  const decls = [];
  INLINE_STYLE_ATTR_RE.lastIndex = 0;
  let m;
  while ((m = INLINE_STYLE_ATTR_RE.exec(htmlWithoutComments)) !== null) {
    decls.push(m[1] ?? m[2] ?? '');
  }
  return decls.join(';\n');
}

function extractCombinedCss(cleanHtml, externalCss) {
  const inlineBlocks = [];
  STYLE_TAG_RE.lastIndex = 0;
  let match;
  while ((match = STYLE_TAG_RE.exec(cleanHtml)) !== null) {
    inlineBlocks.push(match[1]);
  }
  const inlineAttrs = extractInlineElementStyles(cleanHtml);
  const inlineAttrRule = inlineAttrs.trim() ? `\n[data-inline-style] { ${inlineAttrs} }\n` : '';
  return `${externalCss}\n${inlineBlocks.join('\n')}${inlineAttrRule}`.replace(CSS_COMMENT_RE, '');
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

  const addFinding = (pillar, code, severity, message) => {
    findings.push({ pillar, code, severity, message });
  };

  // 1. Anti-Slop Purity (0..6)
  let antiSlop = 6;
  const gradients = extractFunctionCalls(`${combinedCss}\n${cleanHtml}`, ['linear-gradient', 'radial-gradient', 'conic-gradient']);
  if (gradients.some((g) => PURPLE_COLOR_RE.test(g)) || TAILWIND_PURPLE_GRADIENT_RE.test(cleanHtml)) {
    antiSlop -= 2;
    addFinding('anti_slop_purity', 'generic-purple-gradient', 'high', 'Banned generic purple/indigo SaaS gradient detected.');
  }
  if (HYPE_SLOP_COPY_RE.test(bodyVisibleText)) {
    antiSlop -= 2;
    addFinding('anti_slop_purity', 'generic-ai-hype-copy', 'high', 'Generic AI marketing slop copy or Lorem ipsum placeholder detected.');
  }
  const shadowDecls = combinedCss.match(/box-shadow\s*:\s*[^;{}]+/gi) ?? [];
  const neonGlows = shadowDecls.filter((decl) => {
    const blurMatch = /\b(\d+(?:\.\d+)?)px\b/g;
    const nums = [...decl.matchAll(blurMatch)].map((x) => Number.parseFloat(x[1]));
    const hasHighBlur = nums.some((n) => n >= 24);
    if (!hasHighBlur || /\binset\b/i.test(decl)) return false;
    // Exclude neutral black/obsidian elevation shadows; flag vivid/colored neon shadow spam
    return !/(?:rgba?\(\s*0\s*,\s*0\s*,\s*0\b|#0{3,6}\b)/i.test(decl);
  });
  if (neonGlows.length >= 4) {
    antiSlop -= 2;
    addFinding('anti_slop_purity', 'neon-glow-card-spam', 'medium', `Found ${neonGlows.length} colored glow shadows (max 3 allowed).`);
  }
  antiSlop = Math.max(0, antiSlop);

  // 2. Optical Liquid-Glass & Living Materiality (0..6)
  let livingMaterial = 6;
  const backdropDecls = combinedCss.match(/(?<![a-z-])backdrop-filter\s*:\s*[^;{}]+/gi) ?? [];
  const blurDecls = backdropDecls.filter((d) => /\bblur\(/i.test(d));
  if (blurDecls.length > 0) {
    for (const decl of blurDecls) {
      const pxMatch = /blur\(\s*(\d+(?:\.\d+)?)px\s*\)/i.exec(decl);
      const remMatch = /blur\(\s*(\d+(?:\.\d+)?)rem\s*\)/i.exec(decl);
      const effectivePx = pxMatch ? Number.parseFloat(pxMatch[1]) : remMatch ? Number.parseFloat(remMatch[1]) * 16 : null;
      if (effectivePx !== null && effectivePx > 40) {
        livingMaterial -= 2;
        addFinding('living_materiality', 'excessive-backdrop-blur', 'medium', `Backdrop blur (${effectivePx}px) exceeds 40px optical-legibility ceiling.`);
        break;
      }
      if (effectivePx === null) {
        livingMaterial -= 2;
        addFinding('living_materiality', 'unbounded-backdrop-blur', 'medium', 'Dynamic CSS var/calc backdrop blur cannot guarantee <= 40px optical ceiling.');
        break;
      }
    }
    if (blurDecls.length > 6) {
      livingMaterial -= 1;
      addFinding('living_materiality', 'blur-layer-overuse', 'medium', `${blurDecls.length} backdrop-filter layers exceed 6 GPU compositing cap.`);
    }
    const cssVars = new Map();
    for (const r of rules) {
      const varRe = /(--[a-zA-Z0-9_-]+)\s*:\s*([^;]+)/g;
      let vm;
      while ((vm = varRe.exec(r.body)) !== null) {
        cssVars.set(vm[1], vm[2].trim());
      }
    }
    const resolveVars = (text) => text.replace(/var\(\s*(--[a-zA-Z0-9_-]+)(?:\s*,[^)]*)?\)/g, (m, k) => cssVars.get(k) ?? m);
    const blurredRules = rules.filter((r) => /(?<![a-z-])backdrop-filter\s*:\s*[^;{}]*\bblur\(/i.test(r.body));
    const hasUnbackedRule =
      blurredRules.length > 0
        ? blurredRules.some((r) => {
            const expanded = resolveVars(r.body);
            const hasFill = /(?:rgba|hsla|color-mix)\(/i.test(expanded);
            const hasEdge = /(?:border(?:-top|-bottom|-left|-right)?\s*:|inset\s+)/i.test(expanded);
            return !hasFill || !hasEdge;
          })
        : !(/(?:rgba|hsla|color-mix)\(/i.test(combinedCss) && /(?:border(?:-top|-bottom|-left|-right)?\s*:|inset\s+)/i.test(combinedCss));
    if (hasUnbackedRule) {
      livingMaterial -= 2;
      addFinding(
        'living_materiality',
        'unbacked-glass-surface',
        'high',
        'Each blurred backdrop-filter surface must pair its own translucent RGBA/color-mix fill and hairline/inset edge.',
      );
    }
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
  const hasMotion = /(?:@keyframes\b|(?:animation(?:-name|-duration)?|transition(?:-property|-duration)?)\s*:)/i.test(combinedCss);
  if (hasMotion) {
    const reducedBlocks = extractBraceBlocks(combinedCss, REDUCED_MOTION_QUERY_RE);
    const hasNonEmptyReducedMotion = reducedBlocks.some((b) => b.body.trim().length > 0);
    if (!hasNonEmptyReducedMotion) {
      motion -= 2;
      addFinding('motion_restraint', 'missing-reduced-motion', 'high', 'Animations/transitions declared without non-empty @media (prefers-reduced-motion: reduce) fallback.');
    }

    const transitionDecls = combinedCss.match(/(?<![a-z-])transition(?:-property)?\s*:\s*[^;{}]+/gi) ?? [];
    const keyframeBlocks = extractBraceBlocks(combinedCss, /@keyframes\s+[^{]+\{/i);
    const keyframeBodyHasThrash = keyframeBlocks.some((kb) =>
      /(?:^|[{;\s])(?:top|left|right|bottom|width|height|margin|padding)\s*:/i.test(kb.body),
    );
    const transitionHasThrash = transitionDecls.some((decl) => {
      const value = decl.replace(/^[^:]+:/, '');
      return LAYOUT_THRASH_PROP_RE.test(value);
    });
    if (keyframeBodyHasThrash || transitionHasThrash) {
      motion -= 2;
      addFinding('motion_restraint', 'layout-thrashing-motion', 'high', 'Motion animates layout geometry (top/left/width/height/margin/padding/all) instead of compositor transform/opacity.');
    }

    const badLinearRule = rules.some(
      (r) => !/\.(?:progress|marquee)\b/i.test(r.selector) && /(?<![a-z-])transition(?:-timing-function)?\s*:[^;{}]*\blinear\b/i.test(r.body),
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
  if (!/<meta\b[^>]*\sname\s*=\s*["']viewport["']/i.test(cleanHtml)) {
    accessibility -= 1;
    addFinding('apple_hig_accessibility', 'missing-viewport-meta', 'medium', 'Document <head> requires a responsive viewport meta tag.');
  }
  const hasInteractiveControls = /<(?:button|a|input|select|textarea)\b/i.test(htmlWithoutScriptStyle);
  const focusVisibleRule = rules.some((r) => /:focus-visible\b/i.test(r.selector) && r.body.trim().length > 0);
  if (hasInteractiveControls && !focusVisibleRule) {
    accessibility -= 2;
    addFinding('apple_hig_accessibility', 'missing-focus-visible', 'high', 'Interactive controls present without non-empty :focus-visible keyboard indicator styles.');
  }
  const imgs = htmlWithoutScriptStyle.match(/<img\b[^>]*>/gi) ?? [];
  if (imgs.some((tag) => !/\salt\s*=/i.test(tag))) {
    accessibility -= 2;
    addFinding('apple_hig_accessibility', 'img-missing-alt', 'high', 'Every <img> element must carry a descriptive or explicitly empty alt attribute.');
  }
  const interactiveRules = rules.filter((r) => /(?:^|[\s,])(?:button|a|input|\.btn|\.cta)(?=[\s.:,{]|$)/i.test(r.selector));
  const undersizedTouch = interactiveRules.some((r) => {
    const hMatch = /(?<![a-z-])(?:min-)?height\s*:\s*(\d+(?:\.\d+)?)(px|rem)\b/i.exec(r.body);
    if (!hMatch) return false;
    const val = Number.parseFloat(hMatch[1]);
    const px = hMatch[2].toLowerCase() === 'rem' ? val * 16 : val;
    return px < 40;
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
