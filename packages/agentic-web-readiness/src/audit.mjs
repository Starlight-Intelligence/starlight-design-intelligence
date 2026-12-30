/**
 * runAudit — audits one target URL and produces the target report object of
 * the frozen JSON contract.
 *
 * Flow:
 *  1. Normalize the URL.
 *  2. Fetch the page (3 MB cap). A network failure after retries marks the
 *     whole target "unreachable" (graceful, represented in the report).
 *  3. Extract static HTML signals; fetch same-origin stylesheets (10 × 2 MB
 *     caps; data: URLs skipped; cross-origin links recorded, not fetched).
 *  4. Run H1–H5 in fixed order.
 *  5. Pre-fetch agent resources sequentially. A network failure after retries
 *     on any primary resource aborts the audit (RuntimeAuditError → exit 3);
 *     only /llms-full.txt is optional and reported honestly instead.
 *  6. Run A1–A10 in fixed order and compute levels/summary.
 */
import { normalizeTargetUrl } from './normalize.mjs';
import { guardEndpointUrl } from './url-guard.mjs';
import { RuntimeAuditError } from './errors.mjs';
import { extractHtmlSignals } from './parse-html.mjs';
import { sourceFor } from './sources.mjs';
import { computeLevel, summarize } from './levels.mjs';
import * as human from './checks-human.mjs';
import * as agent from './checks-agent.mjs';

export const CAPS = {
  /** homepage HTML */
  PAGE: 3 * 1024 * 1024,
  /** per stylesheet */
  CSS: 2 * 1024 * 1024,
  /** well-known files and the MCP endpoint response */
  WELLKNOWN: 1024 * 1024,
};

export const MAX_STYLESHEETS = 10;

export const CHECK_ORDER = ['H1', 'H2', 'H3', 'H4', 'H5', 'A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'A9', 'A10'];

export const CHECK_TITLES = {
  H1: 'Viewport meta tag',
  H2: 'CSS design tokens',
  H3: 'Base font-size and text floor',
  H4: 'Focus styles',
  H5: 'Language, title and description',
  A1: 'llms.txt',
  A2: 'robots.txt',
  A3: 'sitemap.xml',
  A4: 'Schema.org JSON-LD',
  A5: 'A2A agent card',
  A6: 'MCP discovery endpoint',
  A7: 'MCP authorization declaration',
  A8: 'security.txt',
  A9: 'OAuth protected resource metadata',
  A10: 'WebMCP signal',
};

const HUMAN_CHECKS = { H1: human.h1, H2: human.h2, H3: human.h3, H4: human.h4, H5: human.h5 };
const AGENT_CHECKS = {
  A1: agent.a1,
  A2: agent.a2,
  A3: agent.a3,
  A4: agent.a4,
  A5: agent.a5,
  A6: agent.a6,
  A7: agent.a7,
  A8: agent.a8,
  A9: agent.a9,
  A10: agent.a10,
};

const UNREACHABLE_REMEDIATION =
  'Retry the audit; if it persists the origin is down or blocking (check DNS, TLS, firewall, bot rules).';

export async function runAudit(href, { fetcher } = {}) {
  if (!fetcher) throw new Error('runAudit: fetcher is required (createFetcher)');
  const target = normalizeTargetUrl(href);
  const auditedAt = new Date().toISOString();

  // The primary target is guarded like every other request: literal private
  // addresses, internal hostnames, credentials and non-http(s) schemes are
  // rejected before any fetch (the fetcher additionally resolves hostnames).
  const targetGuard = guardEndpointUrl(target.href, target.origin);
  if (!targetGuard.ok) {
    return unreachableTarget(target, auditedAt, `target URL rejected by SSRF guard (${targetGuard.reason})`);
  }

  const page = await fetcher.fetch(target.href, {
    capBytes: CAPS.PAGE,
    redirectGuard: publicRedirectGuard(target.origin),
  });
  if (page.error) {
    return unreachableTarget(target, auditedAt, `homepage fetch failed after retries (${page.error})`);
  }
  if (page.status < 200 || page.status >= 300) {
    return unreachableTarget(target, auditedAt, `homepage returned HTTP ${page.status}`);
  }

  // The audited target is the document's final URL after redirects: relative
  // stylesheet hrefs, well-known paths and the reported url/origin all belong
  // to the response actually served (not necessarily the input URL). Every
  // redirect hop was checked by publicRedirectGuard, and the effective URL is
  // re-guarded here so a fetch implementation cannot smuggle a private or
  // credentialed URL into the report through `res.url`.
  if (typeof page.effectiveUrl === 'string' && page.effectiveUrl !== '') {
    const effectiveGuard = guardEndpointUrl(page.effectiveUrl, target.origin);
    if (!effectiveGuard.ok) {
      return unreachableTarget(
        target,
        auditedAt,
        `final URL rejected by SSRF guard (${effectiveGuard.reason})`,
      );
    }
  }
  const auditedTarget = effectivePageTarget(page, target);
  const ctx = {
    targetHref: auditedTarget.href,
    origin: auditedTarget.origin,
    page,
    signals: extractHtmlSignals({ body: page.body, contentType: page.headers['content-type'] }),
    res: {},
    css: null,
    mcp: null,
    authDecls: [],
    guardRedirect: sameOriginRedirectGuard(auditedTarget.origin),
    guardEndpointRedirect: publicRedirectGuard(auditedTarget.origin),
  };

  ctx.css = await assembleCss(ctx, fetcher);

  const checks = [];
  for (const id of ['H1', 'H2', 'H3', 'H4', 'H5']) {
    checks.push(makeCheck(id, 'human', HUMAN_CHECKS[id](ctx)));
  }

  await prefetchAgentResources(ctx, fetcher);

  for (const id of ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'A9', 'A10']) {
    checks.push(makeCheck(id, 'agent', AGENT_CHECKS[id](ctx)));
  }

  return buildTargetReport(auditedTarget, auditedAt, checks);
}

