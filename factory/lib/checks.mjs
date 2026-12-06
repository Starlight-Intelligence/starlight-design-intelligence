// Deterministic source checks for a design-factory variant.
//
// These read HTML as text. They are not a DOM, they do not judge beauty, and
// they do not replace a person looking at the rendered page. What they do is
// refuse the specific defects the estate has measured often enough to name:
// dead safe-area padding, the 100vh bug, zoom lock, ungated hover, motion with
// no reduced-motion path, placeholder copy, and generative vocabulary.
//
// Every check is boolean. The score is passed/total. There is no invented
// rating, because a number that cannot be reproduced is not evidence.

const SLOP_WORDS = [
  'seamless', 'unleash', 'next-gen', 'nextgen', 'revolutionary',
  'supercharge', 'empower', 'cutting-edge', 'game-changing', 'world-class',
];

const PLACEHOLDER = /\b(lorem ipsum|todo\b|tbd\b|insert (your|a)\b|your company\b|coming soon\b|placeholder (copy|text))\b/i;

const GENERIC_FAMILIES = new Set([
  'system-ui', 'sans-serif', 'serif', 'monospace', 'cursive', 'fantasy',
  'inherit', 'initial', 'unset', 'ui-sans-serif', 'ui-serif', 'ui-monospace',
]);

function countOf(html, re) {
  return (html.match(re) || []).length;
}

/**
 * Inline classic scripts only.
 *
 * Two exclusions matter, and both were learned by running this against live
 * sites: a `type="application/ld+json"` block is structured data, not
 * JavaScript, and a module script is someone else's parse target. Judging
 * either as a classic script produces a false failure on every Next page that
 * ships JSON-LD.
 */
function inlineScripts(html) {
  const JS_TYPES = new Set(['', 'text/javascript', 'application/javascript', 'text/ecmascript']);
  const out = [];
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const attrs = m[1] ?? '';
    if (/\bsrc\s*=/i.test(attrs)) continue;
    const typeMatch = attrs.match(/type\s*=\s*["']([^"']*)["']/i);
    const type = typeMatch ? typeMatch[1].trim().toLowerCase() : '';
    if (!JS_TYPES.has(type)) continue;
    if (m[2].trim()) out.push(m[2]);
  }
  return out;
}

function parses(code) {
  try {
    // Parses without executing: a syntax error here is the same one the browser hits.
    new Function(code);
    return true;
  } catch {
    return false;
  }
}

function context(html) {
  const low = html.toLowerCase();
  // Prose checks read text, not markup: a class named .nextgen or a placeholder=""
  // attribute is not a copy decision.
  const text = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
  return {
    html,
    low,
    text,
    lowText: text.toLowerCase(),
    hasInput: /<(input|select|textarea)\b/i.test(html),
    hasHover: /:hover\b/.test(html),
    hasMotion: /(transition|animation)\s*:/.test(html),
    hasMotionTimeline: /@keyframes\b/.test(html),
    scripts: inlineScripts(html),
  };
}

