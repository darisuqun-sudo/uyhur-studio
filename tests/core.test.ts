import test from 'node:test';
import assert from 'node:assert/strict';
import { extractPosterHighlights, extractStudioCopy, limitStudioText } from '../src/lib/studio-copy.ts';
import { convertToUyghurArabicScript } from '../src/lib/uyghur-script.ts';
import { getClientIp, rateLimit } from '../src/lib/rate-limit.ts';
import { createAdminSessionToken, getExpectedAdminPin, safeCompareStrings, verifyAdminSessionToken } from '../src/lib/admin-auth.ts';
import { encodeQrMatrix } from '../src/lib/qr-matrix.ts';

test('limitStudioText removes emojis, collapses whitespace, and clips at word boundary', () => {
  assert.equal(limitStudioText('  ساپ 🌸  تەبىئىي   مەھسۇلات  ', 50), 'ساپ تەبىئىي مەھسۇلات');
  const clipped = limitStudioText('بىرىنچى ئىككىنچى ئۈچىنچى تۆتىنچى', 20);
  assert.ok(clipped.length <= 20);
  assert.ok(!clipped.endsWith(' '));
});

test('extractStudioCopy parses product name, bullets, and storage note', () => {
  const raw = `گىياھ مېيى
• 30 مىللىلىتىرلىق ئەينەك قۇتا
• قاپقىقى بۇرمىلىنىپ ئېچىلىدۇ
ساقلاش: سالقىن ۋە قۇرغاق جايدا ساقلاڭ.`;

  const copy = extractStudioCopy(raw);
  assert.equal(copy.productName, 'گىياھ مېيى');
  assert.deepEqual(copy.highlights, ['30 مىللىلىتىرلىق ئەينەك قۇتا', 'قاپقىقى بۇرمىلىنىپ ئېچىلىدۇ']);
  assert.equal(copy.usageNote, 'سالقىن ۋە قۇرغاق جايدا ساقلاڭ.');
});

test('extractPosterHighlights deduplicates and excludes product title and notes', () => {
  const raw = `گىياھ مېيى:
1. ساپ تەبىئىي تەركىب.
2. ساپ تەبىئىي تەركىب.
ئەسكەرتىش: سالقىن جايدا ساقلاڭ.`;
  const highlights = extractPosterHighlights(raw, 'گىياھ مېيى');
  assert.deepEqual(highlights, ['ساپ تەبىئىي تەركىب.']);
});

test('convertToUyghurArabicScript converts Cyrillic and Latin Uyghur accurately', () => {
  assert.equal(convertToUyghurArabicScript('uyghurche'), 'ئۇيغۇرچە');
  assert.equal(convertToUyghurArabicScript('qeshqer'), 'قەشقەر');
  assert.equal(convertToUyghurArabicScript('Яхшимусиз?'), 'ياخشىمۇسىز؟');
  assert.equal(convertToUyghurArabicScript('ساپ تەبىئىي'), 'ساپ تەبىئىي');
});

test('rateLimit enforces per-window cap cleanly', () => {
  const limiter = rateLimit({ interval: 60_000, uniqueTokenPerInterval: 5 });
  assert.equal(limiter.check(2, 'ip-1').success, true);
  assert.equal(limiter.check(2, 'ip-1').success, true);
  assert.equal(limiter.check(2, 'ip-1').success, false);
  assert.equal(limiter.check(2, 'ip-2').success, true);
});

test('getClientIp reads Vercel header safely when VERCEL=1', () => {
  const prev = process.env.VERCEL;
  process.env.VERCEL = '1';
  const req = new Request('https://example.com', {
    headers: { 'x-vercel-forwarded-for': '203.0.113.5, 10.0.0.1' },
  });
  assert.equal(getClientIp(req), '203.0.113.5');
  process.env.VERCEL = prev;
});

test('admin-auth token signing and timing-safe verification', () => {
  const prevSecret = process.env.ADMIN_SESSION_SECRET;
  process.env.ADMIN_SESSION_SECRET = 'test_secret_at_least_32_characters_long_1234';
  const token = createAdminSessionToken();
  assert.equal(verifyAdminSessionToken(token), true);
  assert.equal(verifyAdminSessionToken(`${token.slice(0, -1)}x`), false);
  assert.equal(safeCompareStrings('abc123', 'abc123'), true);
  assert.equal(safeCompareStrings('abc123', 'abc124'), false);
  const prevPin = process.env.ADMIN_PIN;
  const prevPass = process.env.ADMIN_PASSWORD;
  delete process.env.ADMIN_PASSWORD;
  process.env.ADMIN_PIN = 'short_pin';
  assert.equal(getExpectedAdminPin(), null);
  process.env.ADMIN_PIN = 'valid_12_char_pin';
  assert.equal(getExpectedAdminPin(), 'valid_12_char_pin');
  process.env.ADMIN_PIN = prevPin;
  if (prevPass !== undefined) process.env.ADMIN_PASSWORD = prevPass;
  process.env.ADMIN_SESSION_SECRET = prevSecret;
});

test('encodeQrMatrix creates valid finder/timing/dark modules and handles capacity bounds', () => {
  const m1 = encodeQrMatrix('https://wa.me/905313749599');
  assert.ok(m1);
  assert.equal(m1.length, 25);
  assert.equal(m1[0][0], true);
  assert.equal(m1[6][6], true);
  assert.equal(m1[0][24], true);
  assert.equal(m1[24][0], true);
  assert.equal(m1[m1.length - 8][8], true);
  assert.equal(encodeQrMatrix('   '), null);
  assert.equal(encodeQrMatrix('a'.repeat(120)), null);
});
