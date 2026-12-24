import type { FeatureCategory, Language } from '../types';

export interface WriterCopy {
  purposeLabel: string;
  modes: { id: 'grammar' | 'polish' | 'expand' | 'summarize' | 'latin'; label: string }[];
  inputTitle: string;
  charSuffix: string;
  placeholder: string;
  processingBtn: string;
  processBtn: string;
  outputTitle: string;
  speakTitle: string;
  copiedBtn: string;
  copyBtn: string;
  loadingStatus: string;
  emptyHint: string;
  readyLabel: string;
  copiedToast: string;
  genericError: string;
}

export interface MarketingCopy {
  topicLabel: string;
  topicPlaceholder: string;
  platformLabel: string;
  platforms: { id: 'tiktok' | 'instagram' | 'ecommerce' | 'telegram'; label: string }[];
  toneLabel: string;
  tones: { id: 'hook' | 'story' | 'urgent' | 'trust'; label: string }[];
  generatingBtn: string;
  generateBtn: string;
  outputTitle: string;
  speakTitle: string;
  copiedBtn: string;
  copyBtn: string;
  loadingTitle: string;
  loadingDesc: string;
  emptyHint: string;
  charSuffix: string;
  copiedToast: string;
  genericError: string;
}

export interface SettingsCopy {
  subtitle: string;
  savedToast: string;
  langSectionTitle: string;
  fontBadge: string;
  apiKeysTitle: string;
  getKeyLink: string;
  openRouterHint: string;
  geminiHint: string;
  activePersonalKeyBanner: string;
  clearKeysBtn: string;
  keysClearedToast: string;
  testingKeysBtn: string;
  testKeysBtn: string;
  needKeyForTest: string;
  connectionFail: string;
  modelRoutingTitle: string;
  modelRoutingDesc: string;
  batchAppliedBtn: string;
  batchApplyBtn: string;
  presetSelectLabel: string;
  customOptionPrefix: string;
  customInputLabel: string;
  customInputPlaceholder: string;
  saveBarSaved: string;
  saveBarPrompt: string;
  saveBtnDone: string;
  categoryDesc: Record<FeatureCategory, string>;
}

