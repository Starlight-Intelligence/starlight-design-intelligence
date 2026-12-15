/**
 * Deterministic Anti-Slop & Optical Craft Taste Auditor.
 * Scores HTML, CSS, and copy blocks against Starlight Atelier & editorial rules.
 */

const SLOP_PHRASES = [
  'streamline',
  'revolutionize',
  'game-changer',
  'game changer',
  'seamless synergy',
  'unlock the power',
  'elevate your',
  'next-level',
  'paradigm shift',
  'supercharge your',
  'delve into',
  'harness the power'
];

const SECRET_PATTERNS = [
  /\bsk-[A-Za-z0-9]{20,}/,
  /\bghp_[A-Za-z0-9]{20,}/,
  /\bAKIA[0-9A-Z]{16}/,
  /\beyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}/
];

// Targets Unicode Emoji_Presentation characters (✨ ✅ ❌ ⚡ 🚀 ⭐ ❤️) and bare U+2764 while permitting ★ ✓ ✦ ✕.
const EMOJI_RE = /\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F|\u2764/u;

export function auditSurfaceTaste({ html = '', css = '', copy = '', mode = 'auto' } = {}) {
  const combinedText = `${html}\n${copy}`;
  const findings = [];
  const strengths = [];
  let score = 82;

  if (!combinedText.trim() && !css.trim()) {
    return {
      score: 0,
      grade: 'F',
      passed: false,
      findings: ['Empty payload: provide html, css, or copy to audit.'],
      strengths: []
    };
  }

  for (const pattern of SECRET_PATTERNS) {
    if (pattern.test(combinedText) || pattern.test(css)) {
      findings.push('CRITICAL: Potential credential or token pattern detected in surface payload.');
      score -= 40;
      break;
    }
  }

  if (EMOJI_RE.test(combinedText)) {
    findings.push('UI chrome contains Unicode pictographic emojis; replace with crisp vector glyphs or typographic markers.');
    score -= 18;
  } else {
    strengths.push('Zero UI-chrome emojis detected.');
  }

  const lowerCopy = combinedText.toLowerCase();
  const hitSlop = SLOP_PHRASES.filter((phrase) => lowerCopy.includes(phrase));
  if (hitSlop.length > 0) {
    findings.push(`Generic AI-slop phrasing detected (${hitSlop.join(', ')}). Replace with concrete mechanism and numbers.`);
    score -= Math.min(25, hitSlop.length * 8);
  } else {
    strengths.push('Copy free of banned AI-slop phrasing.');
  }

  if (/\bnot\s+[a-z\s]{2,28}[,—-]+\s*(?:it'?s|it\s+is|but)\b/i.test(combinedText)) {
    findings.push('Detected rhetorical "not X, it is Y" contrast formula; state what the product does directly.');
    score -= 8;
  }

  if (css.includes('backdrop-filter')) {
    if (css.includes('@supports')) {
      strengths.push('Optical glass includes @supports progressive fallback.');
      score += 6;
    } else {
      findings.push('Uses backdrop-filter without an explicit @supports or opaque solid fallback.');
      score -= 6;
    }
  }

  if (css.includes('prefers-reduced-motion')) {
    strengths.push('Honors prefers-reduced-motion accessibility gate.');
    score += 6;
  } else if (css.trim().length > 0) {
    findings.push('Missing prefers-reduced-motion safeguard in stylesheet.');
    score -= 8;
  }

  if (html.trim().length > 0) {
    const looksLikeDocument = mode === 'page' || (mode === 'auto' && /<(?:!doctype|html|main|h1)\b/i.test(html));
    if (looksLikeDocument) {
      if (/<h1[\s>]/i.test(html)) {
        strengths.push('Semantic <h1> hierarchy present.');
        score += 3;
      } else {
        findings.push('Missing primary <h1> landmark in full page HTML.');
        score -= 7;
      }
    } else {
      strengths.push('Audited as component fragment without page-level <h1> requirement.');
    }

    const imgTags = html.match(/<img\b[^>]*>/gi) || [];
    const missingAlt = imgTags.filter((tag) => !/\balt\s*=/i.test(tag));
    if (missingAlt.length > 0) {
      findings.push(`${missingAlt.length} <img> element(s) missing explicit alt attribute.`);
      score -= 8;
    } else if (imgTags.length > 0) {
      strengths.push(`All ${imgTags.length} image(s) include explicit alt attributes.`);
      score += 3;
    }
  }

  if (/clamp\(/i.test(css)) {
    strengths.push('Uses fluid clamp() typographic scaling.');
    score += 3;
  }

  const clampedScore = Math.max(0, Math.min(100, score));
  const grade =
    clampedScore >= 92 ? 'L99' : clampedScore >= 85 ? 'A' : clampedScore >= 70 ? 'B' : clampedScore >= 55 ? 'C' : 'D';

  return {
    score: clampedScore,
    grade,
    passed: clampedScore >= 80 && !findings.some((f) => f.startsWith('CRITICAL')),
    findings,
    strengths
  };
}
