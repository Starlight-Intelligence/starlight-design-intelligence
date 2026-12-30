/**
 * Agent-layer checks A1–A10 (fixed order, PRD §3).
 *
 * All resources were pre-fetched by audit.mjs before these functions run, so
 * they are pure functions of the context. A network failure on any primary
 * resource aborts the audit before a check can lie about it; the one optional
 * resource (/llms-full.txt) is fetched best-effort and reported honestly when
 * unreachable.
 */

import { looksWellFormedXml, countXmlEntries } from './xml-check.mjs';

export function clip(text, max = 200) {
  const s = String(text ?? '');
  return s.length > max ? `${s.slice(0, max)}…` : s;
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

// A1 — /llms.txt -----------------------------------------------------------

const A1_REMEDIATION =
  'Publish /llms.txt per llmstxt.org v2.1: an H1 title, a blockquote summary, and markdown link sections pointing at the pages an agent should read. A missing llms.txt is not scored as a failure (see evidence) but is still the highest-leverage fix for agent readability.';

export function a1(ctx) {
  const r = ctx.res.llms;
  const url = `${ctx.origin}/llms.txt`;
  if (r.status === 404) {
    const full = llmsFullNote(ctx.res.llmsFull);
    return {
      status: 'not-applicable',
      evidence: `GET ${url} → HTTP 404. Treated as not-applicable per the Lighthouse Agentic Browsing llms.txt audit convention (a missing llms.txt is not scored as failure; see https://developer.chrome.com/docs/lighthouse/agentic-browsing/llms-txt). ${full}`,
      remediation: A1_REMEDIATION,
      evidenceUrl: url,
    };
  }
  if (r.status !== 200) {
    return {
      status: 'fail',
      evidence: `GET ${url} → HTTP ${r.status}${r.status >= 500 ? ' (server error)' : ''}.`,
      remediation: A1_REMEDIATION,
      evidenceUrl: url,
    };
  }
  const body = String(r.body ?? '');
  const trimmed = body.trim();
  const h1 = /^#\s+\S/.test(trimmed);
  const linkCount = (trimmed.match(/\[[^\]\n]+\]\([^)\s]+\)/g) ?? []).length;
  const full = llmsFullNote(ctx.res.llmsFull);
  if (trimmed === '') {
    return {
      status: 'warn',
      evidence: `GET ${url} → HTTP 200 but empty body. ${full}`,
      remediation: A1_REMEDIATION,
      evidenceUrl: url,
    };
  }
  if (h1 && linkCount >= 1) {
    return {
      status: 'pass',
      evidence: `GET ${url} → HTTP 200, ${body.length} chars; format hints present: H1 heading + ${linkCount} markdown link(s). ${full}`,
      remediation: 'Keep llms.txt current (llmstxt.org v2.1): H1, summary, and linked sections.',
      evidenceUrl: url,
    };
  }
  return {
    status: 'warn',
    evidence: `GET ${url} → HTTP 200 but minimal llms.txt format (H1 heading: ${h1 ? 'yes' : 'no'}; markdown links: ${linkCount}). ${full}`,
    remediation: A1_REMEDIATION,
    evidenceUrl: url,
  };
}

function llmsFullNote(llmsFull) {
  if (!llmsFull) return '/llms-full.txt: not probed.';
  if (llmsFull.error) return '/llms-full.txt: not probed (fetch error) — optional companion resource.';
  if (llmsFull.status === 200) return '/llms-full.txt: HTTP 200 (present).';
  if (llmsFull.status === 404) return '/llms-full.txt: HTTP 404 (optional companion, absent — not scored).';
  return `/llms-full.txt: HTTP ${llmsFull.status} (optional companion, not scored).`;
}

// A2 — robots.txt ----------------------------------------------------------

const A2_REMEDIATION =
  'Publish a parseable /robots.txt per RFC 9309: "User-agent: *" with Allow/Disallow rules, and a "Sitemap:" line pointing at the sitemap.';

