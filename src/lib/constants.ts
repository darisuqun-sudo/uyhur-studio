import { ModelOption, FeatureCategory } from '../types';

function geminiGeneralModels(category: FeatureCategory): ModelOption[] {
  return [
    {
      id: 'gemini-direct:gemini-3.5-flash-lite',
      name: 'Gemini 3.5 Flash Lite (AI Studio - ئەڭ تېز تەۋسىيە)',
      provider: 'gemini',
      category: [category],
      description: 'ھەقسىز پىلاندا ئىنتايىن تېز ۋە مۇقىم ئىشلەيدىغان يېڭى Gemini مودېلى',
      recommended: true,
    },
    {
      id: 'gemini-direct:gemini-4-hydrogen',
      name: 'Gemini 4 Hydrogen (AI Studio)',
      provider: 'gemini',
      category: [category],
      description: 'Google AI Studio نىڭ يۇقىرى ئەقىللىق Gemini 4 مودېلى',
    },
    {
      id: 'gemini-direct:gemini-4-neon',
      name: 'Gemini 4 Neon (AI Studio)',
      provider: 'gemini',
      category: [category],
      description: 'كەسپىي ۋە مۇرەككەپ ۋەزىپىلەرنى تېز تاماملاش ئۈچۈن Gemini 4 مودېلى',
    },
    {
      id: 'gemini-direct:gemini-4-carbon',
      name: 'Gemini 4 Carbon (AI Studio)',
      provider: 'gemini',
      category: [category],
      description: 'ئەڭ يۇقىرى دەرىجىلىك چوڭقۇر تەپەككۇر، كودلاش ۋە تەھلىل مودېلى (1M token)',
    },
    {
      id: 'gemini-direct:gemini-3.8-flash',
      name: 'Gemini 3.8 Flash (AI Studio)',
      provider: 'gemini',
      category: [category],
      description: 'Google Gemini 3.8 Flash بىۋاسىتە API ئۇلىنىشى',
    },
    {
      id: 'gemini-direct:gemini-2.5-pro',
      name: 'Gemini 2.5 Pro (AI Studio)',
      provider: 'gemini',
      category: [category],
      description: 'مۇرەككەپ تەھلىل ۋە كۆپ تىللىق تەرجىمە ئۈچۈن مۇقىم Pro مودېلى',
    },
  ];
}

