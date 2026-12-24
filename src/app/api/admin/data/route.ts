import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';
import { isRequestAdminAuthenticated } from '@/lib/admin-auth';
import { ApiError, apiErrorResponse, providerFetch, readJson, requireRateLimit, requireSameOrigin, textField } from '@/lib/api-request';
import { DEFAULT_SELECTED_MODELS } from '@/lib/constants';
import { isModelId, supabaseServerConfig } from '@/lib/server-models';
import type { FeatureCategory } from '@/types';

function authorize(req: NextRequest) {
  if (!isRequestAdminAuthenticated(req)) throw new ApiError(403, 'باشقۇرغۇچى رۇخسىتى كېرەك.');
  requireSameOrigin(req);
  requireRateLimit(req, 'admin-data', 45);
}

function database(): SupabaseClient {
  const config = supabaseServerConfig();
  if (!config) throw new ApiError(503, 'باشقۇرۇش ساندانى مۇلازىمېتىردا تەڭشەلمىگەن.');
  return createClient(config.url, config.key, { auth: { autoRefreshToken: false, persistSession: false } });
}

function requireDatabaseSuccess(error: { code?: string } | null) {
  if (error) {
    console.error('Admin database operation failed', error.code);
    throw new ApiError(502, 'ساندان مەشغۇلاتى مەغلۇپ بولدى. سانداننىڭ ئۇلىنىشى ۋە جەدۋەل قۇرۇلمىسىنى تەكشۈرۈڭ.');
  }
}

export async function GET(req: NextRequest) {
  try {
    authorize(req);
    const db = database();
    const offset = Number(req.nextUrl.searchParams.get('offset') ?? '0');
    if (!Number.isSafeInteger(offset) || offset < 0 || offset > 1_000_000) throw new ApiError(400, 'بەت نومۇرى ئىناۋەتسىز.');
    const [profiles, history, configurations] = await Promise.all([
      db.from('profiles').select('id,email,username,full_name,role,created_at,generations_count', { count: 'exact' })
        .order('created_at', { ascending: false }).order('id').range(offset, offset + 99),
      offset ? Promise.resolve({ data: [], error: null }) : db.from('generation_history').select('id,category,created_at,model_used')
        .order('created_at', { ascending: false }).order('id').limit(50),
      offset ? Promise.resolve({ data: [], error: null }) : db.from('model_configs').select('category,model_id').eq('is_active', true),
    ]);
    requireDatabaseSuccess(profiles.error);
    requireDatabaseSuccess(history.error);
    requireDatabaseSuccess(configurations.error);
    const models = { ...DEFAULT_SELECTED_MODELS };
    for (const row of configurations.data ?? []) {
      if (Object.hasOwn(models, row.category) && isModelId(row.model_id)) {
        models[row.category as FeatureCategory] = row.model_id;
      }
    }
    const users = (profiles.data || []).map((row) => ({
      id: row.id, email: row.email, username: row.username || row.email.split('@')[0],
      fullName: row.full_name || row.username || row.email.split('@')[0],
      role: row.role === 'admin' ? 'admin' : 'user', createdAt: row.created_at,
      generationsCount: row.generations_count || 0,
    }));
    const logs = (history.data || []).map((row) => ({
      id: row.id, type: row.category, title: row.category, timestamp: Date.parse(row.created_at), modelUsed: row.model_used,
    }));
    return NextResponse.json({ users, logs, models, totalUsers: profiles.count ?? users.length }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return apiErrorResponse(error);
  }
}

async function latency(url: string | undefined, headers?: HeadersInit) {
  if (!url) return null;
  try {
    const start = performance.now();
    const res = await providerFetch(url, { headers }, 6_000);
    await res.body?.cancel().catch(() => {});
    return res.ok ? Math.round(performance.now() - start) : null;
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  try {
    authorize(req);
    const body = await readJson(req, 8192);
    if (body.action === 'latency') {
      const gemini = process.env.GEMINI_API_KEY;
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      const [openrouter, google, supabase] = await Promise.all([
        latency('https://openrouter.ai/api/v1/models'),
        latency(gemini ? 'https://generativelanguage.googleapis.com/v1beta/models?pageSize=1' : undefined, { 'x-goog-api-key': gemini || '' }),
        latency(url && key ? `${url.replace(/\/$/, '')}/auth/v1/health` : undefined, { apikey: key || '' }),
      ]);
      return NextResponse.json({ openrouter, gemini: google, supabase });
    }

    const db = database();
    switch (body.action) {
      case 'invite': {
        const email = textField(body.email, 'ئېلخەت ئادرېسى', 254);
        const username = textField(body.username, 'ئەزا نامى', 40);
        const fullName = textField(body.fullName, 'تولۇق ئىسىم', 80);
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ApiError(400, 'ئىناۋەتلىك ئېلخەت كىرگۈزۈڭ.');
        const { error } = await db.auth.admin.inviteUserByEmail(email, { data: { username, full_name: fullName } });
        requireDatabaseSuccess(error);
        break;
      }
      case 'delete':
      case 'role': {
        const id = textField(body.id, 'ئەزا كىملىكى', 36);
        if (!/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id)) throw new ApiError(400, 'ئەزا كىملىكى ئىناۋەتسىز.');
        if (body.action === 'delete') {
          const { error } = await db.auth.admin.deleteUser(id);
          requireDatabaseSuccess(error);
        } else {
          const role = body.role;
          if (role !== 'admin' && role !== 'user') throw new ApiError(400, 'ئەزا سالاھىيىتى ئىناۋەتسىز.');
          const { error } = await db.from('profiles').update({ role }).eq('id', id).select('id').single();
          requireDatabaseSuccess(error);
        }
        break;
      }
      case 'models': {
        if (!body.models || typeof body.models !== 'object') throw new ApiError(400, 'مودېل تەڭشىكى ئىناۋەتسىز.');
        const models = body.models as Record<string, unknown>;
        const rows = Object.keys(DEFAULT_SELECTED_MODELS).map((category) => {
          const model_id = textField(models[category], 'مودېل نامى', 160);
          if (!isModelId(model_id) || /^browser(?:-native)?:/.test(model_id) ||
              (category !== 'image' && model_id.startsWith('pollinations:')) ||
              (category === 'tts' && !/^gemini-direct:gemini-[\w.-]+-tts$/.test(model_id))) {
            throw new ApiError(400, `${category}: مودېل نامى ئىناۋەتسىز.`);
          }
          const provider = model_id.startsWith('gemini-direct:') ? 'gemini' : model_id.startsWith('pollinations:') ? 'pollinations' : 'openrouter';
          return { category, model_id, provider, is_active: true, updated_at: new Date().toISOString() };
        });
        const { error } = await db.from('model_configs').upsert(rows, { onConflict: 'category' });
        requireDatabaseSuccess(error);
        break;
      }
      default:
        throw new ApiError(400, 'مەشغۇلات تۈرى ئىناۋەتسىز.');
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