export function a2(ctx) {
  const r = ctx.res.robots;
  const url = `${ctx.origin}/robots.txt`;
  if (r.status !== 200) {
    const suffix = r.status === 404 ? ' on a public site (agents treat absence as full allowance; publish one)' : '';
    return {
      status: 'fail',
      evidence: `GET ${url} → HTTP ${r.status}${suffix}.`,
      remediation: A2_REMEDIATION,
      evidenceUrl: url,
    };
  }
  const body = String(r.body ?? '');
  const { directives, sitemap } = parseRobotsDirectives(body);
  const fields = [...new Set(directives.map((d) => d.field))];
  if (directives.length === 0) {
    return {
      status: 'warn',
      evidence: `GET ${url} → HTTP 200 but ${body.trim() === '' ? 'empty body' : 'no RFC 9309 "field: value" directive lines parsed (malformed)'}: "${clip(body.trim() || '(empty)', 80)}".`,
      remediation: A2_REMEDIATION,
      evidenceUrl: url,
    };
  }
  return {
    status: 'pass',
    evidence: `GET ${url} → HTTP 200, parseable: ${directives.length} directive line(s) (fields: ${fields.join(', ')}${sitemap ? `; Sitemap: ${clip(sitemap, 80)}` : ''}).`,
    remediation: 'Keep robots.txt valid (RFC 9309) and declare the sitemap in it.',
    evidenceUrl: url,
  };
}

function parseRobotsDirectives(body) {
  const directives = [];
  let sitemap = null;
  for (const rawLine of String(body ?? '').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line === '' || line.startsWith('#')) continue;
    const m = line.match(/^([\w-]+)\s*:\s*(.*)$/);
    if (m) {
      directives.push({ field: m[1], value: m[2].trim() });
      if (m[1].toLowerCase() === 'sitemap' && !sitemap) sitemap = m[2].trim();
    }
  }
  return { directives, sitemap };
}

// A3 — sitemap.xml ---------------------------------------------------------

const A3_REMEDIATION =
  'Publish a well-formed /sitemap.xml (sitemaps.org protocol): <urlset> (or <sitemapindex>) with <url>/<loc> entries, and declare it in robots.txt.';

export function a3(ctx) {
  const r = ctx.res.sitemap;
  const url = `${ctx.origin}/sitemap.xml`;
  if (r.status !== 200) {
    return {
      status: 'fail',
      evidence: `GET ${url} → HTTP ${r.status}.`,
      remediation: A3_REMEDIATION,
      evidenceUrl: url,
    };
  }
  const body = String(r.body ?? '');
  const check = looksWellFormedXml(body);
  if (check.ok) {
    const root = String(check.root || '').toLowerCase();
    if (root !== 'urlset' && root !== 'sitemapindex') {
      return {
        status: 'warn',
        evidence: `GET ${url} → HTTP 200; XML is well-formed (static check) but root element <${check.root || 'unknown'}> is not <urlset> or <sitemapindex> — not a sitemaps.org sitemap.`,
        remediation: A3_REMEDIATION,
        evidenceUrl: url,
      };
    }
    const counts = countXmlEntries(body, ['url', 'sitemap']);
    const total = root === 'urlset' ? counts.url : counts.sitemap;
    if (total === 0) {
      return {
        status: 'warn',
        evidence: `GET ${url} → HTTP 200; well-formed <${root}> (static check) but 0 <${root === 'urlset' ? 'url' : 'sitemap'}> entries — a sitemap must list at least one entry.`,
        remediation: A3_REMEDIATION,
        evidenceUrl: url,
      };
    }
    return {
      status: 'pass',
      evidence: `GET ${url} → HTTP 200; well-formed <${root}> (static check); ${counts.url} <url> + ${counts.sitemap} <sitemap> entr${counts.url + counts.sitemap === 1 ? 'y' : 'ies'}.`,
      remediation: 'Keep the sitemap well-formed (sitemaps.org protocol) and listed in robots.txt.',
      evidenceUrl: url,
    };
  }
  return {
    status: 'warn',
    evidence: `GET ${url} → HTTP 200 but XML not well-formed (static check): ${check.reason}.`,
    remediation: A3_REMEDIATION,
    evidenceUrl: url,
  };
}

// A4 — JSON-LD -------------------------------------------------------------

const A4_REMEDIATION =
  'Embed at least one valid <script type="application/ld+json"> with a schema.org @context and a typed node (or @graph), e.g. WebSite/WebPage Organization.';

