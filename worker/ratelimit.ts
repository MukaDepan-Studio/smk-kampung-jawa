/** Fixed-window counters in KV. Used for the public SPDK endpoints. */

interface Counter {
  n: number;
  t: number;
}

/**
 * Counts one attempt against `key`. Returns the seconds to wait when the limit
 * is exceeded, or `null` when the attempt is allowed.
 */
export async function hitLimit(
  env: Env,
  key: string,
  limit: number,
  windowSeconds: number,
): Promise<number | null> {
  const now = Date.now();
  const raw = await env.CACHE.get(key).catch(() => null);

  let counter: Counter | null = null;
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as unknown;
      if (typeof parsed === 'object' && parsed !== null) {
        const record = parsed as Record<string, unknown>;
        if (typeof record.n === 'number' && typeof record.t === 'number') {
          counter = { n: record.n, t: record.t };
        }
      }
    } catch {
      counter = null;
    }
  }

  const next: Counter =
    counter === null || counter.t <= now
      ? { n: 1, t: now + windowSeconds * 1000 }
      : { n: counter.n + 1, t: counter.t };

  const ttl = Math.max(1, Math.ceil((next.t - now) / 1000));
  await env.CACHE.put(key, JSON.stringify(next), { expirationTtl: ttl }).catch(() => undefined);

  if (next.n > limit) return Math.max(1, Math.ceil((next.t - now) / 1000));
  return null;
}
