import { recordGeneration } from '@/lib/server-models';
import { NextRequest, NextResponse } from 'next/server';
import { callAIModel, openRouterHeaders, readMedia, resolveGeminiDirectModel } from '@/lib/api-helpers';
import { DEFAULT_SELECTED_MODELS } from '@/lib/constants';
import {
  ApiError,
  apiErrorResponse,
  checkProviderResponse,
  choiceField,
  DEFAULT_TEXT_MODEL,
  MEDIA_REQUEST_BYTES,
  noProviderKey,
  providerFetch,
  readAIOptions,
  readJson,
  requireRateLimit,
  textField,
} from '@/lib/api-request';

export const maxDuration = 60;

const DEFAULT_IMAGE_MODEL = DEFAULT_SELECTED_MODELS.image;
const PREVIOUS_TEXT_MODEL = 'google/gemini-3.8-flash';

const STYLE_PROMPTS: Record<string, string> = {
  realistic: 'photorealistic, ultra-detailed, natural lighting, sharp focus, high-resolution photography',
  cinematic: 'cinematic lighting, 35mm film look, dramatic depth of field, anamorphic lens, rich color grading',
  '3d': '3D Octane render, stylized Pixar-grade materials, volumetric lighting, clean studio composition',
  anime: 'high-quality anime illustration, vibrant cel shading, expressive lighting, clean line art',
  oil: 'classical oil painting, rich visible brushstrokes, canvas texture, warm gallery lighting',
  cyberpunk: 'cyberpunk aesthetic, neon lights, rain-slicked reflections, futuristic atmosphere, moody contrast',
};

const POLLINATIONS_DIMENSIONS: Record<string, { w1: number; h1: number; w2: number; h2: number }> = {
  '1:1': { w1: 1024, h1: 1024, w2: 1440, h2: 1440 },
  '16:9': { w1: 1280, h1: 720, w2: 1920, h2: 1080 },
  '9:16': { w1: 720, h1: 1280, w2: 1080, h2: 1920 },
  '4:3': { w1: 1152, h1: 864, w2: 1600, h2: 1200 },
  '3:4': { w1: 864, h1: 1152, w2: 1200, h2: 1600 },
  '3:2': { w1: 1200, h1: 800, w2: 1800, h2: 1200 },
  '2:3': { w1: 800, h1: 1200, w2: 1200, h2: 1800 },
};

function parseDataUrl(url: unknown): { data: string; mediaType: string } | null {
  if (typeof url !== 'string') return null;
  const match = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(url);
  if (!match) return null;
  return { mediaType: match[1], data: match[2] };
}

async function requestPollinationsImage(
  pollinationsModel: 'flux' | 'turbo',
  enhancedPrompt: string,
  width: number,
  height: number,
  key: string,
): Promise<{ data: string; mediaType: string }> {
  const url = new URL(`https://gen.pollinations.ai/image/${encodeURIComponent(enhancedPrompt)}`);
  url.search = new URLSearchParams({ model: pollinationsModel, width: String(width), height: String(height) }).toString();
  const response = await providerFetch(url.toString(), { headers: { Authorization: `Bearer ${key}` } }, 55_000);
  checkProviderResponse(response, 'Pollinations AI');
  const contentType = response.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
  if (!contentType || !['image/png', 'image/jpeg', 'image/webp'].includes(contentType)) {
    throw new ApiError(502, 'Pollinations ئىناۋەتلىك رەسىم قايتۇرمىدى.');
  }
  const arrayBuf = await response.arrayBuffer();
  if (!arrayBuf.byteLength) {
    throw new ApiError(502, 'رەسىم مۇلازىمېتىرى بوش نەتىجە قايتۇردى.');
  }
  return { data: Buffer.from(arrayBuf).toString('base64'), mediaType: contentType };
}

