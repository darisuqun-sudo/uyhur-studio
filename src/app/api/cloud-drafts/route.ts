import { NextRequest, NextResponse } from 'next/server';
import { isRequestAdminAuthenticated } from '@/lib/admin-auth';
import { ApiError, apiErrorResponse, readJson, requireRateLimit, requireSameOrigin, textField } from '@/lib/api-request';
import { supabaseServerConfig } from '@/lib/server-models';

const CLOUD_SETTINGS_KEY = 'studio_cloud_drafts';
const MAX_CLOUD_DRAFTS = 12;

interface CloudDraftEntry {
  id: string;
  name: string;
  savedAt: number;
  data: Record<string, unknown>;
}

function getStorageMode(): 'vercel-blob' | 'supabase' | null {
  if (process.env.BLOB_READ_WRITE_TOKEN?.trim()) return 'vercel-blob';
  if (supabaseServerConfig()) return 'supabase';
  return null;
}

async function readSupabaseCloudDrafts(): Promise<CloudDraftEntry[]> {
  const config = supabaseServerConfig();
  if (!config) return [];
  const res = await fetch(`${config.url}/rest/v1/system_settings?select=value&key=eq.${CLOUD_SETTINGS_KEY}&limit=1`, {
    headers: config.headers,
    cache: 'no-store',
    signal: AbortSignal.timeout(3000),
  });
  if (!res.ok) return [];
  const rows = (await res.json()) as Array<{ value?: unknown }>;
  const list = rows?.[0]?.value;
  return Array.isArray(list) ? (list as CloudDraftEntry[]) : [];
}

async function writeSupabaseCloudDrafts(entries: CloudDraftEntry[]) {
  const config = supabaseServerConfig();
  if (!config) throw new ApiError(503, 'بۇلۇت ساندانى تەڭشەلمىگەن.');
  config.headers.set('Content-Type', 'application/json');
  config.headers.set('Prefer', 'resolution=merge-duplicates');
  const res = await fetch(`${config.url}/rest/v1/system_settings`, {
    method: 'POST',
    headers: config.headers,
    body: JSON.stringify({ key: CLOUD_SETTINGS_KEY, value: entries, updated_at: new Date().toISOString() }),
    signal: AbortSignal.timeout(4000),
  });
  if (!res.ok) throw new ApiError(502, 'بۇلۇت قېلىپىنى ساقلاش مەغلۇپ بولدى.');
}

async function listBlobCloudDrafts(token: string): Promise<CloudDraftEntry[]> {
  const res = await fetch('https://blob.vercel-storage.com/?prefix=studio-drafts%2F&limit=20', {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
    signal: AbortSignal.timeout(4000),
  });
  if (!res.ok) return [];
  const data = (await res.json()) as { blobs?: Array<{ pathname: string; url: string; uploadedAt?: string }> };
  const drafts: CloudDraftEntry[] = [];
  for (const blob of data.blobs ?? []) {
    if (!blob.pathname.endsWith('.json')) continue;
    try {
      const itemRes = await fetch(blob.url, { cache: 'no-store', signal: AbortSignal.timeout(3000) });
      if (!itemRes.ok) continue;
      const parsed = (await itemRes.json()) as Partial<CloudDraftEntry>;
      if (parsed?.id && parsed?.name && parsed?.data) {
        drafts.push({
          id: parsed.id,
          name: parsed.name,
          savedAt: typeof parsed.savedAt === 'number' ? parsed.savedAt : Date.parse(blob.uploadedAt || '') || Date.now(),
          data: parsed.data,
        });
      }
    } catch {}
  }
  return drafts.sort((a, b) => b.savedAt - a.savedAt).slice(0, MAX_CLOUD_DRAFTS);
}

export async function GET(req: NextRequest) {
  try {
    const mode = getStorageMode();
    if (!mode || !isRequestAdminAuthenticated(req)) {
      return NextResponse.json({ configured: Boolean(mode), requiresAdmin: Boolean(mode), drafts: [] });
    }
    if (mode === 'vercel-blob') {
      const token = process.env.BLOB_READ_WRITE_TOKEN!.trim();
      const drafts = await listBlobCloudDrafts(token);
      return NextResponse.json({ configured: true, mode, drafts });
    }
    const drafts = await readSupabaseCloudDrafts();
    return NextResponse.json({ configured: true, mode, drafts });
  } catch (error) {
    return apiErrorResponse(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    if (!isRequestAdminAuthenticated(req)) throw new ApiError(403, 'بۇلۇت ساقلاش ئۈچۈن باشقۇرغۇچى سۈپىتىدە كىرىڭ.');
    requireSameOrigin(req);
    requireRateLimit(req, 'cloud-drafts', 15);
    const mode = getStorageMode();
    if (!mode) throw new ApiError(503, 'بۇلۇت ساقلاش (BLOB_READ_WRITE_TOKEN ياكى Supabase) تېخى تەڭشەلمىگەن.');

    const body = await readJson(req, 3 * 1024 * 1024);
    const action = body.action === 'delete' ? 'delete' : 'save';

    if (action === 'delete') {
      const id = textField(body.id, 'قېلىپ كىملىكى', 64);
      if (!/^[\w-]+$/.test(id)) throw new ApiError(400, 'قېلىپ كىملىكى ئىناۋەتسىز.');
      if (mode === 'vercel-blob') {
        const token = process.env.BLOB_READ_WRITE_TOKEN!.trim();
        await fetch('https://blob.vercel-storage.com/delete', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ urls: [`studio-drafts/${id}.json`] }),
          signal: AbortSignal.timeout(4000),
        }).catch(() => {});
        const drafts = await listBlobCloudDrafts(token);
        return NextResponse.json({ drafts });
      }
      const existing = await readSupabaseCloudDrafts();
      const drafts = existing.filter((d) => d.id !== id);
      await writeSupabaseCloudDrafts(drafts);
      return NextResponse.json({ drafts });
    }

    const name = textField(body.name, 'قېلىپ نامى', 60);
    if (!body.data || typeof body.data !== 'object' || Array.isArray(body.data)) {
      throw new ApiError(400, 'قېلىپ مەزمۇنى ئىناۋەتسىز.');
    }
    const entry: CloudDraftEntry = {
      id: `cloud_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name,
      savedAt: Date.now(),
      data: body.data as Record<string, unknown>,
    };

    if (mode === 'vercel-blob') {
      const token = process.env.BLOB_READ_WRITE_TOKEN!.trim();
      const putRes = await fetch(`https://blob.vercel-storage.com/studio-drafts/${entry.id}.json`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          'x-add-random-suffix': '0',
        },
        body: JSON.stringify(entry),
        signal: AbortSignal.timeout(6000),
      });
      if (!putRes.ok) throw new ApiError(502, 'Vercel Blob قا ساقلاش مەغلۇپ بولدى.');
      const drafts = await listBlobCloudDrafts(token);
      return NextResponse.json({ drafts });
    }

    const existing = await readSupabaseCloudDrafts();
    const drafts = [entry, ...existing].slice(0, MAX_CLOUD_DRAFTS);
    await writeSupabaseCloudDrafts(drafts);
    return NextResponse.json({ drafts });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
