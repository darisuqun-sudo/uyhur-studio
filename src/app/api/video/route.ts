import { recordGeneration } from '@/lib/server-models';
import { NextRequest, NextResponse } from 'next/server';
import { callAIModel, readMedia } from '@/lib/api-helpers';
import { ApiError, apiErrorResponse, DEFAULT_TEXT_MODEL, MEDIA_REQUEST_BYTES, readAIOptions, readJson, requireRateLimit, textField } from '@/lib/api-request';

const systemPrompt = `You are an award-winning commercial video director and cinematographer.
CRITICAL MANDATORY SAFETY & COMPLIANCE RULE:
- ABSOLUTELY ZERO HUMANS, NO FACES, NO BODIES, NO HANDS.
- FOCUS 100% EXCLUSIVELY ON THE PRODUCT, texture, materials, reflections, lighting, macro slow-motion camera moves, atmosphere, and artistic product staging.
- Negative Prompt enforced: person, human, face, body, skin, model, crowd, silhouette.

Produce a detailed commercial video production storyboard and shot breakdown in structured JSON format with:
{
  "title": "Commercial title",
  "concept": "Creative artistic concept focusing on the product",
  "lightingAndAtmosphere": "Lighting and environment details",
  "shots": [
    {
      "shotNumber": 1,
      "name": "Opening Hook",
      "duration": "2.5s",
      "cameraMotion": "Slow orbital push-in with shallow depth of field",
      "visualDescription": "High detailed description strictly without humans",
      "voiceoverUg": "ئۇيغۇرچە ئاۋاز تېكىستى",
      "voiceoverEn": "English voiceover"
    }
  ],
  "videoPromptVeo": "Consolidated video model prompt string for Veo/Kling with camera movement instructions and negative prompts"
}`;

const storyboardFields = ['title', 'concept', 'lightingAndAtmosphere', 'videoPromptVeo'];
const shotFields = ['name', 'duration', 'cameraMotion', 'visualDescription', 'voiceoverUg', 'voiceoverEn'];

function hasTextFields(value: unknown, fields: string[]) {
  if (!value || typeof value !== 'object') return false;
  const record = value as Record<string, unknown>;
  return fields.every((field) => typeof record[field] === 'string');
}

export async function POST(req: NextRequest) {
  try {
    requireRateLimit(req, 'video', 20);
    const body = await readJson(req, MEDIA_REQUEST_BYTES);
    const productName = textField(body.productName, 'مەھسۇلات نامى', 200);
    const productDesc = textField(body.productDesc, 'مەھسۇلات تەسۋىرى', 3000, '');
    const style = textField(body.style, 'ئۇسلۇب', 80, 'luxury');
    const ratio = textField(body.ratio, 'نىسبەت', 12, '9:16');
    const duration = textField(body.duration, 'ۋاقىت', 12, '8s');
    const options = await readAIOptions(req, body, undefined, 'video');
    const result = await callAIModel({
      ...options,
      model: options.model === 'google/veo-2.0-generate-001' ? DEFAULT_TEXT_MODEL : options.model,
      json: true,
      media: body.image == null ? undefined : readMedia(body.image, 'image'),
      max_tokens: 5000,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Product: ${productName}\nDescription: ${productDesc}\nStyle: ${style}\nAspect ratio: ${ratio}\nTotal duration: ${duration}\nIf a reference image is attached, use its visual details for the product. Make the shot durations add up to the total duration.` },
      ],
    });

    const invalidStoryboard = () => new ApiError(502, 'مودېل ئىناۋەتلىك سىن سېنارىيەسى قايتۇرمىدى. قايتا سىناڭ.');
    let storyboard;
    try {
      storyboard = JSON.parse(result.text.replace(/^```(?:json)?\s*|\s*```$/gi, ''));
    } catch {
      throw invalidStoryboard();
    }
    if (!hasTextFields(storyboard, storyboardFields) || !Array.isArray(storyboard.shots) ||
        storyboard.shots.length === 0 || !storyboard.shots.every((shot: unknown) => hasTextFields(shot, shotFields))) {
      throw invalidStoryboard();
    }
    recordGeneration('video', result.model, result.provider);
    return NextResponse.json({ storyboard, model: result.model, provider: result.provider });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