export function a4(ctx) {
  if (!ctx.signals.isHtml) {
    const type = ctx.page.headers['content-type'] || 'no content-type';
    return {
      status: 'not-applicable',
      evidence: `page did not return HTML (HTTP ${ctx.page.status}, ${clip(type, 60)}) — no JSON-LD possible.`,
      remediation: 'Serve an HTML document to carry structured data.',
      evidenceUrl: ctx.targetHref,
    };
  }
  const scripts = ctx.signals.jsonLd;
  if (scripts.length === 0) {
    return {
      status: 'fail',
      evidence: 'no <script type="application/ld+json"> found in served HTML (static signal).',
      remediation: A4_REMEDIATION,
      evidenceUrl: ctx.targetHref,
    };
  }
  const parsed = scripts.map((s) => {
    try {
      return { ok: true, value: JSON.parse(s) };
    } catch {
      return { ok: false, value: null };
    }
  });
  const valid = parsed.filter((p) => p.ok && isValidJsonLd(p.value));
  if (valid.length > 0) {
    const first = valid[0].value;
    const sample = Array.isArray(first)
      ? first.find((v) => v && typeof v === 'object' && !Array.isArray(v))
      : first;
    const typeValue = sample ? (sample['@type'] ?? (Array.isArray(sample['@graph']) ? `${sample['@graph'].length} @graph node(s)` : undefined)) : undefined;
    return {
      status: 'pass',
      evidence: `${scripts.length} JSON-LD script(s) in served HTML; ${valid.length} parse(s) as JSON-LD with a schema.org @context and typed node (vocabulary validation not performed) (static signal): @context "${clip(String(sample?.['@context'] ?? ''), 60)}", @type ${clip(JSON.stringify(typeValue ?? ''), 60)}.`,
      remediation: 'Keep the JSON-LD graph current (schema.org vocabulary; run a schema validator before publishing).',
      evidenceUrl: ctx.targetHref,
    };
  }
  if (parsed.some((p) => p.ok)) {
    return {
      status: 'warn',
      evidence: `${scripts.length} JSON-LD script(s) present but none carries a parseable JSON-LD object with a schema.org @context and typed node (empty or missing @context/@type/@graph) (static signal).`,
      remediation: A4_REMEDIATION,
      evidenceUrl: ctx.targetHref,
    };
  }
  return {
    status: 'fail',
    evidence: `${scripts.length} JSON-LD script(s) present but none parse as JSON (static signal).`,
    remediation: A4_REMEDIATION,
    evidenceUrl: ctx.targetHref,
  };
}

function schemaContextOk(context) {
  return Boolean(
    (typeof context === 'string' && /schema\.org/i.test(context)) ||
      (context && typeof context === 'object' && /schema\.org/i.test(JSON.stringify(context))),
  );
}

function isTypedNode(node) {
  if (!node || typeof node !== 'object' || Array.isArray(node)) return false;
  if (node['@type']) return true;
  return Array.isArray(node['@graph']) && node['@graph'].length > 0;
}

function isValidJsonLd(value) {
  if (!value || typeof value !== 'object') return false;
  if (Array.isArray(value)) {
    if (value.length === 0) return false;
    const nodes = value.filter((v) => v && typeof v === 'object' && !Array.isArray(v));
    if (nodes.length === 0 || nodes.length !== value.length) return false;
    const contextsValid = nodes.every((n) => !('@context' in n) || schemaContextOk(n['@context']));
    const hasSchemaContext = nodes.some((n) => schemaContextOk(n['@context']));
    return contextsValid && hasSchemaContext && nodes.some(isTypedNode);
  }
  if (!schemaContextOk(value['@context'])) return false;
  return isTypedNode(value);
}

// A5 — A2A agent card ------------------------------------------------------

const A5_REMEDIATION =
  'Publish /.well-known/agent-card.json per A2A Protocol v1.0.0 with all required fields: name, description, supportedInterfaces (non-empty), version, capabilities, defaultInputModes, defaultOutputModes, skills.';

