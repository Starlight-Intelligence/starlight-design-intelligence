import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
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
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <style>
    :root {
      --surface-obsidian: #080a0d;
      --glass-obsidian: rgba(14, 18, 24, 0.72);
      --hairline-mineral: rgba(244, 241, 234, 0.14);
    }
    .panel-glass {
      background: var(--glass-obsidian);
      backdrop-filter: blur(18px) saturate(145%);
      border: 1px solid var(--hairline-mineral);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08);
      transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    .cta-primary {
      min-height: 44px;
      padding: 0 20px;
    }
    .cta-primary:focus-visible {
      outline: 2px solid #76e4f7;
      outline-offset: 2px;
    }
    @media (prefers-reduced-motion: reduce) {
      .panel-glass { transition: none; }
    }
  </style>
</head>
<body>
  <main>
    <header class="hero">
      <svg width="0" height="0" aria-hidden="true"><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.8" /></filter></svg>
      <h1>Build Systems That Outlast Hype</h1>
      <p>Calm, verifiable software craft engineered for sovereign creators.</p>
      <a class="cta-primary" href="#start">Open Workbench</a>
      <img src="/assets/atelier.webp" alt="Quiet architectural workspace under soft daylight" />
    </header>
  </main>
</body>
</html>`;

const AI_SLOP_HTML = `<!doctype html>
<html>
<head>
  <style>
    .hero { background: linear-gradient(135deg, #7c3aed, #6366f1); }
    .glass { backdrop-filter: blur(64px); background: #111111; }
    .card { transition: left 300ms linear; height: 28px; }
    .btn { height: 28px; }
    .glow1 { box-shadow: 0 0 32px rgba(124,58,237,0.6); }
    .glow2 { box-shadow: 0 0 36px rgba(99,102,241,0.6); }
    .glow3 { box-shadow: 0 0 40px rgba(168,85,247,0.6); }
    .glow4 { box-shadow: 0 0 44px rgba(139,92,246,0.6); }
  </style>
</head>
<body>
  <div class="hero">
    <h1>First</h1>
    <h1>Second</h1>
    <p>Unlock the power to revolutionize your workflow with AI across an endless block of marketing filler text that keeps going far beyond a disciplined editorial measure so visitors skim instead of experiencing calm visual hierarchy and purposeful product craft in the viewport.</p>
    <button class="btn">Try Now</button>
    <img src="/bad.png" />
  </div>
</body>
</html>`;

test('auditLivingCraft passes flagship living-material liquid-glass HTML at >= 28/30', () => {
  const res = auditLivingCraft({
    html: FLAGSHIP_HTML,
    surfaceName: 'atelier-home',
    brandId: 'starlight',
    commit: 'abc1234',
  });
  assert.equal(res.schema_version, LIVING_CRAFT_SCHEMA_VERSION);
  assert.equal(res.verdict, 'pass');
  assert.equal(res.ready_for_clef2_visual_qa, true);
  assert.ok(res.score >= RUBRIC_PASS_THRESHOLD, `Expected >= ${RUBRIC_PASS_THRESHOLD}, got ${res.score}`);
  assert.deepEqual(res.findings, []);
});

test('auditLivingCraft blocks generic AI-slop templates with deterministic finding codes', () => {
  const res = auditLivingCraft({ html: AI_SLOP_HTML, surfaceName: 'slop-page' });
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
    'h1-hierarchy-violation',
    'missing-main-landmark',
    'uncompressed-hero-copy',
  ]) {
    assert.ok(codes.has(expected), `Missing finding code: ${expected}`);
  }
});

test('living-craft-audit CLI returns exit 0 on flagship fixture and exit 1 on slop fixture', () => {
  const dir = mkdtempSync(join(tmpdir(), 'living-craft-'));
  try {
    const goodPath = join(dir, 'good.html');
    const badPath = join(dir, 'bad.html');
    writeFileSync(goodPath, FLAGSHIP_HTML, 'utf8');
    writeFileSync(badPath, AI_SLOP_HTML, 'utf8');

    const goodOut = execFileSync(process.execPath, ['scripts/living-craft-audit.mjs', '--html', goodPath, '--brand', 'starlight'], {
      cwd: process.cwd(),
      encoding: 'utf8',
    });
    assert.equal(JSON.parse(goodOut).verdict, 'pass');

    let badStatus = 0;
    try {
      execFileSync(process.execPath, ['scripts/living-craft-audit.mjs', '--html', badPath], {
        cwd: process.cwd(),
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