function publicRedirectGuard(origin) {
  return (next) => guardEndpointUrl(next, origin);
}

function sameOriginRedirectGuard(origin) {
  return (next) => {
    const guard = guardEndpointUrl(next, origin);
    if (!guard.ok) return guard;
    let nextOrigin;
    try {
      nextOrigin = new URL(guard.url).origin;
    } catch {
      return { ok: false, reason: 'unparseable redirect URL', candidate: String(next) };
    }
    if (nextOrigin !== origin) {
      return {
        ok: false,
        reason: `cross-origin redirect to ${nextOrigin} (same-origin resources must stay on ${origin})`,
        candidate: guard.url,
      };
    }
    return guard;
  };
}

function effectivePageTarget(page, fallback) {
  if (typeof page.effectiveUrl !== 'string' || page.effectiveUrl === '') return fallback;
  try {
    const url = new URL(page.effectiveUrl);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return fallback;
    if (url.username || url.password) return fallback;
    url.hash = '';
    return { href: url.href, origin: url.origin };
  } catch {
    return fallback;
  }
}

function preview(value, max = 90) {
  const s = String(value ?? '');
  return s.length > max ? `${s.slice(0, max)}…` : s;
}

function makeCheck(id, layer, result) {
  return {
    id,
    layer,
    title: CHECK_TITLES[id],
    status: result.status,
    evidence: result.evidence,
    remediation: result.remediation,
    source: sourceFor(id),
    evidenceUrl: result.evidenceUrl,
  };
}

function unreachableTarget(target, auditedAt, reason) {
  const checks = CHECK_ORDER.map((id) =>
    makeCheck(id, id.startsWith('H') ? 'human' : 'agent', {
      status: 'not-applicable',
      evidence: `target unreachable: ${reason} — no static or agent signal could be read.`,
      remediation: UNREACHABLE_REMEDIATION,
      evidenceUrl: target.href,
    }),
  );
  return buildTargetReport(target, auditedAt, checks, { unreachable: true });
}

