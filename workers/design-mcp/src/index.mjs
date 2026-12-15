/**
 * Starlight Atelier Design Intelligence MCP Server
 * Implements MCP Streamable HTTP JSON-RPC 2.0 for Cloudflare Workers,
 * with streaming byte-capped POST parsing, Origin & Content-Type checks,
 * SHA-256 Bearer auth, and Durable Object burst + daily quota enforcement.
 */

import { authenticate, TIERS } from './auth.mjs';
import { ATELIER_ECOSYSTEM } from './catalog.mjs';
import { limit, normalizeClientIp, RateLimiter } from './limiter.mjs';
import { auditSurfaceTaste } from './taste-auditor.mjs';

export { RateLimiter };

const MAX_BODY_BYTES = 65_536;
const MAX_AUDIT_FIELD_BYTES = 32_768;

const ALLOWED_ORIGINS = new Set([
  'https://starlightintelligence.ai',
  'https://platform.starlightintelligence.ai',
  'https://atelier.starlightintelligence.ai',
  'https://starlight.you',
  'https://starlightintelligence.academy',
  'https://starlight.technology'
]);

const TOOLS = [
  {
    name: 'list_material_systems',
    description:
      'List all Starlight Atelier living material systems, color/blur tokens, reduced-motion fallbacks, and real PBR master asset paths.',
    inputSchema: {
      type: 'object',
      properties: {
        family: { type: 'string', description: 'Optional filter by material id or family keyword' }
      }
    }
  },
  {
    name: 'get_component_recipe',
    description: 'Retrieve copy-ready WCAG-AA CSS + JSX recipe for an Atelier or AG-UI interface component.',
    inputSchema: {
      type: 'object',
      required: ['id'],
      properties: {
        id: {
          type: 'string',
          enum: Object.keys(ATELIER_ECOSYSTEM.componentRecipes),
          description: 'Component recipe identifier'
        }
      }
    }
  },
  {
    name: 'audit_surface_taste',
    description:
      'Run deterministic anti-slop, contrast fallback, accessibility, emoji-ban, and secret hygiene inspection on HTML/CSS/copy.',
    inputSchema: {
      type: 'object',
      properties: {
        html: { type: 'string', maxLength: MAX_AUDIT_FIELD_BYTES },
        css: { type: 'string', maxLength: MAX_AUDIT_FIELD_BYTES },
        copy: { type: 'string', maxLength: MAX_AUDIT_FIELD_BYTES },
        mode: { type: 'string', enum: ['auto', 'page', 'component'] }
      }
    }
  },
  {
    name: 'recommend_domain_direction',
    description:
      'Return ICP, conversion wedge, material polarity, sitemap routes, and Cloudflare+Supabase bindings for a Starlight domain.',
    inputSchema: {
      type: 'object',
      required: ['domain'],
      properties: {
        domain: {
          type: 'string',
          enum: Object.keys(ATELIER_ECOSYSTEM.domainBlueprints)
        }
      }
    }
  },
  {
    name: 'get_license_and_offer',
    description:
      'Return the Starlight Atelier commercial pricing ladder, license rights, and MoR settlement status (sandbox/live truth).',
    inputSchema: {
      type: 'object',
      properties: {
        tierId: { type: 'string', description: 'Optional specific tier id filter' }
      }
    }
  }
];

const RESOURCES = [
  { uri: 'atelier://materials/catalog', name: 'Starlight Atelier Material Systems Catalog', mimeType: 'application/json' },
  { uri: 'atelier://ecosystem/pricing', name: 'Starlight Atelier Licensing & Offer Matrix', mimeType: 'application/json' },
  { uri: 'atelier://refero/locks', name: 'Verified Refero Grounded Design Locks', mimeType: 'application/json' }
];

function isAllowedOrigin(origin, requestUrl) {
  if (!origin) return true;
  if (ALLOWED_ORIGINS.has(origin)) return true;
  try {
    const u = new URL(origin);
    if (u.protocol === 'http:' && (u.hostname === 'localhost' || u.hostname === '127.0.0.1')) return true;
    if (u.protocol === 'https:' && (u.hostname.endsWith('.starlightintelligence.ai') || u.hostname === requestUrl.hostname)) {
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

function corsHeadersFor(request, requestUrl) {
  const origin = request.headers.get('origin');
  const allowOrigin = origin && isAllowedOrigin(origin, requestUrl) ? origin : 'https://starlightintelligence.ai';
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, Mcp-Session-Id, Mcp-Protocol-Version',
    'Access-Control-Expose-Headers': 'Retry-After, X-RateLimit-Tier, X-RateLimit-Limit, X-RateLimit-Remaining, Mcp-Session-Id',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin'
  };
}

function jsonResponse(request, payload, status = 200, env = {}, extraHeaders = {}) {
  return new Response(JSON.stringify(payload, null, 2), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Starlight-Catalog': `starlight-atelier-mcp/${env.CATALOG_VERSION || ATELIER_ECOSYSTEM.brand.catalogVersion}`,
      ...corsHeadersFor(request, new URL(request.url)),
      ...extraHeaders
    }
  });
}