export function a5(ctx) {
  const r = ctx.res.agentCard;
  const url = `${ctx.origin}/.well-known/agent-card.json`;
  if (r.status !== 200) {
    return {
      status: 'fail',
      evidence: `GET ${url} → HTTP ${r.status}.`,
      remediation: A5_REMEDIATION,
      evidenceUrl: url,
    };
  }
  let card;
  try {
    card = JSON.parse(String(r.body ?? ''));
  } catch {
    return {
      status: 'fail',
      evidence: `GET ${url} → HTTP 200 but body is not valid JSON.`,
      remediation: A5_REMEDIATION,
      evidenceUrl: url,
    };
  }
  const missing = validateAgentCard(card);
  if (missing.length === 0) {
    return {
      status: 'pass',
      evidence: `GET ${url} → HTTP 200; all required A2A 1.0 AgentCard fields present (name "${clip(card.name, 60)}", version "${clip(card.version, 20)}", supportedInterfaces ${card.supportedInterfaces.length}, skills ${card.skills.length}).`,
      remediation: 'Keep the agent card current with the A2A v1.0.0 schema.',
      evidenceUrl: url,
    };
  }
  return {
    status: 'warn',
    evidence: `GET ${url} → HTTP 200; missing required field(s): ${missing.join(', ')}.`,
    remediation: A5_REMEDIATION,
    evidenceUrl: url,
  };
}

export function validateAgentCard(card) {
  const required = [
    'name',
    'description',
    'supportedInterfaces',
    'version',
    'capabilities',
    'defaultInputModes',
    'defaultOutputModes',
    'skills',
  ];
  if (!card || typeof card !== 'object' || Array.isArray(card)) return required;
  const missing = [];
  if (typeof card.name !== 'string' || card.name.trim() === '') missing.push('name');
  if (typeof card.description !== 'string' || card.description.trim() === '') missing.push('description');
  if (
    !Array.isArray(card.supportedInterfaces) ||
    card.supportedInterfaces.length === 0 ||
    !card.supportedInterfaces.every((i) => i && typeof i === 'object' && !Array.isArray(i))
  ) {
    missing.push('supportedInterfaces');
  }
  if (typeof card.version !== 'string' || card.version.trim() === '') missing.push('version');
  if (!card.capabilities || typeof card.capabilities !== 'object' || Array.isArray(card.capabilities)) missing.push('capabilities');
  if (!Array.isArray(card.defaultInputModes)) missing.push('defaultInputModes');
  if (!Array.isArray(card.defaultOutputModes)) missing.push('defaultOutputModes');
  if (!Array.isArray(card.skills)) missing.push('skills');
  return missing;
}

// A6 — MCP discovery / endpoint --------------------------------------------

const A6_REMEDIATION =
  'Declare the MCP surface (SEP-2127 server card at /.well-known/mcp.json, or mcp.endpoint/discovery.mcpEndpoint in /.well-known/agent.json) and keep the endpoint live; v0 probes it with GET only — a POST-capable Streamable HTTP endpoint answers 405 to GET.';

const MCP_SIGNAL_KEYS = [
  'endpoint',
  'transport',
  'tools',
  'protocol',
  'method',
  'serverInfo',
  'capabilities',
  'jsonrpc',
  'mcpVersion',
  'instructions',
];

