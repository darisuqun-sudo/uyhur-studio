import { NextRequest, NextResponse } from 'next/server';
import { callAIModel, resolveGeminiDirectModel } from '@/lib/api-helpers';
import { apiRateLimiter, getClientIp } from '@/lib/rate-limit';
import { containsNonArabicLetters, convertToUyghurArabicScript } from '@/lib/uyghur-script';

export async function POST(req: NextRequest) {
  try {
    const clientIp = getClientIp(req);
    const rateCheck = apiRateLimiter.check(35, `stt_${clientIp}`);
    if (!rateCheck.success) {
      return NextResponse.json(
        { error: 'سۈرئىتىڭىز بەك تېز بولۇپ كەتتى. سەل ساقلاپ قايتا سىناڭ.' },
        { status: 429 }
      );
    }

    const body = await req.json();
    const {
      audioBase64,
      mimeType = 'audio/webm',
      rawTranscript = '',
      language = 'ug-CN',
      model = 'google/gemini-3.8-flash',
      apiKey,
      openRouterApiKey,
      geminiApiKey,
    } = body;

    const isUyghur = language === 'ug-CN' || language === 'ug';

    const effectiveGeminiKey =
      geminiApiKey?.trim() ||
      (apiKey?.startsWith('AIza') ? apiKey.trim() : '') ||
      process.env.GEMINI_API_KEY ||
      '';

    // 1. If audioBase64 is provided and Gemini API Key is available, transcribe audio directly with Gemini Multimodal
    if (audioBase64 && typeof audioBase64 === 'string' && effectiveGeminiKey) {
      const actualGeminiModel = resolveGeminiDirectModel(model);
      const candidates = [actualGeminiModel, 'gemini-2.0-flash', 'gemini-1.5-flash'];

      const audioPrompt = isUyghur
        ? `Transcribe this spoken audio accurately into Standard Uyghur Arabic Script (ئۇيغۇر ئەرەب يېزىقى — كونا يېزىق).
CRITICAL RULES:
1. Output MUST be 100% in Uyghur Arabic script (ئ، ا، ە، ب، پ، ت، ج، چ، خ، د، ر، ز، ژ، س، ش، غ، ف، ق، ك، گ، ڭ، ل، م، ن، ھ، و، ۇ، ۆ، ۈ، ۋ، ې، ى، ي).
2. NEVER output Cyrillic (كىرىل يېزىقى) or Latin (لاتىن يېزىقى) characters.
3. Add proper Uyghur punctuation (، ، ؟ ، .) and natural spelling.
4. Output ONLY the transcribed text without any explanations.`
        : `Transcribe this spoken audio accurately in ${language}. Add proper punctuation and output ONLY the transcribed text.`;

      for (const cand of candidates) {
        try {
          const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${cand}:generateContent?key=${effectiveGeminiKey}`;
          const res = await fetch(geminiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    { text: audioPrompt },
                    {
                      inlineData: {
                        mimeType: mimeType.split(';')[0] || 'audio/webm',
                        data: audioBase64,
                      },
                    },
                  ],
                },
              ],
            }),
          });

          if (res.ok) {
            const data = await res.json();
            let text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
            if (text) {
              if (isUyghur && containsNonArabicLetters(text)) {
                text = convertToUyghurArabicScript(text);
              }
              return NextResponse.json({
                transcript: text,
                refinedText: text,
                model: cand,
                provider: 'gemini-audio',
              });
            }
          }
        } catch (err) {
          console.warn('Gemini multimodal audio STT warning:', err);
        }
      }
    }

    // 2. Process and convert rawTranscript (from Web Speech API or manual input)
    const cleanedInput = (rawTranscript || '').trim();
    if (!cleanedInput) {
      return NextResponse.json(
        { error: 'ئاۋاز تېكىستى تېپىلمىدى. قايتا سۆزلەپ سىناپ بېقىڭ.' },
        { status: 400 }
      );
    }

    // Pre-convert Cyrillic/Latin into Uyghur Arabic script immediately when Uyghur is selected
    const preConverted = isUyghur ? convertToUyghurArabicScript(cleanedInput) : cleanedInput;

    // 3. Try AI Linguistic Refinement (via OpenRouter or Gemini)
    try {
      const systemInstruction = isUyghur
        ? `You are an elite Uyghur speech-to-text linguist and orthography specialist.
The user spoke in Uyghur, and the speech recognizer produced raw phonetic/transliterated text (possibly originally in Cyrillic or Latin: "${cleanedInput}", pre-converted to Uyghur Arabic script: "${preConverted}").
CRITICAL MANDATORY RULES:
1. Reconstruct and refine the intended spoken Uyghur sentence into 100% pure, natural, grammatically correct Standard Uyghur Arabic Script (ئۇيغۇر ئەرەب يېزىقى — كونا يېزىق).
2. NEVER use Cyrillic or Latin characters anywhere in your output.
3. Follow strict Uyghur spelling rules (including word-initial Hemze 'ئ' before vowels and proper vowel harmony).
4. Return ONLY the final Uyghur Arabic script text without any quotes or commentary.`
        : `You are an expert speech transcription editor. Clean up the raw speech transcript, fix typos, and add proper punctuation for language "${language}". Return ONLY the refined text.`;

      const aiRes = await callAIModel({
        model,
        messages: [
          { role: 'system', content: systemInstruction },
          { role: 'user', content: isUyghur ? `${cleanedInput}\n(${preConverted})` : cleanedInput },
        ],
        apiKey,
        openRouterApiKey,
        geminiApiKey,
      });

      if (aiRes?.text) {
        let finalOut = aiRes.text.trim();
        if (isUyghur && containsNonArabicLetters(finalOut)) {
          finalOut = convertToUyghurArabicScript(finalOut);
        }
        return NextResponse.json({
          transcript: preConverted,
          refinedText: finalOut,
          model: aiRes.model,
          provider: aiRes.provider,
        });
      }
    } catch (err) {
      console.warn('AI refinement fallback to local Uyghur script engine:', err);
    }

    // 4. Local Deterministic Uyghur Arabic Script Output (works offline / without external API keys)
    return NextResponse.json({
      transcript: preConverted,
      refinedText: preConverted,
      model,
      provider: 'uyghur-script-engine',
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}
