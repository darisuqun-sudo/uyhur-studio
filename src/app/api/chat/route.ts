import { recordGeneration } from '@/lib/server-models';
import { NextRequest, NextResponse } from 'next/server';
import { AIMessage, callAIModel } from '@/lib/api-helpers';
import { ApiError, apiErrorResponse, readAIOptions, readJson, requireRateLimit, textField } from '@/lib/api-request';

export async function POST(req: NextRequest) {
  try {
    requireRateLimit(req, 'chat', 40);
    const body = await readJson(req);
    if (!Array.isArray(body.messages) || body.messages.length === 0 || body.messages.length > 50) {
      throw new ApiError(400, '1 دىن 50 كىچە ئۇچۇر ئەۋەتىڭ.');
    }
    const messages: AIMessage[] = body.messages.map((message: unknown) => {
      const entry = message as Partial<AIMessage> | null;
      if (!entry || (entry.role !== 'user' && entry.role !== 'assistant' && entry.role !== 'system')) {
        throw new ApiError(400, 'ئۇچۇرنىڭ رولى ئىناۋەتسىز.');
      }
      return { role: entry.role, content: textField(entry.content, 'ئۇچۇر', 12_000) };
    });
    if (messages.at(-1)?.role !== 'user') throw new ApiError(400, 'ئاخىرقى ئۇچۇرنى كىرگۈزۈڭ.');
    if (!messages.some((message) => message.role === 'system')) {
      messages.unshift({ role: 'system', content: 'You are a helpful multilingual assistant. Respond in the user’s language. For Uyghur replies, use natural Standard Uyghur Arabic script.' });
    }
    const result = await callAIModel({ ...(await readAIOptions(req, body, undefined, 'chat')), messages, signal: req.signal });
    recordGeneration('chat', result.model, result.provider);
    return NextResponse.json({ reply: result.text, model: result.model, provider: result.provider });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
