/**
 * API Client helpers for OpenRouter and Google Gemini
 */

export interface AIRequestPayload {
  model: string;
  messages: { role: 'system' | 'user' | 'assistant'; content: string }[];
  temperature?: number;
  max_tokens?: number;
  apiKey?: string;
  openRouterApiKey?: string;
  geminiApiKey?: string;
}

export function resolveGeminiDirectModel(rawModel: string): string {
  let m = rawModel.replace('gemini-direct:', '').replace('google/', '');
  if (m.includes('3.8-flash') || m.includes('flash')) {
    return 'gemini-2.5-flash';
  }
  if (m.includes('pro')) {
    return 'gemini-2.5-pro';
  }
  return m || 'gemini-2.5-flash';
}

export function resolveOpenRouterModel(rawModel: string): string {
  let m = rawModel.startsWith('gemini-direct:') ? 'google/' + rawModel.replace('gemini-direct:', '') : rawModel;
  if (m === 'google/gemini-3.8-flash') {
    return 'google/gemini-2.5-flash';
  }
  return m;
}

export async function callAIModel(payload: AIRequestPayload) {
  const {
    model,
    messages,
    temperature = 0.7,
    max_tokens = 2048,
    apiKey,
    openRouterApiKey,
    geminiApiKey,
  } = payload;

  const effectiveOpenRouterKey =
    openRouterApiKey?.trim() ||
    (apiKey?.startsWith('sk-') ? apiKey.trim() : '') ||
    process.env.OPENROUTER_API_KEY ||
    '';

  const effectiveGeminiKey =
    geminiApiKey?.trim() ||
    (apiKey?.startsWith('AIza') ? apiKey.trim() : '') ||
    process.env.GEMINI_API_KEY ||
    '';

  const isDirectGeminiFlag = model.startsWith('gemini-direct:');
  const shouldUseDirectGemini =
    isDirectGeminiFlag ||
    (Boolean(effectiveGeminiKey) && !effectiveOpenRouterKey && (model.includes('gemini') || model.includes('google')));

  // 1. Direct Gemini Call
  if (shouldUseDirectGemini) {
    if (!effectiveGeminiKey) {
      throw new Error('Google Gemini API Key تېپىلمىدى. تەڭشەكتىن ئاچقۇچىڭىزنى كىرگۈزۈڭ.');
    }

    let actualGeminiModel = resolveGeminiDirectModel(model);

    // Map messages to Gemini format
    const contents = messages
      .filter((m) => m.role !== 'system')
      .map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }));

    const systemInstruction = messages.find((m) => m.role === 'system');

    const body: any = {
      contents,
      generationConfig: {
        temperature,
        maxOutputTokens: max_tokens,
      },
    };

    if (systemInstruction) {
      body.systemInstruction = {
        parts: [{ text: systemInstruction.content }],
      };
    }

    // Try primary model, fallback to 1.5-flash if needed
    const candidateModels = [actualGeminiModel, 'gemini-1.5-flash'];
    let lastError: any = null;

    for (const candModel of candidateModels) {
      try {
        const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${candModel}:generateContent?key=${effectiveGeminiKey}`;
        const res = await fetch(geminiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });

        if (res.ok) {
          const data = await res.json();
          const replyText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
          return { text: replyText, model: candModel, provider: 'gemini' };
        } else {
          const err = await res.json().catch(() => ({}));
          lastError = err?.error?.message || `Gemini API status: ${res.statusText}`;
        }
      } catch (e: any) {
        lastError = e?.message;
      }
    }

    throw new Error(lastError || 'Gemini API call failed');
  }

  // 2. OpenRouter Call
  if (!effectiveOpenRouterKey) {
    // If no key provided, return structured intelligent simulation so the UI works gracefully
    console.warn('No OpenRouter API key found. Using intelligent fallback simulation.');
    return null;
  }

  const actualModel = resolveOpenRouterModel(model);

  const openRouterUrl = 'https://openrouter.ai/api/v1/chat/completions';
  const res = await fetch(openRouterUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${effectiveOpenRouterKey}`,
      'HTTP-Referer': process.env.NEXT_PUBLIC_SITE_URL || 'https://uyhur-studio.vercel.app',
      'X-Title': 'Aqil AI Hub',
    },
    body: JSON.stringify({
      model: actualModel,
      messages,
      temperature,
      max_tokens,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `OpenRouter API خاتالىقى: ${res.statusText}`);
  }

  const data = await res.json();
  const replyText = data?.choices?.[0]?.message?.content || '';
  return { text: replyText, model: actualModel, provider: 'openrouter' };
}