export const writerLocales: Record<Language, WriterCopy> = {
  ug: {
    purposeLabel: 'تەھرىرلەش ۋە ئىجادىيەت مەقسىتى:',
    modes: [
      { id: 'grammar', label: 'ئىملا ۋە گرامماتىكا تۈزىتىش' },
      { id: 'polish', label: 'ئەدەبىي / رەسمىي تۈزەش' },
      { id: 'expand', label: 'كېڭەيتىپ ماقالە قىلىش' },
      { id: 'summarize', label: 'قىسقارتىپ خۇلاسىلەش' },
      { id: 'latin', label: 'ئەرەب يېزىقى ↔ ULY لاتىنچە' },
    ],
    inputTitle: 'ئەسلى يېزىق / دەسلەپكى لايىھە',
    charSuffix: 'ھەرپ',
    placeholder: 'بۇ يەرگە تەكشۈرمەكچى، پىششىقلىماقچى ياكى كېڭەيتمەكچى بولغان تېكىستنى كىرگۈزۈڭ...',
    processingBtn: 'تەھرىرلىنىۋاتىدۇ...',
    processBtn: 'تەھرىرلەش ۋە بىر تەرەپ قىلىش',
    outputTitle: 'پىششىقلانغان يېڭى نەتىجە',
    speakTitle: 'ئاۋازلىق ئوقۇش',
    copiedBtn: 'كۆچۈرۈلدى!',
    copyBtn: 'كۆچۈرۈش',
    loadingStatus: 'سۈنئىى ئىدراك ئىملا ۋە بەدىئىي ئاھاڭنى پىششىقلاۋاتىدۇ...',
    emptyHint: 'سول تەرەپكە مەزمۇننى كىرگۈزۈپ، مەقسەتلىك كۇنۇپكىنى بېسىڭ.',
    readyLabel: 'تەييار',
    copiedToast: 'كۆچۈرۈۋېلىندى!',
    genericError: 'خاتالىق كۆرۈلدى',
  },
  en: {
    purposeLabel: 'Editing & Writing Goal:',
    modes: [
      { id: 'grammar', label: 'Grammar & Spelling Fix' },
      { id: 'polish', label: 'Literary / Formal Polish' },
      { id: 'expand', label: 'Expand into Article' },
      { id: 'summarize', label: 'Concise Summary' },
      { id: 'latin', label: 'Arabic Script ↔ ULY Latin' },
    ],
    inputTitle: 'Source Text / Initial Draft',
    charSuffix: 'chars',
    placeholder: 'Enter text you want to proofread, refine, summarize, or expand...',
    processingBtn: 'Processing...',
    processBtn: 'Refine & Process Text',
    outputTitle: 'Refined Output',
    speakTitle: 'Read aloud',
    copiedBtn: 'Copied!',
    copyBtn: 'Copy',
    loadingStatus: 'AI is proofreading grammar, flow, and style...',
    emptyHint: 'Enter your draft and click Process to see results here.',
    readyLabel: 'Ready',
    copiedToast: 'Copied to clipboard!',
    genericError: 'An error occurred',
  },
  tr: {
    purposeLabel: 'Düzenleme ve Yazım Amacı:',
    modes: [
      { id: 'grammar', label: 'İmla ve Dilbilgisi Düzeltme' },
      { id: 'polish', label: 'Edebi / Resmi İyileştirme' },
      { id: 'expand', label: 'Makaleye Genişlet' },
      { id: 'summarize', label: 'Kısa Özet Çıkar' },
      { id: 'latin', label: 'Arap Alfabesi ↔ ULY Latin' },
    ],
    inputTitle: 'Kaynak Metin / İlk Taslak',
    charSuffix: 'karakter',
    placeholder: 'Denetlemek, geliştirmek veya genişletmek istediğiniz metni buraya girin...',
    processingBtn: 'İşleniyor...',
    processBtn: 'Metni İşle ve Düzenle',
    outputTitle: 'Düzenlenmiş Sonuç',
    speakTitle: 'Sesli oku',
    copiedBtn: 'Kopyalandı!',
    copyBtn: 'Kopyala',
    loadingStatus: 'Yapay zeka imla ve üslubu iyileştiriyor...',
    emptyHint: 'Metni girip işleme butonuna tıklayın.',
    readyLabel: 'Hazır',
    copiedToast: 'Panoya kopyalandı!',
    genericError: 'Bir hata oluştu',
  },
  ar: {
    purposeLabel: 'هدف التحرير والصياغة:',
    modes: [
      { id: 'grammar', label: 'تصحيح الإملاء والقواعد' },
      { id: 'polish', label: 'صياغة أدبية / رسمية' },
      { id: 'expand', label: 'توسيع إلى مقال متكامل' },
      { id: 'summarize', label: 'تلخيص مركز' },
      { id: 'latin', label: 'الخط العربي ↔ اللاتيني ULY' },
    ],
    inputTitle: 'النص الأصلي / المسودة الأولى',
    charSuffix: 'حرف',
    placeholder: 'أدخل النص الذي تريد تدقيقه أو تحسينه أو تلخيصه هنا...',
    processingBtn: 'جارٍ التحرير...',
    processBtn: 'معالجة وتحرير النص',
    outputTitle: 'النتيجة المحسّنة',
    speakTitle: 'قراءة صوتية',
    copiedBtn: 'تم النسخ!',
    copyBtn: 'نسخ',
    loadingStatus: 'يقوم الذكاء الاصطناعي بمراجعة الإملاء والأسلوب...',
    emptyHint: 'أدخل النص ثم اضغط على زر المعالجة لعرض النتيجة.',
    readyLabel: 'جاهز',
    copiedToast: 'تم النسخ بنجاح!',
    genericError: 'حدث خطأ',
  },
};

