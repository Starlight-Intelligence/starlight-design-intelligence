#!/usr/bin/env node
// Generates the living materials reference into worker/public/ from the package
// source. Generated, not hand-written: change the source, rerun this, redeploy.
//
//   node worker/scripts/build-reference.mjs
//
// Produces:
//   public/index.html              glass lab (copied from frankx branch) + nav
//   public/tokens/index.html       every --sl-* token rendered as a swatch
//   public/tokens.css              raw tokens, as shipped
//   public/manifest.json           the vendorable set + file lists
//   public/components/<name>/       per-component page: doc + full source

import { mkdirSync, readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { COMPONENTS, COMPONENT_DOCS } from '../../src/vendor/components.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const pkg = resolve(here, '../..');
const src = join(pkg, 'src');
const out = resolve(here, '../public');

const PAGE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark">
<title>@starlight/materials · reference</title>
<style>
  :root { --surface:#070a10; --ink:#fbf6eb; --muted:rgba(251,246,235,.68); --subtle:rgba(251,246,235,.5);
    --hairline:rgba(251,246,235,.1); --accent:#c9a15c; --bright:#f0c87e; }
  * { box-sizing:border-box; }
  body { margin:0; background:var(--surface); color:var(--ink);
    font-family:ui-sans-serif,system-ui,sans-serif; line-height:1.55; padding-bottom:80px; }
  .shell { width:min(900px,100% - 48px); margin-inline:auto; }
  header { border-bottom:1px solid var(--hairline); padding:14px 0; margin-bottom:48px; }
  header .shell { display:flex; justify-content:space-between; align-items:center; gap:16px; }
  .brand { font-size:12px; letter-spacing:.16em; text-transform:uppercase; color:var(--muted); }
  .brand b { color:var(--ink); }
  nav a { font-size:12px; color:var(--muted); text-decoration:none; margin-left:18px; }
  nav a:hover { color:var(--ink); }
  h1 { font-family:ui-serif,Iowan Old Style,Georgia,serif; font-weight:500; font-size:clamp(2rem,5vw,3rem);
    letter-spacing:-.03em; margin:0 0 8px; }
  h2 { font-size:12px; letter-spacing:.18em; text-transform:uppercase; color:var(--accent); margin:56px 0 20px; }
  p.lede { color:var(--muted); max-width:60ch; margin-top:16px; }
  .grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(200px,1fr)); gap:12px; margin-top:24px; }
  .card { border:1px solid var(--hairline); border-radius:14px; padding:16px; background:rgba(251,246,235,.03); }
  .card a { color:var(--ink); text-decoration:none; font-weight:600; }
  .card a:hover { color:var(--bright); }
  .card small { display:block; margin-top:6px; color:var(--subtle); font-size:12px; line-height:1.5; }
  .swatch { border:1px solid var(--hairline); border-radius:14px; overflow:hidden; }
  .swatch .chip { height:56px; }
  .swatch .meta { padding:10px 12px; font-family:ui-monospace,Consolas,monospace; font-size:11px; color:var(--subtle); }
  .swatch .meta b { display:block; color:var(--ink); font-weight:600; margin-bottom:2px; }
  .row { display:flex; justify-content:space-between; gap:16px; padding:10px 0; border-bottom:1px solid var(--hairline);
    font-family:ui-monospace,Consolas,monospace; font-size:12px; }
  .row span:last-child { color:var(--subtle); }
  pre { background:rgba(251,246,235,.04); border:1px solid var(--hairline); border-radius:12px;
    padding:20px; overflow-x:auto; font-size:12px; line-height:1.6; }
  pre code { font-family:ui-monospace,Consolas,monospace; }
  .file { margin-top:40px; }
  .file h3 { font-family:ui-monospace,Consolas,monospace; font-size:13px; color:var(--accent); margin:0 0 12px; }
  .demo { border:1px solid var(--hairline); border-radius:14px; padding:20px; margin-top:16px;
    background:rgba(251,246,235,.03); color:var(--ink); }
  .demo .demo-name { font-family:ui-monospace,Consolas,monospace; font-size:11px; color:var(--subtle);
    letter-spacing:.06em; margin-bottom:14px; }
  .demo .demo-empty { font-size:13px; color:var(--subtle); font-style:italic; }
  .demo svg { color:var(--ink); }
  .demo figure { max-width:220px; margin:0; }
  .mono { font-family:ui-monospace,Consolas,monospace; font-size:11px; color:var(--subtle); letter-spacing:.06em; }
  footer { margin-top:64px; padding-top:20px; border-top:1px solid var(--hairline); }
</style>
</head>
<body>
<header><div class="shell">
  <div class="brand"><b>@starlight/materials</b> · living reference</div>
  <nav><a href="/">lab</a><a href="/tokens/">tokens</a><a href="/components/">components</a><a href="/manifest.json">manifest</a></nav>
