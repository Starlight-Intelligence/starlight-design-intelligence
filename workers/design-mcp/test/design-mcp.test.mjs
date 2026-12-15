import test from 'node:test';
import assert from 'node:assert/strict';
import { sha256Hex, TIERS } from '../src/auth.mjs';
import worker, { RateLimiter } from '../src/index.mjs';
import { consume, normalizeClientIp, resetMemoryLimiter } from '../src/limiter.mjs';
import { auditSurfaceTaste } from '../src/taste-auditor.mjs';

function makeRequest(path, method = 'GET', body = null, headers = {}) {
  const init = {
    method,
    headers: { 'Content-Type': 'application/json', ...headers }
  };
  if (body !== null) {
    init.body = typeof body === 'string' ? body : JSON.stringify(body);
  }
  return new Request(`https://atelier-mcp.starlight.local${path}`, init);
}

function createKeyedDoEnv(extra = {}) {
  const stores = new Map();
  let alarmCount = 0;
  let deleteAllCount = 0;
  let storedAlarm = null;
  const instances = new Map();
  return {
    env: {
      RATE_LIMITER: {
        idFromName: (name) => name,
        get: (id) => {
          let instance = instances.get(id);
          if (!instance) {
            const store = new Map();
            stores.set(id, store);
            instance = new RateLimiter({
              storage: {
                get: async (k) => store.get(k),
                put: async (k, v) => { store.set(k, v); },
                getAlarm: async () => storedAlarm,
                setAlarm: async (ts) => { storedAlarm = ts; alarmCount += 1; },
                deleteAll: async () => { store.clear(); storedAlarm = null; deleteAllCount += 1; }
              }
            });
            instances.set(id, instance);
          }
          return {
            fetch: (url, init) => instance.fetch(new Request(url, init))
          };
        }
      },
      ...extra
    },
    getStats: () => ({ instanceCount: instances.size, alarmCount, deleteAllCount, stores, instances })
  };
}

const DEV_ENV = { ATELIER_DEV_ALLOW_IN_MEMORY_LIMITER: '1' };

test('GET /health, /.well-known/mcp.json, CORS headers and transport methods obey protocol', async () => {
  const healthRes = await worker.fetch(makeRequest('/health'), { COMMERCE_MODE: 'sandbox', ...DEV_ENV });
  assert.equal(healthRes.status, 200);
  const health = await healthRes.json();
  assert.equal(health.ok, true);
  assert.equal(health.limiterMode, 'memory-dev');
  assert.match(healthRes.headers.get('X-Starlight-Catalog'), /^starlight-atelier-mcp\//);

  const wellKnownRes = await worker.fetch(makeRequest('/.well-known/mcp.json'), DEV_ENV);
  assert.equal(wellKnownRes.status, 200);
  const discovery = await wellKnownRes.json();
  assert.equal(discovery.authentication.tiers.pro.dailyQuota, 2000);
  assert.equal(discovery.authentication.tiers.studio.dailyQuota, 20000);

  // Preflight allows Mcp-Protocol-Version and exposes Retry-After / X-RateLimit-*
  const optRes = await worker.fetch(
    makeRequest('/mcp', 'OPTIONS', null, { Origin: 'https://starlightintelligence.ai' }),
    DEV_ENV
  );
  assert.equal(optRes.status, 204);
  assert.match(optRes.headers.get('Access-Control-Allow-Headers'), /Mcp-Protocol-Version/);
  assert.match(optRes.headers.get('Access-Control-Expose-Headers'), /X-RateLimit-Remaining/);

  // Disallowed external origins (including untrusted third-party *.workers.dev) fail closed 403
  for (const badOrigin of ['https://evil.example', 'https://evil.workers.dev']) {
    const evilOrigin = await worker.fetch(
      makeRequest('/mcp', 'POST', { jsonrpc: '2.0', id: 1, method: 'ping' }, { Origin: badOrigin }),
      DEV_ENV
    );
    assert.equal(evilOrigin.status, 403);
  }
  // Exact same-origin Worker host allowed
  const sameOrigin = await worker.fetch(
    makeRequest('/mcp', 'POST', { jsonrpc: '2.0', id: 1, method: 'ping' }, { Origin: 'https://atelier-mcp.starlight.local' }),
    DEV_ENV
  );
  assert.equal(sameOrigin.status, 200);

  // Wrong Content-Type rejected 415; GET/DELETE on /mcp rejected 405
  const plainRes = await worker.fetch(
    new Request('https://atelier-mcp.starlight.local/mcp', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: '{}' }),
    DEV_ENV
  );
  assert.equal(plainRes.status, 415);

  const getMcp = await worker.fetch(makeRequest('/mcp', 'GET'), DEV_ENV);
  assert.equal(getMcp.status, 405);
  const delMcp = await worker.fetch(makeRequest('/mcp', 'DELETE'), DEV_ENV);
  assert.equal(delMcp.status, 405);
});

