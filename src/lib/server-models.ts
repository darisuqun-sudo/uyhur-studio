import { after } from 'next/server';
import type { FeatureCategory } from '@/types';

export function supabaseServerConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SECRET_KEY?.trim() || process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;
  const headers = new Headers({ apikey: key });
  if (!key.startsWith('sb_secret_')) headers.set('Authorization', `Bearer ${key}`);
  return { url: url.replace(/\/$/, ''), key, headers };
}

export function isModelId(value: unknown): value is string {
  return typeof value === 'string' && value.length <= 160 &&
    /^[\w.-]+(?:[/:][\w.-]+)*$/.test(value) &&
    !value.split(/[/:]/).some((part) => part === '.' || part === '..');
}

export async function configuredModel(category: FeatureCategory, fallback: string) {
  const config = supabaseServerConfig();
  if (!config) return fallback;
  const query = new URLSearchParams({ select: 'model_id', category: `eq.${category}`, is_active: 'eq.true', limit: '1' });
  try {
    const res = await fetch(`${config.url}/rest/v1/model_configs?${query}`, {
      headers: config.headers,
      cache: 'no-store',
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return fallback;
    const rows = await res.json();
    return isModelId(rows[0]?.model_id) ? rows[0].model_id : fallback;
  } catch {
    return fallback;
  }
}

export function recordGeneration(category: FeatureCategory, model: string, provider: string) {
  const config = supabaseServerConfig();
  if (!config) return;
  after(async () => {
    try {
      config.headers.set('Content-Type', 'application/json');
      config.headers.set('Prefer', 'return=minimal');
      const res = await fetch(`${config.url}/rest/v1/generation_history`, {
        method: 'POST',
        headers: config.headers,
        body: JSON.stringify({ category, model_used: model, provider }),
        signal: AbortSignal.timeout(3000),
      });
      if (!res.ok) console.warn('Generation metadata could not be recorded', res.status);
    } catch {
      console.warn('Generation metadata could not be recorded');
    }
  });
}
