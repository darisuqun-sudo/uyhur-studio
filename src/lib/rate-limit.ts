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

      validTimestamps.push(now);
      tokenCache.set(token, validTimestamps);

      // Simple LRU cache size bounding
      if (tokenCache.size > options.uniqueTokenPerInterval) {
        const oldestKey = tokenCache.keys().next().value;
        if (oldestKey) tokenCache.delete(oldestKey);
      }

      return { success: true, remaining: limit - validTimestamps.length };
    },
  };
}

export const apiRateLimiter = rateLimit({
  interval: 60 * 1000, // 60 seconds
  uniqueTokenPerInterval: 1000,
});

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return req.headers.get('x-real-ip') || '127.0.0.1';
}
