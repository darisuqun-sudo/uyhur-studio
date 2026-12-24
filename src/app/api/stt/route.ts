import { recordGeneration } from '@/lib/server-models';
import { NextRequest, NextResponse } from 'next/server';
import { callAIModel, readMedia } from '@/lib/api-helpers';
import { ApiError, apiErrorResponse, DEFAULT_TEXT_MODEL, MEDIA_REQUEST_BYTES, readAIOptions, readJson, requireRateLimit, textField } from '@/lib/api-request';
import { convertToUyghurArabicScript } from '@/lib/uyghur-script';
import { isBrowserModel } from '@/lib/constants';

export async function POST(req: NextRequest) {
  try {
    requireRateLimit(req, 'stt', 25);
    const body = await readJson(req, MEDIA_REQUEST_BYTES);
    const language = textField(body.language, 'تىل', 24, 'ug-CN');
    const isUyghur = ['ug-CN', 'ug'].includes(language);
    const options = await readAIOptions(req, body, undefined, 'stt');
    const convert = (value: string) => isUyghur ? convertToUyghurArabicScript(value) : value;
    const instruction = isUyghur ? 'Use Standard Uyghur Arabic script.' : `Use language ${language}.`;

    if (body.audioBase64) {
      const result = await callAIModel({
        ...options,
        model: isBrowserModel(options.model) ? DEFAULT_TEXT_MODEL : options.model,
        media: readMedia(body.audioBase64, 'audio', body.mimeType),
        max_tokens: 4096,
        messages: [{ role: 'user', content: `Transcribe the attached audio verbatim with punctuation. ${instruction} Return only the transcription.` }],
      });
      const transcript = convert(result.text);
      recordGeneration('stt', result.model, result.provider);
      return NextResponse.json({ transcript, refinedText: transcript, model: result.model, provider: result.provider });
    }

    const raw = textField(body.rawTranscript, 'ئاۋاز تېكىستى', 20_000);
    const transcript = convert(raw);
    if (isBrowserModel(options.model) || (!options.openRouterApiKey && !options.geminiApiKey)) {
      return NextResponse.json({ transcript, refinedText: transcript, model: 'browser-native:transcript', provider: 'browser' });
    }

    try {
      const result = await callAIModel({
        ...options,
        messages: [
          { role: 'system', content: `Correct transcription errors and add punctuation without changing the meaning. ${instruction} Return only the transcript.` },
          { role: 'user', content: transcript },
        ],
      });
      recordGeneration('stt', result.model, result.provider);
      return NextResponse.json({ transcript, refinedText: convert(result.text), model: result.model, provider: result.provider });
    } catch (error) {
      if (!(error instanceof ApiError)) throw error;
      return NextResponse.json({ transcript, refinedText: transcript, model: 'browser-native:transcript', provider: 'browser', warning: error.message });
    }
  } catch (error) {
    return apiErrorResponse(error);
  }
}