async function assembleCss(ctx, fetcher) {
  const items = [];
  const skipped = [];
  let truncatedAny = false;
  let fetchedCount = 0;

  for (const style of ctx.signals.inlineStyles) {
    items.push({ label: 'inline <style>', css: style });
  }
  if (ctx.signals.styleAttributes.length > 0) {
    // Synthetic selector so inline style="" declarations participate in the
    // rule-based analysis (font sizes, focus suppression).
    items.push({
      label: 'inline style="" attributes',
      css: ctx.signals.styleAttributes.map((a) => `[style] { ${a} }`).join('\n'),
    });
  }

  const sameOrigin = [];
  for (const link of ctx.signals.stylesheets) {
    const href = link.href.trim();
    if (/^data:/i.test(href)) {
      skipped.push({ href: `${href.slice(0, 60)}…`, reason: 'data: URL skipped' });
      continue;
    }
    let abs;
    try {
      abs = new URL(href, ctx.targetHref);
    } catch {
      skipped.push({ href, reason: 'unresolvable href' });
      continue;
    }
    if (abs.protocol !== 'http:' && abs.protocol !== 'https:') {
      skipped.push({ href: abs.href, reason: `unsupported scheme ${abs.protocol}` });
      continue;
    }
    if (abs.origin !== ctx.origin) {
      skipped.push({ href: abs.href, reason: 'cross-origin stylesheet not fetched (static-signal limitation)' });
      continue;
    }
    sameOrigin.push(abs.href);
  }

  const limited = sameOrigin.slice(0, MAX_STYLESHEETS);
  for (const url of limited) {
    const res = await fetcher.fetch(url, { capBytes: CAPS.CSS, redirectGuard: ctx.guardRedirect });
    if (res.error) {
      // A network failure after retries is a runtime failure (exit 3), like
      // every other primary sub-resource — never a silently partial report.
      throw new RuntimeAuditError('H2', `stylesheet fetch failed after retries: ${url} (${res.error})`);
    }
    if (res.status < 200 || res.status >= 300) {
      skipped.push({ href: url, reason: `HTTP ${res.status} — not analyzed` });
      continue;
    }
    const mediaType = String(res.headers?.['content-type'] ?? '').split(';')[0].trim().toLowerCase();
    if (mediaType !== '' && mediaType !== 'text/css') {
      skipped.push({ href: url, reason: `content-type ${mediaType} is not text/css — not analyzed` });
      continue;
    }
    if (res.truncated) truncatedAny = true;
    fetchedCount += 1;
    items.push({ label: url, css: res.body ?? '' });
  }

  const notes = [];
  if (truncatedAny) notes.push('fetched CSS was truncated at the 2 MB cap');
  if (sameOrigin.length > MAX_STYLESHEETS) {
    notes.push(
      `same-origin stylesheets capped at ${MAX_STYLESHEETS} (${sameOrigin.length - MAX_STYLESHEETS} not fetched)`,
    );
  }
  if (skipped.length > 0) {
    const shown = skipped.slice(0, 3).map((s) => `${preview(s.href, 70)} (${s.reason})`);
    notes.push(
      `${skipped.length} stylesheet resource(s) not analyzed: ${shown.join('; ')}${skipped.length > 3 ? '; …' : ''}`,
    );
  }

  return {
    items,
    skipped,
    truncatedAny,
    fetchedCount,
    hasContent: items.some((i) => typeof i.css === 'string' && i.css.trim() !== ''),
    notes,
  };
}

async function prefetchAgentResources(ctx, fetcher) {
  const mustFetch = async (
    checkId,
    url,
    capBytes = CAPS.WELLKNOWN,
    redirectGuard = ctx.guardRedirect,
  ) => {
    const r = await fetcher.fetch(url, { capBytes, redirectGuard });
    if (r.error) {
      throw new RuntimeAuditError(checkId, `fetch failed after retries: ${r.error}`);
    }
    return r;
  };

  ctx.res.llms = await mustFetch('A1', `${ctx.origin}/llms.txt`);
  // /llms-full.txt is a note only — never aborts the audit.
  ctx.res.llmsFull = await fetcher.fetch(`${ctx.origin}/llms-full.txt`, {
    capBytes: CAPS.WELLKNOWN,
    redirectGuard: ctx.guardRedirect,
  });
  ctx.res.robots = await mustFetch('A2', `${ctx.origin}/robots.txt`);
  ctx.res.sitemap = await mustFetch('A3', `${ctx.origin}/sitemap.xml`);
  ctx.res.mcpJson = await mustFetch('A6', `${ctx.origin}/.well-known/mcp.json`);
  ctx.res.agentJson = await mustFetch('A6', `${ctx.origin}/.well-known/agent.json`);

  ctx.mcp = resolveMcpEndpoint(ctx);
  if (ctx.mcp.blockedEndpoint) {
    // Never fetch an endpoint a remote manifest pointed at an internal address.
    ctx.res.endpoint = {
      url: ctx.mcp.url,
      effectiveUrl: ctx.mcp.url,
      status: 0,
      ok: false,
      headers: {},
      body: null,
      bytes: 0,
      truncated: false,
      error: null,
      blocked: true,
    };
  } else {
    // A declared MCP endpoint may be cross-origin by design, so its redirects
    // are checked against the public-endpoint guard rather than same-origin.
    ctx.res.endpoint = await mustFetch('A6', ctx.mcp.url, CAPS.WELLKNOWN, ctx.guardEndpointRedirect);
  }

  ctx.res.agentCard = await mustFetch('A5', `${ctx.origin}/.well-known/agent-card.json`);
  ctx.res.securityTxt = await mustFetch('A8', `${ctx.origin}/.well-known/security.txt`);
  ctx.res.oauth = await mustFetch('A9', `${ctx.origin}/.well-known/oauth-protected-resource`);

  ctx.authDecls = collectAuthDeclarations(ctx);
}

