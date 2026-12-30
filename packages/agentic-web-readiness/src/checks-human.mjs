/**
 * Human-layer checks H1–H5 (fixed order, PRD §3).
 *
 * Every check receives the audit context and returns
 * { status, evidence, remediation, evidenceUrl }; audit.mjs adds
 * id/layer/title/source. All human-layer evidence is a static signal read of
 * the served HTML/CSS — approximation by design (PRD R4) and labeled as such.
 */
import { analyzeCss, classifyFocusRules } from './parse-css.mjs';

export function clip(text, max = 200) {
  const s = String(text ?? '');
  return s.length > max ? `${s.slice(0, max)}…` : s;
}

function notHtmlEvidence(ctx) {
  const type = ctx.page.headers['content-type'] || 'no content-type';
  return `page did not return HTML (HTTP ${ctx.page.status}, ${clip(type, 60)}) — static-signal human checks cannot run`;
}

const NOT_HTML_REMEDIATION =
  'Serve an HTML document at the audited URL (text/html content-type); the human-layer checks are static reads of served HTML and CSS.';

// H1 ----------------------------------------------------------------------

const H1_REMEDIATION =
  '<meta name="viewport" content="width=device-width, initial-scale=1"> — never user-scalable=no and never maximum-scale below 2 (WCAG 2.2, 1.4.4 Resize text requires 200% resize).';

export function h1(ctx) {
  if (!ctx.signals.isHtml) {
    return { status: 'not-applicable', evidence: notHtmlEvidence(ctx), remediation: NOT_HTML_REMEDIATION, evidenceUrl: ctx.targetHref };
  }
  const viewports = ctx.signals.viewports;
  if (viewports.length === 0) {
    return {
      status: 'fail',
      evidence: 'no <meta name="viewport"> found in served HTML.',
      remediation: H1_REMEDIATION,
      evidenceUrl: ctx.targetHref,
    };
  }
  const contents = [...new Set(viewports.map((v) => (v ?? '').trim()))];
  if (contents.length > 1) {
    return {
      status: 'warn',
      evidence: `multiple distinct viewport declarations (${contents.length}); browsers apply the last: ${contents.map((c) => `"${clip(c, 80)}"`).join('; ')}.`,
      remediation: H1_REMEDIATION,
      evidenceUrl: ctx.targetHref,
    };
  }
  const content = contents[0];
  const classification = classifyViewport(content);
  if (classification.verdict === 'valid') {
    return {
      status: 'pass',
      evidence: `viewport meta present: content="${clip(content, 120)}" — device-width set, zoom not blocked.`,
      remediation: 'Keep width=device-width and leave zoom unblocked (initial-scale=1).',
      evidenceUrl: ctx.targetHref,
    };
  }
  return {
    status: 'warn',
    evidence: `viewport meta present but malformed: "${clip(content, 120)}" (${classification.reason}).`,
    remediation: H1_REMEDIATION,
    evidenceUrl: ctx.targetHref,
  };
}