export const marketingLocales: Record<Language, MarketingCopy> = {
  ug: {
    topicLabel: 'تەشۋىق قىلماقچى بولغان تېما ياكى مەھسۇلات:',
    topicPlaceholder: 'مەسىلەن: ساپ گىياھ مېيى، تەبىئىي تەركىب، كۈندىلىك ئاسراش ئۈچۈن ئېسىل تاللاش...',
    platformLabel: 'نىشان سۇپا:',
    platforms: [
      { id: 'tiktok', label: 'TikTok / Reels قىسقا سىن' },
      { id: 'instagram', label: 'Instagram / فىلىم ۋە رەسىم' },
      { id: 'ecommerce', label: 'تور دۇكىنى ۋە مەھسۇلات' },
      { id: 'telegram', label: 'Telegram / خەۋەر قانىلى' },
    ],
    toneLabel: 'ئىلان ئۇسلۇبى ۋە ئاھاڭى:',
    tones: [
      { id: 'hook', label: '🎯 خېرىدارنى جەلپ قىلىش (High Hook)' },
      { id: 'story', label: '📖 ھېكايە ۋە تەسىرلىك بايان' },
      { id: 'urgent', label: '⚡ ئالدىراشلىق ۋە تەشۋىقات پۇرسىتى' },
      { id: 'trust', label: '🤝 كەسپىي ۋە ئىشەنچلىك ئوبراز' },
    ],
    generatingBtn: 'ۋىرۇسلۇق ئىلان پىلانلىنىۋاتىدۇ...',
    generateBtn: 'تەشۋىقات ئىلان تېكىستى ھاسىللاش',
    outputTitle: 'ھاسىل بولغان كەسپىي ئىلان تېكىستى',
    speakTitle: 'ئاۋازلىق ئوقۇش',
    copiedBtn: 'كۆچۈرۈلدى!',
    copyBtn: 'تېكىستنى كۆچۈرۈش',
    loadingTitle: 'بازارشۇناسلىق پىسخىكىسى بويىچە لايىھەلىنىۋاتىدۇ...',
    loadingDesc: 'خېرىدارنى جەلپ قىلىش ماۋزۇسى ۋە بەلگىلەر تۈزۈلۈۋاتىدۇ.',
    emptyHint: 'بىر تەرەپتىن سۇپا ۋە مەزمۇننى كىرگۈزۈپ «ھاسىللاش» نى بېسىڭ.',
    charSuffix: 'ھەرپ',
    copiedToast: 'پۈتۈن ئىلان كۆچۈرۈلدى!',
    genericError: 'خاتالىق كۆرۈلدى',
  },
  en: {
    topicLabel: 'Product or Campaign Topic:',
    topicPlaceholder: 'e.g. Organic botanical oil, gentle daily care, clean studio packaging...',
    platformLabel: 'Target Platform:',
    platforms: [
      { id: 'tiktok', label: 'TikTok / Reels Short Video' },
      { id: 'instagram', label: 'Instagram Post & Carousel' },
      { id: 'ecommerce', label: 'E-Commerce Product Listing' },
      { id: 'telegram', label: 'Telegram / Channel Broadcast' },
    ],
    toneLabel: 'Ad Style & Tone:',
    tones: [
      { id: 'hook', label: '🎯 High-Attention Opening Hook' },
      { id: 'story', label: '📖 Storytelling & Emotion' },
      { id: 'urgent', label: '⚡ Time-Limited Promo Trigger' },
      { id: 'trust', label: '🤝 Expert & Trustworthy Brand' },
    ],
    generatingBtn: 'Crafting marketing copy...',
    generateBtn: 'Generate Marketing Copy',
    outputTitle: 'Generated Marketing Copy',
    speakTitle: 'Read aloud',
    copiedBtn: 'Copied!',
    copyBtn: 'Copy Text',
    loadingTitle: 'Designing persuasive campaign copy...',
    loadingDesc: 'Building headline hooks, body copy, and hashtags.',
    emptyHint: 'Choose platform and describe your product, then click Generate.',
    charSuffix: 'chars',
    copiedToast: 'Full copy copied!',
    genericError: 'An error occurred',
  },
  tr: {
    topicLabel: 'Tanıtılacak Ürün veya Konu:',
    topicPlaceholder: 'Örn: Doğal bitkisel yağ, günlük bakım, özenli ambalaj...',
    platformLabel: 'Hedef Platform:',
    platforms: [
      { id: 'tiktok', label: 'TikTok / Reels Kısa Video' },
      { id: 'instagram', label: 'Instagram Gönderi / Akış' },
      { id: 'ecommerce', label: 'E-Ticaret Ürün Açıklaması' },
      { id: 'telegram', label: 'Telegram / Duyuru Kanalı' },
    ],
    toneLabel: 'Reklam Üslubu ve Tonu:',
    tones: [
      { id: 'hook', label: '🎯 Dikkat Çekici Açılış (Hook)' },
      { id: 'story', label: '📖 Hikaye ve Duygusal Anlatım' },
      { id: 'urgent', label: '⚡ Fırsat ve Harekete Geçirici' },
      { id: 'trust', label: '🤝 Profesyonel ve Güven Veren' },
    ],
    generatingBtn: 'Reklam metni hazırlanıyor...',
    generateBtn: 'Tanıtım Metni Oluştur',
    outputTitle: 'Oluşturulan Pazarlama Metni',
    speakTitle: 'Sesli oku',
    copiedBtn: 'Kopyalandı!',
    copyBtn: 'Metni Kopyala',
    loadingTitle: 'Pazarlama stratejisiyle hazırlanıyor...',
    loadingDesc: 'Başlık, metin gövdesi ve etiketler oluşturuluyor.',
    emptyHint: 'Platform ve ürün bilgilerini girip Oluştur düğmesine basın.',
    charSuffix: 'karakter',
    copiedToast: 'Tüm reklam metni kopyalandı!',
    genericError: 'Bir hata oluştu',
  },
  ar: {
    topicLabel: 'المنتج أو الموضوع المراد تسويقه:',
    topicPlaceholder: 'مثال: زيت عشبي طبيعي، عناية يومية، عبوة أنيقة...',
    platformLabel: 'المنصة المستهدفة:',
    platforms: [
      { id: 'tiktok', label: 'فيديو قصير TikTok / Reels' },
      { id: 'instagram', label: 'منشور Instagram' },
      { id: 'ecommerce', label: 'صفحة متجر إلكتروني' },
      { id: 'telegram', label: 'قناة Telegram إخبارية' },
    ],
    toneLabel: 'أسلوب الإعلان ونبرته:',
    tones: [
      { id: 'hook', label: '🎯 جملة افتتاحية جاذبة (Hook)' },
      { id: 'story', label: '📖 سرد قصصي مؤثر' },
      { id: 'urgent', label: '⚡ عرض عاجل وتحفيز الشراء' },
      { id: 'trust', label: '🤝 صورة مهنية وموثوقة' },
    ],
    generatingBtn: 'جارٍ إعداد النص التسويقي...',
    generateBtn: 'توليد النص التسويقي',
    outputTitle: 'النص الإعلاني المُنشأ',
    speakTitle: 'قراءة صوتية',
    copiedBtn: 'تم النسخ!',
    copyBtn: 'نسخ النص',
    loadingTitle: 'جارٍ الصياغة وفق مبادئ التسويق...',
    loadingDesc: 'تجهيز العنوان والمحتوى والوسوم المناسبة.',
    emptyHint: 'اختر المنصة واكتب تفاصيل المنتج ثم اضغط التوليد.',
    charSuffix: 'حرف',
    copiedToast: 'تم نسخ النص بالكامل!',
    genericError: 'حدث خطأ',
  },
};

