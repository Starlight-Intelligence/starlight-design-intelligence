#!/usr/bin/env node
// Orbital Glass lint. Enforces the checkable parts of docs/design-lock.md.
// Usage: node scripts/lint.mjs [file or dir ...]   (default: the package's own output)
// Exit 0 when clean, 1 when any rule fails. Static: it proves patterns are absent,
// never that a page behaves; behaviour is checked by screenshot and by eye.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT, palette } from './tokens-lib.mjs';

const PALETTE = palette();
const HEX = new Set(PALETTE.map(p => p.hex));
const RGB = new Set(PALETTE.map(p => p.rgb.join(',')));
const FONTS_OK = new Set(['instrument sans', 'instrument serif', 'ibm plex mono', 'system-ui', 'sans-serif', 'serif', 'ui-monospace', 'monospace', 'inherit']);
const BANNED_FONTS = /\b(fraunces|geist)\b/i;
const SKIP_DIRS = new Set(['node_modules', 'docs', 'tests', 'scripts', 'fonts', '.git']);
const EXT = new Set(['.css', '.html', '.svg', '.js', '.mjs', '.json']);
// Colour keywords that would introduce a hue. transparent, currentColor and the mask
// keyword black/white inside mask-image are not colour choices and are allowed.
const NAMED = /(?<![\w-])(red|blue|green|purple|violet|indigo|magenta|fuchsia|pink|orange|yellow|lime|teal|aqua|cyan|navy|maroon|olive|gray|grey|silver|white|black|gold|brown|tan|crimson|coral|salmon|turquoise|emerald|lavender|plum|orchid|tomato|khaki|beige|ivory|azure|chartreuse|darkblue|darkgreen|darkred|lightblue|lightgreen|rebeccapurple|slateblue|steelblue|skyblue|seagreen|mediumpurple)(?![\w-])/i;
const COLOUR_PROPS = /(?:^|[;{\s])(color|background(?:-color)?|border(?:-[a-z]+)?(?:-color)?|outline(?:-color)?|fill|stroke|box-shadow|text-shadow|caret-color|accent-color|text-decoration(?:-color)?|stop-color|flood-color|column-rule(?:-color)?)\s*:\s*([^;}]+)/gi;

export const RULES = {
  'banned-font': 'Fraunces and Geist are rejected by the lock.',
  'font-family': 'Only Instrument Sans, Instrument Serif and IBM Plex Mono (plus generic fallbacks).',
  'hex-palette': 'Colour literal outside the twelve-colour palette.',
  'rgb-palette': 'rgb()/rgba() whose channels are not a palette colour.',
  'glass-count': 'More than two glass surfaces on one screen.',
  'glass-nested': 'A glass surface inside another glass surface.',
  'glass-outside': 'backdrop-filter declared outside an .og-glass rule.',
  'reduced-motion': 'Motion without a prefers-reduced-motion path.',
  'idle-loop': 'An infinite animation: nothing may move on its own.',
  'emoji': 'Emoji in UI text.',
  'colour-function': 'hsl(), hwb(), lab(), lch(), oklab(), oklch() or a named colour: the palette is hex tokens only.',
  'radius': 'border-radius other than 0, inherit or an --og-radius token.',
  'uppercase': 'text-transform: uppercase breaks sentence case.',
  'motion-job': 'A transition or animation with no "Job:" comment naming what it does.',
};

function walk(p, out = []) {
  const st = statSync(p);
  if (st.isDirectory()) {
    for (const e of readdirSync(p)) if (!SKIP_DIRS.has(e)) walk(join(p, e), out);
  } else if (EXT.has(extname(p)) && !p.endsWith('package-lock.json')) out.push(p);
  return out;
}

const lineOf = (text, idx) => text.slice(0, idx).split('\n').length;

// ---- CSS checks (also used for <style> blocks and style="" attributes) ----
function checkColours(text, offset, src, report) {
  for (const m of text.matchAll(/(?<![&\w%])#([0-9a-fA-F]{3,8})\b/g)) {
    const h = m[1].toLowerCase();
    const full = h.length === 3 || h.length === 4 ? h.slice(0, 3).split('').map(c => c + c).join('') : h.slice(0, 6);
    if (![3, 4, 6, 8].includes(h.length) || !HEX.has('#' + full)) report('hex-palette', lineOf(src, offset + m.index), `#${m[1]}`);
  }
  for (const m of text.matchAll(/(?<![\w-])(hsla?|hwb|lab|lch|oklab|oklch|color)\(/gi)) report('colour-function', lineOf(src, offset + m.index), m[0]);
  for (const m of text.matchAll(COLOUR_PROPS)) {
    const v = m[2].replace(/url\([^)]*\)/g, '').replace(/var\([^)]*\)/g, '');
    const hit = v.match(NAMED);
    if (hit) report('colour-function', lineOf(src, offset + m.index), `${m[1]}: ${hit[0]}`);
  }
  for (const m of text.matchAll(/color-mix\(([^;]*)\)/g)) {
    const hit = m[1].replace(/var\([^)]*\)/g, '').replace(/^\s*in\s+[\w-]+/, '').match(NAMED);
    if (hit) report('colour-function', lineOf(src, offset + m.index), `color-mix with ${hit[0]}`);
  }
  for (const m of text.matchAll(/rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/g)) {
    const key = [m[1], m[2], m[3]].map(Number).join(',');
    if (!RGB.has(key)) report('rgb-palette', lineOf(src, offset + m.index), m[0] + ')');
  }
}