export function classifyViewport(content) {
  const c = String(content ?? '');
  if (c.trim() === '') return { verdict: 'malformed', reason: 'empty content attribute' };
  const hasDeviceWidth = /(?:^|[,\s])width\s*=\s*["']?device-width(?=["']?(?:[,\s]|$))/i.test(c);
  if (!hasDeviceWidth) return { verdict: 'malformed', reason: 'width=device-width missing' };
  if (/user-scalable\s*=\s*(?:no|0)\b/i.test(c)) {
    return { verdict: 'malformed', reason: 'user-scalable=no blocks zoom (WCAG 1.4.4)' };
  }
  const maxScale = c.match(/maximum-scale\s*=\s*([\d.]+)/i);
  if (maxScale && Number.parseFloat(maxScale[1]) < 2) {
    return {
      verdict: 'malformed',
      reason: `maximum-scale=${maxScale[1]} blocks 200% zoom (WCAG 1.4.4)`,
    };
  }
  return { verdict: 'valid', reason: null };
}

// H2 ----------------------------------------------------------------------

const H2_REMEDIATION =
  'Declare design tokens as CSS custom properties in served CSS, e.g. :root { --color-accent: #2563eb; } (CSS Custom Properties for Cascading Variables Module Level 1) — tokens generated only at runtime are not readable by static audits or agents.';

export function h2(ctx) {
  if (!ctx.signals.isHtml) {
    return { status: 'not-applicable', evidence: notHtmlEvidence(ctx), remediation: NOT_HTML_REMEDIATION, evidenceUrl: ctx.targetHref };
  }
  if (!ctx.css.hasContent) {
    const skipped = ctx.css.skipped.length
      ? `stylesheets referenced but not fetched: ${ctx.css.skipped.map((s) => `${s.href} (${s.reason})`).join('; ')}`
      : 'no stylesheets referenced';
    return {
      status: 'not-applicable',
      evidence: `no CSS fetched (static signal): ${skipped}.`,
      remediation: 'Serve CSS from the same origin (inline <style> or same-origin <link rel="stylesheet">) so the audit can read design tokens.',
      evidenceUrl: ctx.targetHref,
    };
  }
  const analysis = analyzeCss(ctx.css.items);
  const notes = ctx.css.notes.length ? ` (${ctx.css.notes.join('; ')})` : '';
  if (analysis.tokenNames.length > 0) {
    const names = analysis.tokenNames.slice(0, 8).join(', ');
    return {
      status: 'pass',
      evidence: `${analysis.tokenNames.length} CSS custom propert${analysis.tokenNames.length === 1 ? 'y' : 'ies'} declared in fetched CSS (static signal): ${names}${analysis.tokenNames.length > 8 ? ', …' : ''}.${notes}`,
      remediation: 'Keep design tokens declared in served CSS (they are).',
      evidenceUrl: ctx.targetHref,
    };
  }
  const jsSignal = ctx.signals.inlineScripts.some(
    (s) => /setProperty\(\s*['"`]--[\w-]+/.test(s) || /var\(--[\w-]+/.test(s),
  );
  if (jsSignal) {
    return {
      status: 'warn',
      evidence: `no custom property declarations found in served CSS; token-like usage (setProperty/var()) detected in inline JavaScript (static signal) — tokens may live only in JS bundles.${notes}`,
      remediation: H2_REMEDIATION,
      evidenceUrl: ctx.targetHref,
    };
  }
  return {
    status: 'fail',
    evidence: `no CSS custom property declarations found in fetched CSS (static signal).${notes}`,
    remediation: H2_REMEDIATION,
    evidenceUrl: ctx.targetHref,
  };
}

// H3 ----------------------------------------------------------------------

const H3_REMEDIATION =
  'Declare an explicit px base font-size for body copy (for example body { font-size: 16px; }) and keep text selectors at 12px or larger. The 12px floor is this audit\'s static heuristic, not a WCAG threshold; confirm rendered text and 200% zoom in a browser (WCAG 2.2, 1.4.4 Resize text).';

export function h3(ctx) {
  if (!ctx.signals.isHtml) {
    return { status: 'not-applicable', evidence: notHtmlEvidence(ctx), remediation: NOT_HTML_REMEDIATION, evidenceUrl: ctx.targetHref };
  }
  if (!ctx.css.hasContent) {
    const skipped = ctx.css.skipped.length
      ? `stylesheets referenced but not fetched: ${ctx.css.skipped.map((s) => s.href).join('; ')}`
      : 'no stylesheets referenced';
    return {
      status: 'not-applicable',
      evidence: `unmeasurable (static signal): no CSS fetched — ${skipped}.`,
      remediation: NOT_HTML_REMEDIATION,
      evidenceUrl: ctx.targetHref,
    };
  }
  const analysis = analyzeCss(ctx.css.items);
  const notes = ctx.css.notes.length ? ` (${ctx.css.notes.join('; ')})` : '';
  if (analysis.fontDecls.length === 0 && analysis.unresolvedFontDecls.length === 0) {
    return {
      status: 'pass',
      evidence: `no explicit font-size declarations in fetched CSS; UA default (16px) applies (static signal).${notes}`,
      remediation: 'Declare body { font-size: 16px; } explicitly so the audit can verify the base size.',
      evidenceUrl: ctx.targetHref,
    };
  }
  const lastUnresolvedBase = analysis.unresolvedBaseDecls[analysis.unresolvedBaseDecls.length - 1];
  const basePart = analysis.baseEffective
    ? `base (${analysis.baseEffective.selector}) font-size: ${analysis.baseEffective.value}${analysis.baseViolation ? ' — below 16px' : ''}`
    : lastUnresolvedBase
      ? `base (${lastUnresolvedBase.selector}) font-size: ${lastUnresolvedBase.value} (relative — not resolved statically; UA default cannot be assumed)`
      : 'no explicit base (html/body/:root) font-size — UA default applies';
  const smallPart = analysis.smallDecls.length
    ? `small-text declarations <12px: ${analysis.smallDecls.slice(0, 5).map((d) => `${d.selector} { font-size: ${d.value} }`).join('; ')}${analysis.smallDecls.length > 5 ? '; …' : ''}`
    : 'no text-selector declarations below 12px';
  const violations = (analysis.baseViolation ? 1 : 0) + analysis.smallDecls.length;
  const relativeNote =
    ' relative units (em/rem/%/calc) are not resolved statically and were skipped.';
  const unresolvedNote = analysis.unresolvedFontDecls.length
    ? ` relative or unresolvable font-size declarations found: ${analysis.unresolvedFontDecls.slice(0, 3).map((d) => `${d.selector} { font-size: ${d.value} }`).join('; ')}${analysis.unresolvedFontDecls.length > 3 ? '; …' : ''} (not resolved statically; the UA default does not apply to them).`
    : '';
  if (violations === 0 && analysis.unresolvedFontDecls.length > 0) {
    return {
      status: 'warn',
      evidence: `font sizes not fully verifiable (static signal): ${basePart}; ${smallPart}.${unresolvedNote}${notes}`,
      remediation:
        'Declare an explicit px base (body { font-size: 16px; }) and px text-selector sizes so the floor can be verified statically, or confirm computed sizes in a browser audit.',
      evidenceUrl: ctx.targetHref,
    };
  }
  if (violations === 0) {
    return {
      status: 'pass',
      evidence: `declared sizes OK (static signal): ${basePart}; ${smallPart}.${relativeNote}${notes}`,
      remediation: 'Keep base copy at 16px and text selectors at 12px or larger.',
      evidenceUrl: ctx.targetHref,
    };
  }
  if (violations === 1) {
    return {
      status: 'warn',
      evidence: `one font-size violation class (static signal): ${basePart}; ${smallPart}.${relativeNote}${unresolvedNote}${notes} Static candidates only: rendered text and 200% zoom are not verified.`,
      remediation: H3_REMEDIATION,
      evidenceUrl: ctx.targetHref,
    };
  }
  return {
    status: 'fail',
    evidence: `systematic small text (static signal): ${violations} violation classes — ${basePart}; ${smallPart}.${relativeNote}${unresolvedNote}${notes} Static candidates only: declarations in unused selectors may not render; rendered text and 200% zoom are not verified.`,
    remediation: H3_REMEDIATION,
    evidenceUrl: ctx.targetHref,
  };
}

// H4 ----------------------------------------------------------------------

const H4_REMEDIATION =
  'Declare a visible focus indication, e.g. :focus-visible { outline: 2px solid <color>; outline-offset: 2px; } — never suppress the ring (outline: none) without a replacement (WCAG 2.2, 2.4.7 Focus Visible).';

export function h4(ctx) {
  if (!ctx.signals.isHtml) {
    return { status: 'not-applicable', evidence: notHtmlEvidence(ctx), remediation: NOT_HTML_REMEDIATION, evidenceUrl: ctx.targetHref };
  }
  if (!ctx.css.hasContent) {
    const skipped = ctx.css.skipped.length
      ? `stylesheets referenced but not fetched: ${ctx.css.skipped.map((s) => s.href).join('; ')}`
      : 'no stylesheets referenced';
    return {
      status: 'not-applicable',
      evidence: `no CSS fetched (static signal): ${skipped} — focus styles unmeasurable.`,
      remediation: NOT_HTML_REMEDIATION,
      evidenceUrl: ctx.targetHref,
    };
  }
  const analysis = analyzeCss(ctx.css.items);
  const notes = ctx.css.notes.length ? ` (${ctx.css.notes.join('; ')})` : '';
  const verdict = classifyFocusRules(analysis.focusRules);
  if (verdict.verdict === 'indicates') {
    return {
      status: 'pass',
      evidence: `focus indication declared (static signal): ${clip(verdict.rule.selector, 120)} { ${clip(verdict.rule.body.trim(), 120)} }.${notes}`,
      remediation: 'Keep a visible focus indication on every interactive element.',
      evidenceUrl: ctx.targetHref,
    };
  }
  if (verdict.verdict === 'suppressive') {
    return {
      status: 'warn',
      evidence: `focus rules present but suppress visible indication without a replacement (static signal): ${clip(verdict.rule.selector, 120)} { ${clip(verdict.rule.body.trim(), 120)} } — default-only rendering.${notes}`,
      remediation: H4_REMEDIATION,
      evidenceUrl: ctx.targetHref,
    };
  }
  return {
    status: 'fail',
    evidence: `no :focus/:focus-visible/:focus-within rules found in fetched CSS (static signal).${notes}`,
    remediation: H4_REMEDIATION,
    evidenceUrl: ctx.targetHref,
  };
}

// H5 ----------------------------------------------------------------------

const H5_REMEDIATION =
  'Set <html lang="en">, a non-empty <title>, and <meta name="description" content="…"> (WCAG 2.2, 3.1.1 Language of Page / 2.4.2 Page Titled).';

export function h5(ctx) {
  if (!ctx.signals.isHtml) {
    return { status: 'not-applicable', evidence: notHtmlEvidence(ctx), remediation: NOT_HTML_REMEDIATION, evidenceUrl: ctx.targetHref };
  }
  const lang = ctx.signals.lang;
  const title = ctx.signals.title;
  const description = ctx.signals.description;
  const langOk = Boolean(lang);
  const titleOk = Boolean(title);
  const descriptionOk = description != null && description !== '';
  const parts = [
    `lang: ${langOk ? `present ("${clip(lang, 40)}")` : 'missing'}`,
    `title: ${titleOk ? `present ("${clip(title, 80)}")` : title === '' ? 'missing (title element present but empty)' : 'missing'}`,
    `description: ${descriptionOk ? `present ("${clip(description, 120)}")` : description === '' ? 'missing (meta present but empty content)' : 'missing'}`,
  ];
  const found = [langOk, titleOk, descriptionOk].filter(Boolean).length;
  const status = found === 3 ? 'pass' : found === 0 ? 'fail' : 'warn';
  const evidence = `${found}/3 present (static signal): ${parts.join('; ')}.`;
  return {
    status,
    evidence,
    remediation: status === 'pass' ? 'Keep lang, title and description on every page.' : H5_REMEDIATION,
    evidenceUrl: ctx.targetHref,
  };
}