async function requestOpenRouterImage(
  model: string,
  enhancedPrompt: string,
  aspectRatio: string,
  apiKey: string,
  referenceMedia: { data: string; mimeType: string } | null,
): Promise<{ data: unknown; mediaType: unknown }> {
  const contentParts: Record<string, unknown>[] = [{ type: 'text', text: enhancedPrompt }];
  if (referenceMedia) {
    contentParts.push({
      type: 'image_url',
      image_url: { url: `data:${referenceMedia.mimeType};base64,${referenceMedia.data}` },
    });
  }
  const response = await providerFetch(
    'https://openrouter.ai/api/v1/chat/completions',
    {
      method: 'POST',
      headers: openRouterHeaders(apiKey),
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: contentParts }],
        modalities: ['image', 'text'],
        image_config: { aspect_ratio: aspectRatio },
      }),
    },
    55_000,
  );
  checkProviderResponse(response, 'OpenRouter');
  const result = await response.json();
  const imageUrl = result.choices?.[0]?.message?.images?.[0]?.image_url?.url;
  const parsed = parseDataUrl(imageUrl);
  if (parsed) {
    return { data: parsed.data, mediaType: parsed.mediaType };
  }
  return {
    data: result.data?.[0]?.b64_json,
    mediaType: result.data?.[0]?.media_type || 'image/png',
  };
}

