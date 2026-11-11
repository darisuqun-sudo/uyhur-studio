import crypto from 'crypto';
import { NextRequest } from 'next/server';

export const ADMIN_COOKIE_NAME = 'aqil_admin_session';
const SESSION_DURATION_MS = 12 * 60 * 60 * 1000; // 12 hours

function getSigningSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    process.env.OPENROUTER_API_KEY ||
    process.env.GEMINI_API_KEY ||
    'aqil-hub-server-hmac-secret-key-2026-hardened'
  );
}

export function getExpectedAdminPin(): string {
  return (process.env.ADMIN_PIN || '8888').trim();
}

/**
 * Constant-time string comparison to prevent timing side-channel attacks.
 */
export function safeCompareStrings(input: string, expected: string): boolean {
  if (typeof input !== 'string' || typeof expected !== 'string') return false;
  const bufA = Buffer.from(input.trim(), 'utf8');
  const bufB = Buffer.from(expected.trim(), 'utf8');
  if (bufA.length !== bufB.length) {
    // Perform dummy comparison to keep execution time constant
    crypto.timingSafeEqual(bufB, bufB);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Creates a cryptographically signed admin session token.
 */
export function createAdminSessionToken(): string {
  const expiresAt = Date.now() + SESSION_DURATION_MS;
  const nonce = crypto.randomBytes(16).toString('hex');
  const payload = `admin.${expiresAt}.${nonce}`;
  const signature = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('hex');
  return `${payload}.${signature}`;
}

/**
 * Verifies a signed admin session token.
 */
export function verifyAdminSessionToken(token?: string | null): boolean {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 4) return false;

  const [role, expiresAtStr, nonce, providedSig] = parts;
  if (role !== 'admin' || !expiresAtStr || !nonce || !providedSig) return false;

  const expiresAt = Number(expiresAtStr);
  if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) {
    return false;
  }

  const payload = `${role}.${expiresAtStr}.${nonce}`;
  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('hex');

  return safeCompareStrings(providedSig, expectedSig);
}

/**
 * Checks if an incoming NextRequest has a valid HttpOnly admin session cookie.
 */
export function isRequestAdminAuthenticated(req: NextRequest): boolean {
  const token = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(token);
}
