import { recordGeneration } from '@/lib/server-models';
import { NextRequest, NextResponse } from 'next/server';
import { callAIModel } from '@/lib/api-helpers';
import { apiErrorResponse, choiceField, readAIOptions, readJson, requireRateLimit, textField } from '@/lib/api-request';

const modePromptMap: Record<string, string> = {
  grammar:
    'You are an expert Uyghur linguist, grammarian, and editor. Carefully proofread the text for spelling mistakes, grammatical inconsistencies, vowel harmony, and punctuation in proper Uyghur Arabic script. Return the corrected and polished text, followed by a brief bullet list of what you improved.',
  polish:
    'You are a master literary stylist. Rewrite and polish this text into elegant, highly eloquent, and refined professional prose, preserving the original core meaning while elevating vocabulary and emotional impact.',
  expand:
    'You are a creative writer and essayist. Take these rough thoughts or notes and expand them into a coherent, rich, deeply detailed and structured article with clear paragraphs and transitions in Uyghur.',
  summarize:
    'You are an executive summary expert. Extract the core key takeaways and main points from this text into a concise, high-impact bulleted summary in Uyghur.',
  latin:
    'Convert the given Uyghur text between Uyghur Arabic Script (ئۇيغۇر ئەرەب يېزىقى) and Uyghur Latin Script (ULY - Uyghur Latin Yéziqi) following standard ULY orthography rules (e.g. sh, ch, zh, gh, ö, ü, é).',
};

export async function POST(req: NextRequest) {
  try {
    requireRateLimit(req, 'writer', 35);
    const body = await readJson(req);
    const text = textField(body.text, 'تېكىست', 20_000);
    const mode = choiceField(body.mode, ['grammar', 'polish', 'expand', 'summarize', 'latin'], 'grammar');
    const result = await callAIModel({
      ...(await readAIOptions(req, body, undefined, 'writer')),
      messages: [{ role: 'system', content: modePromptMap[mode] }, { role: 'user', content: text }],
    });
    recordGeneration('writer', result.model, result.provider);
    return NextResponse.json({ ...result, result: result.text, mode });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
