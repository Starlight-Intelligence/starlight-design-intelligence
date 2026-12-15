#!/usr/bin/env node
/**
 * living-craft-audit.mjs — Executable Living-Material, Liquid-Glass & Anti-Slop Quality Gate
 * (`starlight.living-craft-audit.v1`) aligned to DESIGN.md's 28/30 visual rubric and _intelligence/taste.md.
 *
 * Pure Node ESM with zero external dependencies so it runs cleanly on low-RAM hosts before Clef-2 Playwright QA.
 */
import { readFileSync } from 'node:fs';
import { realpathSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';

export const LIVING_CRAFT_SCHEMA_VERSION = 'starlight.living-craft-audit.v1';
export const RUBRIC_MAX_SCORE = 30;
export const RUBRIC_PASS_THRESHOLD = 28;

const PURPLE_SLOP_GRADIENT_RE =
  /(linear|radial|conic)-gradient\([^)]*(?:#(?:7c3aed|6366f1|a855f7|8b5cf6|9333ea|4f46e5)|violet|indigo)\b/gi;
const HYPE_SLOP_COPY_RE =
  /\b(?:ai-powered solution|unlock the power|revolutionize your|supercharge your|transform your workflow with ai|next-gen ai platform|lorem ipsum)\b/i;
const STYLE_TAG_RE = /<style\b[^>]*>([\s\S]*?)<\/style>/gi;
const CSS_COMMENT_RE = /\/\*[\s\S]*?\*\//g;
const HTML_COMMENT_RE = /<!--[\s\S]*?-->/g;
const BACKDROP_BLUR_RE = /backdrop-filter\s*:\s*[^;{}]*blur\(\s*(\d+(?:\.\d+)?)px\s*\)/gi;
const MOTION_PRESENT_RE = /(@keyframes\b|(?:animation|transition)\s*:)/i;
const REDUCED_MOTION_RE = /@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/i;
const LAYOUT_THRASH_RE =
  /(?:transition(?:-property)?\s*:\s*[^;{}]*\b(?:top|left|right|bottom|width|height|margin|padding)\b|@keyframes\b[^}]*\{[^}]*\b(?:top|left|right|bottom|width|height|margin|padding)\s*:)/i;
const PROGRESS_MARQUEE_LINEAR_RE = /\.(?:progress|marquee)[^}]*transition\s*:[^;{}]*\blinear\b/i;
const LINEAR_UI_TRANSITION_RE = /transition\s*:[^;{}]*\blinear\b/i;

function extractCombinedCss(html, externalCss) {
  const inlineBlocks = [];
  let match;
  STYLE_TAG_RE.lastIndex = 0;
  while ((match = STYLE_TAG_RE.exec(html)) !== null) {
    inlineBlocks.push(match[1]);
  }
  return `${externalCss}\n${inlineBlocks.join('\n')}`.replace(CSS_COMMENT_RE, '');
}

function stripTagsAndComments(html) {
  return html
    .replace(HTML_COMMENT_RE, ' ')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ');
}