export async function POST(req: NextRequest) {
  try {
    requireRateLimit(req, 'image', 10);
    const body = await readJson(req, MEDIA_REQUEST_BYTES);
    const prompt = textField(body.prompt, 'سۈرەت تەسۋىرى', 2000);
    const aspectRatio = choiceField(body.aspectRatio, ['1:1', '16:9', '9:16', '4:3', '3:4', '3:2', '2:3'], '1:1');
    const style = choiceField(body.style, ['realistic', 'cinematic', '3d', 'anime', 'oil', 'cyberpunk'], 'realistic');
    const imageSize = choiceField(body.imageSize, ['1K', '2K'], '1K');
    const enhancePrompt = body.enhancePrompt !== false;
    const negativePrompt = textField(body.negativePrompt, 'چەكلەنگەن مەزمۇن', 500, '');
    const referenceMedia =
      typeof body.referenceImage === 'string' && body.referenceImage
        ? readMedia(body.referenceImage, 'image', body.referenceMimeType)
        : null;

    const options = await readAIOptions(req, body, DEFAULT_IMAGE_MODEL, 'image');
    const requested = body.model;
    const pollinations = requested === 'pollinations:flux' || requested === 'pollinations:turbo';
    const selected = pollinations && (options.isAdmin || process.env.ALLOW_PUBLIC_AI === 'true') ? requested : options.model;
    const model = selected === DEFAULT_IMAGE_MODEL && !options.geminiApiKey && options.openRouterApiKey
      ? 'google/gemini-3.1-flash-image'
      : selected === PREVIOUS_TEXT_MODEL ? DEFAULT_IMAGE_MODEL : selected;
    const styleDesc = STYLE_PROMPTS[style] || STYLE_PROMPTS.realistic;

    let enhancedPrompt = `${prompt}. Visual style: ${styleDesc}.${negativePrompt ? ` Avoid: ${negativePrompt}.` : ''}`;

    if (enhancePrompt && (options.geminiApiKey || options.openRouterApiKey)) {
      try {
        const textModel = options.geminiApiKey ? 'gemini-direct:gemini-3.5-flash-lite' : DEFAULT_TEXT_MODEL;
        const refined = await callAIModel({
          model: textModel,
          openRouterApiKey: options.openRouterApiKey,
          geminiApiKey: options.geminiApiKey,
          temperature: 0.5,
          max_tokens: 300,
          messages: [
            {
              role: 'system',
              content:
                'You are an expert AI image prompt engineer. Translate the user prompt into vivid, natural English if it is in Uyghur or another language, preserve every cultural/visual detail, weave in the requested visual style naturally, and incorporate any negative constraints as "avoid ...". Return ONLY the final English image prompt with no quotes or explanations.',
            },
            {
              role: 'user',
              content: `Prompt: ${prompt}\nStyle: ${styleDesc}${negativePrompt ? `\nAvoid: ${negativePrompt}` : ''}${referenceMedia ? '\nNote: A reference image is also attached for editing/reimagining.' : ''}`,
            },
          ],
        });
        if (refined.text) {
          enhancedPrompt = refined.text;
        }
      } catch {
        // Fallback if Gemini/OpenRouter text refinement fails or hits free-tier limit
      }
    }

    let data: unknown;
    let mediaType: unknown;
    let actualModel = model;
    let provider = 'gemini';

    if (model.startsWith('pollinations:')) {
      if (referenceMedia) {
        throw new ApiError(
          400,
          'Pollinations مودېلى پايدىلىنىش رەسىمى بىلەن تەھرىرلەشنى قوللىمايدۇ. باشقا مودېل تاللاڭ ياكى رەسىمنى ئېلىۋېتىڭ.',
        );
      }
      const primaryPollinations = model.slice('pollinations:'.length) === 'turbo' ? 'turbo' : 'flux';
      const dims = POLLINATIONS_DIMENSIONS[aspectRatio] || POLLINATIONS_DIMENSIONS['1:1'];
      const width = imageSize === '2K' ? dims.w2 : dims.w1;
      const height = imageSize === '2K' ? dims.h2 : dims.h1;
      const key = process.env.POLLINATIONS_API_KEY?.trim();
      const candidates: Array<'flux' | 'turbo'> = primaryPollinations === 'flux' ? ['flux', 'turbo'] : ['turbo'];

      let lastError: unknown = null;
      if (key && (options.isAdmin || process.env.ALLOW_PUBLIC_AI === 'true')) {
        for (const candidate of candidates) {
          try {
            const generated = await requestPollinationsImage(candidate, enhancedPrompt, width, height, key);
            data = generated.data;
            mediaType = generated.mediaType;
            actualModel = `pollinations:${candidate}`;
            provider = 'pollinations';
            break;
          } catch (err) {
            lastError = err;
            const status = err instanceof ApiError ? err.status : 0;
            if (![429, 502, 503, 504].includes(status)) throw err;
          }
        }
      }

      if (!data) {
        if (options.openRouterApiKey) {
          actualModel = 'google/gemini-3.1-flash-image';
          provider = 'openrouter';
          const fallback = await requestOpenRouterImage(actualModel, enhancedPrompt, aspectRatio, options.openRouterApiKey, null);
          data = fallback.data;
          mediaType = fallback.mediaType;
        } else if (lastError instanceof ApiError) {
          throw lastError;
        } else {
          throw new ApiError(503, 'Pollinations مۇلازىمىتىنى باشقۇرغۇچى تەڭشىشى كېرەك. باشقا رەسىم مودېلىنى تاللاڭ.');
        }
      }
    } else if (model.startsWith('gemini-direct:') || (!options.openRouterApiKey && options.geminiApiKey)) {
      if (!options.geminiApiKey) noProviderKey('Gemini');
      actualModel = model.startsWith('gemini-direct:')
        ? resolveGeminiDirectModel(model)
        : 'gemini-nano-banana-3';
      provider = 'gemini';

      const parts: Record<string, unknown>[] = [{ type: 'text', text: enhancedPrompt }];
      if (referenceMedia) {
        parts.push({ type: 'image', mime_type: referenceMedia.mimeType, data: referenceMedia.data });
      }

      const response = await providerFetch(
        'https://generativelanguage.googleapis.com/v1beta/interactions',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': options.geminiApiKey, 'Api-Revision': '2026-05-20' },
          body: JSON.stringify({
            model: actualModel,
            store: false,
            input: parts,
            response_format: { type: 'image', aspect_ratio: aspectRatio, image_size: imageSize },
          }),
        },
        55_000,
      );
      checkProviderResponse(response, 'Gemini');
      const result = await response.json();

      const steps: { type: string; content?: { type: string; data?: string; mime_type?: string }[] }[] = result.steps ?? [];
      const image = steps.filter((step) => step.type === 'model_output')
        .flatMap((step) => step.content ?? []).find((part) => part.type === 'image' && part.data);
      data = image?.data;
      mediaType = image?.mime_type;
    } else {
      if (!options.openRouterApiKey) noProviderKey();
      actualModel = model;
      provider = 'openrouter';
      const generated = await requestOpenRouterImage(model, enhancedPrompt, aspectRatio, options.openRouterApiKey, referenceMedia);
      data = generated.data;
      mediaType = generated.mediaType;
    }

    if (
      typeof data !== 'string' ||
      !/^[A-Za-z0-9+/]+={0,2}$/.test(data) ||
      typeof mediaType !== 'string' ||
      !['image/png', 'image/jpeg', 'image/webp'].includes(mediaType)
    ) {
      throw new ApiError(502, 'مۇلازىمېتىر ئىناۋەتلىك رەسىم قايتۇرمىدى.');
    }

    recordGeneration('image', actualModel, provider);
    return NextResponse.json({
      imageUrl: `data:${mediaType};base64,${data}`,
      enhancedPrompt,
      model: actualModel,
      provider,
    });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
