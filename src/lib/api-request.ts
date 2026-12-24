import { NextRequest, NextResponse } from 'next/server';
import { isRequestAdminAuthenticated } from './admin-auth';
import { apiRateLimiter, checkDistributedRateLimit, getClientIp } from './rate-limit';
import { configuredModel, isModelId } from './server-models';
import type { FeatureCategory } from '@/types';

export const DEFAULT_TEXT_MODEL = 'google/gemini-3.5-flash-lite';
export const MEDIA_REQUEST_BYTES = 4 * 1024 * 1024 + 32 * 1024;
const MAX_TEXT_REQUEST_BYTES = 256 * 1024;

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export function apiErrorResponse(error: unknown) {
  if (error instanceof ApiError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  console.error('Unexpected API error', error instanceof Error ? error.name : 'unknown');
  return NextResponse.json({ error: 'مۇلازىمېتىردا خاتالىق كۆرۈلدى.' }, { status: 500 });
}

export function requireRateLimit(req: Request, category: string, limit: number) {
  if (!apiRateLimiter.check(limit, `${category}:${getClientIp(req)}`).success) {
    throw new ApiError(429, 'بەك كۆپ تەلەپ ئەۋەتىلدى. بىر مىنۇتتىن كېيىن قايتا سىناڭ.');
  }
}

export function requireSameOrigin(req: NextRequest) {
  const origin = req.headers.get('origin');
  const site = req.headers.get('sec-fetch-site');
  const requestHost = req.headers.get('host') ?? req.nextUrl.host;
  const originHost = origin && URL.canParse(origin) ? new URL(origin).host : null;
  if ((site && site !== 'same-origin' && site !== 'none') ||
      (origin && originHost !== requestHost)) {
    throw new ApiError(403, 'تەلەپنىڭ كېلىش مەنبەسى ئىناۋەتسىز.');
  }
}

export async function readJson(req: Request, limit = MAX_TEXT_REQUEST_BYTES): Promise<Record<string, unknown>> {
  if (Number(req.headers.get('content-length')) > limit) {
    throw new ApiError(413, 'ئەۋەتىلگەن مەزمۇن بەك چوڭ.');
  }
  const reader = req.body?.getReader();
  if (!reader) throw new ApiError(400, 'JSON مەزمۇنى كېرەك.');

  let bytes = 0;
  let text = '';
  const decoder = new TextDecoder();
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > limit) {
        await reader.cancel().catch(() => {});
        throw new ApiError(413, 'ئەۋەتىلگەن مەزمۇن بەك چوڭ.');
      }
      text += decoder.decode(value, { stream: true });
    }
    const parsed: unknown = JSON.parse(text + decoder.decode());
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
  } catch (error) {
    if (error instanceof ApiError) throw error;
  } finally {
    reader.releaseLock();
  }
  throw new ApiError(400, 'JSON مەزمۇنى ئىناۋەتسىز.');
}

export function textField(value: unknown, label: string, limit: number, fallback?: string): string {
  if (value === undefined && fallback !== undefined) return fallback;
  if (typeof value !== 'string' || (!value.trim() && fallback === undefined)) {
    throw new ApiError(400, `${label} كىرگۈزۈڭ.`);
  }
  if (value.length > limit) throw new ApiError(400, `${label} بەك ئۇزۇن (ئەڭ كۆپ ${limit} ھەرپ).`);
  return value.trim();
}

export function choiceField<T extends string>(value: unknown, choices: readonly T[], fallback: T): T {
  if (value === undefined) return fallback;
  const choice = choices.find((item) => item === value);
  if (!choice) throw new ApiError(400, 'تاللانغان قىممەت ئىناۋەتسىز.');
  return choice;
}

export function readProviderKeys(body: Record<string, unknown>) {
  const apiKey = textField(body.apiKey, 'API ئاچقۇچى', 512, '');
  const openRouterApiKey = textField(body.openRouterApiKey, 'OpenRouter API ئاچقۇچى', 512, '')
    || (apiKey.startsWith('sk-') ? apiKey : '');
  const geminiApiKey = textField(body.geminiApiKey, 'Gemini API ئاچقۇچى', 512, '')
    || (apiKey.startsWith('AIza') ? apiKey : '');
  if ([openRouterApiKey, geminiApiKey].some((key) => /\s/.test(key))) {
    throw new ApiError(400, 'API ئاچقۇچى ئىناۋەتسىز.');
  }
  return { openRouterApiKey, geminiApiKey };
}