export function a6(ctx) {
  const url = ctx.mcp.url;
  const declared = ctx.mcp.declaredBy;
  const notes = ctx.mcp.notes.length ? ` Notes: ${ctx.mcp.notes.join('; ')}.` : '';
  const r = ctx.res.endpoint;

  if (r && r.blocked) {
    return {
      status: 'fail',
      evidence: `${ctx.mcp.notes.join('; ')}. The declared endpoint was NOT probed (SSRF guard: only public http(s) endpoints are fetched).`,
      remediation: A6_REMEDIATION,
      evidenceUrl: `${ctx.origin}/.well-known/${ctx.mcp.blockedFrom || 'mcp.json'}`,
    };
  }

  const prefix = declared
    ? `declared MCP endpoint ${url} (via /.well-known/${declared})`
    : `no MCP endpoint declared; probing conventional ${url}`;

  if (r.status === 200) {
    let value;
    try {
      value = JSON.parse(String(r.body ?? ''));
    } catch {
      return {
        status: 'warn',
        evidence: `${prefix} → GET HTTP 200 with non-JSON body — no recognizable MCP signal.${notes}`,
        remediation: A6_REMEDIATION,
        evidenceUrl: url,
      };
    }
    const keys = value && typeof value === 'object' ? Object.keys(value).filter((k) => MCP_SIGNAL_KEYS.includes(k)) : [];
    if (keys.length > 0) {
      return {
        status: 'pass',
        evidence: `${prefix} → GET HTTP 200 with MCP signal (response keys: ${keys.join(', ')}). Discovery-level check only: no MCP initialize exchange was performed (PRD R3).${notes}`,
        remediation: 'Keep the MCP endpoint live and documented (MCP 2025-06-18 lifecycle).',
        evidenceUrl: url,
      };
    }
    return {
      status: 'warn',
      evidence: `${prefix} → GET HTTP 200 but no recognizable MCP signal in the response body (static signal).${notes}`,
      remediation: A6_REMEDIATION,
      evidenceUrl: url,
    };
  }
  if (r.status === 405) {
    const allow = r.headers['allow'];
    return {
      status: 'pass',
      evidence: `${prefix} → GET HTTP 405${allow ? ` with Allow: ${clip(allow, 60)}` : ' (Allow header absent)'}; method-negotiated MCP endpoint (POST expected). Discovery only: POST and the MCP lifecycle exchange were not probed (v0 limitation, PRD R3).${notes}`,
      remediation: 'Keep the endpoint documented in /.well-known/agent.json (or /.well-known/mcp.json) so agents know the transport.',
      evidenceUrl: url,
    };
  }
  if (r.status === 401 || r.status === 403) {
    const wa = r.headers['www-authenticate'];
    return {
      status: wa ? 'pass' : 'warn',
      evidence: `${prefix} → GET HTTP ${r.status}${wa ? ` with WWW-Authenticate (${clip(wa, 100)})` : ' without WWW-Authenticate'}; auth-gated surface. POST was NOT probed (v0 limitation, PRD R3).${notes}`,
      remediation: wa
        ? 'Keep the MCP endpoint auth-gated and documented.'
        : 'Return WWW-Authenticate on 401/403 so agents can discover the auth requirements (RFC 9728).',
      evidenceUrl: url,
    };
  }
  if (r.status === 404) {
    if (declared) {
      return {
        status: 'fail',
        evidence: `${prefix} → GET HTTP 404: declared but dead.${notes}`,
        remediation: A6_REMEDIATION,
        evidenceUrl: url,
      };
    }
    return {
      status: 'not-applicable',
      evidence: `${prefix} → GET HTTP 404. Nothing declared an MCP surface and the conventional path is absent — not-applicable (no claim to check).${notes}`,
      remediation: A6_REMEDIATION,
      evidenceUrl: url,
    };
  }
  return {
    status: 'fail',
    evidence: `${prefix} → GET HTTP ${r.status}${r.status >= 500 ? ' (server error)' : ''}.${notes}`,
    remediation: A6_REMEDIATION,
    evidenceUrl: url,
  };
}

// A7 — MCP authorization declaration ---------------------------------------

const A7_REMEDIATION =
  'Declare MCP authorization explicitly: authorization.servers (issuer URLs) in /.well-known/mcp.json (SEP-2127), and/or RFC 9728 protected-resource metadata referenced from WWW-Authenticate on the endpoint. Authorization is optional in MCP — absence is legitimate.';

export function a7(ctx) {
  const decls = ctx.authDecls;
  if (decls.length === 0) {
    const r = ctx.res.endpoint;
    const wa = r?.headers?.['www-authenticate'];
    return {
      status: 'not-applicable',
      evidence: `no authorization declaration found in /.well-known/mcp.json, /.well-known/agent.json, or WWW-Authenticate on ${ctx.mcp.url} — authorization is OPTIONAL in MCP (2025-06-18 spec); absence is never a failure.`,
      remediation: 'If the MCP surface requires auth, declare it (see A7 remediation source); if it is public, nothing to do.',
      evidenceUrl: ctx.mcp.url,
    };
  }
  const classified = decls.map((d) => ({ d, verdict: classifyAuthDecl(d) }));
  const invalid = classified.filter((c) => c.verdict === 'invalid');
  const valid = classified.filter((c) => c.verdict === 'valid');
  const ambiguous = classified.filter((c) => c.verdict === 'ambiguous');
  const summary = classified.map((c) => `${c.d.from}:${c.d.key} → ${c.verdict}`).join('; ');

  if (invalid.length > 0) {
    return {
      status: 'fail',
      evidence: `auth declaration(s) present but structurally invalid (static signal): ${summary}.`,
      remediation: A7_REMEDIATION,
      evidenceUrl: invalid[0].d.url,
    };
  }
  if (valid.length > 0) {
    return {
      status: 'pass',
      evidence: `valid authorization declaration(s) found (static signal): ${summary}.`,
      remediation: 'Keep authorization declarations current (MCP authorization spec, RFC 9728).',
      evidenceUrl: valid[0].d.url,
    };
  }
  return {
    status: 'warn',
    evidence: `ambiguous authorization declaration(s) (static signal): ${summary} — auth is hinted but not verifiable.`,
    remediation: A7_REMEDIATION,
    evidenceUrl: ambiguous[0]?.d.url ?? ctx.mcp.url,
  };
}