function visibleText(fragment) {
  return fragment.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

export function auditLivingCraft({
  html = '',
  css = '',
  surfaceName = 'surface',
  brandId = null,
  commit = null,
} = {}) {
  const findings = [];
  const combinedCss = extractCombinedCss(html, css);
  const cleanHtml = html.replace(HTML_COMMENT_RE, '');
  const htmlWithoutScriptStyle = stripTagsAndComments(cleanHtml);
  const bodyVisibleText = visibleText(htmlWithoutScriptStyle);

  const addFinding = (pillar, code, severity, message) => {
    findings.push({ pillar, code, severity, message });
  };

  // 1. Anti-Slop Purity (0..6)
  let antiSlop = 6;
  if (PURPLE_SLOP_GRADIENT_RE.test(combinedCss) || PURPLE_SLOP_GRADIENT_RE.test(cleanHtml)) {
    antiSlop -= 2;
    addFinding('anti_slop_purity', 'generic-purple-gradient', 'high', 'Banned generic purple/indigo SaaS gradient detected.');
  }
  if (HYPE_SLOP_COPY_RE.test(bodyVisibleText)) {
    antiSlop -= 2;
    addFinding('anti_slop_purity', 'generic-ai-hype-copy', 'high', 'Generic AI marketing slop copy or Lorem ipsum placeholder detected.');
  }
  const heavyGlowMatches = combinedCss.match(/box-shadow\s*:\s*[^;{}]*\b(?:2[4-9]|[3-9]\d|\d{3,})px\b[^;{}]*(?:rgba|hsla|#)/gi) ?? [];
  if (heavyGlowMatches.length >= 4) {
    antiSlop -= 2;
    addFinding('anti_slop_purity', 'neon-glow-card-spam', 'medium', `Found ${heavyGlowMatches.length} heavy colored shadow glows (max 3 allowed).`);
  }
  antiSlop = Math.max(0, antiSlop);

  // 2. Optical Liquid-Glass & Living Materiality (0..6)
  let livingMaterial = 6;
  const blurRadii = [];
  let blurMatch;
  BACKDROP_BLUR_RE.lastIndex = 0;
  while ((blurMatch = BACKDROP_BLUR_RE.exec(combinedCss)) !== null) {
    blurRadii.push(Number.parseFloat(blurMatch[1]));
  }
  if (blurRadii.length > 0) {
    const oversizedBlur = blurRadii.find((px) => px > 40);
    if (oversizedBlur !== undefined) {
      livingMaterial -= 2;
      addFinding('living_materiality', 'excessive-backdrop-blur', 'medium', `Backdrop blur ${oversizedBlur}px exceeds 40px optical-legibility ceiling.`);
    }
    if (blurRadii.length > 6) {
      livingMaterial -= 1;
      addFinding('living_materiality', 'blur-layer-overuse', 'medium', `${blurRadii.length} backdrop-filter layers exceed 6 GPU compositing cap.`);
    }
    const hasTranslucentFill = /(?:rgba|hsla|color-mix)\(/i.test(combinedCss);
    const hasHairlineOrSpecular = /(?:border(?:-top|-bottom|-left|-right)?\s*:|inset\s+)/i.test(combinedCss);
    if (!hasTranslucentFill || !hasHairlineOrSpecular) {
      livingMaterial -= 2;
      addFinding(
        'living_materiality',
        'unbacked-glass-surface',
        'high',
        'backdrop-filter blur must pair with translucent RGBA/color-mix surface fill and hairline border or specular inset edge.',
      );
    }
  }
  const hasMaterialTextureOrDepth =
    /(?:feTurbulence|--surface|--glass|--grain|noise|backdrop-filter|radial-gradient|border:)/i.test(combinedCss) ||
    /<feTurbulence\b/i.test(cleanHtml);
  if (combinedCss.trim().length > 0 && !hasMaterialTextureOrDepth) {
    livingMaterial -= 1;
    addFinding('living_materiality', 'flat-digital-surface', 'low', 'Styles lack atmospheric surface depth, hairline rules, or organic noise/grain tokens.');
  }
  livingMaterial = Math.max(0, livingMaterial);

  // 3. Motion Restraint & Biomimetic Fluidity (0..6)
  let motion = 6;
  if (MOTION_PRESENT_RE.test(combinedCss)) {
    if (!REDUCED_MOTION_RE.test(combinedCss)) {
      motion -= 2;
      addFinding('motion_restraint', 'missing-reduced-motion', 'high', 'Animations/transitions declared without @media (prefers-reduced-motion: reduce).');
    }
    if (LAYOUT_THRASH_RE.test(combinedCss)) {
      motion -= 2;
      addFinding('motion_restraint', 'layout-thrashing-motion', 'high', 'Motion animates layout geometry (top/left/width/height/margin/padding) instead of compositor transform/opacity.');
    }
    if (LINEAR_UI_TRANSITION_RE.test(combinedCss) && !PROGRESS_MARQUEE_LINEAR_RE.test(combinedCss)) {
      motion -= 2;
      addFinding('motion_restraint', 'linear-ui-easing', 'medium', 'Robotic linear easing detected in UI transition; use organic cubic-bezier physics.');
    }
  }
  motion = Math.max(0, motion);

  // 4. Apple HIG Accessibility & Interaction Precision (0..6)
  let accessibility = 6;
  if (!/<html\b[^>]*\blang\s*=\s*["']?[a-z]{2}/i.test(cleanHtml)) {
    accessibility -= 1;
    addFinding('apple_hig_accessibility', 'missing-html-lang', 'medium', 'Root <html> element requires an explicit lang attribute.');
  }
  if (!/<meta\b[^>]*name\s*=\s*["']viewport["']/i.test(cleanHtml)) {
    accessibility -= 1;
    addFinding('apple_hig_accessibility', 'missing-viewport-meta', 'medium', 'Document <head> requires a responsive viewport meta tag.');
  }
  const hasInteractiveControls = /<(?:button|a|input|select|textarea)\b/i.test(htmlWithoutScriptStyle);
  if (hasInteractiveControls && !/:focus-visible\b/i.test(combinedCss)) {
    accessibility -= 2;
    addFinding('apple_hig_accessibility', 'missing-focus-visible', 'high', 'Interactive controls present without explicit :focus-visible keyboard indicator styles.');
  }
  const imgs = htmlWithoutScriptStyle.match(/<img\b[^>]*>/gi) ?? [];
  if (imgs.some((tag) => !/\balt\s*=/i.test(tag))) {
    accessibility -= 2;
    addFinding('apple_hig_accessibility', 'img-missing-alt', 'high', 'Every <img> element must carry a descriptive or explicitly empty alt attribute.');
  }
  const tinyTargetMatches = combinedCss.match(/(?:button|\.btn|\.cta)[^}]*\b(?:height|min-height)\s*:\s*([1-3]?\d)px/gi) ?? [];
  if (tinyTargetMatches.some((decl) => Number.parseInt(decl.match(/(\d+)px/i)?.[1] ?? '44', 10) < 40)) {
    accessibility -= 1;
    addFinding('apple_hig_accessibility', 'undersized-touch-target', 'low', 'Interactive button/CTA height below 40px undermines touch ergonomics.');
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
  const heroContainerMatch =
    /(?:<(?:header)\b[^>]*>([\s\S]*?)<\/header>|<(?:section|div)\b[^>]*class=["'][^"']*\bhero\b[^"']*["'][^>]*>([\s\S]*?)<\/(?:section|div)>)/i.exec(
      htmlWithoutScriptStyle,
    );
  const heroInner = heroContainerMatch ? (heroContainerMatch[1] ?? heroContainerMatch[2] ?? '') : '';
  if (heroInner) {
    const heroParagraphs = heroInner.match(/<p\b[^>]*>([\s\S]*?)<\/p>/gi) ?? [];
    if (heroParagraphs.some((p) => visibleText(p).length > 260)) {
      silence -= 2;
      addFinding('editorial_silence', 'uncompressed-hero-copy', 'medium', 'Hero paragraph exceeds 260 visible characters; compress prose to protect visual silence.');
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
  const hasHighFinding = findings.some((f) => f.severity === 'high');
  const verdict = score >= RUBRIC_PASS_THRESHOLD && !hasHighFinding ? 'pass' : score >= 22 ? 'revise' : 'block';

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
  try {
    return realpathSync(resolve(process.argv[1])) === realpathSync(resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')));
  } catch {
    return false;
  }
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