export async function requireSharedQuota(req: Request, isAdmin: boolean, scope = 'public-ai') {
  if (isAdmin) return;
  const parsed = Number(process.env.PUBLIC_AI_HOURLY_LIMIT);
  const hourlyLimit = Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 30;
  const check = await checkDistributedRateLimit(`${scope}:${getClientIp(req)}`, hourlyLimit, 3600);
  if (!check.success) {
    throw new ApiError(
      429,
      'ئورتاق مۇلازىمېتىر ئىشلىتىش چېكىگە يەتتى. بىر سائەتتىن كېيىن قايتا سىناڭ ياكى «تەڭشەك» بېتىدە ئۆز API ئاچقۇچىڭىزنى كىرگۈزۈڭ.',
    );
  }
}

export async function readAIOptions(req: NextRequest, body: Record<string, unknown>, defaultModel = DEFAULT_TEXT_MODEL, category?: FeatureCategory) {
  const model = textField(body.model, 'مودېل', 160, defaultModel);
  if (!isModelId(model)) {
    throw new ApiError(400, 'مودېل نامى ئىناۋەتسىز.');
  }
  const keys = readProviderKeys(body);
  // A visitor's own key always takes precedence. Shared server credentials are
  // opt-in for visitors and limited to the server-selected model and hourly quota.
  const isAdmin = isRequestAdminAuthenticated(req);
  const useServerKeys = !keys.openRouterApiKey && !keys.geminiApiKey &&
    (isAdmin || process.env.ALLOW_PUBLIC_AI === 'true');
  if (useServerKeys) {
    await requireSharedQuota(req, isAdmin);
    const openRouterApiKey = process.env.OPENROUTER_API_KEY?.trim() || '';
    const geminiApiKey = process.env.GEMINI_API_KEY?.trim() || '';
    const serverModel = isAdmin ? model : category ? await configuredModel(category, defaultModel) : defaultModel;
    return {
      isAdmin,
      model: serverModel === 'gemini-direct:gemini-3.5-flash-lite' && !geminiApiKey && openRouterApiKey
        ? DEFAULT_TEXT_MODEL : serverModel,
      openRouterApiKey,
      geminiApiKey,
    };
  }
  return {
    isAdmin,
    model: model === 'gemini-direct:gemini-3.5-flash-lite' && !keys.geminiApiKey && keys.openRouterApiKey
      ? DEFAULT_TEXT_MODEL : model,
    ...keys,
  };
}

export function noProviderKey(provider?: string): never {
  const name = provider ? `${provider} ` : '';
  throw new ApiError(503, `بۇ ئىقتىدارغا ${name}API ئاچقۇچى كېرەك. «تەڭشەك» بېتىگە كىرگۈزۈپ قايتا سىناڭ.`);
}

export async function providerFetch(url: string, init: RequestInit, timeout = 45_000) {
  try {
    const deadline = AbortSignal.timeout(timeout);
    const signal = init.signal ? AbortSignal.any([init.signal, deadline]) : deadline;
    return await fetch(url, { ...init, cache: 'no-store', signal });
  } catch (error) {
    if (error instanceof Error && (error.name === 'TimeoutError' || error.name === 'AbortError')) {
      throw new ApiError(504, 'مۇلازىمېتىر بەلگىلەنگەن ۋاقىتتا جاۋاب بەرمىدى. قايتا سىناڭ.');
    }
    throw new ApiError(502, 'مۇلازىمېتىرغا ئۇلىنىش مەغلۇپ بولدى. قايتا سىناڭ.');
  }
}

export function checkProviderResponse(response: Response, provider: string) {
  if (response.ok) return;
  if (response.status === 401 || response.status === 403) {
    throw new ApiError(502, `${provider} ئاچقۇچى ياكى مودېل رۇخسىتىنى تەكشۈرۈڭ.`);
  }
  if (response.status === 429 || response.status === 402) {
    throw new ApiError(response.status, `${provider} ھېسابات چېكىگە يەتتى ياكى قالدۇق سومما يېتەرلىك ئەمەس.`);
  }
  throw new ApiError(502, `${provider} تەلەپنى تاماملىيالمىدى (${response.status}). مودېل ۋە تەڭشەكنى تەكشۈرۈڭ.`);
}
