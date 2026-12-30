/**
 * Minimal XML well-formedness scan (static, zero-dependency).
 *
 * Not a full parser: it verifies the structural properties that matter for the
 * sitemap check — a single root element, balanced non-void tags, quoted
 * attribute values, and no raw ampersands. Evidence always says "static
 * check". This is a deliberate v0 approximation (PRD R4).
 */
export function looksWellFormedXml(input) {
  const text = String(input ?? '').replace(/^\uFEFF/, '').trim();
  if (!text.startsWith('<')) return { ok: false, reason: 'does not start with an element' };
  if (!text.includes('>')) return { ok: false, reason: 'no closed element found (no ">" present)' };

  // Comments, processing instructions (XML declaration, xml-stylesheet) and
  // the doctype can contain '<'/'>' and must not confuse the scan.
  const stripped = text
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<\?[\s\S]*?\?>/g, '')
    .replace(/^<!DOCTYPE[^>]*>/i, '');

  const tagRe = /<(\/?)([\w:.-]*)((?:"[^"]*"|'[^']*'|[^"'>])*?)(\/?)>/g;
  const stack = [];
  let rootSeen = false;
  let rootClosed = false;
  let rootName = null;
  let lastIndex = 0;
  let m;
  while ((m = tagRe.exec(stripped)) !== null) {
    const between = stripped.slice(lastIndex, m.index);
    if (between.includes('<')) {
      return { ok: false, reason: 'stray "<" outside a tag' };
    }
    if (stack.length === 0 && between.trim() !== '') {
      return {
        ok: false,
        reason: rootClosed ? 'content after the root element' : 'text before the root element',
      };
    }
    lastIndex = tagRe.lastIndex;
    const [, closing, name, attrs, selfClosing] = m;
    if (closing) {
      if (stack.length === 0) {
        return { ok: false, reason: `unexpected close tag </${name}> (no open element)` };
      }
      const top = stack.pop();
      if (top !== name) {
        return {
          ok: false,
          reason: `mismatched close tag </${name}> (open element: <${top ?? 'none'}>)`,
        };
      }
      if (stack.length === 0) rootClosed = true;
    } else if (stack.length === 0) {
      if (rootSeen) {
        return { ok: false, reason: 'multiple root elements' };
      }
      rootSeen = true;
      rootName = String(name).split(':').pop().toLowerCase();
      if (selfClosing) {
        rootClosed = true;
      } else {
        stack.push(name);
      }
    } else if (!selfClosing) {
      stack.push(name);
    }
    // Attribute values must be quoted: strip quoted pairs, a leftover '=' means
    // an unquoted value.
    const withoutQuoted = attrs.replace(
      /([\w:.-]+)\s*=\s*(?:"[^"]*"|'[^']*')/g,
      ' ',
    );
    if (withoutQuoted.includes('=')) {
      return { ok: false, reason: 'unquoted attribute value' };
    }
  }
  if (stack.length > 0) {
    return { ok: false, reason: `unclosed element <${stack[stack.length - 1]}>` };
  }
  const tail = stripped.slice(lastIndex);
  if (tail.includes('<')) {
    return { ok: false, reason: 'stray "<" outside a tag' };
  }
  if (tail.trim() !== '') {
    return { ok: false, reason: rootClosed ? 'content after the root element' : 'text before the root element' };
  }
  if (!rootSeen) {
    return { ok: false, reason: 'no root element found' };
  }
  if (/&(?!#\d+;|#x[0-9a-fA-F]+;|lt;|gt;|amp;|quot;|apos;)/.test(stripped)) {
    return { ok: false, reason: 'raw "&" (unescaped entity)' };
  }
  return { ok: true, reason: null, root: rootName };
}

/** Count <url> and <sitemap> entries for the sitemap evidence line.
 * Comments, processing instructions, CDATA sections and the doctype are
 * inactive markup and are stripped first: a commented-out `<url>` is not an
 * entry. */
export function countXmlEntries(text, localNames) {
  const active = String(text ?? '')
    .replace(/^\uFEFF/, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<\?[\s\S]*?\?>/g, '')
    .replace(/<!\[CDATA\[[\s\S]*?\]\]>/g, '')
    .replace(/^<!DOCTYPE[^>]*>/i, '');
  const counts = {};
  for (const name of localNames) {
    const re = new RegExp(`<([\\w.-]+:)?${name}[\\s>/]`, 'gi');
    counts[name] = [...active.matchAll(re)].length;
  }
  return counts;
}