</div></header>
`;

function page(body) {
  return PAGE + body + `\n<footer><div class="shell mono">generated from the package source · @starlight/materials · Apache-2.0</div></footer>\n</body>\n</html>\n`;
}

function esc(s) {
  // Quotes are escaped too: token names and values also land inside style
  // attributes, where a bare quote would break out of the attribute.
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

// --- 1. tokens ---
const tokensCss = readFileSync(join(src, 'tokens/tokens.css'), 'utf8');
writeFileSync(join(out, 'tokens.css'), tokensCss);

const vars = [...tokensCss.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/g)]
  .map((m) => ({ name: m[1], value: m[2].trim() }));
// A token value is only rendered as a CSS background when it matches a known
// colour grammar; anything else prints as a row and never reaches a style
// attribute.
const COLOR_VALUE = /^(#[0-9a-f]{3,8}|rgba?\([^()]{1,60}\)|oklch\([^()]{1,60}\)|color-mix\(in oklab,[^()]{1,80}\))$/i;
const isColor = (value) => COLOR_VALUE.test(value);

const colorVars = vars.filter((v) => isColor(v.value));
const otherVars = vars.filter((v) => !isColor(v.value));

let tokensBody = `<div class="shell">
<h1>Tokens</h1>
<p class="lede">Every <code>--sl-*</code> custom property in <code>tokens.css</code>, generated from the source of truth. Raw file: <a href="/tokens.css" style="color:var(--bright)">tokens.css</a></p>
<h2>Colour</h2>
<div class="grid">` +
  colorVars.map((v) => `<div class="swatch"><div class="chip" style="background:${esc(v.value)}"></div><div class="meta"><b>${esc(v.name)}</b>${esc(v.value)}</div></div>`).join('\n') +
  `</div>
<h2>Space, radius, type</h2>` +
  otherVars.map((v) => `<div class="row"><span>${esc(v.name)}</span><span>${esc(v.value)}</span></div>`).join('\n') +
  `</div>`;
mkdirSync(join(out, 'tokens'), { recursive: true });
writeFileSync(join(out, 'tokens/index.html'), page(tokensBody));

// --- 2. manifest ---
const manifest = {
  package: 'Starlight-Intelligence/starlight-design-intelligence packages/materials',
  generated: new Date().toISOString().slice(0, 10),
  components: Object.fromEntries(
    Object.entries(COMPONENTS).map(([name, spec]) => [
      name,
      { description: COMPONENT_DOCS[name], files: spec.files.map((f) => `src/${f}`) },
    ]),
  ),
};
writeFileSync(join(out, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');

// --- 3. components index ---
const indexBody = `<div class="shell">
<h1>Components</h1>
<p class="lede">The vendorable set. Each page shows the component's contract, its rendered states and its full source; the manifest is machine-readable at <a href="/manifest.json" style="color:var(--bright)">/manifest.json</a>.</p>
<div class="grid">` +
  Object.keys(COMPONENTS).map((name) => `<div class="card"><a href="/components/${name}/">${esc(name)}</a><small>${esc(COMPONENT_DOCS[name])}</small></div>`).join('\n') +
  `</div></div>`;
mkdirSync(join(out, 'components'), { recursive: true });
writeFileSync(join(out, 'components/index.html'), page(indexBody));

// --- 4. per-component pages ---
// The rendered demos are server-rendered from the same source files by
// render-demos.mjs. Required, not optional: the committed pages carry them,
// so a regeneration without them would silently drop a section.
const demosPath = join(here, 'demos.generated.json');
if (!existsSync(demosPath)) {
  console.error('missing scripts/demos.generated.json — from this directory run: npm install && node scripts/render-demos.mjs');
  process.exit(1);
}
const DEMOS = JSON.parse(readFileSync(demosPath, 'utf8'));

function demoSection(name) {
  const demos = DEMOS[name];
  if (!demos || demos.length === 0) return '';
  let html = `<h2>Rendered</h2>\n<p class="lede">Server-rendered from the source below at generation time — not a hand-copy. The component's own rules hold: an undeclared state, an unreadable date or an over-budget page shows exactly what the code emits.</p>\n`;
  for (const demo of demos) {
    html += `<div class="demo"><div class="demo-name">${esc(demo.name)}</div>`;
    if (demo.html === '') {
      html += `<div class="demo-empty">renders nothing</div>`;
    } else {
      html += demo.html;
    }
    html += `</div>\n`;
  }
  return html;
}

for (const [name, spec] of Object.entries(COMPONENTS)) {
  let body = `<div class="shell">
<h1>${esc(name)}</h1>
<p class="lede">${esc(COMPONENT_DOCS[name])}</p>
${demoSection(name)}
<h2>Source</h2>`;
  for (const file of spec.files) {
    const source = readFileSync(join(src, file), 'utf8');
    body += `<div class="file"><h3>src/${file}</h3><pre><code>${esc(source)}</code></pre></div>`;
  }
  body += `</div>`;
  mkdirSync(join(out, 'components', name), { recursive: true });
  writeFileSync(join(out, `components/${name}/index.html`), page(body));
}

// --- 5. glass lab with nav injected (idempotent: always from the pristine copy) ---
const lab = readFileSync(join(here, '../lab.html'), 'utf8');
const nav = `<header id="sl-reference-nav" style="position:static;border-bottom:1px solid rgba(251,246,235,.1);margin:0;padding:14px max(24px,calc((100vw - 1180px)/2));display:flex;justify-content:space-between;gap:16px;background:rgba(7,10,16,.72);backdrop-filter:blur(18px) saturate(1.2)">
  <span style="font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:rgba(251,246,235,.68)"><b style="color:#fbf6eb">@starlight/materials</b> · reference</span>
  <nav style="font-size:12px"><a href="/tokens/" style="color:rgba(251,246,235,.68);text-decoration:none;margin-left:18px">tokens</a><a href="/components/" style="color:rgba(251,246,235,.68);text-decoration:none;margin-left:18px">components</a><a href="/manifest.json" style="color:rgba(251,246,235,.68);text-decoration:none;margin-left:18px">manifest</a></nav>
</header>`;
writeFileSync(join(out, 'index.html'), lab.replace('<body>', `<body>\n${nav}`));

console.log('generated: tokens, manifest.json, ' + Object.keys(COMPONENTS).length + ' component pages, lab nav');