test('POST /mcp handles ping, notifications -> 202, and rejects prototype keys cleanly', async () => {
  resetMemoryLimiter();
  const pingRes = await worker.fetch(makeRequest('/mcp', 'POST', { jsonrpc: '2.0', id: 1, method: 'ping' }), DEV_ENV);
  assert.equal(pingRes.status, 200);
  assert.deepEqual((await pingRes.json()).result, {});

  // Generic notification (no id field) returns bare 202; notifications/* WITH id gets JSON-RPC reply
  const notifRes = await worker.fetch(
    makeRequest('/mcp', 'POST', { jsonrpc: '2.0', method: 'notifications/cancelled', params: { requestId: 9 } }),
    DEV_ENV
  );
  assert.equal(notifRes.status, 202);

  const notifWithId = await worker.fetch(
    makeRequest('/mcp', 'POST', { jsonrpc: '2.0', id: 99, method: 'notifications/initialized' }),
    DEV_ENV
  );
  assert.equal(notifWithId.status, 200);
  assert.equal((await notifWithId.json()).error.code, -32601);

  // Wrong non-string field types on audit_surface_taste return -32602 (never -32603)
  const badFieldType = await worker.fetch(
    makeRequest('/mcp', 'POST', { jsonrpc: '2.0', id: 98, method: 'tools/call', params: { name: 'audit_surface_taste', arguments: { html: 5, css: null, copy: 'hello' } } }),
    DEV_ENV
  );
  assert.equal((await badFieldType.json()).error.code, -32602);

  // Unknown tool uses -32602; prototype keys (__proto__, constructor) rejected with -32602
  const unknownTool = await worker.fetch(
    makeRequest('/mcp', 'POST', { jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'bogus', arguments: {} } }),
    DEV_ENV
  );
  assert.equal((await unknownTool.json()).error.code, -32602);

  for (const proto of ['constructor', 'toString']) {
    const protoRecipe = await worker.fetch(
      makeRequest('/mcp', 'POST', { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'get_component_recipe', arguments: { id: proto } } }),
      DEV_ENV
    );
    assert.equal((await protoRecipe.json()).error.code, -32602);

    const protoDomain = await worker.fetch(
      makeRequest('/mcp', 'POST', { jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'recommend_domain_direction', arguments: { domain: proto } } }),
      DEV_ENV
    );
    assert.equal((await protoDomain.json()).error.code, -32602);
  }
});

test('Streaming chunked POST > 64 KiB aborts at 413 without buffering full payload or spending quota', async () => {
  const { env, getStats } = createKeyedDoEnv();
  // Create a ReadableStream without Content-Length exceeding MAX_BODY_BYTES (65,536 bytes)
  const chunk = new Uint8Array(25_000).fill(97); // 'a'
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(chunk);
      controller.enqueue(chunk);
      controller.enqueue(chunk); // 75,000 bytes
      controller.close();
    }
  });
  const req = new Request('https://atelier-mcp.starlight.local/mcp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: stream,
    duplex: 'half'
  });
  const res = await worker.fetch(req, env);
  assert.equal(res.status, 413);
  assert.equal(getStats().instanceCount, 0); // No DO quota spent
});

