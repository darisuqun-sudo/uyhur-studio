import { NextRequest, NextResponse } from 'next/server';
import { callAIModel } from '@/lib/api-helpers';
import {
  apiErrorResponse,
  DEFAULT_TEXT_MODEL,
  readAIOptions,
  readJson,
  requireRateLimit,
  textField,
} from '@/lib/api-request';

export const maxDuration = 30;

interface ExtractedCopy {
  productName: string;
  subtitle: string;
  highlights: string[];
  usageNote: string;
  badgeText: string;
}

function stripEmojis(text: string): string {
  return text.replace(/[\p{Extended_Pictographic}\uFE0F]/gu, '').replace(/\s{2,}/g, ' ').trim();
}

function truncateAtWord(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  const sliced = text.slice(0, maxLen);
  const lastSpace = sliced.lastIndexOf(' ');
  return (lastSpace > maxLen * 0.5 ? sliced.slice(0, lastSpace) : sliced).trim();
}

function fallbackExtract(raw: string, productNameHint?: string): ExtractedCopy {
  const lines = stripEmojis(raw)
    .split(/\r?\n|[。.!؟]+/)
    .map((line) => line.replace(/^[-•*·:\s]+/, '').trim())
    .filter((line) => line.length >= 3);

  const productName = truncateAtWord(stripEmojis(productNameHint || '') || lines[0] || 'تەبىئىي ئۇيغۇر دورىسى', 48);
  const rest = productNameHint?.trim() ? lines : lines.slice(1);
  const highlights = rest.slice(0, 3).map((item) => truncateAtWord(item, 72));
  const usageNote = truncateAtWord(rest.slice(3, 5).join('، '), 140) || 'تەبىئىي ئۆسۈملۈك جەۋھىرىدىن تەييارلانغان سۈپەتلىك مەھسۇلات.';

  return {
    productName,
    subtitle: 'ئەلھايات ئۇيغۇر تىبابەتچىلىكى — ساپ تەبىئىي مەھسۇلات',
    highlights: highlights.length ? highlights : ['ساپ تەبىئىي ئۆسۈملۈك تەركىبلىك', 'ئەنئەنىۋى ئۇيغۇر تىبابەت رېتسىپى'],
    usageNote,
    badgeText: 'يېڭى',
  };
}

export async function POST(req: NextRequest) {
  try {
    requireRateLimit(req, 'image-extract', 15);
    const body = await readJson(req);
    const rawDescription = textField(body.rawDescription, 'دورا چۈشەندۈرۈشى', 4000);
    const productNameHint = textField(body.productName, 'دورا ئىسمى', 120, '');

    const options = readAIOptions(req, { ...body, model: DEFAULT_TEXT_MODEL }, DEFAULT_TEXT_MODEL);

    if (!options.geminiApiKey && !options.openRouterApiKey) {
      return NextResponse.json({
        ...fallbackExtract(rawDescription, productNameHint),
        source: 'local',
      });
    }

    try {
      const result = await callAIModel({
        model: options.model,
        openRouterApiKey: options.openRouterApiKey,
        geminiApiKey: options.geminiApiKey,
        temperature: 0.3,
        max_tokens: 1200,
        json: true,
        messages: [
          {
            role: 'system',
            content: `You are a professional Uyghur traditional medicine (ئۇيغۇر تىبابەتچىلىكى) packaging & ad copy editor.
Extract and distill the user's raw medicine description into clean, persuasive, accurate Standard Uyghur (ئۇيغۇر ئەرەب يېزىقى) packaging & poster copy.
Important rules:
1. Use strictly pure Uyghur Arabic script for every Uyghur word (NEVER mix Latin letters like ö, ü, ä inside Uyghur words).
2. Keep medical claims compliant and responsible (avoid miraculous/absolute cure promises; use supportive phrases like "ياردەم بېرىدۇ", "تەڭشەشكە پايدىلىق", "تەبىئىي ئاسراش").
3. Keep text concise so it fits beautifully on a medicine jar label and promotional poster.
4. Return ONLY valid JSON with this exact schema:
{
  "productName": "Short product title in Uyghur (2-5 words)",
  "subtitle": "Short tagline in Uyghur (5-10 words)",
  "highlights": ["Short benefit bullet 1 (max 10 words)", "Short benefit bullet 2 (max 10 words)", "Short benefit bullet 3 (max 10 words)"],
  "usageNote": "Short usage or health reminder in Uyghur (1-2 short sentences)",
  "badgeText": "Short seal badge text like يېڭى or 100% تەبىئىي"
}`,
          },
          {
            role: 'user',
            content: `${productNameHint ? `Product name hint: ${productNameHint}\n` : ''}Raw description:\n${rawDescription}`,
          },
        ],
      });

      const rawJson = result.text.trim().replace(/^```(?:json)?\s*|\s*```$/g, '');
      const parsed = JSON.parse(rawJson) as Partial<ExtractedCopy>;
      const cleaned: ExtractedCopy = {
        productName:
          typeof parsed.productName === 'string' && parsed.productName.trim()
            ? parsed.productName.trim().slice(0, 60)
            : fallbackExtract(rawDescription, productNameHint).productName,
        subtitle:
          typeof parsed.subtitle === 'string' && parsed.subtitle.trim()
            ? parsed.subtitle.trim().slice(0, 90)
            : 'ساپ تەبىئىي ئۇيغۇر تىبابەت مەھسۇلاتى',
        highlights: Array.isArray(parsed.highlights)
          ? parsed.highlights
              .filter((h): h is string => typeof h === 'string' && h.trim().length > 0)
              .map((h) => h.trim().slice(0, 95))
              .slice(0, 4)
          : fallbackExtract(rawDescription, productNameHint).highlights,
        usageNote:
          typeof parsed.usageNote === 'string' && parsed.usageNote.trim()
            ? parsed.usageNote.trim().slice(0, 220)
            : fallbackExtract(rawDescription, productNameHint).usageNote,
        badgeText:
          typeof parsed.badgeText === 'string' && parsed.badgeText.trim()
            ? parsed.badgeText.trim().slice(0, 24)
            : 'يېڭى',
      };

      return NextResponse.json({ ...cleaned, source: 'ai', model: result.model });
    } catch {
      return NextResponse.json({
        ...fallbackExtract(rawDescription, productNameHint),
        source: 'local',
      });
    }
  } catch (error) {
    return apiErrorResponse(error);
  }
}
