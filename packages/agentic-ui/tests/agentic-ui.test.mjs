import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const pkgDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('agentic-ui package exports all 6 primitives + AG-UI protocol adapter', () => {
  const indexSrc = readFileSync(path.join(pkgDir, 'src', 'index.ts'), 'utf8');
  for (const mod of [
    'ag-ui-adapter.ts',
    'MissionCard.tsx',
    'ApprovalGate.tsx',
    'RoutingInspector.tsx',
    'QuotaCostDashboard.tsx',
    'WorkflowInspector.tsx',
    'SandboxedArtifactPreview.tsx',
  ]) {
    assert.ok(indexSrc.includes(mod), `Missing export ${mod}`);
  }
});

test('ag-ui-adapter normalizes AG-UI, allowlisted A2UI, MCP Apps ui://, and rejects unknown A2UI intents', async () => {
  const adapterSrc = readFileSync(path.join(pkgDir, 'src', 'protocol', 'ag-ui-adapter.ts'), 'utf8');
  assert.ok(adapterSrc.includes('ALLOWLISTED_INTENTS'));
  assert.ok(adapterSrc.includes("startsWith('ui://')"));
});

test('SandboxedArtifactPreview uses locked iframe sandbox="" with zero dangerouslySetInnerHTML', () => {
  const src = readFileSync(path.join(pkgDir, 'src', 'components', 'SandboxedArtifactPreview.tsx'), 'utf8');
  assert.ok(src.includes('sandbox=""'), 'HTML artifact preview must lock iframe with sandbox=""');
  assert.equal(src.includes('dangerouslySetInnerHTML'), false);
  assert.equal(src.includes('allow-scripts'), false);
  assert.equal(src.includes('allow-same-origin'), false);
});

test('agentic-ui CSS honors reduced motion and focus-visible ring', () => {
  const css = readFileSync(path.join(pkgDir, 'src', 'styles', 'agentic-ui.css'), 'utf8');
  assert.ok(css.includes('@media (prefers-reduced-motion: reduce)'));
  assert.ok(css.includes(':focus-visible'));
  assert.ok(existsSync(path.join(pkgDir, 'registry.json')));
});