export const settingsLocales: Record<Language, SettingsCopy> = {
  ug: {
    subtitle: 'API ئاچقۇچلىرىنى ساقلاش ۋە ھەر بىر ئىقتىدارغا ئايرىم سۈنئىي ئىدراك مودېلى بەلگىلەش',
    savedToast: 'تەڭشەكلەر مۇۋەپپەقىيەتلىك ساقلاندى!',
    langSectionTitle: 'تىل تاللاش (Language / Dil / اللغة)',
    fontBadge: 'فونت: UKIJ Ekran',
    apiKeysTitle: 'API ئاچقۇچ تەڭشەكلىرى (API Keys)',
    getKeyLink: 'ئاچقۇچ ئېلىش',
    openRouterHint: 'OpenRouter دىكى ئاچقۇچ',
    geminiHint: 'Google AI Studio دىن ئېلىش',
    activePersonalKeyBanner: 'بۇ توركۆرگۈچتە شەخسىي API ئاچقۇچى ساقلانغان (مۇلازىمېتىر ئاچقۇچىنىڭ ئورنىغا ئىشلىتىلىدۇ). مەسىلە كۆرۈلسە تازىلىسىڭىز بولىدۇ.',
    clearKeysBtn: 'شەخسىي ئاچقۇچلارنى تازىلاش',
    keysClearedToast: 'توركۆرگۈچتىكى شەخسىي ئاچقۇچلار تازىلاندى.',
    testingKeysBtn: 'ئاچقۇچ ئۇلىنىشى سىنىلىۋاتىدۇ...',
    testKeysBtn: 'ئاچقۇچ ئۇلىنىشىنى سىناش (Test Connection)',
    needKeyForTest: 'سىناش ئۈچۈن ئالدى بىلەن OpenRouter ياكى Gemini API ئاچقۇچىڭىزنى كىرگۈزۈڭ.',
    connectionFail: 'تور ئۇلىنىشى مەغلۇپ بولدى.',
    modelRoutingTitle: 'ھەر بىر تۈر ئۈچۈن مودېل تاللاش مەركىزى',
    modelRoutingDesc: 'سىز OpenRouter ۋە Google Gemini مودېللىرىنى خالىغانچە تەقسىملىيەلەيسىز ياكى ئىختىيارىي مودېل كودى كىرگۈزەلەيسىز.',
    batchAppliedBtn: 'تەتبىقلاندى! بارلىق تۈرلەرگە سۈكۈتتىكى مودېللار بېكىتىلدى ✓',
    batchApplyBtn: 'بارلىق تۈرلەرگە سۈكۈتتىكى مودېللارنى تەتبىقلاش',
    presetSelectLabel: 'تىزىملىكتىن تاللاڭ:',
    customOptionPrefix: 'ئىختىيارىي:',
    customInputLabel: 'ياكى ئىختىيارىي مودېل كودى كىرگۈزۈڭ:',
    customInputPlaceholder: 'مەسىلەن: gemini-direct:gemini-3.5-flash-lite',
    saveBarSaved: 'بارلىق API ئاچقۇچلىرى ۋە تاللانغان مودېللار مۇۋەپپەقىيەتلىك ساقلاندى!',
    saveBarPrompt: 'بارلىق ئۆزگەرتىشلەرنى ساقلاش ئۈچۈن كۇنۇپكىنى بېسىڭ',
    saveBtnDone: 'تەڭشەكلەر ساقلاندى! ✓',
    categoryDesc: {
      chat: 'ئاقىل پاراڭچى بوت ئۈچۈن ئىشلىتىلىدىغان مودېل',
      translate: 'ئۇيغۇرچە ۋە كۆپ تىللىق تەرجىمە ئۈچۈن مودېل',
      image: 'رەسىم ھاسىل قىلىش ۋە سۈپەت كۈچەيتىش ئۈچۈن مودېل',
      tts: 'تېكىستنى ئاۋازغا ئايلاندۇرۇش ماتورى ياكى مودېلى',
      video: 'كەسپىي ئىلان فىلىمى سېنارىيەسى ۋە كۆرۈنۈش لايىھەسى ئۈچۈن مودېل',
      ocr: 'رەسىمدىن ئۇيغۇرچە ۋە كۆپ تىللىق تېكىست ئېلىش مودېلى (Vision OCR)',
      writer: 'ئۇيغۇرچە ئىملا تەكشۈرۈش، ماقالە ۋە ئەدەبىي يېزىقچىلىق مودېلى',
      stt: 'ئاۋازنى تېكىستكە ئايلاندۇرۇش ماتورى (Speech-to-Text)',
      marketing: 'ئىجتىمائىي تاراتقۇ ۋە تور دۇكانلىرى ئۈچۈن ئىلان كۆپەيتكۈچى مودېل',
    },
  },
  en: {
    subtitle: 'Manage personal API keys and configure AI models for each tool',
    savedToast: 'Settings saved successfully!',
    langSectionTitle: 'Language Selection',
    fontBadge: 'Font: UKIJ Ekran',
    apiKeysTitle: 'API Key Configuration',
    getKeyLink: 'Get Key',
    openRouterHint: 'OpenRouter Key',
    geminiHint: 'Google AI Studio',
    activePersonalKeyBanner: 'Personal browser API keys are active and override shared server keys. Clear them anytime to revert to server defaults.',
    clearKeysBtn: 'Clear Saved Keys',
    keysClearedToast: 'Saved personal keys cleared from this browser.',
    testingKeysBtn: 'Testing key connection...',
    testKeysBtn: 'Test Connection',
    needKeyForTest: 'Enter an OpenRouter or Gemini API key first to test.',
    connectionFail: 'Network connection failed.',
    modelRoutingTitle: 'Per-Feature Model Routing',
    modelRoutingDesc: 'Assign OpenRouter or Google Gemini models per feature, or specify a custom model ID.',
    batchAppliedBtn: 'Applied! Default models restored across all features ✓',
    batchApplyBtn: 'Reset All Features to Recommended Defaults',
    presetSelectLabel: 'Choose from presets:',
    customOptionPrefix: 'Custom:',
    customInputLabel: 'Or enter custom Model ID:',
    customInputPlaceholder: 'e.g. gemini-direct:gemini-3.5-flash-lite',
    saveBarSaved: 'All API keys and model selections saved!',
    saveBarPrompt: 'Click Save to persist your configuration',
    saveBtnDone: 'Saved! ✓',
    categoryDesc: {
      chat: 'Model used for AI conversational assistant',
      translate: 'Model used for Uyghur & multilingual translation',
      image: 'Model used for image generation & editing',
      tts: 'Voice synthesis engine / model',
      video: 'Model for commercial video storyboards',
      ocr: 'Vision model for extracting text from images',
      writer: 'Proofreading, essay drafting, and script conversion',
      stt: 'Speech-to-text transcription engine',
      marketing: 'Model for social media & shop marketing copy',
    },
  },
  tr: {
    subtitle: 'API anahtarlarını yönetin ve her araç için yapay zeka modeli seçin',
    savedToast: 'Ayarlar başarıyla kaydedildi!',
    langSectionTitle: 'Dil Seçimi',
    fontBadge: 'Yazı Tipi: UKIJ Ekran',
    apiKeysTitle: 'API Anahtarı Ayarları',
    getKeyLink: 'Anahtar Al',
    openRouterHint: 'OpenRouter',
    geminiHint: 'Google AI Studio',
    activePersonalKeyBanner: 'Bu tarayıcıda kayıtlı kişisel API anahtarları sunucu anahtarının yerine kullanılıyor. İstediğiniz zaman temizleyebilirsiniz.',
    clearKeysBtn: 'Kayıtlı Anahtarları Temizle',
    keysClearedToast: 'Kayıtlı kişisel anahtarlar tarayıcıdan temizlendi.',
    testingKeysBtn: 'Bağlantı test ediliyor...',
    testKeysBtn: 'Bağlantıyı Test Et',
    needKeyForTest: 'Test etmek için önce OpenRouter veya Gemini anahtarı girin.',
    connectionFail: 'Ağ bağlantısı başarısız oldu.',
    modelRoutingTitle: 'Araç Bazlı Model Seçimi',
    modelRoutingDesc: 'Her özellik için OpenRouter veya Google Gemini modellerini seçin ya da özel model kodu girin.',
    batchAppliedBtn: 'Uygulandı! Tüm araçlar varsayılan modellere ayarlandı ✓',
    batchApplyBtn: 'Tüm Araçları Önerilen Varsayılanlara Sıfırla',
    presetSelectLabel: 'Listeden seçin:',
    customOptionPrefix: 'Özel:',
    customInputLabel: 'Veya özel Model ID girin:',
    customInputPlaceholder: 'Örn: gemini-direct:gemini-3.5-flash-lite',
    saveBarSaved: 'Tüm API anahtarları ve model tercihleri kaydedildi!',
    saveBarPrompt: 'Değişiklikleri kaydetmek için düğmeye basın',
    saveBtnDone: 'Kaydedildi! ✓',
    categoryDesc: {
      chat: 'Akıllı sohbet asistanı modeli',
      translate: 'Uygurca ve çok dilli çeviri modeli',
      image: 'Görsel oluşturma ve düzenleme modeli',
      tts: 'Metin seslendirme motoru ve modeli',
      video: 'Ürün reklam senaryosu ve sahne planlama modeli',
      ocr: 'Görsellerden metin tanıma (Vision OCR) modeli',
      writer: 'İmla düzeltme, makale yazımı ve alfabe dönüştürme modeli',
      stt: 'Sesten metne dönüştürme motoru',
      marketing: 'Sosyal medya ve e-ticaret pazarlama modeli',
    },
  },
  ar: {
    subtitle: 'حفظ مفاتيح API وتحديد نموذج الذكاء الاصطناعي لكل أداة',
    savedToast: 'تم حفظ الإعدادات بنجاح!',
    langSectionTitle: 'اختيار اللغة',
    fontBadge: 'الخط: UKIJ Ekran',
    apiKeysTitle: 'إعدادات مفاتيح API',
    getKeyLink: 'احصل على مفتاح',
    openRouterHint: 'OpenRouter',
    geminiHint: 'Google AI Studio',
    activePersonalKeyBanner: 'المفاتيح الشخصية المحفوظة في المتصفح نشطة وتُستخدم بدلاً من مفاتيح الخادم. يمكنك مسحها في أي وقت.',
    clearKeysBtn: 'مسح المفاتيح المحفوظة',
    keysClearedToast: 'تم مسح المفاتيح الشخصية من المتصفح.',
    testingKeysBtn: 'جارٍ فحص الاتصال...',
    testKeysBtn: 'اختبار الاتصال بالمفتاح',
    needKeyForTest: 'أدخل مفتاح OpenRouter أو Gemini أولاً للاختبار.',
    connectionFail: 'فشل الاتصال بالشبكة.',
    modelRoutingTitle: 'تخصيص النماذج لكل ميزة',
    modelRoutingDesc: 'اختر نماذج OpenRouter أو Google Gemini بحرية أو أدخل معرف نموذج مخصص.',
    batchAppliedBtn: 'تم التطبيق! استعادة النماذج الافتراضية للجميع ✓',
    batchApplyBtn: 'إعادة ضبط جميع الأدوات للنماذج الموصى بها',
    presetSelectLabel: 'اختر من القائمة:',
    customOptionPrefix: 'مخصص:',
    customInputLabel: 'أو أدخل معرف نموذج مخصص:',
    customInputPlaceholder: 'مثال: gemini-direct:gemini-3.5-flash-lite',
    saveBarSaved: 'تم حفظ جميع مفاتيح API واختيارات النماذج!',
    saveBarPrompt: 'اضغط على حفظ لتثبيت التغييرات',
    saveBtnDone: 'تم الحفظ! ✓',
    categoryDesc: {
      chat: 'نموذج المساعد الحواري الذكي',
      translate: 'نموذج الترجمة الأويغورية ومتعددة اللغات',
      image: 'نموذج توليد الصور وتحسينها',
      tts: 'محرك ونموذج تحويل النص إلى صوت',
      video: 'نموذج سيناريوهات وتصاميم فيديو المنتجات',
      ocr: 'نموذج استخراج النصوص من الصور بدقة',
      writer: 'نموذج تدقيق الإملاء والكتابة الأدبية',
      stt: 'محرك تحويل الصوت إلى نص',
      marketing: 'نموذج صياغة الإعلانات والتسويق الإلكتروني',
    },
  },
};