export const CHECKS = [
  {
    id: 'viewport-cover',
    severity: 'blocking',
    why: 'Every env(safe-area-inset-*) resolves to 0 without viewport-fit=cover, so safe-area padding is dead code that reads as done.',
    test: (c) => /<meta[^>]+name=["']viewport["'][^>]*content=["'][^"']*viewport-fit=cover/i.test(c.html),
  },
  {
    id: 'no-zoom-lock',
    severity: 'blocking',
    why: 'user-scalable=no and maximum-scale=1 remove zoom, which is an accessibility right. Fix the input size instead.',
    test: (c) => !/user-scalable\s*=\s*no/i.test(c.html) && !/maximum-scale\s*=\s*1(?![\d.])/i.test(c.html),
  },
  {
    id: 'no-100vh',
    severity: 'blocking',
    why: '100vh hides the bottom of the screen behind mobile browser chrome. Use 100dvh for shells and 100svh for heroes.',
    test: (c) => !/(^|[^\w-])100vh\b/.test(c.html),
  },
  {
    id: 'reduced-motion',
    severity: 'blocking',
    why: 'Anything that moves needs a first-class prefers-reduced-motion path, not a courtesy.',
    test: (c) => !c.hasMotion || /prefers-reduced-motion/.test(c.html),
  },
  {
    id: 'script-parses',
    severity: 'blocking',
    why: 'An inline script that does not parse leaves every interaction dead. Markup looks complete and nothing works.',
    test: (c) => c.scripts.every(parses),
  },
  {
    id: 'document-title',
    severity: 'blocking',
    why: 'A surface without a real title is not shippable and is not indexable.',
    test: (c) => /<title>\s*\S[\s\S]*?<\/title>/i.test(c.html),
  },
  {
    id: 'no-placeholder-copy',
    severity: 'blocking',
    why: 'Placeholder copy is the clearest tell that a draft was handed over as finished.',
    test: (c) => !PLACEHOLDER.test(c.text),
  },
  {
    id: 'slop-budget',
    severity: 'blocking',
    why: 'Two or more rows of the estate slop table matched. The bar is not met however the diff reads.',
    test: (c) => {
      const hits = SLOP_WORDS.filter((w) => c.lowText.includes(w));
      return hits.length < 2;
    },
  },
  {
    id: 'tap-highlight',
    severity: 'warning',
    why: 'Without -webkit-tap-highlight-color: transparent every tap flashes grey, which reads as a website.',
    test: (c) => /-webkit-tap-highlight-color/.test(c.html),
  },
  {
    id: 'text-size-adjust',
    severity: 'warning',
    why: 'Text inflates on rotate without -webkit-text-size-adjust: 100%.',
    test: (c) => /-webkit-text-size-adjust/.test(c.html),
  },
  {
    id: 'touch-action',
    severity: 'warning',
    why: 'Buttons and links need touch-action: manipulation or they carry a tap delay.',
    test: (c) => /touch-action\s*:/.test(c.html),
  },
  {
    id: 'hover-gated',
    severity: 'warning',
    why: 'Hover styles outside @media (hover: hover) leave a sticky hover state after tap on touch devices.',
    test: (c) => !c.hasHover || /@media[^{]*\(\s*hover\s*:\s*hover/.test(c.html),
  },
  {
    id: 'input-16px',
    severity: 'warning',
    why: 'Form fields below 16px trigger iOS focus zoom.',
    test: (c) => !c.hasInput || /font-size\s*:\s*(1[6-9]|[2-9]\d)px/i.test(c.html),
  },
  {
    id: 'single-h1',
    severity: 'warning',
    why: 'One screen, one job. More than one h1 means the hierarchy was not decided.',
    test: (c) => countOf(c.html, /<h1\b/gi) === 1,
  },
  {
    id: 'meta-description',
    severity: 'warning',
    why: 'A surface with no description cannot be shared honestly.',
    test: (c) => /<meta[^>]+name=["']description["'][^>]*content=["'][^"']{20,}/i.test(c.html),
  },
  {
    id: 'html-lang',
    severity: 'warning',
    why: 'The document language drives screen-reader pronunciation.',
    test: (c) => /<html[^>]+lang=["'][a-z]{2}/i.test(c.html),
  },
  {
    id: 'font-identity',
    severity: 'warning',
    why: 'Default browser fonts are a named estate tell. Declare a real family or ship a face.',
    test: (c) => {
      if (/@font-face/i.test(c.html)) return true;
      const declared = [...c.html.matchAll(/font-family\s*:\s*([^;}]+)/gi)]
        .flatMap((m) => m[1].split(','))
        .map((f) => f.trim().replace(/^["']|["']$/g, '').toLowerCase())
        .filter(Boolean);
      return declared.some((f) => !GENERIC_FAMILIES.has(f));
    },
  },
  {
    id: 'self-contained',
    severity: 'warning',
    why: 'A review artifact that depends on a remote script or stylesheet can fail to render the same way twice.',
    test: (c) => !/<(script|link)[^>]+(src|href)=["']https?:/i.test(c.html),
  },
];

/**
 * Audit one variant's source.
 * @param {string} html
 * @param {{file?: string, id?: string}} meta
 */
export function auditVariant(html, meta = {}) {
  const c = context(html);
  const results = CHECKS.map((check) => {
    let ok;
    try {
      ok = Boolean(check.test(c));
    } catch {
      ok = false;
    }
    return { id: check.id, severity: check.severity, ok, why: check.why };
  });

  const passed = results.filter((r) => r.ok).length;
  const blocking = results.filter((r) => !r.ok && r.severity === 'blocking').map((r) => r.id);
  const warnings = results.filter((r) => !r.ok && r.severity === 'warning').map((r) => r.id);

  return {
    id: meta.id ?? null,
    file: meta.file ?? null,
    pass: passed,
    total: results.length,
    score: results.length ? passed / results.length : 0,
    gate: blocking.length === 0 ? 'pass' : 'fail',
    blocking,
    warnings,
    results,
  };
}

/** Rank variants: gate pass first, then score, then fewer warnings. */
export function rank(audits) {
  return [...audits].sort((a, b) => {
    const g = (a.gate === 'pass' ? 0 : 1) - (b.gate === 'pass' ? 0 : 1);
    if (g) return g;
    if (b.score !== a.score) return b.score - a.score;
    return a.warnings.length - b.warnings.length;
  });
}