test('Bearer auth supports pro and studio tiers, rejects short/unknown/prototype keys 401, and limits failed attempts', async () => {
  const proToken = 'stla_pro_secret_token_0123456789';
  const studioToken = 'stla_studio_secret_token_abcdefghij';
  const publicBypassToken = 'stla_public_attempt_0123456789';
  const { env } = createKeyedDoEnv({
    ATELIER_API_KEYS: JSON.stringify({
      [await sha256Hex(proToken)]: { id: 'pro-1', tier: 'pro' },
      [await sha256Hex(studioToken)]: { id: 'studio-9', tier: 'studio' },
      [await sha256Hex(publicBypassToken)]: { id: 'bad-proto', tier: 'toString' }
    })
  });

  const proRes = await worker.fetch(
    makeRequest('/mcp', 'POST', { jsonrpc: '2.0', id: 1, method: 'tools/list' }, { Authorization: `Bearer ${proToken}` }),
    env
  );
  assert.equal(proRes.status, 200);
  assert.equal(proRes.headers.get('X-RateLimit-Tier'), 'pro');

  const studioRes = await worker.fetch(
    makeRequest('/mcp', 'POST', { jsonrpc: '2.0', id: 2, method: 'tools/list' }, { Authorization: `Bearer ${studioToken}` }),
    env
  );
  assert.equal(studioRes.status, 200);
  assert.equal(studioRes.headers.get('X-RateLimit-Tier'), 'studio');
  assert.equal(studioRes.headers.get('X-RateLimit-Limit'), String(TIERS.studio.dailyQuota));

  // Short token (< 16 chars) rejected 401
  const shortRes = await worker.fetch(
    makeRequest('/mcp', 'POST', { jsonrpc: '2.0', id: 3, method: 'tools/list' }, { Authorization: 'Bearer too-short' }),
    env
  );
  assert.equal(shortRes.status, 401);

  // Prototype tier string (`toString`) rejected 401
  const protoTierRes = await worker.fetch(
    makeRequest('/mcp', 'POST', { jsonrpc: '2.0', id: 4, method: 'tools/list' }, { Authorization: `Bearer ${publicBypassToken}` }),
    env
  );
  assert.equal(protoTierRes.status, 401);

  // Brute-forcing unknown Bearer tokens hits 429 on failed-auth limiter after burst (capacity 15)
  for (let i = 0; i < 15; i++) {
    const r = await worker.fetch(
      makeRequest('/mcp', 'POST', { jsonrpc: '2.0', id: i, method: 'tools/list' }, { Authorization: 'Bearer wrong_secret_token_9999999999', 'cf-connecting-ip': '198.51.100.2' }),
      env
    );
    assert.equal(r.status, 401);
  }
  const throttled401 = await worker.fetch(
    makeRequest('/mcp', 'POST', { jsonrpc: '2.0', id: 99, method: 'tools/list' }, { Authorization: 'Bearer wrong_secret_token_9999999999', 'cf-connecting-ip': '198.51.100.2' }),
    env
  );
  assert.equal(throttled401.status, 429);
});

