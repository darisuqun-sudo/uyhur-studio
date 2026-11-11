import { NextRequest, NextResponse } from 'next/server';
import { apiRateLimiter, getClientIp } from '@/lib/rate-limit';
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  getExpectedAdminPin,
  isRequestAdminAuthenticated,
  safeCompareStrings,
} from '@/lib/admin-auth';

export async function GET(req: NextRequest) {
  const authenticated = isRequestAdminAuthenticated(req);
  return NextResponse.json(
    { authenticated },
    {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate',
      },
    }
  );
}

export async function POST(req: NextRequest) {
  try {
    const clientIp = getClientIp(req);
    const rateCheck = apiRateLimiter.check(5, `admin_pin_${clientIp}`);
    if (!rateCheck.success) {
      return NextResponse.json(
        {
          valid: false,
          authenticated: false,
          error: 'بىخەتەرلىك قوغداش: كۆپ قېتىم خاتا كىرگۈزدىڭىز. 1 مىنۇتتىن كېيىن قايتا سىناڭ.',
        },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const pin = typeof body?.pin === 'string' ? body.pin.trim() : '';
    const expectedPin = getExpectedAdminPin();

    if (pin && safeCompareStrings(pin, expectedPin)) {
      const token = createAdminSessionToken();
      const response = NextResponse.json({ valid: true, authenticated: true });

      response.cookies.set({
        name: ADMIN_COOKIE_NAME,
        value: token,
        httpOnly: true,
        sameSite: 'strict',
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        maxAge: 12 * 60 * 60, // 12 hours
      });

      return response;
    }

    return NextResponse.json(
      {
        valid: false,
        authenticated: false,
        error: 'باشقۇرغۇچى مەخپىي شىفىرى خاتا! باشقۇرغۇچىدىن باشقا زىيارەتچىلەرنىڭ كىرىشى چەكلىنىدۇ.',
      },
      { status: 401 }
    );
  } catch {
    return NextResponse.json(
      { valid: false, authenticated: false, error: 'مۇلازىمېتىردا خاتالىق كۆرۈلدى.' },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({ authenticated: false });
  response.cookies.set({
    name: ADMIN_COOKIE_NAME,
    value: '',
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
  return response;
}
