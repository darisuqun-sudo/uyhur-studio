import { NextRequest, NextResponse } from 'next/server';
import { ApiError, apiErrorResponse, readJson, requireRateLimit, requireSameOrigin, textField } from '@/lib/api-request';
import {
  ADMIN_COOKIE_NAME, createAdminSessionToken, getExpectedAdminPin,
  isRequestAdminAuthenticated, safeCompareStrings,
} from '@/lib/admin-auth';

const cookieOptions = {
  httpOnly: true,
  sameSite: 'strict' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
};

export function GET(req: NextRequest) {
  return NextResponse.json(
    { authenticated: isRequestAdminAuthenticated(req) },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}

export async function POST(req: NextRequest) {
  try {
    requireSameOrigin(req);
    const expected = getExpectedAdminPin();
    if (!expected) throw new ApiError(503, 'باشقۇرغۇچى كىرىشى مۇلازىمېتىردا تېخى تەڭشەلمىگەن.');
    requireRateLimit(req, 'admin-login', 5);
    const body = await readJson(req, 4096);
    const password = textField(body.pin, 'باشقۇرغۇچى پارولى', 256);
    if (!safeCompareStrings(password, expected)) throw new ApiError(401, 'باشقۇرغۇچى پارولى خاتا.');
    const response = NextResponse.json({ valid: true, authenticated: true });
    response.cookies.set(ADMIN_COOKIE_NAME, createAdminSessionToken(), { ...cookieOptions, maxAge: 12 * 60 * 60 });
    return response;
  } catch (error) {
    return apiErrorResponse(error);
  }
}

export function DELETE(req: NextRequest) {
  try {
    requireSameOrigin(req);
    const response = NextResponse.json({ authenticated: false });
    response.cookies.set(ADMIN_COOKIE_NAME, '', { ...cookieOptions, maxAge: 0 });
    return response;
  } catch (error) {
    return apiErrorResponse(error);
  }
}
