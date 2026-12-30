/**
 * Guard for endpoints declared by untrusted remote manifests (mcp.json,
 * agent.json). A manifest served by an audited site must not be able to make
 * the audit fetch loopback, private-network, link-local or metadata addresses.
 *
 * This module holds the synchronous static guard (literal private addresses,
 * internal hostnames, credentials, non-http schemes) and the asynchronous
 * resolution guard (`resolvedHostGuard`) the fetcher applies to every request
 * hop so a public hostname resolving to an internal address is also rejected
 * before a request is made.
 */

const INTERNAL_SUFFIXES = [
  '.localhost',
  '.local',
  '.internal',
  '.home.arpa',
  '.lan',
  '.intranet',
  '.corp',
  '.localdomain',
];

function isPrivateIpv4(host) {
  const parts = host.split('.');
  if (parts.length !== 4) return false;
  const nums = parts.map((p) => (/^\d{1,3}$/.test(p) ? Number(p) : NaN));
  if (nums.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return false;
  const [a, b] = nums;
  if (a === 0) return true; // 0.0.0.0/8
  if (a === 10) return true; // 10/8
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64/10 CGNAT
  if (a === 127) return true; // loopback
  if (a === 169 && b === 254) return true; // link-local incl. metadata 169.254.169.254
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16/12
  if (a === 192 && b === 168) return true; // 192.168/16
  if (a === 192 && b === 0 && nums[2] === 0) return true; // 192.0.0/24
  if (a === 198 && (b === 18 || b === 19)) return true; // 198.18/15
  if (a >= 224) return true; // multicast 224/4, reserved 240/4, broadcast
  return false;
}

function isPrivateIpv6(host) {
  const h = host.toLowerCase();
  if (h === '::' || h === '::1') return true;
  if (h.startsWith('::ffff:')) {
    const mapped = h.slice('::ffff:'.length);
    if (/^\d+\.\d+\.\d+\.\d+$/.test(mapped)) return isPrivateIpv4(mapped);
    return true;
  }
  const first = h.split(':')[0];
  const group = Number.parseInt(first || '0', 16);
  if (Number.isNaN(group)) return true;
  if ((group & 0xfe00) === 0xfc00) return true; // fc00::/7 unique local
  if ((group & 0xffc0) === 0xfe80) return true; // fe80::/10 link local
  if ((group & 0xff00) === 0xff00) return true; // multicast
  return false;
}

export function hostRejectionReason(hostname) {
  const host = String(hostname ?? '')
    .toLowerCase()
    .replace(/\.$/, '');
  if (host === '') return 'empty hostname';
  if (host.startsWith('[') && host.endsWith(']')) {
    return isPrivateIpv6(host.slice(1, -1)) ? 'private, loopback or link-local IPv6 address' : null;
  }
  if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(host)) {
    return isPrivateIpv4(host) ? 'private, loopback, link-local or reserved IPv4 address' : null;
  }
  if (host.includes(':')) {
    return isPrivateIpv6(host) ? 'private, loopback or link-local IPv6 address' : null;
  }
  if (host === 'localhost' || INTERNAL_SUFFIXES.some((suffix) => host.endsWith(suffix))) {
    return 'internal hostname';
  }
  if (!host.includes('.')) return 'single-label internal hostname';
  return null;
}

/**
 * Resolve and validate a manifest-declared endpoint against `baseOrigin`.
 * Returns { ok: true, url } or { ok: false, reason, candidate }.
 */
export function guardEndpointUrl(raw, baseOrigin) {
  const text = String(raw ?? '').trim();
  if (text === '') return { ok: false, reason: 'empty endpoint value', candidate: text };
  let url;
  try {
    url = new URL(text, `${baseOrigin}/`);
  } catch {
    return { ok: false, reason: 'unparseable endpoint URL', candidate: text };
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    return { ok: false, reason: `unsupported scheme ${url.protocol}`, candidate: text };
  }
  if (url.username || url.password) {
    return { ok: false, reason: 'endpoint URL carries credentials', candidate: text };
  }
  const hostReason = hostRejectionReason(url.hostname);
  if (hostReason) {
    return { ok: false, reason: hostReason, candidate: text };
  }
  return { ok: true, url: url.href };
}

function bareHost(hostname) {
  return String(hostname ?? '').replace(/^\[|\]$/g, '');
}

function isIpLiteral(host) {
  return /^\d{1,3}(?:\.\d{1,3}){3}$/.test(host) || host.includes(':');
}

/**
 * Resolve a URL's hostname with `resolveHost` (default: real DNS lookup,
 * injected in tests) and reject the request when any resolved address is
 * private, loopback, link-local, reserved or when resolution fails (fail
 * closed). Literal IP hosts were already validated statically by
 * `guardEndpointUrl`, so they are accepted here.
 */
export async function resolvedHostGuard(url, resolveHost) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return { ok: false, reason: 'unparseable URL' };
  }
  const host = bareHost(parsed.hostname);
  if (isIpLiteral(host)) {
    const staticReason = hostRejectionReason(host);
    return staticReason ? { ok: false, reason: staticReason } : { ok: true, addresses: [host] };
  }
  if (typeof resolveHost !== 'function') {
    return { ok: false, reason: 'no DNS resolver available' };
  }
  let raw;
  try {
    raw = await resolveHost(host);
  } catch (err) {
    const detail = err?.code || err?.message || String(err);
    return { ok: false, reason: `DNS resolution failed for ${host} (${detail})` };
  }
  const list = Array.isArray(raw) ? raw : [raw];
  const addresses = list
    .map((entry) => (typeof entry === 'string' ? entry : entry && entry.address))
    .filter((address) => typeof address === 'string' && address !== '');
  if (addresses.length === 0) {
    return { ok: false, reason: `DNS resolution returned no addresses for ${host}` };
  }
  for (const address of addresses) {
    const reason = hostRejectionReason(bareHost(address));
    if (reason) {
      return { ok: false, reason: `${host} resolved to ${address} (${reason})` };
    }
  }
  return { ok: true, addresses };
}
