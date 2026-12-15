import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import {
  auditLivingCraft,
  LIVING_CRAFT_SCHEMA_VERSION,
  RUBRIC_PASS_THRESHOLD,
} from '../scripts/living-craft-audit.mjs';

const FLAGSHIP_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name=viewport content="width=device-width, initial-scale=1" />
  <style>
    :root {
      --surface-obsidian: #080a0d;
      --glass-obsidian: rgba(14, 18, 24, 0.72);
      --hairline-mineral: rgba(244, 241, 234, 0.14);
    }
    .panel-glass {
      background: var(--glass-obsidian);
      backdrop-filter: blur(18px) saturate(145%);
      -webkit-backdrop-filter: blur(18px) saturate(145%);
      border: 1px solid var(--hairline-mineral);
      box-shadow: 0 28px 60px rgba(8, 10, 13, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.08);
      transition: border-left-color 280ms linear(0, 0.5, 1), opacity 220ms cubic-bezier(0.22, 1, 0.36, 1);
      &:hover { opacity: 0.96; }
    }
    .obsidian-card-1 { box-shadow: 0 30px 80px rgba(8, 10, 13, 0.5); }
    .obsidian-card-2 { box-shadow: 0 30px 80px rgba(8, 10, 13, 0.5); }
    .obsidian-card-3 { box-shadow: 0 30px 80px rgba(8, 10, 13, 0.5); }
    .obsidian-card-4 { box-shadow: 0 30px 80px rgba(8, 10, 13, 0.5); }
    .ambient-wash {
      background: linear-gradient(135deg, rgba(140, 140, 140, 0.2), hsl(130, 50%, 50%));
      backdrop-filter: blur(0);
    }
    .badge-chip { height: 28px; }
    .progress { transition: opacity 2s linear; }
    .cta-primary { min-height: 44px; padding: 0 20px; }
    .cta-primary:focus-visible { outline: 2px solid #76e4f7; outline-offset: 2px; }
    @media (prefers-reduced-motion: reduce), print {
      .panel-glass { transition: none; }
    }
  </style>
</head>
<body>
  <main>
    <header class="top-nav"><p>Compact top rail.</p></header>
    <div class="hero">
      <svg width="0" height="0" aria-hidden="true"><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.8" /></filter></svg>
      <h1>Build Systems That Outlast Hype</h1>
      <p>Calm, verifiable software craft engineered for sovereign creators.</p>
      <a class="cta-primary" href="#start">Open Workbench</a>
      <img src="/assets/atelier.webp" alt="Quiet architectural workspace under soft daylight" />
    </div>
  </main>
</body>
</html>`;

const AI_SLOP_HTML = `<!doctype html>
<html data-lang="en">
<head>
  <style>
    .hero { background: linear-gradient(135deg, rgba(0, 0, 0, 0.4), #7c3aedcc); }
    .glass { backdrop-filter: blur(3rem); background: #111111; }
    .btn { width: 120px; height: 28px; transition: color 300ms linear; }
    .progress { transition: opacity 500ms linear; }
    @keyframes slideIn { from { opacity: 0; } to { width: 100%; } }
    .glow1 { box-shadow: inset 0 1px 0 rgba(0,0,0,0.5), 0 0 32px rgba(124,58,237,0.6); }
    .glow2 { box-shadow: 0 0 36px rgba(99,102,241,0.6); }
    .glow3 { box-shadow: 0 0 40px rgba(168,85,247,0.6); }
    .glow4 { box-shadow: 0 0 44px rgba(139,92,246,0.6); }
  </style>
  <!-- <style>:focus-visible { outline: 2px solid red; } @media (prefers-reduced-motion: reduce) { * { animation: none; } }</style> -->
</head>
<body>
  <header class="site-header"><p>Short header.</p></header>
  <div class="hero">
    <h1>First</h1>
    <h1>Second</h1>
    <p>Unlock&nbsp;the&nbsp;power to revolutionize your workflow with AI across an endless block of marketing filler text that keeps going far beyond a disciplined editorial measure so visitors skim instead of experiencing calm visual hierarchy and purposeful product craft in the viewport.</p>
    <button class="btn">Try Now</button>
    <img src="/bad.png" data-alt="spoof" />
  </div>
</body>
</html>`;

test('auditLivingCraft passes flagship living-material liquid-glass HTML (including nested &, obsidian shadows, linear() spring, and 6 paired glass layers)', () => {
  const sixPairedLayers = Array.from(
    { length: 5 },
    (_, idx) => `.layer-${idx} { backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); background: rgb(14 18 24 / 0.72); border: 1px solid rgba(255,255,255,0.12); }`,
  ).join('\n');
  const first = auditLivingCraft({
    html: FLAGSHIP_HTML,
    css: sixPairedLayers,
    surfaceName: 'atelier-home',
    brandId: 'starlight',
    commit: 'abc1234',
  });
  assert.equal(first.schema_version, LIVING_CRAFT_SCHEMA_VERSION);
  assert.equal(first.verdict, 'pass');
  assert.equal(first.ready_for_clef2_visual_qa, true);
  assert.ok(first.score >= RUBRIC_PASS_THRESHOLD);
  assert.equal(first.score, Object.values(first.pillars).reduce((a, b) => a + b, 0));
  assert.deepEqual(first.findings, []);
});

test('auditLivingCraft blocks @layer/@import/@container/Unicode-I/var-purple/border-none/reduced-motion/focus/slop bypasses', () => {
  const layerImportBypass = auditLivingCraft({
    html: FLAGSHIP_HTML,
    css: `@import url("tokens.css"); @layer a, b; @layer components { .g { backdrop-filter: blur(64px); background: #111; } }`,
  });
  assert.ok(layerImportBypass.findings.some((f) => f.code === 'excessive-backdrop-blur'));
  assert.ok(layerImportBypass.findings.some((f) => f.code === 'unbacked-glass-surface'));

  const varHeldBlurBypass = auditLivingCraft({
    html: FLAGSHIP_HTML,
    css: `:root { --f: blur(64px); } .g { backdrop-filter: var(--f); background: rgba(17,17,17,1); border: 1px solid transparent; }`,
  });
  assert.ok(varHeldBlurBypass.findings.some((f) => f.code === 'excessive-backdrop-blur'));
  assert.ok(varHeldBlurBypass.findings.some((f) => f.code === 'unbacked-glass-surface'));

  const negatedReducedMotion = auditLivingCraft({
    html: FLAGSHIP_HTML.replace('@media (prefers-reduced-motion: reduce), print', '@media not (prefers-reduced-motion: reduce)'),
  });
  assert.ok(negatedReducedMotion.findings.some((f) => f.code === 'missing-reduced-motion'));

  const progressBarLinear = auditLivingCraft({
    html: FLAGSHIP_HTML,
    css: '.progress-bar { transition: opacity 300ms linear; }',
  });
  assert.ok(progressBarLinear.findings.some((f) => f.code === 'linear-ui-easing'));

  const turkishI = auditLivingCraft({
    html: FLAGSHIP_HTML,
    css: `.k::after { content: "İ"; } .p { background: linear-gradient(135deg, rgba(0,0,0,0.4), #7c3aedcc); }`,
  });
  assert.ok(turkishI.findings.some((f) => f.code === 'generic-purple-gradient'));

  const purpleVariants = [
    auditLivingCraft({ html: FLAGSHIP_HTML, css: '.a { background: linear-gradient(90deg, rgba(124, 58, 237, 0.8), #fff); }' }),
    auditLivingCraft({ html: FLAGSHIP_HTML, css: '.a { background: linear-gradient(90deg, rgb(124 58 237), #fff); }' }),
    auditLivingCraft({ html: FLAGSHIP_HTML, css: '.a { background: linear-gradient(90deg, hsl(270, 80%, 60%), #fff); }' }),
    auditLivingCraft({ html: FLAGSHIP_HTML, css: ':root { --p: #8a4fff; } .a { background: linear-gradient(90deg, var(--p), #fff); }' }),
    auditLivingCraft({ html: FLAGSHIP_HTML.replace('class="hero"', 'class="hero from-indigo-500 via-purple-500"') }),
  ];
  for (const r of purpleVariants) {
    assert.ok(r.findings.some((f) => f.code === 'generic-purple-gradient'));
  }

  const dualWebkitBlur = auditLivingCraft({
    html: FLAGSHIP_HTML,
    css: '.wb { backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(64px); background: rgba(10,10,10,0.8); border: 1px solid rgba(255,255,255,0.1); }',
  });
  assert.ok(dualWebkitBlur.findings.some((f) => f.code === 'excessive-backdrop-blur'));

  const borderNoneGlass = auditLivingCraft({
    html: FLAGSHIP_HTML,
    css: '.fake-edge { backdrop-filter: blur(20px); background: #222; box-shadow: 0 4px 12px rgba(0,0,0,0.5); border: none; }',
  });
  assert.ok(borderNoneGlass.findings.some((f) => f.code === 'unbacked-glass-surface'));

  const emptyReducedMotion = auditLivingCraft({
    html: FLAGSHIP_HTML.replace('.panel-glass { transition: none; }', '.x { color: red; }'),
  });
  assert.ok(emptyReducedMotion.findings.some((f) => f.code === 'missing-reduced-motion'));

  const mediaChecks = auditLivingCraft({
    html: FLAGSHIP_HTML.replace('.cta-primary:focus-visible { outline: 2px solid #76e4f7; outline-offset: 2px; }', ''),
    css: '@media (max-width: 600px) { .btn-primary { height: 24px; transition: color 200ms linear; } a:focus-visible { outline: none; box-shadow: none; } }',
  });
  assert.ok(mediaChecks.findings.some((f) => f.code === 'undersized-touch-target'));
  assert.ok(mediaChecks.findings.some((f) => f.code === 'linear-ui-easing'));
  assert.ok(mediaChecks.findings.some((f) => f.code === 'missing-focus-visible'));

  const scopedLocalVarBlur = auditLivingCraft({
    html: FLAGSHIP_HTML,
    css: `.glass { --b: 64px; backdrop-filter: blur(var(--b)); background: rgba(0,0,0,0.5); border: 1px solid rgba(255,255,255,0.2); } .unrelated { --b: 12px; }`,
  });
  assert.ok(scopedLocalVarBlur.findings.some((f) => f.code === 'excessive-backdrop-blur'));

  const nonBindingMinHeightOk = auditLivingCraft({
    html: FLAGSHIP_HTML,
    css: `.btn-ok { min-height: 20px; height: 44px; padding: 0; border: 0; } /* linear-gradient(indigo, white) */`,
  });
  assert.equal(nonBindingMinHeightOk.verdict, 'pass');

  const notAllReduced = auditLivingCraft({
    html: FLAGSHIP_HTML.replace('@media (prefers-reduced-motion: reduce), print', '@media not all and (prefers-reduced-motion: reduce)'),
  });
  assert.ok(notAllReduced.findings.some((f) => f.code === 'missing-reduced-motion'));

  // Regression guards for Codex P2s: opaque rgb(0%,0%,50%), border-color-only, string-literal '{', and transition:none static reset
  const opaquePctGlass = auditLivingCraft({
    html: FLAGSHIP_HTML,
    css: `.g { backdrop-filter: blur(18px); background: rgb(0%, 0%, 50%); border-color: white; }`,
  });
  assert.ok(opaquePctGlass.findings.some((f) => f.code === 'unbacked-glass-surface'));

  const braceInString = auditLivingCraft({
    html: FLAGSHIP_HTML,
    css: `.code::before { content: "{"; } button { height: 20px; }`,
  });
  assert.ok(braceInString.findings.some((f) => f.code === 'undersized-touch-target'));

  const disabledResetStatic = auditLivingCraft({
    html: FLAGSHIP_HTML.replace(/transition:[^;]+;/g, 'transition: none;').replace(/@media \(prefers-reduced-motion: reduce\)[^}]+transition: none;\s*\}/i, ''),
  });
  assert.equal(disabledResetStatic.findings.some((f) => f.code === 'missing-reduced-motion'), false);

  const marginTransition = auditLivingCraft({
    html: FLAGSHIP_HTML,
    css: '.card { transition: margin-left 200ms ease, max-height 200ms ease; }',
  });
  assert.ok(marginTransition.findings.some((f) => f.code === 'layout-thrashing-motion'));

  const sevenBlurs = auditLivingCraft({
    html: FLAGSHIP_HTML,
    css: Array.from({ length: 6 }, (_, idx) => `.g${idx} { backdrop-filter: blur(12px); background: rgba(14,18,24,0.7); border: 1px solid rgba(255,255,255,0.1); }`).join('\n'),
  });
  assert.ok(sevenBlurs.findings.some((f) => f.code === 'blur-layer-overuse'));

  for (let pass = 0; pass < 2; pass += 1) {
    const res = auditLivingCraft({ html: AI_SLOP_HTML, css: '.extra { background: linear-gradient(90deg, indigo, #fff); }', surfaceName: 'slop-page' });
    assert.equal(res.verdict, 'block');
    assert.equal(res.ready_for_clef2_visual_qa, false);
    const codes = new Set(res.findings.map((f) => f.code));
    for (const expected of [
      'generic-purple-gradient',
      'generic-ai-hype-copy',
      'neon-glow-card-spam',
      'excessive-backdrop-blur',
      'unbacked-glass-surface',
      'missing-reduced-motion',
      'layout-thrashing-motion',
      'linear-ui-easing',
      'missing-html-lang',
      'missing-viewport-meta',
      'missing-focus-visible',
      'img-missing-alt',
      'undersized-touch-target',
      'h1-hierarchy-violation',
      'missing-main-landmark',
      'uncompressed-hero-copy',
    ]) {
      assert.ok(codes.has(expected), `Pass ${pass}: Missing finding code ${expected}`);
    }
  }
});

test('living-craft-audit CLI returns exit 0 on flagship fixture, exit 1 on slop, and handles spaced script path', () => {
  const dir = mkdtempSync(join(tmpdir(), 'living craft '));
  try {
    const copiedScript = join(dir, 'living-craft-audit.mjs');
    const goodPath = join(dir, 'good.html');
    const badPath = join(dir, 'bad.html');
    copyFileSync(join(process.cwd(), 'scripts', 'living-craft-audit.mjs'), copiedScript);
    writeFileSync(goodPath, FLAGSHIP_HTML, 'utf8');
    writeFileSync(badPath, AI_SLOP_HTML, 'utf8');

    const goodOut = execFileSync(process.execPath, [copiedScript, '--html', goodPath, '--brand', 'starlight'], {
      cwd: dir,
      encoding: 'utf8',
    });
    assert.equal(JSON.parse(goodOut).verdict, 'pass');

    let badStatus = 0;
    try {
      execFileSync(process.execPath, [copiedScript, '--html', badPath], {
        cwd: dir,
        encoding: 'utf8',
      });
    } catch (err) {
      badStatus = err.status;
    }
    assert.equal(badStatus, 1);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
