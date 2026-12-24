/**
 * Rate limiter for Next.js API Routes.
 * Supports distributed Upstash Redis REST limits when configured, with an
 * in-memory sliding-window fallback for local or single-instance deployments.
 */

interface RateLimitOptions {
  interval: number; // in milliseconds
  uniqueTokenPerInterval: number; // max tokens tracked in memory
}

export function rateLimit(options: RateLimitOptions) {
  const tokenCache = new Map<string, number[]>();

  return {
    check: (limit: number, token: string): { success: boolean; remaining: number } => {
      const now = Date.now();
      const windowStart = now - options.interval;

      const timestamps = tokenCache.get(token) || [];
      const validTimestamps = timestamps.filter((t) => t > windowStart);

      if (validTimestamps.length >= limit) {
        return { success: false, remaining: 0 };
      }

      if (!tokenCache.has(token) && tokenCache.size >= options.uniqueTokenPerInterval) {
        for (const [key, entries] of tokenCache) {
          if ((entries.at(-1) ?? 0) <= windowStart) tokenCache.delete(key);
        }
        if (tokenCache.size >= options.uniqueTokenPerInterval) {
          return { success: false, remaining: 0 };
        }
      }
      validTimestamps.push(now);
      tokenCache.set(token, validTimestamps);

      return { success: true, remaining: limit - validTimestamps.length };
    },
  };
}

export const apiRateLimiter = rateLimit({
  interval: 60 * 1000, // 60 seconds
  uniqueTokenPerInterval: 1000,
});

export const sharedHourlyLimiter = rateLimit({
  interval: 60 * 60 * 1000, // 60 minutes
  uniqueTokenPerInterval: 2000,
});

/**
 * Checks a fixed/sliding quota against Upstash Redis REST if configured,
 * falling back to the local in-memory hourly limiter cleanly.
 */
export async function checkDistributedRateLimit(
  token: string,
  limit: number,
  windowSeconds: number,
): Promise<{ success: boolean; remaining: number }> {
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL?.trim().replace(/\/$/, '');
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

  if (redisUrl && redisToken) {
    try {
      const bucket = Math.floor(Date.now() / (windowSeconds * 1000));
      const key = `rl:${token}:${bucket}`;
      const res = await fetch(`${redisUrl}/pipeline`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${redisToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify([
          ['INCR', key],
          ['EXPIRE', key, windowSeconds, 'NX'],
        ]),
        cache: 'no-store',
        signal: AbortSignal.timeout(1500),
      });
      if (res.ok) {
        const payload = (await res.json()) as Array<{ result?: number }>;
        const count = Number(payload?.[0]?.result ?? 0);
        if (Number.isFinite(count) && count > 0) {
          return {
            success: count <= limit,
            remaining: Math.max(0, limit - count),
          };
        }
      }
    } catch {
      // Fall back to in-memory limiter if Upstash is temporarily unreachable
    }
  }

  return sharedHourlyLimiter.check(limit, token);
}

export function getClientIp(req: Request): string {
  const header = process.env.VERCEL === '1' ? 'x-vercel-forwarded-for' : process.env.TRUSTED_CLIENT_IP_HEADER;
  return (header && req.headers.get(header)?.split(',')[0].trim().slice(0, 64)) || 'unknown';
}