function rpcResult(request, id, result, env, extraHeaders = {}) {
  return jsonResponse(request, { jsonrpc: '2.0', id: id ?? null, result }, 200, env, extraHeaders);
}

function rpcError(request, id, code, message, env, status = 200, extraHeaders = {}) {
  return jsonResponse(request, { jsonrpc: '2.0', id: id ?? null, error: { code, message } }, status, env, extraHeaders);
}

class PayloadTooLargeError extends Error {}

async function readBoundedText(request, maxBytes) {
  const declared = request.headers.get('content-length');
  if (declared !== null) {
    const parsed = Number(declared);
    if (!Number.isFinite(parsed) || parsed < 0 || parsed > maxBytes) {
      await request.body?.cancel().catch(() => undefined);
      throw new PayloadTooLargeError();
    }
  }
  if (!request.body) return '';
  const reader = request.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel().catch(() => undefined);
        throw new PayloadTooLargeError();
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(merged);
}

function rateLimitHeaders(auth, decision, settings) {
  const remaining = Math.max(0, settings.dailyQuota - (decision.state?.count ?? 0));
  return {
    'X-RateLimit-Tier': auth.tier,
    'X-RateLimit-Limit': String(settings.dailyQuota),
    'X-RateLimit-Remaining': String(remaining),
    ...(decision.retryAfterSeconds ? { 'Retry-After': String(decision.retryAfterSeconds) } : {})
  };
}

function callerKeyFor(request, auth) {
  if (auth.tier !== 'public') return `${auth.tier}:${auth.id}`;
  const rawIp = request.headers.get('cf-connecting-ip') || request.headers.get('x-forwarded-for')?.split(',')[0] || '';
  return `public:${normalizeClientIp(rawIp)}`;
}

function executeTool(name, args = {}) {
  switch (name) {
    case 'list_material_systems': {
      const q = typeof args.family === 'string' ? args.family.trim().slice(0, 64).toLowerCase() : '';
      const systems = q
        ? ATELIER_ECOSYSTEM.materialSystems.filter(
            (m) => m.id.toLowerCase().includes(q) || m.family.toLowerCase().includes(q) || m.name.toLowerCase().includes(q)
          )
        : ATELIER_ECOSYSTEM.materialSystems;
      return { brand: ATELIER_ECOSYSTEM.brand.name, count: systems.length, systems };
    }

    case 'get_component_recipe': {
      if (!args || typeof args.id !== 'string' || !Object.hasOwn(ATELIER_ECOSYSTEM.componentRecipes, args.id)) {
        throw {
          code: -32602,
          message: `Unknown component recipe "${args?.id ?? ''}". Available: ${Object.keys(ATELIER_ECOSYSTEM.componentRecipes).join(', ')}`
        };
      }
      return { id: args.id, ...ATELIER_ECOSYSTEM.componentRecipes[args.id] };
    }

    case 'audit_surface_taste': {
      if (!args || (typeof args.html !== 'string' && typeof args.css !== 'string' && typeof args.copy !== 'string')) {
        throw { code: -32602, message: 'Provide at least one string field among html, css, or copy.' };
      }
      for (const field of ['html', 'css', 'copy']) {
        if (Object.hasOwn(args, field) && args[field] !== undefined && typeof args[field] !== 'string') {
          throw { code: -32602, message: `Field "${field}" must be a string when provided.` };
        }
        if (typeof args[field] === 'string' && args[field].length > MAX_AUDIT_FIELD_BYTES) {
          throw { code: -32602, message: `Field "${field}" exceeds ${MAX_AUDIT_FIELD_BYTES} characters.` };
        }
      }
      const mode = typeof args.mode === 'string' && ['auto', 'page', 'component'].includes(args.mode) ? args.mode : 'auto';
      return auditSurfaceTaste({
        html: typeof args.html === 'string' ? args.html : '',
        css: typeof args.css === 'string' ? args.css : '',
        copy: typeof args.copy === 'string' ? args.copy : '',
        mode
      });
    }

    case 'recommend_domain_direction': {
      if (!args || typeof args.domain !== 'string' || !Object.hasOwn(ATELIER_ECOSYSTEM.domainBlueprints, args.domain)) {
        throw {
          code: -32602,
          message: `Unknown domain "${args?.domain ?? ''}". Expected one of: ${Object.keys(ATELIER_ECOSYSTEM.domainBlueprints).join(', ')}`
        };
      }
      const blueprint = ATELIER_ECOSYSTEM.domainBlueprints[args.domain];
      const material = ATELIER_ECOSYSTEM.materialSystems.find((m) => m.id === blueprint.primaryMaterial);
      return {
        domain: args.domain,
        blueprint,
        recommendedMaterial: material,
        referoLocks: ATELIER_ECOSYSTEM.referoLocks.slice(0, 3)
      };
    }

    case 'get_license_and_offer': {
      const tiers =
        args && typeof args.tierId === 'string' && args.tierId.trim()
          ? ATELIER_ECOSYSTEM.licensingAndOffers.tiers.filter((t) => t.id === args.tierId.trim().slice(0, 64))
          : ATELIER_ECOSYSTEM.licensingAndOffers.tiers;
      return { ...ATELIER_ECOSYSTEM.licensingAndOffers, tiers };
    }

    default:
      throw { code: -32602, message: `Unknown tool: ${name}` };
  }
}

