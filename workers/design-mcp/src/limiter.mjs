/**
 * Durable Object token-bucket + per-UTC-day quota limiter for the Atelier MCP.
 *
 * Fail closed in production: requires the `RATE_LIMITER` Durable Object binding.
 * Only sets up the in-memory fallback when `ATELIER_DEV_ALLOW_IN_MEMORY_LIMITER === '1'`.
 */

export const DO_IDLE_TTL_MS = 48 * 60 * 60 * 1000;

export function normalizeClientIp(rawIp) {
  if (!rawIp || typeof rawIp !== 'string') return 'anonymous';
  const ip = rawIp.trim().toLowerCase().split('%')[0];
  if (!ip) return 'anonymous';

  // IPv4 or IPv4-mapped address without multiple colons
  if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(ip)) return `v4:${ip}`;

  // Expand IPv6 zero compression and bucket by /64 network prefix so a single /64 allocation cannot bypass quotas.
  if (ip.includes(':')) {
    const parts = ip.split('::');
    if (parts.length > 2) return `raw:${ip.slice(0, 64)}`;
    const left = parts[0] ? parts[0].split(':').filter(Boolean) : [];
    const right = parts[1] ? parts[1].split(':').filter(Boolean) : [];
    const missing = parts.length === 2 ? Math.max(0, 8 - (left.length + right.length)) : 0;
    const groups = [...left, ...Array(missing).fill('0'), ...right].map((g) => g.padStart(4, '0'));
    if (groups.length >= 4 && groups.every((g) => /^[0-9a-f]{4}$/.test(g))) {
      return `v6:${groups.slice(0, 4).join(':')}::/64`;
    }
  }
  return `raw:${ip.slice(0, 64)}`;
}

export function consume(state, now, { capacity, refillPerSecond, dailyQuota }) {
  const day = Math.floor(now / 86_400_000);
  const prev = state ?? { tokens: capacity, at: now, day, count: 0 };

  const elapsed = Math.max(0, (now - prev.at) / 1000);
  const tokens = Math.min(capacity, prev.tokens + elapsed * refillPerSecond);
  const count = prev.day === day ? prev.count : 0;

  if (count >= dailyQuota) {
    const msToMidnight = (day + 1) * 86_400_000 - now;
    return {
      allowed: false,
      reason: 'daily-quota',
      retryAfterSeconds: Math.max(1, Math.ceil(msToMidnight / 1000)),
      state: { tokens, at: now, day, count }
    };
  }
  if (tokens < 1) {
    return {
      allowed: false,
      reason: 'rate',
      retryAfterSeconds: Math.max(1, Math.ceil((1 - tokens) / refillPerSecond)),
      state: { tokens, at: now, day, count }
    };
  }
  return { allowed: true, state: { tokens: tokens - 1, at: now, day, count: count + 1 } };
}

const memory = new Map();
const MEMORY_MAX_KEYS = 5000;

export function resetMemoryLimiter() {
  memory.clear();
}

async function memoryLimit(key, tierSettings, now) {
  const result = consume(memory.get(key), now, tierSettings);
  memory.delete(key);
  memory.set(key, result.state);
  while (memory.size > MEMORY_MAX_KEYS) memory.delete(memory.keys().next().value);
  return result;
}

export async function limit(env, key, tierSettings, now = Date.now()) {
  const ns = env?.RATE_LIMITER;
  if (!ns) {
    if (env?.ATELIER_DEV_ALLOW_IN_MEMORY_LIMITER === '1') {
      return memoryLimit(key, tierSettings, now);
    }
    throw new Error('RATE_LIMITER binding is required.');
  }
  const stub = ns.get(ns.idFromName(key));
  const response = await stub.fetch('https://limiter/consume', {
    method: 'POST',
    body: JSON.stringify({ now, tierSettings })
  });
  if (!response.ok) throw new Error(`limiter unavailable (${response.status})`);
  return response.json();
}

export class RateLimiter {
  constructor(state) {
    this.state = state;
  }

  async fetch(request) {
    const { now, tierSettings } = await request.json();
    const current = (await this.state.storage.get('bucket')) ?? null;
    const result = consume(current, now, tierSettings);
    await this.state.storage.put('bucket', result.state);
    if (typeof this.state.storage.setAlarm === 'function') {
      const existingAlarm = typeof this.state.storage.getAlarm === 'function' ? await this.state.storage.getAlarm() : null;
      // Extend idle TTL only when unset or past half-life so active users aren't wiped mid-day without writing an alarm every call.
      if (!existingAlarm || existingAlarm < now + DO_IDLE_TTL_MS / 2) {
        await this.state.storage.setAlarm(now + DO_IDLE_TTL_MS);
      }
    }
    return Response.json(result);
  }

  async alarm() {
    await this.state.storage.deleteAll();
  }
}
