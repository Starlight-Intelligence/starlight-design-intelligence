/**
 * Starlight Atelier Design Intelligence MCP Server
 * Implements MCP 2026-07-28 Streamable HTTP JSON-RPC 2.0 for Cloudflare Workers.
 */

import { ATELIER_ECOSYSTEM } from './catalog.mjs';
import { auditSurfaceTaste } from './taste-auditor.mjs';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, Mcp-Session-Id',
  'Access-Control-Max-Age': '86400'
};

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
    description:
      'Retrieve copy-ready WCAG-AA CSS + JSX recipe for an Atelier or AG-UI interface component.',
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
        html: { type: 'string' },
        css: { type: 'string' },
        copy: { type: 'string' }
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
  {
    uri: 'atelier://materials/catalog',
    name: 'Starlight Atelier Material Systems Catalog',
    mimeType: 'application/json'
  },
  {
    uri: 'atelier://ecosystem/pricing',
    name: 'Starlight Atelier Licensing & Offer Matrix',
    mimeType: 'application/json'
  },
  {
    uri: 'atelier://refero/locks',
    name: 'Verified Refero Grounded Design Locks',
    mimeType: 'application/json'
  }
];

function jsonResponse(payload, status = 200, env = {}) {
  return new Response(JSON.stringify(payload, null, 2), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'X-Starlight-Provenance': `starlight-atelier-mcp/${env.CATALOG_VERSION || '2026.12.15'}; ai-act-art50=disclosed`,
      ...CORS_HEADERS
    }
  });
}

function rpcResult(id, result, env) {
  return jsonResponse({ jsonrpc: '2.0', id: id ?? null, result }, 200, env);
}

function rpcError(id, code, message, env, status = 200) {
  return jsonResponse({ jsonrpc: '2.0', id: id ?? null, error: { code, message } }, status, env);
}

function executeTool(name, args = {}) {
  switch (name) {
    case 'list_material_systems': {
      const q = typeof args.family === 'string' ? args.family.trim().toLowerCase() : '';
      const systems = q
        ? ATELIER_ECOSYSTEM.materialSystems.filter(
            (m) =>
              m.id.toLowerCase().includes(q) ||
              m.family.toLowerCase().includes(q) ||
              m.name.toLowerCase().includes(q)
          )
        : ATELIER_ECOSYSTEM.materialSystems;
      return {
        brand: ATELIER_ECOSYSTEM.brand.name,
        count: systems.length,
        systems
      };
    }

    case 'get_component_recipe': {
      if (!args || typeof args.id !== 'string' || !ATELIER_ECOSYSTEM.componentRecipes[args.id]) {
        throw {
          code: -32602,
          message: `Unknown component recipe "${args?.id ?? ''}". Available: ${Object.keys(ATELIER_ECOSYSTEM.componentRecipes).join(', ')}`
        };
      }
      return {
        id: args.id,
        ...ATELIER_ECOSYSTEM.componentRecipes[args.id]
      };
    }

    case 'audit_surface_taste': {
      if (!args || (typeof args.html !== 'string' && typeof args.css !== 'string' && typeof args.copy !== 'string')) {
        throw { code: -32602, message: 'Provide at least one string field among html, css, or copy.' };
      }
      return auditSurfaceTaste(args);
    }

    case 'recommend_domain_direction': {
      if (!args || typeof args.domain !== 'string' || !ATELIER_ECOSYSTEM.domainBlueprints[args.domain]) {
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
          ? ATELIER_ECOSYSTEM.licensingAndOffers.tiers.filter((t) => t.id === args.tierId.trim())
          : ATELIER_ECOSYSTEM.licensingAndOffers.tiers;
      return {
        ...ATELIER_ECOSYSTEM.licensingAndOffers,
        tiers
      };
    }

    default:
      throw { code: -32601, message: `Tool not found: ${name}` };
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
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);
    const protocolVersion = env.MCP_PROTOCOL_VERSION || ATELIER_ECOSYSTEM.brand.protocolVersion;

    if (request.method === 'GET' && url.pathname === '/health') {
      return jsonResponse(
        {
          ok: true,
          service: 'starlight-atelier-mcp',
          protocol: protocolVersion,
          catalogVersion: env.CATALOG_VERSION || ATELIER_ECOSYSTEM.brand.catalogVersion,
          commerceMode: env.COMMERCE_MODE || ATELIER_ECOSYSTEM.licensingAndOffers.commerceMode,
          tools: TOOLS.length,
          resources: RESOURCES.length
        },
        200,
        env
      );
    }

    if (request.method === 'GET' && url.pathname === '/.well-known/mcp.json') {
      return jsonResponse(
        {
          name: 'Starlight Atelier Design Intelligence MCP',
          version: env.CATALOG_VERSION || ATELIER_ECOSYSTEM.brand.catalogVersion,
          protocolVersion,
          transport: 'streamable-http',
          endpoint: `${url.origin}/mcp`,
          capabilities: {
            tools: TOOLS.map((t) => t.name),
            resources: RESOURCES.map((r) => r.uri)
          },
          compliance: {
            entity: env.LEGAL_ENTITY || ATELIER_ECOSYSTEM.brand.entity,
            euAiActArticle50: 'AI-assisted design telemetry disclosed in response headers and metadata.'
          }
        },
        200,
        env
      );
    }

    if (request.method === 'POST' && url.pathname === '/mcp') {
      let body;
      try {
        body = await request.json();
      } catch {
        return rpcError(null, -32700, 'Parse error: invalid JSON payload.', env, 400);
      }

      if (!body || body.jsonrpc !== '2.0' || typeof body.method !== 'string') {
        return rpcError(body?.id ?? null, -32600, 'Invalid JSON-RPC 2.0 request.', env, 400);
      }

      const { id, method, params = {} } = body;

      switch (method) {
        case 'initialize':
          return rpcResult(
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
            env
          );

        case 'notifications/initialized':
          return new Response(null, { status: 202, headers: CORS_HEADERS });

        case 'tools/list':
          return rpcResult(id, { tools: TOOLS }, env);

        case 'tools/call': {
          try {
            const output = executeTool(params?.name, params?.arguments || {});
            return rpcResult(
              id,
              {
                content: [{ type: 'text', text: JSON.stringify(output, null, 2) }],
                structuredContent: output
              },
              env
            );
          } catch (err) {
            return rpcError(id, err?.code || -32603, err?.message || 'Tool execution error', env);
          }
        }

        case 'resources/list':
          return rpcResult(id, { resources: RESOURCES }, env);

        case 'resources/read': {
          const data = readResource(params?.uri);
          if (!data) {
            return rpcError(id, -32602, `Unknown resource URI: ${params?.uri ?? ''}`, env);
          }
          return rpcResult(
            id,
            {
              contents: [
                {
                  uri: params.uri,
                  mimeType: 'application/json',
                  text: JSON.stringify(data, null, 2)
                }
              ]
            },
            env
          );
        }

        default:
          return rpcError(id, -32601, `Method not found: ${method}`, env);
      }
    }

    return jsonResponse({ error: 'Not Found', hint: 'Try GET /health, GET /.well-known/mcp.json, or POST /mcp' }, 404, env);
  }
};
