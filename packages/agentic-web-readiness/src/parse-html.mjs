/**
 * Static HTML signal extraction — regex-based by design (PRD R4).
 *
 * These are approximations of real rendering and are labeled as "static
 * signals" in the evidence of every human-layer check. No DOM parser, no
 * dependency: Node built-ins only.
 */

function attrValue(tag, name) {
  const re = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'>]+))`, 'i');
  const m = tag.match(re);
  if (!m) return null;
  return m[1] ?? m[2] ?? m[3] ?? null;
}

function metaTags(html) {
  return [...html.matchAll(/<meta\b[^>]*>/gi)].map((m) => m[0]);
}

function metaContent(html, name) {
  for (const tag of metaTags(html)) {
    const nm = attrValue(tag, 'name');
    if (nm && nm.toLowerCase() === name.toLowerCase()) {
      const content = attrValue(tag, 'content');
      return content == null ? '' : content.trim();
    }
  }
  return null;
}

export function extractHtmlSignals({ body, contentType }) {
  // Inactive markup (HTML comments) must not trigger fetches or affect checks.
  const html = String(body ?? '').replace(/<!--[\s\S]*?-->/g, '');
  const type = typeof contentType === 'string' ? contentType.toLowerCase() : '';
  const sniffed = /<\s*(?:!doctype|html|head|body|meta|title|style|script|div|p|a)\b/i.test(html);
  // Explicit html content-type wins; an explicit non-html type (json/xml/plain)
  // is honoured; with no content-type we sniff the markup.
  const isHtml = type.includes('html') ? true : type === '' ? sniffed : false;

  const langMatch = html.match(/<html\b[^>]*?\blang\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  const lang = langMatch ? (langMatch[1] ?? langMatch[2] ?? langMatch[3] ?? '').trim() : null;

  const titleMatch = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? titleMatch[1].trim() : null;

  const description = metaContent(html, 'description');

  const viewports = metaTags(html)
    .filter((tag) => {
      const nm = attrValue(tag, 'name');
      return nm && nm.toLowerCase() === 'viewport';
    })
    .map((tag) => attrValue(tag, 'content'));

  const stylesheets = [...html.matchAll(/<link\b[^>]*>/gi)]
    .filter((m) => /\brel\s*=\s*["']?[^"'>]*\bstylesheet\b/i.test(m[0]))
    .map((m) => ({ href: attrValue(m[0], 'href') }))
    .filter((l) => l.href && l.href.trim() !== '');

  const inlineStyles = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]);

  const styleAttributes = [
    ...html.matchAll(/\bstyle\s*=\s*"([^"]*)"/gi),
    ...html.matchAll(/\bstyle\s*=\s*'([^']*)'/gi),
  ].map((m) => m[1]);

  const jsonLd = [
    ...html.matchAll(
      /<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
    ),
  ].map((m) => m[1]);

  const inlineScripts = [
    ...html.matchAll(/<script\b(?![^>]*\bsrc\s*=)[^>]*>([\s\S]*?)<\/script>/gi),
  ].map((m) => m[1]);

  return {
    isHtml,
    html,
    lang,
    title,
    description,
    viewports,
    stylesheets,
    inlineStyles,
    styleAttributes,
    jsonLd,
    inlineScripts,
  };
}
