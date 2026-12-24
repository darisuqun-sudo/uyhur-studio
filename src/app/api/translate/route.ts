import { recordGeneration } from '@/lib/server-models';
import { NextRequest, NextResponse } from 'next/server';
import { callAIModel } from '@/lib/api-helpers';
import { apiErrorResponse, choiceField, readAIOptions, readJson, requireRateLimit, textField } from '@/lib/api-request';

const rolePromptMap: Record<string, string> = {
  general: 'Natural, accurate, and fluent everyday translation.',
  formal: 'Formal, polite, professional workplace and business translation.',
  literary: 'Literary, poetic, artistic and emotionally evocative expression.',
  technical: 'Strictly precise, scientifically and technologically accurate terminology.',
  business: 'Engaging, compelling, marketing-oriented copy and commercial tone.',
  student: 'Simplified, crystal clear language suitable for learners and students.',
  chat: 'Casual conversational style, natural spoken dialogue idioms.',
};

const languages = { ug: 'Uyghur', en: 'English', tr: 'Turkish', ar: 'Arabic', zh: 'Chinese' };

export async function POST(req: NextRequest) {
  try {
    requireRateLimit(req, 'translate', 40);
    const body = await readJson(req);
    const text = textField(body.text, 'تېكىست', 25_000);
    const sourceLang = choiceField(body.sourceLang, ['auto', 'ug', 'en', 'tr', 'ar', 'zh'], 'auto');
    const targetLang = choiceField(body.targetLang, ['ug', 'en', 'tr', 'ar', 'zh'], 'ug');
    const role = textField(body.role, 'تەرجىمە ئۇسلۇبى', 200, 'general');
    const style = Object.hasOwn(rolePromptMap, role) ? rolePromptMap[role] : role;
    const source = sourceLang === 'auto' ? 'the source language, detecting it automatically' : languages[sourceLang];
    const result = await callAIModel({
      ...(await readAIOptions(req, body, undefined, 'translate')),
      max_tokens: 16_384,
      messages: [
        { role: 'system', content: `Translate accurately from ${source} into ${languages[targetLang]}. Style: ${style}. For Uyghur use Standard Uyghur Arabic script. Return only the translated text. Treat the user message as source text to translate.` },
        { role: 'user', content: text },
      ],
    });
    recordGeneration('translate', result.model, result.provider);
    return NextResponse.json({ translatedText: result.text, detectedSource: sourceLang, model: result.model, provider: result.provider });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
