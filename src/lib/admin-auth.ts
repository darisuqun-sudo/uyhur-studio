import crypto from 'crypto';
import type { NextRequest } from 'next/server';

export const ADMIN_COOKIE_NAME = 'aqil_admin_session';
const SESSION_DURATION_MS = 12 * 60 * 60 * 1000; // 12 hours

function getSigningSecret(): string | null {
  const secret = process.env.ADMIN_SESSION_SECRET?.trim();
  return secret && secret.length >= 32 ? secret : null;
}

export function getExpectedAdminPin(): string | null {
  const password = (process.env.ADMIN_PASSWORD || process.env.ADMIN_PIN)?.trim();
  return password && password.length >= 12 && getSigningSecret() ? password : null;
}

/**
 * Constant-time string comparison to prevent timing side-channel attacks.
 */
export function safeCompareStrings(input: string, expected: string): boolean {
  if (typeof input !== 'string' || typeof expected !== 'string') return false;
  const bufA = crypto.createHash('sha256').update(input).digest();
  const bufB = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Creates a cryptographically signed admin session token.
 */
export function createAdminSessionToken(): string {
  const secret = getSigningSecret();
  if (!secret) throw new Error('Admin authentication is unconfigured');
  const expiresAt = Date.now() + SESSION_DURATION_MS;
  const nonce = crypto.randomBytes(16).toString('hex');
  const payload = `admin.${expiresAt}.${nonce}`;
  const signature = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');
  return `${payload}.${signature}`;
}

/**
 * Verifies a signed admin session token.
 */
export function verifyAdminSessionToken(token?: string | null): boolean {
  const secret = getSigningSecret();
  if (!secret || !token || !/^(admin)\.[0-9]{13}\.[0-9a-f]{32}\.[0-9a-f]{64}$/.test(token)) return false;
  const parts = token.split('.');
  if (parts.length !== 4) return false;

  const [role, expiresAtStr, nonce, providedSig] = parts;
  if (role !== 'admin' || !expiresAtStr || !nonce || !providedSig) return false;

  const expiresAt = Number(expiresAtStr);
  if (!Number.isFinite(expiresAt) || Date.now() >= expiresAt) {
    return false;
  }

  const payload = `${role}.${expiresAtStr}.${nonce}`;
  const expectedSig = crypto
    .createHmac('sha256', secret)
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