test('Missing RATE_LIMITER binding fails closed 503 unless explicitly dev-enabled; IPv6 /64 share bucket and DO alarm cleans up', async () => {
  // Missing RATE_LIMITER fails closed 503
  const noLimiterRes = await worker.fetch(makeRequest('/mcp', 'POST', { jsonrpc: '2.0', id: 1, method: 'tools/list' }), {});
  assert.equal(noLimiterRes.status, 503);

  // Two distinct hosts inside the same IPv6 /64 map to one bucket key
  assert.equal(normalizeClientIp('2001:db8:85a3:1::1'), normalizeClientIp('2001:db8:85a3:1:ffff::99'));
  assert.equal(normalizeClientIp('2001:db8:85a3:1::1'), 'v6:2001:0db8:85a3:0001::/64');

  const { env, getStats } = createKeyedDoEnv();
  // Exhaust public burst (capacity 15) across two IPs inside the same /64 -> hits 429 on 16th call, alarm written only once
  for (let i = 0; i < 15; i++) {
    const ip = i % 2 === 0 ? '2001:db8:85a3:42::1' : '2001:db8:85a3:42:dead:beef::5';
    const r = await worker.fetch(
      makeRequest('/mcp', 'POST', { jsonrpc: '2.0', id: i, method: 'tools/list' }, { 'cf-connecting-ip': ip }),
      env
    );
    assert.equal(r.status, 200);
  }
  const rateBlocked = await worker.fetch(
    makeRequest('/mcp', 'POST', { jsonrpc: '2.0', id: 16, method: 'tools/list' }, { 'cf-connecting-ip': '2001:db8:85a3:42::99' }),
    env
  );
  assert.equal(rateBlocked.status, 429);
  assert.equal(getStats().instanceCount, 1);
  assert.equal(getStats().alarmCount, 1);

  // Trigger DO alarm -> storage deleted
  const firstDo = [...getStats().instances.values()][0];
  await firstDo.alarm();
  assert.equal(getStats().deleteAllCount, 1);

  // Worker-level daily-quota 429 HTTP check via seeded DO bucket at dailyQuota
  const { env: quotaEnv, getStats: quotaStats } = createKeyedDoEnv();
  const qKey = `public:${normalizeClientIp('192.0.2.88')}`;
  const today = Math.floor(Date.now() / 86_400_000);
  // Ensure DO storage map exists then set count to TIERS.public.dailyQuota with plenty of burst tokens
  quotaEnv.RATE_LIMITER.get(quotaEnv.RATE_LIMITER.idFromName(qKey));
  quotaStats().stores.get(qKey).set('bucket', { tokens: 100, at: Date.now(), day: today, count: TIERS.public.dailyQuota });
  const dailyHttp = await worker.fetch(
    makeRequest('/mcp', 'POST', { jsonrpc: '2.0', id: 55, method: 'tools/list' }, { 'cf-connecting-ip': '192.0.2.88' }),
    quotaEnv
  );
  assert.equal(dailyHttp.status, 429);
  assert.equal(dailyHttp.headers.get('X-RateLimit-Remaining'), '0');
  assert.ok(Number(dailyHttp.headers.get('Retry-After')) >= 1);
  const dailyBody = await dailyHttp.json();
  assert.match(dailyBody.error.message, /Daily quota \(200\)/);
});

test('audit_surface_taste permits ★ ✓ ✦ glyphs, catches ✨ ✅ ❌ ⚡ 🚀 ⭐ ❤ slop emoji, and handles fragments', () => {
  const componentPass = auditSurfaceTaste({
    html: '<button class="glass">★ Verified Recipe ✓</button><img src="a.jpg" alt="icon">',
    css: '@supports (backdrop-filter:blur(1px)){.glass{backdrop-filter:blur(20px)}} @media(prefers-reduced-motion:reduce){*{transition:none}}',
    copy: 'This module cannot access billing endpoints directly, but it enforces strict quota.'
  });
  assert.equal(componentPass.passed, true);
  assert.equal(componentPass.findings.length, 0);

  for (const ch of ['✨', '✅', '❌', '⚡', '🚀', '⭐', '❤']) {
    const slop = auditSurfaceTaste({ copy: `${ch} Ship faster` });
    assert.ok(slop.findings.some((f) => f.includes('Unicode pictographic')), `Expected emoji flag for ${ch}`);
  }

  const contrastFail = auditSurfaceTaste({
    html: '<h1>🚀 Launch Now</h1>',
    css: '',
    copy: 'It is not a database, it is a paradigm shift.'
  });
  assert.equal(contrastFail.passed, false);
  assert.ok(contrastFail.findings.some((f) => f.includes('contrast formula')));
});