function checkFonts(text, offset, src, report) {
  // font shorthand: the family list follows the size (and optional /line-height).
  for (const m of text.matchAll(/(?:^|[;{\s])font\s*:\s*([^;}]+)/g)) {
    const fam = m[1].match(/\d[\w.%]*(?:\s*\/\s*[\w.%]+)?\s+(.+)$/);
    if (!fam) continue;
    for (const raw of fam[1].split(',')) {
      const f = raw.trim().replace(/^["']|["']$/g, '').toLowerCase();
      if (f && !f.startsWith('var(') && !FONTS_OK.has(f)) report('font-family', lineOf(src, offset + m.index), f);
    }
  }
  for (const m of text.matchAll(/font-family\s*:\s*([^;}"]+(?:"[^"]*"[^;}"]*)*)/g)) {
    for (const raw of m[1].split(',')) {
      const f = raw.trim().replace(/^["']|["']$/g, '').toLowerCase();
      if (!f || f.startsWith('var(')) continue;
      if (!FONTS_OK.has(f)) report('font-family', lineOf(src, offset + m.index), f);
    }
  }
}

function hasMotion(text) {
  return /(^|[\s;{])(transition|animation)(-[a-z-]+)?\s*:/m.test(text) || /@keyframes/.test(text);
}
const stripComments = t => t.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' '));
const hasReducedPath = text => /@media[^{]*prefers-reduced-motion\s*:\s*reduce/.test(stripComments(text));

// Naive CSS rule walk: yields { selector, body, index } for every declaration block.
function* rules(css) {
  const stack = []; let start = 0; let boundary = 0;
  for (let i = 0; i < css.length; i++) {
    const c = css[i];
    if (c === '/' && css[i + 1] === '*') { const e = css.indexOf('*/', i + 2); i = e < 0 ? css.length : e + 1; start = i + 1; continue; }
    if (c === '{') { stack.push({ sel: css.slice(start, i).trim(), at: i, pre: css.slice(boundary, i), media: stack.map(s => s.sel).join(' ') }); start = boundary = i + 1; }
    else if (c === '}') { const r = stack.pop(); if (r && !r.sel.startsWith('@')) yield { selector: r.sel, body: css.slice(r.at + 1, i), index: r.at, pre: r.pre, media: r.media }; start = boundary = i + 1; }
    else if (c === ';' && stack.length) start = i + 1;
  }
}

function checkCss(css, offset, src, report, { requireReduced = true } = {}) {
  checkColours(css, offset, src, report);
  checkFonts(css, offset, src, report);
  for (const r of rules(css)) {
    const body = stripComments(r.body);
    if (/backdrop-filter\s*:\s*(?!none)/.test(body) && !/\.og-glass(?![\w-])/.test(r.selector)) report('glass-outside', lineOf(src, offset + r.index), r.selector);
    for (const m of body.matchAll(/border(?:-[a-z]+)*-radius\s*:\s*([^;]+)/g)) {
      const ok = m[1].trim().split(/\s+/).every(v => v === '0' || v === 'inherit' || /^var\(--og-radius-[\w-]+\)$/.test(v));
      if (!ok) report('radius', lineOf(src, offset + r.index), `${r.selector} { border-radius: ${m[1].trim()} }`);
    }
    if (/text-transform\s*:\s*uppercase/.test(body)) report('uppercase', lineOf(src, offset + r.index), r.selector);
    const moving = /(^|[;\s])(transition|animation)(-name|-duration)?\s*:\s*(?!none)(?![^;]*\b1ms\b)/.test(body);
    if (moving && !/prefers-reduced-motion/.test(r.media) && !/Job:/.test(r.pre + r.body)) report('motion-job', lineOf(src, offset + r.index), r.selector);
  }
  const plain = stripComments(css);
  for (const m of plain.matchAll(/(animation(-iteration-count)?\s*:[^;}]*\binfinite\b)/g)) report('idle-loop', lineOf(src, offset + m.index), m[1].trim());
  for (const m of plain.matchAll(/animation-iteration-count\s*:\s*(\d+)/g)) if (+m[1] > 1) report('idle-loop', lineOf(src, offset + m.index), m[0]);
  for (const m of plain.matchAll(/animation\s*:([^;}]*)/g)) { const n = m[1].match(/(?:^|\s)(\d+)(?=\s|$)/); if (n && +n[1] > 1) report('idle-loop', lineOf(src, offset + m.index), m[0].trim()); }
  if (requireReduced && hasMotion(plain) && !hasReducedPath(css)) report('reduced-motion', lineOf(src, offset + 1), 'stylesheet has motion and no @media (prefers-reduced-motion)');
}

// ---- HTML ----
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
// Pictographic emoji only. Plain dingbats such as a check mark (U+2713) are typography.
const EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{26FF}\u{2705}\u{2728}\u{274C}\u{274E}\u{2753}-\u{2755}\u{2757}\u{2795}-\u{2797}\u{27B0}\u{27BF}\u{FE0F}]/u;

function checkHtml(html, report) {
  // style blocks
  for (const m of html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)) checkCss(m[1], m.index + m[0].indexOf('>') + 1, html, report);
  // style attributes and colour attributes
  for (const m of html.matchAll(/\sstyle="([^"]*)"/g)) { checkColours(m[1], m.index, html, report); checkFonts(m[1], m.index, html, report); if (/backdrop-filter/.test(m[1])) report('glass-outside', lineOf(html, m.index), 'inline backdrop-filter'); }
  for (const m of html.matchAll(/\s(fill|stroke|stop-color|flood-color|color|bgcolor)="([^"]*)"/g)) checkColours(m[2], m.index, html, report);
  if (BANNED_FONTS.test(html)) report('banned-font', lineOf(html, html.search(BANNED_FONTS)), html.match(BANNED_FONTS)[0]);

  // glass count and nesting via a tag stack
  const body = html.replace(/<!--[\s\S]*?-->/g, m => m.replace(/[^\n]/g, ' '))
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, m => m.replace(/[^\n]/g, ' '));
  const stack = []; let glass = 0;
  for (const m of body.matchAll(/<(\/?)([a-zA-Z][\w-]*)([^>]*?)(\/?)>/g)) {
    const [, close, tagRaw, attrs, selfClose] = m; const tag = tagRaw.toLowerCase();
    if (close) { const i = stack.map(s => s.tag).lastIndexOf(tag); if (i >= 0) stack.length = i; continue; }
    const cm = attrs.match(/\sclass\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/);
    const cls = cm ? (cm[1] ?? cm[2] ?? cm[3]).split(/\s+/) : [];
    const isGlass = cls.includes('og-glass');
    if (isGlass) {
      glass++;
      if (stack.some(s => s.glass)) report('glass-nested', lineOf(html, m.index), `<${tag} class="${cls.join(' ')}">`);
    }
    if (!VOID.has(tag) && !selfClose) stack.push({ tag, glass: isGlass });
  }
  if (glass > 2) report('glass-count', 1, `${glass} glass surfaces (max 2)`);
  for (const m of html.matchAll(/repeatCount\s*=\s*["']indefinite["']/g)) report('idle-loop', lineOf(html, m.index), 'SMIL repeatCount="indefinite"');

  // emoji in visible text
  const text = body.replace(/<[^>]+>/g, ' ');
  const em = text.match(EMOJI);
  if (em) report('emoji', lineOf(text, text.indexOf(em[0])), em[0]);
}

function checkJs(js, report) {
  checkColours(js.replace(/\/\/.*$/gm, ''), 0, js, report);
  if (BANNED_FONTS.test(js)) report('banned-font', lineOf(js, js.search(BANNED_FONTS)), js.match(BANNED_FONTS)[0]);
  const moves = /requestAnimationFrame|\.animate\(|translate|strokeDashoffset|setInterval/.test(js);
  if (moves && !/prefers-reduced-motion/.test(js)) report('reduced-motion', 1, 'script moves things and never reads prefers-reduced-motion');
  if (/setInterval\s*\(/.test(js)) report('idle-loop', lineOf(js, js.search(/setInterval\s*\(/)), 'setInterval');
  if (/iterations\s*:\s*Infinity/.test(js)) report('idle-loop', lineOf(js, js.search(/iterations\s*:\s*Infinity/)), 'iterations: Infinity');
}

export function lintFile(path) {
  const src = readFileSync(path, 'utf8');
  const problems = [];
  const report = (rule, line, detail) => problems.push({ file: path, rule, line, detail });
  const ext = extname(path);
  if (ext === '.css') { checkCss(src, 0, src, report); if (BANNED_FONTS.test(src)) report('banned-font', lineOf(src, src.search(BANNED_FONTS)), src.match(BANNED_FONTS)[0]); }
  else if (ext === '.html' || ext === '.svg') checkHtml(src, report);
  else if (ext === '.js' || ext === '.mjs') checkJs(src, report);
  else if (ext === '.json') { checkColours(src, 0, src, report); if (BANNED_FONTS.test(src)) report('banned-font', lineOf(src, src.search(BANNED_FONTS)), src.match(BANNED_FONTS)[0]); }
  return problems;
}

export function lint(targets) {
  const files = targets.flatMap(t => walk(t));
  return { files, problems: files.flatMap(lintFile) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const args = process.argv.slice(2);
  const { files, problems } = lint(args.length ? args : [ROOT]);
  for (const p of problems) console.log(`${relative(process.cwd(), p.file)}:${p.line}  ${p.rule}  ${p.detail}`);
  console.log(`\nlint: ${files.length} files, ${Object.keys(RULES).length} rules, ${problems.length} problems`);
  process.exit(problems.length ? 1 : 0);
}
