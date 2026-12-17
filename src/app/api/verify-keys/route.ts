import { NextRequest, NextResponse } from 'next/server';
import { ApiError, apiErrorResponse, providerFetch, readJson, readProviderKeys, requireRateLimit } from '@/lib/api-request';

type KeyResult = { valid: boolean; message: string };

async function verify(url: string, headers: HeadersInit): Promise<KeyResult> {
  try {
    const response = await providerFetch(url, { headers }, 8_000);
    await response.body?.cancel().catch(() => {});
    return response.ok
      ? { valid: true, message: 'API ئاچقۇچى ئىناۋەتلىك.' }
      : { valid: false, message: `API ئاچقۇچى تەكشۈرۈلمىدى (${response.status}).` };
  } catch (error) {
    return { valid: false, message: error instanceof ApiError ? error.message : 'تور ئۇلىنىشى مەغلۇپ بولدى.' };
  }
}

export async function POST(req: NextRequest) {
  try {
    requireRateLimit(req, 'verify-keys', 12);
    const keys = readProviderKeys(await readJson(req, 4096));
    if (!keys.openRouterApiKey && !keys.geminiApiKey) throw new ApiError(400, 'تەكشۈرىدىغان API ئاچقۇچىنى كىرگۈزۈڭ.');
    const [openRouter, gemini] = await Promise.all([
      keys.openRouterApiKey ? verify('https://openrouter.ai/api/v1/key', { Authorization: `Bearer ${keys.openRouterApiKey}` }) : undefined,
      keys.geminiApiKey ? verify('https://generativelanguage.googleapis.com/v1beta/models?pageSize=1', { 'x-goog-api-key': keys.geminiApiKey }) : undefined,
    ]);
    return NextResponse.json({ results: { openRouter, gemini } });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