function parseJsonObject(res) {
  if (!res || res.error || res.status !== 200 || typeof res.body !== 'string') return null;
  try {
    const value = JSON.parse(res.body);
    return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
  } catch {
    return null;
  }
}

function resolveMcpEndpoint(ctx) {
  const originUrl = `${ctx.origin}/api/mcp`;
  const out = {
    url: originUrl,
    declaredBy: null,
    notes: [],
    blockedEndpoint: null,
    blockedFrom: null,
  };
  const consider = (endpoint, from) => {
    const guard = guardEndpointUrl(endpoint, ctx.origin);
    if (!guard.ok) {
      out.blockedEndpoint = String(endpoint).trim();
      out.blockedFrom = from;
      out.notes.push(
        `declared endpoint "${preview(endpoint, 80)}" from ${from} rejected (${guard.reason}); only public http(s) endpoints are probed`,
      );
      return false;
    }
    out.url = guard.url;
    out.declaredBy = from;
    return true;
  };

  const mcpJson = parseJsonObject(ctx.res.mcpJson);
  if (mcpJson) {
    let endpoint = null;
    if (typeof mcpJson.endpoint === 'string' && mcpJson.endpoint.trim() !== '') {
      endpoint = mcpJson.endpoint.trim();
    } else if (
      Array.isArray(mcpJson.remotes) &&
      mcpJson.remotes[0] &&
      typeof mcpJson.remotes[0].url === 'string' &&
      mcpJson.remotes[0].url.trim() !== ''
    ) {
      endpoint = mcpJson.remotes[0].url.trim();
    }
    if (endpoint) {
      consider(endpoint, 'mcp.json');
    } else {
      out.notes.push('/.well-known/mcp.json present but declares no endpoint');
    }
  } else if (ctx.res.mcpJson.status === 200) {
    out.notes.push('/.well-known/mcp.json returned HTTP 200 with unparseable JSON');
  }
  const agentJson = parseJsonObject(ctx.res.agentJson);
  if (!out.declaredBy && !out.blockedEndpoint && agentJson) {
    const candidate =
      (agentJson.mcp && typeof agentJson.mcp.endpoint === 'string' && agentJson.mcp.endpoint.trim()) ||
      (agentJson.discovery && typeof agentJson.discovery.mcpEndpoint === 'string' && agentJson.discovery.mcpEndpoint.trim()) ||
      null;
    if (candidate) {
      consider(candidate, 'agent.json');
    }
  }
  return out;
}

const AUTH_KEYS = ['authorization', 'oauth', 'securitySchemes', 'auth'];

function collectAuthDeclarations(ctx) {
  const decls = [];
  const mcpJson = parseJsonObject(ctx.res.mcpJson);
  if (mcpJson) {
    for (const key of AUTH_KEYS) {
      if (key in mcpJson) {
        decls.push({ from: 'mcp.json', key, value: mcpJson[key], url: `${ctx.origin}/.well-known/mcp.json` });
      }
    }
  }
  const agentJson = parseJsonObject(ctx.res.agentJson);
  if (agentJson) {
    for (const key of AUTH_KEYS) {
      if (key in agentJson) {
        decls.push({ from: 'agent.json', key, value: agentJson[key], url: `${ctx.origin}/.well-known/agent.json` });
      }
    }
    if (agentJson.mcp && typeof agentJson.mcp === 'object' && !Array.isArray(agentJson.mcp)) {
      for (const key of AUTH_KEYS) {
        if (key in agentJson.mcp) {
          decls.push({
            from: 'agent.json (mcp)',
            key,
            value: agentJson.mcp[key],
            url: `${ctx.origin}/.well-known/agent.json`,
          });
        }
      }
    }
  }
  const wwwAuth = ctx.res.endpoint?.headers?.['www-authenticate'];
  if (wwwAuth) {
    decls.push({ from: 'endpoint', key: 'WWW-Authenticate', value: wwwAuth, url: ctx.mcp.url });
  }
  return decls;
}

function buildTargetReport(target, auditedAt, checks, { unreachable = false } = {}) {
  const layer = (name) => ({ level: computeLevel(checks.filter((c) => c.layer === name)) });
  return {
    url: target.href,
    origin: target.origin,
    auditedAt,
    overallLevel: unreachable ? 'unreachable' : computeLevel(checks),
    layers: { human: layer('human'), agent: layer('agent') },
    summary: summarize(checks),
    checks,
  };
}
