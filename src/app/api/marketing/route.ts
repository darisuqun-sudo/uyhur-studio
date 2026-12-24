import { recordGeneration } from '@/lib/server-models';
import { NextRequest, NextResponse } from 'next/server';
import { callAIModel } from '@/lib/api-helpers';
import { apiErrorResponse, choiceField, readAIOptions, readJson, requireRateLimit, textField } from '@/lib/api-request';

const platformPrompts: Record<string, string> = {
  tiktok: 'TikTok & Instagram Reels: punchy 3-second hook, fast-paced engaging script, and viral hashtags.',
  instagram: 'Instagram Carousel/Photo: aesthetic lifestyle storytelling caption, emojis, benefits, and niche hashtags.',
  telegram: 'Telegram & Social Channel: concise broadcast announcement with bullet points and clear call to action.',
  ecommerce: 'E-commerce Product Listing: persuasive copywriting addressing customer pain points, features, and buy-now trigger.',
};

export async function POST(req: NextRequest) {
  try {
    requireRateLimit(req, 'marketing', 25);
    const body = await readJson(req);
    const topic = textField(body.topic, 'تېما', 5000);
    const platform = choiceField(body.platform, ['tiktok', 'instagram', 'telegram', 'ecommerce'], 'tiktok');
    const tone = choiceField(body.tone, ['hook', 'story', 'urgent', 'trust'], 'hook');
    const result = await callAIModel({
      ...(await readAIOptions(req, body, undefined, 'marketing')),
      messages: [
        { role: 'system', content: `Write marketing copy in Standard Uyghur Arabic script. Platform: ${platformPrompts[platform]} Tone: ${tone}. Include a headline, body copy, call to action and relevant hashtags. Do not invent product facts or offers.` },
        { role: 'user', content: topic },
      ],
    });
    recordGeneration('marketing', result.model, result.provider);
    return NextResponse.json({ content: result.text, model: result.model, provider: result.provider });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
