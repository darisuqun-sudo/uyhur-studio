import { NextResponse } from 'next/server';
import { DEFAULT_SELECTED_MODELS } from '@/lib/constants';
import { isModelId, supabaseServerConfig } from '@/lib/server-models';
import type { FeatureCategory } from '@/types';

/**
 * Returns centrally configured active models when server-side Supabase is configured,
 * avoiding failing browser DNS calls when Supabase is not yet connected.
 */
export async function GET() {
  const config = supabaseServerConfig();
  if (!config) {
    return NextResponse.json({ models: null }, { headers: { 'Cache-Control': 'no-store' } });
  }

  try {
    const query = new URLSearchParams({ select: 'category,model_id', is_active: 'eq.true' });
    const res = await fetch(`${config.url}/rest/v1/model_configs?${query}`, {
      headers: config.headers,
      cache: 'no-store',
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) {
      return NextResponse.json({ models: null }, { headers: { 'Cache-Control': 'no-store' } });
    }
    const rows = (await res.json()) as Array<{ category?: string; model_id?: unknown }>;
    const models: Partial<Record<FeatureCategory, string>> = {};
    for (const row of rows) {
      const category = row.category as FeatureCategory;
      if (
        Object.hasOwn(DEFAULT_SELECTED_MODELS, category) &&
        isModelId(row.model_id) &&
        row.model_id !== 'google/gemini-3.8-flash'
      ) {
        models[category] = row.model_id;
      }
    }
    return NextResponse.json({ models }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ models: null }, { headers: { 'Cache-Control': 'no-store' } });
  }
}
