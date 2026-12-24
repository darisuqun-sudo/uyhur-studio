import { ApiError, checkProviderResponse, DEFAULT_TEXT_MODEL, noProviderKey, providerFetch } from './api-request';
import { IMAGE_ACCEPT, MAX_UPLOAD_BYTES } from './media-limits';

export type AIMessage = { role: 'system' | 'user' | 'assistant'; content: string };
type ProviderKeys = { openRouterApiKey: string; geminiApiKey: string };
type MediaInput = { type: 'image' | 'audio'; mimeType: string; data: string };

export interface AIRequestPayload extends ProviderKeys {
  model: string;
  messages: AIMessage[];
  temperature?: number;
  max_tokens?: number;
  media?: MediaInput;
  json?: boolean;
  signal?: AbortSignal;
}

export function resolveGeminiDirectModel(model: string): string {
  const id = model.replace(/^gemini-direct:/, '').replace(/^google\//, '');
  return /^gemini-[\w.-]+$/.test(id) ? id : DEFAULT_TEXT_MODEL.slice('google/'.length);
}

export function openRouterHeaders(key: string) {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${key}`,
    'X-Title': 'Izden AI',
    ...(process.env.NEXT_PUBLIC_SITE_URL ? { 'HTTP-Referer': process.env.NEXT_PUBLIC_SITE_URL } : {}),
  };
}

export function readMedia(value: unknown, type: MediaInput['type'], mimeHint?: unknown): MediaInput {
  if (typeof value !== 'string' || !value) throw new ApiError(400, 'ھۆججەت يۈكلەڭ.');
  const matches = /^data:([^;,]+)(?:;[^,]+)?;base64,([\s\S]*)$/.exec(value);
  const mimeType = (matches?.[1] || (typeof mimeHint === 'string' ? mimeHint.split(';')[0] : 'image/jpeg')).toLowerCase();
  const supported = type === 'image'
    ? IMAGE_ACCEPT.split(',')
    : ['audio/wav', 'audio/x-wav', 'audio/mpeg', 'audio/mp3', 'audio/mp4', 'audio/m4a', 'audio/x-m4a', 'audio/aac', 'audio/ogg', 'audio/flac', 'audio/webm', 'video/webm'];
  if (!supported.includes(mimeType)) throw new ApiError(415, 'بۇ ھۆججەت فورماتى قوللانمايدۇ.');
  const data = matches?.[2] ?? value;
  if (data.length > Math.ceil(MAX_UPLOAD_BYTES / 3) * 4) throw new ApiError(413, 'ھۆججەت ئەڭ كۆپ 3 MB بولۇشى كېرەك.');
  if (!data || data.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(data)) {
    throw new ApiError(400, 'ھۆججەت ئىناۋەتسىز.');
  }
  return { type, mimeType, data };
}

export async function callAIModel({ model, messages, openRouterApiKey, geminiApiKey, temperature = 0.7, max_tokens = 2048, media, json, signal }: AIRequestPayload) {
  if (!openRouterApiKey && !geminiApiKey) noProviderKey();
  const directGemini = model.startsWith('gemini-direct:') || (!openRouterApiKey && !!geminiApiKey);
  if (directGemini) {
    if (!geminiApiKey) noProviderKey('Gemini');
    const actualModel = resolveGeminiDirectModel(model);
    const system = messages.filter((message) => message.role === 'system');
    const conversation = messages.filter((message) => message.role !== 'system');
    const contents = conversation.map((message, index) => ({
      role: message.role === 'assistant' ? 'model' : 'user',
      parts: [
        { text: message.content },
        ...(media && index === conversation.length - 1 ? [{ inlineData: { mimeType: media.mimeType, data: media.data } }] : []),
      ],
    }));
    const response = await providerFetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(actualModel)}:generateContent`, {
      method: 'POST',
      signal,
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': geminiApiKey },
      body: JSON.stringify({
        contents,
        generationConfig: { temperature, maxOutputTokens: max_tokens, ...(json ? { responseMimeType: 'application/json' } : {}) },
        ...(system.length ? { systemInstruction: { parts: system.map((message) => ({ text: message.content })) } } : {}),
      }),
    });
    checkProviderResponse(response, 'Gemini');
    const data = await response.json();
    const parts: { text?: string; thought?: boolean }[] = data.candidates?.[0]?.content?.parts ?? [];
    const text = parts.filter((part) => !part.thought && typeof part.text === 'string').map((part) => part.text).join('').trim();
    if (!text) throw new ApiError(502, 'Gemini بوش جاۋاب قايتۇردى.');
    return { text, model: actualModel, provider: 'gemini' };
  }

  const actualModel = model.startsWith('gemini-') ? `google/${model}` : model;
  const format = media?.mimeType.split('/')[1].replace(/^x-/, '').replace('mpeg', 'mp3');
  const requestMessages = messages.map((message, index) => {
    if (!media || index !== messages.length - 1) return message;
    const attachment = media.type === 'image'
      ? { type: 'image_url', image_url: { url: `data:${media.mimeType};base64,${media.data}` } }
      : { type: 'input_audio', input_audio: { data: media.data, format } };
    return { ...message, content: [{ type: 'text', text: message.content }, attachment] };
  });
  const response = await providerFetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    signal,
    headers: openRouterHeaders(openRouterApiKey),
    body: JSON.stringify({ model: actualModel, messages: requestMessages, temperature, max_tokens, ...(json ? { response_format: { type: 'json_object' } } : {}) }),
  });
  checkProviderResponse(response, 'OpenRouter');
  const data = await response.json();
  const content: unknown = data.choices?.[0]?.message?.content;
  if (typeof content !== 'string' || !content.trim()) throw new ApiError(502, 'OpenRouter بوش جاۋاب قايتۇردى.');
  return { text: content.trim(), model: actualModel, provider: 'openrouter' };
}