/**
 * Classify one auth declaration: 'valid' | 'ambiguous' | 'invalid'.
 * `d` = { from, key, value, url }.
 */
export function classifyAuthDecl(d) {
  if (d.key === 'WWW-Authenticate') {
    const v = String(d.value ?? '');
    return /resource_metadata\s*=/i.test(v) ? 'valid' : 'ambiguous';
  }
  const v = d.value;
  if (d.key === 'securitySchemes') {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return 'invalid';
    const entries = Object.values(v);
    if (entries.length === 0) return 'ambiguous';
    return entries.every((e) => e && typeof e === 'object' && !Array.isArray(e)) ? 'valid' : 'invalid';
  }
  if (d.key === 'authorization') {
    if (typeof v === 'string') return v.trim() !== '' ? 'ambiguous' : 'invalid';
    if (!v || typeof v !== 'object' || Array.isArray(v)) return 'invalid';
    if ('servers' in v) {
      if (!Array.isArray(v.servers)) return 'invalid';
      if (v.servers.length === 0) return 'ambiguous';
      return v.servers.every((s) => typeof s === 'string' && /^https?:\/\//i.test(s)) ? 'valid' : 'invalid';
    }
    if ('type' in v) return 'ambiguous';
    return 'ambiguous';
  }
  if (d.key === 'oauth') {
    if (typeof v === 'string') return v.trim() !== '' ? 'ambiguous' : 'invalid';
    if (!v || typeof v !== 'object' || Array.isArray(v)) return 'invalid';
    if (Array.isArray(v.authorization_servers)) {
      if (v.authorization_servers.length === 0) return 'ambiguous';
      return v.authorization_servers.every((s) => typeof s === 'string' && /^https?:\/\//i.test(s)) ? 'valid' : 'invalid';
    }
    return 'ambiguous';
  }
  return 'ambiguous'; // 'auth' or any other vague key
}

// A8 — security.txt --------------------------------------------------------

const A8_REMEDIATION =
  'Publish /.well-known/security.txt per RFC 9116 with at least "Contact:" (a working URI) and "Expires:" (a future date).';

export function a8(ctx) {
  const r = ctx.res.securityTxt;
  const url = `${ctx.origin}/.well-known/security.txt`;
  if (r.status !== 200) {
    return {
      status: 'fail',
      evidence: `GET ${url} → HTTP ${r.status}.`,
      remediation: A8_REMEDIATION,
      evidenceUrl: url,
    };
  }
  const body = String(r.body ?? '');
  const { contacts, expires, validLines } = parseSecurityTxt(body);
  if (validLines === 0 && body.trim() !== '') {
    return {
      status: 'fail',
      evidence: `GET ${url} → HTTP 200 but unparseable: no RFC 9116 "Field: value" lines found ("${clip(body.trim(), 80)}").`,
      remediation: A8_REMEDIATION,
      evidenceUrl: url,
    };
  }
  const missing = [];
  if (contacts.length === 0) missing.push('Contact');
  if (expires == null || expires === '') missing.push('Expires');
  if (missing.length > 0) {
    return {
      status: 'warn',
      evidence: `GET ${url} → HTTP 200 but missing required field(s): ${missing.join(', ')} (${contacts.length} Contact line(s) found${expires ? `, Expires "${clip(expires, 40)}"` : ''}).`,
      remediation: A8_REMEDIATION,
      evidenceUrl: url,
    };
  }
  const invalidContacts = contacts.filter((value) => !isContactUri(value));
  if (invalidContacts.length > 0) {
    return {
      status: 'warn',
      evidence: `GET ${url} → HTTP 200; Contact value(s) are not valid URIs (RFC 9116 requires a URI such as mailto: or https:): ${invalidContacts.slice(0, 3).map((v) => `"${clip(v, 60)}"`).join(', ')}.`,
      remediation: A8_REMEDIATION,
      evidenceUrl: url,
    };
  }
  const parsedDate = Date.parse(expires);
  if (Number.isNaN(parsedDate)) {
    return {
      status: 'warn',
      evidence: `GET ${url} → HTTP 200; Contact present (${contacts.length}) but Expires "${clip(expires, 40)}" is not parseable as a date.`,
      remediation: A8_REMEDIATION,
      evidenceUrl: url,
    };
  }
  if (parsedDate < Date.now()) {
    return {
      status: 'warn',
      evidence: `GET ${url} → HTTP 200; Contact present (${contacts.length}) but Expires "${clip(expires, 40)}" is in the past — the file is stale.`,
      remediation: A8_REMEDIATION,
      evidenceUrl: url,
    };
  }
  return {
    status: 'pass',
    evidence: `GET ${url} → HTTP 200; required fields present: Contact ×${contacts.length}, Expires "${clip(expires, 40)}".`,
    remediation: 'Keep Contact reachable and renew Expires before it lapses (RFC 9116).',
    evidenceUrl: url,
  };
}

function isContactUri(value) {
  const text = String(value ?? '').trim();
  if (!/^[a-z][a-z0-9+.-]*:/i.test(text)) return false;
  try {
    new URL(text);
    return true;
  } catch {
    return false;
  }
}

function parseSecurityTxt(body) {
  const contacts = [];
  let expires = null;
  let validLines = 0;
  for (const rawLine of String(body ?? '').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line === '' || line.startsWith('#')) continue;
    const m = line.match(/^([^:]+):\s*(.*)$/);
    if (!m) continue;
    validLines += 1;
    const field = m[1].trim().toLowerCase();
    const value = m[2].trim();
    if (field === 'contact' && value !== '') contacts.push(value);
    if (field === 'expires') expires = value;
  }
  return { contacts, expires, validLines };
}

// A9 — OAuth protected resource metadata -----------------------------------

const A9_REMEDIATION =
  'Publish /.well-known/oauth-protected-resource (RFC 9728): JSON with a non-empty "resource" field identifying this origin, plus authorization_servers for the issuer(s).';

/**
 * RFC 9728 requires `resource` to be an absolute http(s) URI identifying the
 * protected resource; a value that does not belong to the audited origin (or
 * is not a URL at all) cannot describe this site, so it never passes A9.
 */
function validateProtectedResource(resource, origin) {
  if (typeof resource !== 'string' || resource.trim() === '') {
    return { ok: false, reason: '"resource" is missing or empty' };
  }
  let url;
  try {
    url = new URL(resource.trim());
  } catch {
    return { ok: false, reason: `"resource" value "${clip(resource, 60)}" is not an absolute URL` };
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    return { ok: false, reason: `"resource" uses unsupported scheme ${url.protocol}` };
  }
  if (url.username || url.password) {
    return { ok: false, reason: '"resource" URL carries credentials' };
  }
  if (url.origin !== origin) {
    return {
      ok: false,
      reason: `"resource" origin ${url.origin} does not match the audited origin ${origin}`,
    };
  }
  return { ok: true, url: url.href };
}

export function a9(ctx) {
  const r = ctx.res.oauth;
  const url = `${ctx.origin}/.well-known/oauth-protected-resource`;
  if (r.status === 200) {
    let value;
    try {
      value = JSON.parse(String(r.body ?? ''));
    } catch {
      return {
        status: 'warn',
        evidence: `GET ${url} → HTTP 200 but body is not valid JSON (RFC 9728 requires a JSON metadata document).`,
        remediation: A9_REMEDIATION,
        evidenceUrl: url,
      };
    }
    const resource = value && typeof value === 'object' && !Array.isArray(value) ? value['resource'] : undefined;
    const resourceCheck = validateProtectedResource(resource, ctx.origin);
    if (resourceCheck.ok) {
      const servers = value.authorization_servers;
      return {
        status: 'pass',
        evidence: `GET ${url} → HTTP 200; protected resource metadata valid: resource "${clip(resource, 80)}" identifies this origin${Array.isArray(servers) ? `, authorization_servers ×${servers.length}` : ''}.`,
        remediation: 'Keep protected resource metadata current (RFC 9728).',
        evidenceUrl: url,
      };
    }
    return {
      status: 'warn',
      evidence: `GET ${url} → HTTP 200 but "resource" is invalid (RFC 9728): ${resourceCheck.reason}.`,
      remediation: A9_REMEDIATION,
      evidenceUrl: url,
    };
  }
  if (r.status === 404) {
    if (ctx.authDecls.length > 0) {
      return {
        status: 'fail',
        evidence: `auth is declared (see A7) but GET ${url} → HTTP 404: agents cannot discover the issuer metadata.`,
        remediation: A9_REMEDIATION,
        evidenceUrl: url,
      };
    }
    return {
      status: 'not-applicable',
      evidence: `no auth declared (A7 not-applicable) and GET ${url} → HTTP 404 — not-applicable (nothing to protect).`,
      remediation: 'If you later add MCP/API auth, publish RFC 9728 metadata at this path.',
      evidenceUrl: url,
    };
  }
  if (r.status === 401 || r.status === 403) {
    return {
      status: 'warn',
      evidence: `GET ${url} → HTTP ${r.status}: metadata present but gated; agents cannot read it without credentials.`,
      remediation: A9_REMEDIATION,
      evidenceUrl: url,
    };
  }
  return {
    status: 'fail',
    evidence: `GET ${url} → HTTP ${r.status}${r.status >= 500 ? ' (server error)' : ''}.`,
    remediation: A9_REMEDIATION,
    evidenceUrl: url,
  };
}

// A10 — WebMCP signal ------------------------------------------------------

const A10_REMEDIATION =
  'WebMCP is experimental (origin-trial-gated): absence is expected and not scored as failure. To adopt it, register tools via the imperative API (navigator.modelContext/document.modelContext, see https://webmachinelearning.github.io/webmcp/) and keep the experimental flag documented.';

const A10_SIGNATURES = [
  ['document.modelContext', /document\.modelContext/],
  ['navigator.modelContext', /navigator\.modelContext/],
  ['window.toolManager', /window\.toolManager/],
];

export function a10(ctx) {
  // Comment-stripped HTML: commented-out API calls are not active WebMCP signals.
  const html = typeof ctx.signals.html === 'string' ? ctx.signals.html : String(ctx.page.body ?? '');
  for (const [name, re] of A10_SIGNATURES) {
    if (re.test(html)) {
      return {
        status: 'pass',
        evidence: `WebMCP API signature in served HTML (static signal): "${name}" (experimental API).`,
        remediation: 'Keep WebMCP tool registration behind a feature check until the API stabilizes.',
        evidenceUrl: ctx.targetHref,
      };
    }
  }
  if (/registerTool\b/.test(html) && /modelContext/.test(html)) {
    return {
      status: 'pass',
      evidence: 'WebMCP signal in served HTML (static signal): registerTool used alongside modelContext (experimental API).',
      remediation: 'Keep WebMCP tool registration behind a feature check until the API stabilizes.',
      evidenceUrl: ctx.targetHref,
    };
  }
  const manifestDecls = collectWebMcpManifests(ctx);
  if (manifestDecls.length > 0) {
    return {
      status: 'warn',
      evidence: `manifest declares webMCP (${manifestDecls.join(', ')}) but no WebMCP script signal found in served HTML — unverified claim (static signal).`,
      remediation: A10_REMEDIATION,
      evidenceUrl: `${ctx.origin}/.well-known/${manifestDecls[0].startsWith('mcp.json') ? 'mcp.json' : 'agent.json'}`,
    };
  }
  return {
    status: 'not-applicable',
    evidence: 'no WebMCP signal detected in served HTML or manifests; experimental API — absence is expected at v0 (spec: https://webmachinelearning.github.io/webmcp/).',
    remediation: A10_REMEDIATION,
    evidenceUrl: ctx.targetHref,
  };
}

function collectWebMcpManifests(ctx) {
  const decls = [];
  const mcpJson = parseJsonObject(ctx.res.mcpJson);
  if (mcpJson && 'webMcp' in mcpJson) decls.push('mcp.json (webMcp key)');
  const agentJson = parseJsonObject(ctx.res.agentJson);
  if (agentJson) {
    const wm = agentJson.webMcp;
    if (wm && (wm === true || (typeof wm === 'object' && (wm.enabled === true || Object.keys(wm).length > 0)))) {
      decls.push('agent.json (webMcp)');
    }
  }
  return decls;
}