function readResource(uri) {
  switch (uri) {
    case 'atelier://materials/catalog':
      return ATELIER_ECOSYSTEM.materialSystems;
    case 'atelier://ecosystem/pricing':
      return ATELIER_ECOSYSTEM.licensingAndOffers;
    case 'atelier://refero/locks':
      return ATELIER_ECOSYSTEM.referoLocks;
    default:
      return null;
  }
}

export default {
  async fetch(request, env = {}) {
    const url = new URL(request.url);
    const origin = request.headers.get('origin');
    if (origin && !isAllowedOrigin(origin, url)) {
      return jsonResponse(request, { error: 'Forbidden origin' }, 403, env);
    }

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeadersFor(request, url) });
    }

    const protocolVersion = env.MCP_PROTOCOL_VERSION || ATELIER_ECOSYSTEM.brand.protocolVersion;

    if (request.method === 'GET' && url.pathname === '/health') {
      return jsonResponse(
        request,
        {
          ok: true,
          service: 'starlight-atelier-mcp',
          protocol: protocolVersion,
          catalogVersion: env.CATALOG_VERSION || ATELIER_ECOSYSTEM.brand.catalogVersion,
          commerceMode: env.COMMERCE_MODE || ATELIER_ECOSYSTEM.licensingAndOffers.commerceMode,
          limiterMode: env.RATE_LIMITER
            ? 'durable-object'
            : env.ATELIER_DEV_ALLOW_IN_MEMORY_LIMITER === '1'
              ? 'memory-dev'
              : 'unconfigured',
          tools: TOOLS.length,
          resources: RESOURCES.length
        },
        200,
        env
      );
    }

    if (request.method === 'GET' && url.pathname === '/.well-known/mcp.json') {
      return jsonResponse(
        request,
        {
          name: 'Starlight Atelier Design Intelligence MCP',
          version: env.CATALOG_VERSION || ATELIER_ECOSYSTEM.brand.catalogVersion,
          protocolVersion,
          transport: 'streamable-http',
          endpoint: `${url.origin}/mcp`,
          authentication: {
            bearerOptional: true,
            tiers: {
              public: { dailyQuota: TIERS.public.dailyQuota, burstCapacity: TIERS.public.capacity },
              pro: { dailyQuota: TIERS.pro.dailyQuota, burstCapacity: TIERS.pro.capacity },
              studio: { dailyQuota: TIERS.studio.dailyQuota, burstCapacity: TIERS.studio.capacity }
            }
          },
          capabilities: {
            tools: TOOLS.map((t) => t.name),
            resources: RESOURCES.map((r) => r.uri)
          },
          entity: env.LEGAL_ENTITY || ATELIER_ECOSYSTEM.brand.entity
        },
        200,
        env
      );
    }

    if (url.pathname === '/mcp') {
      if (request.method !== 'POST') {
        return new Response('This MCP endpoint accepts Streamable HTTP POST requests.', {
          status: 405,
          headers: { 'Content-Type': 'text/plain; charset=utf-8', Allow: 'POST, OPTIONS', ...corsHeadersFor(request, url) }
        });
      }

      const contentType = (request.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
      if (contentType !== 'application/json') {
        return rpcError(request, null, -32600, 'Content-Type must be application/json.', env, 415);
      }

      // Enforce streaming byte cap before buffering or charging quota.
      let rawBody;
      try {
        rawBody = await readBoundedText(request, MAX_BODY_BYTES);
      } catch (err) {
        if (err instanceof PayloadTooLargeError) {
          return rpcError(request, null, -32600, `Request body exceeds ${MAX_BODY_BYTES} bytes.`, env, 413);
        }
        return rpcError(request, null, -32700, 'Unable to read request body.', env, 400);
      }

      let body;
      try {
        body = JSON.parse(rawBody);
      } catch {
        return rpcError(request, null, -32700, 'Parse error: invalid JSON payload.', env, 400);
      }

      if (!body || body.jsonrpc !== '2.0' || typeof body.method !== 'string') {
        return rpcError(request, body?.id ?? null, -32600, 'Invalid JSON-RPC 2.0 request.', env, 400);
      }

      const auth = await authenticate(request, env);
      if (!auth.ok) {
        // Rate-limit failed auth attempts by IP before answering 401/503; fail closed 503 if limiter is broken.
        if (auth.status === 401) {
          let badKeyDecision;
          try {
            badKeyDecision = await limit(
              env,
              `bad-auth:${normalizeClientIp(request.headers.get('cf-connecting-ip') || '')}`,
              TIERS.public
            );
          } catch {
            return rpcError(request, body.id ?? null, -32000, 'Rate limiter unavailable; failing closed.', env, 503, {
              'Retry-After': '5'
            });
          }
          if (!badKeyDecision.allowed) {
            return rpcError(request, body.id ?? null, -32000, 'Too many invalid authentication attempts.', env, 429, {
              'Retry-After': String(badKeyDecision.retryAfterSeconds ?? 5)
            });
          }
        }
        return rpcError(
          request,
          body.id ?? null,
          -32001,
          auth.message,
          env,
          auth.status,
          auth.status === 401 ? { 'WWW-Authenticate': 'Bearer realm="starlight-atelier-mcp"' } : {}
        );
      }

      const tierSettings = TIERS[auth.tier];
      let rateDecision;
      try {
        rateDecision = await limit(env, callerKeyFor(request, auth), tierSettings);
      } catch {
        return rpcError(request, body.id ?? null, -32000, 'Rate limiter unavailable; failing closed.', env, 503, {
          'Retry-After': '5'
        });
      }
      const rateHeaders = rateLimitHeaders(auth, rateDecision, tierSettings);
      if (!rateDecision.allowed) {
        const msg =
          rateDecision.reason === 'daily-quota'
            ? `Daily quota (${tierSettings.dailyQuota}) reached for tier "${auth.tier}".`
            : 'Rate limit exceeded. Slow down and honor Retry-After.';
        return rpcError(request, body.id ?? null, -32000, msg, env, 429, rateHeaders);
      }

      const { id, method, params = {} } = body;

      // JSON-RPC notifications strictly have no id key: acknowledge with bare 202.
      if (!Object.hasOwn(body, 'id')) {
        return new Response(null, { status: 202, headers: { ...corsHeadersFor(request, url), ...rateHeaders } });
      }

      switch (method) {
        case 'initialize':
          return rpcResult(
            request,
            id,
            {
              protocolVersion,
              serverInfo: {
                name: 'starlight-atelier-mcp',
                version: env.CATALOG_VERSION || ATELIER_ECOSYSTEM.brand.catalogVersion
              },
              capabilities: {
                tools: { listChanged: false },
                resources: { subscribe: false, listChanged: false }
              }
            },
            env,
            rateHeaders
          );

        case 'ping':
          return rpcResult(request, id, {}, env, rateHeaders);

        case 'tools/list':
          return rpcResult(request, id, { tools: TOOLS }, env, rateHeaders);

        case 'tools/call': {
          try {
            const output = executeTool(params?.name, params?.arguments || {});
            return rpcResult(
              request,
              id,
              {
                content: [{ type: 'text', text: JSON.stringify(output, null, 2) }],
                structuredContent: output
              },
              env,
              rateHeaders
            );
          } catch (err) {
            if (err && typeof err.code === 'number' && typeof err.message === 'string') {
              return rpcError(request, id, err.code, err.message, env, 200, rateHeaders);
            }
            return rpcError(request, id, -32603, 'Internal tool execution error.', env, 200, rateHeaders);
          }
        }

        case 'resources/list':
          return rpcResult(request, id, { resources: RESOURCES }, env, rateHeaders);

        case 'resources/read': {
          const data = readResource(params?.uri);
          if (!data) {
            return rpcError(request, id, -32602, `Unknown resource URI: ${params?.uri ?? ''}`, env, 200, rateHeaders);
          }
          return rpcResult(
            request,
            id,
            {
              contents: [{ uri: params.uri, mimeType: 'application/json', text: JSON.stringify(data, null, 2) }]
            },
            env,
            rateHeaders
          );
        }

        default:
          return rpcError(request, id, -32601, `Method not found: ${method}`, env, 200, rateHeaders);
      }
    }

    return jsonResponse(request, { error: 'Not Found', hint: 'Try GET /health, GET /.well-known/mcp.json, or POST /mcp' }, 404, env);
  }
};