export const DEFAULT_MODELS: Record<FeatureCategory, ModelOption[]> = {
  chat: [
    ...geminiGeneralModels('chat'),
    {
      id: 'google/gemini-3.8-flash',
      name: 'Gemini 3.8 Flash (OpenRouter)',
      provider: 'openrouter',
      category: ['chat', 'translate'],
      description: 'OpenRouter ئارقىلىق Gemini 3.8 Flash',
    },
    {
      id: 'google/gemini-2.5-pro',
      name: 'Gemini 2.5 Pro (OpenRouter)',
      provider: 'openrouter',
      category: ['chat', 'translate'],
      description: 'Top-tier complex reasoning and multilingual proficiency',
    },
    {
      id: 'anthropic/claude-3.5-sonnet',
      name: 'Claude 3.5 Sonnet (OpenRouter)',
      provider: 'openrouter',
      category: ['chat'],
      description: 'High standard intelligence and natural conversations',
    },
    {
      id: 'openai/gpt-4o',
      name: 'GPT-4o (OpenRouter)',
      provider: 'openrouter',
      category: ['chat', 'translate'],
      description: 'OpenAI versatile multimodal flagship',
    },
  ],
  translate: [
    ...geminiGeneralModels('translate'),
    {
      id: 'google/gemini-3.8-flash',
      name: 'Gemini 3.8 Flash (OpenRouter)',
      provider: 'openrouter',
      category: ['translate'],
      description: 'ئۇيغۇرچە، ئىنگىلىزچە، تۈركچە ۋە ئەرەبچە تىللىرى ئۈچۈن تەرجىمە مودېلى',
    },
    {
      id: 'google/gemini-2.5-pro',
      name: 'Gemini 2.5 Pro (OpenRouter)',
      provider: 'openrouter',
      category: ['translate'],
      description: 'Deepest contextual nuance and cultural style handling',
    },
    {
      id: 'anthropic/claude-3.5-sonnet',
      name: 'Claude 3.5 Sonnet (OpenRouter)',
      provider: 'openrouter',
      category: ['translate'],
      description: 'Fluid literary and workplace style translations',
    },
  ],
  image: [
    {
      id: 'pollinations:flux',
      name: 'Pollinations Flux',
      provider: 'gemini',
      category: ['image'],
      description: 'مۇلازىمېتىردا Pollinations API ئاچقۇچى تەڭشەلگەندە ئىشلىتىلىدۇ',
    },
    {
      id: 'pollinations:turbo',
      name: 'Pollinations Turbo',
      provider: 'gemini',
      category: ['image'],
      description: 'مۇلازىمېتىردا Pollinations API ئاچقۇچى تەڭشەلگەندە ئىشلىتىلىدۇ',
    },
    {
      id: 'gemini-direct:gemini-nano-banana-3',
      name: 'Nano Banana 3 (AI Studio - Billing تەلەپ قىلىدۇ)',
      provider: 'gemini',
      category: ['image'],
      description: 'Google AI Studio نىڭ ئەڭ يېڭى يۇقىرى سۈپەتلىك رەسىم ھاسىللاش ۋە تەھرىرلەش مودېلى',
      recommended: true,
    },
    {
      id: 'gemini-direct:gemini-3-pro-image',
      name: 'Gemini 3 Pro Image (AI Studio)',
      provider: 'gemini',
      category: ['image'],
      description: 'يۇقىرى ئېنىقلىقتىكى كەسپىي رەسىم ھاسىللاش مودېلى',
    },
    {
      id: 'gemini-direct:gemini-nano-banana-2.1',
      name: 'Nano Banana 2.1 (AI Studio)',
      provider: 'gemini',
      category: ['image'],
      description: 'خەت-چىراي ۋە سۈپەت جەھەتتىن ياخشىلانغان يېڭى ئەۋلاد رەسىم مودېلى',
    },
    {
      id: 'gemini-direct:gemini-nano-banana-2',
      name: 'Nano Banana 2 (AI Studio)',
      provider: 'gemini',
      category: ['image'],
      description: 'تېز سۈرئەتلىك Gemini 3 ئاساسىدىكى رەسىم مودېلى',
    },
    {
      id: 'gemini-direct:gemini-3.1-flash-lite-image',
      name: 'Gemini 3.1 Flash Lite Image (AI Studio - تېز)',
      provider: 'gemini',
      category: ['image'],
      description: 'تېز سۈرئەتلىك رەسىم ھاسىللاش ئۈچۈن ئەڭ يېڭى يېنىك مودېل',
    },
    {
      id: 'gemini-direct:gemini-3.1-flash-image',
      name: 'Gemini 3.1 Flash Image (AI Studio)',
      provider: 'gemini',
      category: ['image'],
      description: 'Google Gemini API بىۋاسىتە رەسىم مودېلى',
    },
    {
      id: 'gemini-direct:gemini-2.5-flash-image',
      name: 'Gemini 2.5 Flash Image (AI Studio)',
      provider: 'gemini',
      category: ['image'],
      description: 'مۇقىم Gemini 2.5 Flash رەسىم مودېلى',
    },
    {
      id: 'google/gemini-3.1-flash-image',
      name: 'Gemini 3.1 Flash Image (OpenRouter)',
      provider: 'openrouter',
      category: ['image'],
      description: 'OpenRouter ئارقىلىق رەسىم ھاسىللاش',
    },
  ],
  tts: [
    {
      id: 'gemini-direct:gemini-3.8-flash-tts',
      name: 'Gemini 3.8 Flash TTS (AI Studio - تەۋسىيە)',
      provider: 'gemini',
      category: ['tts'],
      description: 'تەبىئىي ئاۋازلىق ئوقۇش مودېلى',
      recommended: true,
    },
    {
      id: 'browser-native:ug-multilingual',
      name: 'توركۆرگۈچتىكى ئاۋازلار',
      provider: 'gemini',
      category: ['tts'],
      description: 'توركۆرگۈچتە ئورنىتىلغان ئاۋازنى ئىشلىتىدۇ.',
    },
  ],
  video: [
    ...geminiGeneralModels('video'),
    {
      id: 'google/gemini-3.8-flash',
      name: 'Gemini 3.8 Flash Commercial Director (OpenRouter)',
      provider: 'openrouter',
      category: ['video'],
      description: 'مەھسۇلات ئىلانى سېنارىيەسى ۋە كۆرۈنۈش لايىھەسى',
    },
  ],
  ocr: [
    ...geminiGeneralModels('ocr'),
    {
      id: 'google/gemini-3.8-flash',
      name: 'Gemini 3.8 Flash Vision (OpenRouter)',
      provider: 'openrouter',
      category: ['ocr'],
      description: 'ئۇيغۇرچە ۋە كۆپ تىللىق رەسىم، پۈتۈك، كىتاب يۈزىدىكى تېكىستلەرنى بايقاش',
    },
    {
      id: 'openai/gpt-4o',
      name: 'GPT-4o Vision (OpenRouter)',
      provider: 'openrouter',
      category: ['ocr'],
      description: 'OpenAI multi-turn multimodal document reader',
    },
  ],
  writer: [
    ...geminiGeneralModels('writer'),
    {
      id: 'google/gemini-3.8-flash',
      name: 'Gemini 3.8 Flash Writer (OpenRouter)',
      provider: 'openrouter',
      category: ['writer'],
      description: 'ئۇيغۇرچە ئىملا تۈزىتىش، ماقالە يېزىش ۋە ئەدەبىي ئۇسلۇب كۈچەيتكۈچى',
    },
    {
      id: 'anthropic/claude-3.5-sonnet',
      name: 'Claude 3.5 Sonnet (OpenRouter)',
      provider: 'openrouter',
      category: ['writer'],
      description: 'ئەڭ گۈزەل تەبىئىي بايان ۋە ئىجادىي يېزىقچىلىق پېشۋاسى',
    },
    {
      id: 'google/gemini-2.5-pro',
      name: 'Gemini 2.5 Pro (OpenRouter)',
      provider: 'openrouter',
      category: ['writer'],
      description: 'چوڭقۇر ئىلمىي ۋە تەتقىقات يېزىقچىلىقى',
    },
  ],
  stt: [
    ...geminiGeneralModels('stt'),
    {
      id: 'google/gemini-3.8-flash',
      name: 'Gemini 3.8 Flash Speech Recognizer (OpenRouter)',
      provider: 'openrouter',
      category: ['stt'],
      description: 'ئۇيغۇرچە ۋە كۆپ تىللىق ئاۋازنى يېزىققا ئايلاندۇرۇش',
    },
    {
      id: 'browser:web-speech',
      name: 'Native Browser Speech Recognition',
      provider: 'gemini',
      category: ['stt'],
      description: 'تور كۆرگۈچ مىكروفونى بىلەن بىر ۋاقىتلىق ئاۋاز بايقاش',
    },
  ],
  marketing: [
    ...geminiGeneralModels('marketing'),
    {
      id: 'google/gemini-3.8-flash',
      name: 'Gemini 3.8 Flash Marketing Expert (OpenRouter)',
      provider: 'openrouter',
      category: ['marketing'],
      description: 'TikTok / Instagram / تور دۇكانلىرى ئۈچۈن خېرىدارنى قايىل قىلىدىغان ئىلان سۆزلىرى',
    },
    {
      id: 'openai/gpt-4o',
      name: 'GPT-4o Copywriter (OpenRouter)',
      provider: 'openrouter',
      category: ['marketing'],
      description: 'Creative marketing slogans and social media strategies',
    },
  ],
};

export function isBrowserModel(modelId: string) {
  return modelId === 'browser:web-speech' || modelId.startsWith('browser-native:');
}

export const DEFAULT_SELECTED_MODELS: Record<FeatureCategory, string> = {
  chat: 'gemini-direct:gemini-3.5-flash-lite',
  translate: 'gemini-direct:gemini-3.5-flash-lite',
  image: 'gemini-direct:gemini-nano-banana-3',
  tts: 'gemini-direct:gemini-3.8-flash-tts',
  video: 'gemini-direct:gemini-3.5-flash-lite',
  ocr: 'gemini-direct:gemini-3.5-flash-lite',
  writer: 'gemini-direct:gemini-3.5-flash-lite',
  stt: 'gemini-direct:gemini-3.5-flash-lite',
  marketing: 'gemini-direct:gemini-3.5-flash-lite',
};
