import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/index.mjs';
import { auditSurfaceTaste } from '../src/taste-auditor.mjs';

function makeRequest(path, method = 'GET', body = null) {
  const init = { method, headers: { 'Content-Type': 'application/json' } };
  if (body !== null) {
    init.body = JSON.stringify(body);
  }
  return new Request(`https://atelier-mcp.starlight.local${path}`, init);
}

test('GET /health and /.well-known/mcp.json expose live capabilities and Art. 50 provenance', async () => {
  const healthRes = await worker.fetch(makeRequest('/health'), { COMMERCE_MODE: 'sandbox' });
  assert.equal(healthRes.status, 200);
  const health = await healthRes.json();
  assert.equal(health.ok, true);
  assert.equal(health.protocol, '2026-07-28');
  assert.equal(health.tools, 5);
  assert.match(healthRes.headers.get('X-Starlight-Provenance'), /ai-act-art50=disclosed/);

  const wellKnownRes = await worker.fetch(makeRequest('/.well-known/mcp.json'), {});
  assert.equal(wellKnownRes.status, 200);
  const discovery = await wellKnownRes.json();
  assert.equal(discovery.capabilities.tools.length, 5);
  assert.equal(discovery.endpoint, 'https://atelier-mcp.starlight.local/mcp');
});

test('POST /mcp initialize and tools/list follow JSON-RPC 2.0', async () => {
  const initRes = await worker.fetch(
    makeRequest('/mcp', 'POST', { jsonrpc: '2.0', id: 1, method: 'initialize', params: {} })
  );
  const initData = await initRes.json();
  assert.equal(initData.result.protocolVersion, '2026-07-28');

  const listRes = await worker.fetch(
    makeRequest('/mcp', 'POST', { jsonrpc: '2.0', id: 2, method: 'tools/list' })
  );
  const listData = await listRes.json();
  assert.equal(listData.result.tools.length, 5);
  assert.ok(listData.result.tools.some((t) => t.name === 'audit_surface_taste'));
});

test('POST /mcp tools/call works across all 5 tools and rejects invalid params', async () => {
  const matRes = await worker.fetch(
    makeRequest('/mcp', 'POST', {
      jsonrpc: '2.0',
      id: 3,
      method: 'tools/call',
      params: { name: 'list_material_systems', arguments: { family: 'orbital' } }
    })
  );
  const matJson = await matRes.json();
  assert.equal(matJson.result.structuredContent.count, 1);
  assert.equal(matJson.result.structuredContent.systems[0].id, 'orbital-glass');

  const recipeRes = await worker.fetch(
    makeRequest('/mcp', 'POST', {
      jsonrpc: '2.0',
      id: 4,
      method: 'tools/call',
      params: { name: 'get_component_recipe', arguments: { id: 'liquid-meniscus-panel' } }
    })
  );
  const recipeJson = await recipeRes.json();
  assert.match(recipeJson.result.structuredContent.css, /backdrop-filter/);

  const domainRes = await worker.fetch(
    makeRequest('/mcp', 'POST', {
      jsonrpc: '2.0',
      id: 5,
      method: 'tools/call',
      params: { name: 'recommend_domain_direction', arguments: { domain: 'starlight.you' } }
    })
  );
  const domainJson = await domainRes.json();
  assert.equal(domainJson.result.structuredContent.recommendedMaterial.id, 'botanical-glasshouse');

  const offerRes = await worker.fetch(
    makeRequest('/mcp', 'POST', {
      jsonrpc: '2.0',
      id: 6,
      method: 'tools/call',
      params: { name: 'get_license_and_offer', arguments: {} }
    })
  );
  const offerJson = await offerRes.json();
  assert.equal(offerJson.result.structuredContent.commerceMode, 'sandbox');
  assert.equal(offerJson.result.structuredContent.tiers.length, 4);

  const badRes = await worker.fetch(
    makeRequest('/mcp', 'POST', {
      jsonrpc: '2.0',
      id: 7,
      method: 'tools/call',
      params: { name: 'get_component_recipe', arguments: { id: 'non-existent' } }
    })
  );
  const badJson = await badRes.json();
  assert.equal(badJson.error.code, -32602);
});

test('audit_surface_taste catches emoji + AI slop and passes optical Atelier specimen', () => {
  const sloppy = auditSurfaceTaste({
    html: '<div>🚀 Unlock the power of seamless synergy</div><img src="hero.png">',
    css: '.card { backdrop-filter: blur(12px); }',
    copy: "It's not just software, it's a paradigm shift to streamline your workflow."
  });
  assert.equal(sloppy.passed, false);
  assert.ok(sloppy.score < 70);
  assert.ok(sloppy.findings.length >= 4);

  const crafted = auditSurfaceTaste({
    html: '<h1>Starlight Observatory</h1><img src="assets/hero.jpg" alt="Sunlit observatory">' ,
    css: '.hero-title { font-size: clamp(2rem, 4vw, 4.5rem); } @supports (backdrop-filter: blur(1px)) { .glass { backdrop-filter: blur(20px); } } @media (prefers-reduced-motion: reduce) { * { transition: none; } }',
    copy: 'Build and deploy verified multi-model workflows across Cloudflare Workers and Supabase.'
  });
  assert.equal(crafted.passed, true);
  assert.ok(crafted.score >= 85);
});

test('POST /mcp resources/list and resources/read serve catalog, pricing, and refero locks', async () => {
  const listRes = await worker.fetch(
    makeRequest('/mcp', 'POST', { jsonrpc: '2.0', id: 8, method: 'resources/list' })
  );
  const listJson = await listRes.json();
  assert.equal(listJson.result.resources.length, 3);

  const readRes = await worker.fetch(
    makeRequest('/mcp', 'POST', {
      jsonrpc: '2.0',
      id: 9,
      method: 'resources/read',
      params: { uri: 'atelier://refero/locks' }
    })
  );
  const readJson = await readRes.json();
  const locks = JSON.parse(readJson.result.contents[0].text);
  assert.equal(locks.length, 5);
  assert.equal(locks[0].name, 'Apple — hardware as theater');
});
