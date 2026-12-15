/**
 * API key authentication for the Atelier MCP.
 *
 * Keys are never stored. `ATELIER_API_KEYS` is a JSON secret that maps the
 * SHA-256 hex of a key to `{ "id": "...", "tier": "pro" | "studio" }`.
 */

export const TIERS = Object.freeze({
  public: { capacity: 15, refillPerSecond: 0.5, dailyQuota: 200 },
  pro: { capacity: 120, refillPerSecond: 5, dailyQuota: 2000 },
  studio: { capacity: 300, refillPerSecond: 10, dailyQuota: 20000 }
});

export async function sha256Hex(text) {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function parseKeyTable(env) {
  const raw = env?.ATELIER_API_KEYS;
  if (typeof raw !== 'string' || raw.trim() === '') return { table: {}, valid: true };
  try {
    const table = JSON.parse(raw);
    if (!table || typeof table !== 'object' || Array.isArray(table)) return { table: {}, valid: false };
    return { table, valid: true };
  } catch {
    return { table: {}, valid: false };
  }
}

/**
 * @returns {Promise<{ ok: true, tier: 'public'|'pro'|'studio', id: string } | { ok: false, status: number, message: string }>}
 */
export async function authenticate(request, env) {
  const header = request.headers.get('authorization');
  if (header === null) return { ok: true, tier: 'public', id: 'public' };

  const match = /^Bearer ([A-Za-z0-9._~+/=-]{16,256})$/.exec(header.trim());
  if (!match) return { ok: false, status: 401, message: 'Authorization must be a Bearer API key.' };

  const { table, valid } = parseKeyTable(env);
  if (!valid) return { ok: false, status: 503, message: 'Key registry is misconfigured.' };

  const hash = await sha256Hex(match[1]);
  const entry = Object.hasOwn(table, hash) ? table[hash] : null;
  if (
    !entry ||
    typeof entry !== 'object' ||
    typeof entry.id !== 'string' ||
    !Object.hasOwn(TIERS, entry.tier) ||
    entry.tier === 'public'
  ) {
    return { ok: false, status: 401, message: 'Unknown API key.' };
  }
  return { ok: true, tier: entry.tier, id: entry.id };
}
