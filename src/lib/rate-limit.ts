/**
 * Lightweight in-memory rate limiter for Next.js API Routes.
 * Protects endpoints from automated abuse and denial of service.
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

export function getClientIp(req: Request): string {
  const header = process.env.VERCEL === '1' ? 'x-vercel-forwarded-for' : process.env.TRUSTED_CLIENT_IP_HEADER;
  return (header && req.headers.get(header)?.split(',')[0].trim().slice(0, 64)) || 'unknown';
}
