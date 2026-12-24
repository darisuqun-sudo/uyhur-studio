import { recordGeneration } from '@/lib/server-models';
import { NextRequest } from 'next/server';
import { resolveGeminiDirectModel } from '@/lib/api-helpers';
import { ApiError, apiErrorResponse, checkProviderResponse, choiceField, noProviderKey, providerFetch, readAIOptions, readJson, requireRateLimit, textField } from '@/lib/api-request';
import { MAX_TTS_CHARS } from '@/lib/media-limits';

export const maxDuration = 60;

const voices = {
  female: { name: 'Kore', style: 'natural and clear' },
  male: { name: 'Puck', style: 'natural and clear' },
  gentle: { name: 'Sulafat', style: 'gentle and unhurried' },
  news: { name: 'Charon', style: 'clear and neutral, like a news reader' },
};

export async function POST(req: NextRequest) {
  try {
    requireRateLimit(req, 'tts', 12);
    const body = await readJson(req);
    const text = textField(body.text, 'تېكىست', MAX_TTS_CHARS);
    const voice = voices[choiceField(body.voice, ['female', 'male', 'gentle', 'news'], 'female')];
    const speed = body.speed ?? 1;
    if (typeof speed !== 'number' || !Number.isFinite(speed) || speed < 0.5 || speed > 2) {
      throw new ApiError(400, 'ئاۋاز سۈرئىتى 0.5 دىن 2 گىچە بولۇشى كېرەك.');
    }
    const defaultModel = 'gemini-3.8-flash-tts';
    const options = await readAIOptions(req, body, `gemini-direct:${defaultModel}`, 'tts');
    const model = resolveGeminiDirectModel(options.model);
    if (!options.geminiApiKey) noProviderKey('Gemini');

    const response = await providerFetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': options.geminiApiKey },
      body: JSON.stringify({
        model,
        store: false,
        input: [{ type: 'user_input', content: [{ type: 'text', text, annotations: [{ type: 'speech_metadata', style: `${voice.style}, at ${speed} times normal speaking pace` }] }] }],
        response_format: { type: 'audio', mime_type: 'audio/wav' },
        generation_config: { speech_config: [{ voice: voice.name }] },
      }),
    });
    checkProviderResponse(response, 'Gemini');
    const result = await response.json();
    const steps: { type: string; content?: { type: string; data?: string }[] }[] = result.steps ?? [];
    const audio = steps.filter((step) => step.type === 'model_output')
      .flatMap((step) => step.content ?? []).filter((part) => part.type === 'audio').at(-1)?.data;
    const wav = Buffer.from(audio || '', 'base64');
    if (wav.length < 44 || wav.toString('ascii', 0, 4) !== 'RIFF' || wav.toString('ascii', 8, 12) !== 'WAVE') {
      throw new ApiError(502, 'Gemini ئىناۋەتلىك WAV ھۆججىتى قايتۇرمىدى.');
    }
    recordGeneration('tts', model, 'gemini');
    return new Response(new Uint8Array(wav), {
      headers: { 'Content-Type': 'audio/wav', 'Cache-Control': 'no-store', 'X-Audio-Model': model },
    });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
