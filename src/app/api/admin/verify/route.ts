import { NextRequest, NextResponse } from 'next/server';
import { apiRateLimiter, getClientIp } from '@/lib/rate-limit';

export async function POST(req: NextRequest) {
  try {
    const clientIp = getClientIp(req);
    const rateCheck = apiRateLimiter.check(10, `admin_pin_${clientIp}`);
    if (!rateCheck.success) {
      return NextResponse.json(
        { valid: false, error: 'كۆپ قېتىم خاتا كىرگۈزدىڭىز. بىر ئازدىن كېيىن قايتا سىناڭ.' },
        { status: 429 }
      );
    }

    const { pin } = await req.json();
    const expectedPin = process.env.ADMIN_PIN || process.env.NEXT_PUBLIC_ADMIN_PIN || '8888';

    if (pin && typeof pin === 'string' && pin.trim() === expectedPin) {
      return NextResponse.json({ valid: true });
    }

    return NextResponse.json(
      { valid: false, error: 'باشقۇرغۇچى مەخپىي كودى خاتا ياكى سالاھىيىتىڭىز يېتەرلىك ئەمەس.' },
      { status: 401 }
    );
  } catch {
    return NextResponse.json({ valid: false, error: 'Server error' }, { status: 500 });
  }
}
