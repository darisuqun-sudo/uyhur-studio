import type { Language } from '../types';

export interface StudioTranslations {
  freeImageTab: string;
  title: string;
  subtitle: string;
  saveDraft: string;
  loadDraft: string;
  draftSavedNotice: string;
  draftLoadedNotice: string;
  noDraftNotice: string;
  draftError: string;
  templatePlaceholder: string;
  saveTemplateBtn: string;
  savedTemplatesLabel: string;
  templateSavedNotice: string;
  templateDeletedNotice: string;
  deleteTemplateTitle: string;
  exportBackupBtn: string;
  importBackupBtn: string;
  backupExportedNotice: string;
  backupImportedNotice: string;
  backupImportError: string;
  cloudDraftsLabel: string;
  cloudSaveBtn: string;
  modePhotoPoster: string;
  modeLabel: string;
  modePoster: string;
  modeFlatLabel: string;
  photoEnhanceSectionLabel: string;
  uploadAnotherPhonePhoto: string;
  uploadPhonePhoto: string;
  photoLimitsHint: string;
  enhancingVariantsStatus: string;
  chooseEnhancedPhotoLabel: string;
  enhancedPhotoPlacedStatus: string;
  photoEnhanceError: string;
  jarEnhanceNotice: string;
  jarEnhanceError: string;
  brandProfileTitle: string;
  clearLogoTitle: string;
  clearLogoText: string;
  savedCheck: string;
  savePermanent: string;
  brandNamePlaceholder: string;
  changeLogo: string;
  uploadLogo: string;
  showContactLabel: string;
  contactAriaLabel: string;
  contactPlaceholder: string;
  brandSaveError: string;
  productDescLabel: string;
  sampleCopyBtn: string;
  rawDescPlaceholder: string;
  extractLocalBtn: string;
  extractAiBusy: string;
  extractAiBtn: string;
  extractAiPrivacyHint: string;
  extractFailError: string;
  extractLocalFallbackNotice: string;
  extractErrorGeneric: string;
  applyCopyBtn: string;
  cancelBtn: string;
  productNameLabel: string;
  badgeLabel: string;
  badgePlaceholder: string;
  labelLeftDescLabel: string;
  shortSubtitleLabel: string;
  highlightsLabel: string;
  usageNoteLabel: string;
  jarSectionTitle: string;
  posterSectionTitle: string;
  removeUploadedPhoto: string;
  jarEnhancingBusy: string;
  replaceProductPhoto: string;
  uploadProductPhoto: string;
  enhanceExistingJarBtn: string;
  closeUpJarLabel: string;
  dropperBottleOpt: string;
  teaBoxOpt: string;
  priceLabel: string;
  pricePlaceholder: string;
  weightLabel: string;
  weightPlaceholder: string;
  qrLabel: string;
  qrPlaceholder: string;
  sendToMarketingBtn: string;
  sendToVideoBtn: string;
  whiteJarOpt: string;
  amberJarOpt: string;
  customJarOpt: string;
  botanicalStudioOpt: string;
  customPosterPhotoOpt: string;
  aiBgOpt: string;
  aiBgBusy: string;
  aiBgBtn: string;
  aiBgError: string;
  aiBgGenericError: string;
  chatGptHelperText: string;
  copiedBtn: string;
  copyPromptBtn: string;
  stampOnPhotoLabel: string;
  labelYLabel: string;
  labelScaleLabel: string;
  themeEmerald: string;
  themeRoyal: string;
  themeOlive: string;
  ratioSquare: string;
  ratioPortrait: string;
  ratioStory: string;
  showOrnamentsLabel: string;
  curvedTitleLabel: string;
  previewTitle: string;
  redrawTitle: string;
  exportingBtn: string;
  downloadBtn: string;
  resolutionLabel: string;
  formatLabel: string;
  needProductNameHint: string;
  needPhotoVariantHint: string;
  canvasAriaLabel: string;
  renderError: string;
  exportError: string;
  invalidImageType: string;
  imageTooLarge3mb: string;
  imageReadError: string;
  imageOpenError: string;
  invalidPhoneImageType: string;
  imageTooLarge25mb: string;
}

export const studioLocales: Record<Language, StudioTranslations> = {
  ug: {
    freeImageTab: 'ئەركىن رەسىم ياساش',
    title: 'مەھسۇلات ماركىسى ۋە ئىلان ستۇدىيەسى',
    subtitle: 'قۇتا كۆرۈنۈشى، تەكشى چاپلاق ۋە تەشۋىقات پلاكاتى',
    saveDraft: 'لايىھەنى ساقلاش',
    loadDraft: 'ساقلانغان لايىھەنى ئېچىش',
    draftSavedNotice: 'لايىھە بۇ تور كۆرگۈچتە ساقلاندى.',
    draftLoadedNotice: 'ساقلانغان لايىھە ئېچىلدى.',
    noDraftNotice: 'بۇ تور كۆرگۈچتە ساقلانغان لايىھە يوق.',
    draftError: 'تور كۆرگۈچتىكى لايىھەنى ساقلاش ياكى ئېچىش مەغلۇپ بولدى.',
    templatePlaceholder: 'قېلىپ نامى (مەسىلەن: قىزىلگۈل شەربىتى)',
    saveTemplateBtn: 'قېلىپ ساقلاش',
    savedTemplatesLabel: 'ساقلانغان قېلىپلار',
    templateSavedNotice: 'قېلىپ ساقلاندى.',
    templateDeletedNotice: 'قېلىپ ئۆچۈرۈلدى.',
    deleteTemplateTitle: 'قېلىپنى ئۆچۈرۈش',
    exportBackupBtn: 'ھۆججەت چۈشۈرۈش (.json)',
    importBackupBtn: 'ھۆججەتتىن ئېچىش',
    backupExportedNotice: 'قېلىپ ھۆججىتى چۈشۈرۈلدى (باشقا ئۈسكۈنىدە ئاچالايسىز).',
    backupImportedNotice: 'قېلىپ ھۆججەتتىن ئوڭۇشلۇق ئېچىلدى.',
    backupImportError: 'تاللانغان قېلىپ ھۆججىتى ئىناۋەتسىز.',
    cloudDraftsLabel: 'بۇلۇت قېلىپلىرى',
    cloudSaveBtn: 'بۇلۇتقا ساقلاش',
    modePhotoPoster: 'رەسىمدىن كەسپىي ئېلان',
    modeLabel: 'قۇتا يۈزىگە ماركا چاپلاش',
    modePoster: 'مەھسۇلات تەشۋىقات ئىلانى',
    modeFlatLabel: 'تەكشى چاپلاق',
    photoEnhanceSectionLabel: 'تېلېفون رەسىمىنى ياخشىلاش',
    uploadAnotherPhonePhoto: 'باشقا تېلېفون رەسىمى يۈكلەش',
    uploadPhonePhoto: 'تېلېفوندا تارتقان رەسىمنى يۈكلەش',
    photoLimitsHint: 'JPG، PNG، WEBP · 25 MB غىچە · رەسىم مۇشۇ ئۈسكۈنىدە ياخشىلىنىدۇ.',
    enhancingVariantsStatus: 'ئۈچ خىل نۇسخا تەييارلىنىۋاتىدۇ…',
    chooseEnhancedPhotoLabel: 'ئېلانغا ئىشلىتىدىغان رەسىمنى تاللاڭ',
    enhancedPhotoPlacedStatus: 'تاللانغان رەسىم ئېلانغا ئورۇنلاشتۇرۇلدى.',
    photoEnhanceError: 'رەسىمنى يۇقىرى سۈپەتكە كەلتۈرگىلى بولمىدى. ھۆججەتنى تەكشۈرۈپ قايتا سىناڭ.',
    jarEnhanceNotice: 'قۇتا سۈرىتى ياخشىلاندى.',
    jarEnhanceError: 'قۇتا سۈرىتىنى ياخشىلىغىلى بولمىدى. رەسىمنى قايتا يۈكلەڭ.',
    brandProfileTitle: 'مۇقىم ماركا ئارخىپى (لوگو ۋە نام)',
    clearLogoTitle: 'لوگونى ئۆچۈرۈش',
    clearLogoText: 'لوگونى ئۆچۈرۈش',
    savedCheck: 'ساقلاندى ✓',
    savePermanent: 'مۇقىم ساقلاش',
    brandNamePlaceholder: 'ماركا ياكى دۇكان نامى (ئىختىيارىي)',
    changeLogo: 'باشقا لوگو ئالماشتۇرۇش',
    uploadLogo: 'لوگو يۈكلەش',
    showContactLabel: 'ئالاقە ئادرېسىنى كۆرسىتىش',
    contactAriaLabel: 'ئالاقە ئادرېسى',
    contactPlaceholder: 'تېلېفون ياكى @ئالاقە_ئادرېسى',
    brandSaveError: 'ماركا ئارخىپىنى ساقلاش مەغلۇپ بولدى (رەسىم چوڭ بولۇپ كەتكەن بولۇشى مۇمكىن).',
    productDescLabel: 'مەھسۇلات چۈشەندۈرۈشى',
    sampleCopyBtn: 'ئۈلگە مەزمۇن',
    rawDescPlaceholder: 'بىرىنچى قۇرغا مەھسۇلات نامىنى، كېيىنكى قۇرلارغا تەپسىلاتلارنى يېزىڭ.',
    extractLocalBtn: 'بۇ ئۈسكۈنىدە سۈزۈش',
    extractAiBusy: 'AI مەزمۇن سۈزۈۋاتىدۇ...',
    extractAiBtn: 'AI بىلەن سۈزۈش',
    extractAiPrivacyHint: 'AI نى تاللىسىڭىز، چۈشەندۈرۈش AI مۇلازىمىتىگە يوللىنىدۇ.',
    extractFailError: 'مەزمۇن سۈزۈش مەغلۇپ بولدى.',
    extractLocalFallbackNotice: 'AI نى ئىشلەتكىلى بولمىدى. ئاددىي سۈزۈش نەتىجىسى تەييار.',
    extractErrorGeneric: 'مەزمۇن سۈزۈشتە خاتالىق كۆرۈلدى.',
    applyCopyBtn: 'لايىھەگە ئىشلىتىش',
    cancelBtn: 'بىكار قىلىش',
    productNameLabel: 'مەھسۇلات ئىسمى',
    badgeLabel: 'تامغا بەلگىسى',
    badgePlaceholder: 'يېڭى',
    labelLeftDescLabel: 'ماركىنىڭ سول تەرىپىدىكى چۈشەندۈرۈش (3 قۇرغىچە)',
    shortSubtitleLabel: 'قىسقا چۈشەندۈرۈش',
    highlightsLabel: 'مەھسۇلات تەپسىلاتى (ئەڭ كۆپ تۆت قۇر)',
    usageNoteLabel: 'ئىشلىتىش ۋە ساغلاملىق ئەسكەرتمىسى',
    jarSectionTitle: 'قۇتا شەكلى ياكى ئۆز رەسىمىڭىز',
    posterSectionTitle: 'پلاكات ئارقا كۆرۈنۈشى ۋە مەھسۇلات',
    removeUploadedPhoto: 'يۈكلەنگەن رەسىمنى ئۆچۈرۈش',
    jarEnhancingBusy: 'قۇتا سۈرىتى ياخشىلىنىۋاتىدۇ…',
    replaceProductPhoto: 'باشقا قۇتا / مەھسۇلات رەسىمى ئالماشتۇرۇش',
    uploadProductPhoto: 'ئۆز مەھسۇلات قۇتىڭىزنىڭ رەسىمىنى يۈكلەش (ئىختىيارىي)',
    enhanceExistingJarBtn: 'بار قۇتا سۈرىتىنى ياخشىلاش',
    closeUpJarLabel: 'قۇتىنى يېقىندىن كۆرسىتىش',
    dropperBottleOpt: 'تىك تامچە شىشىسى',
    teaBoxOpt: 'چاي / تالقان قۇتىسى',
    priceLabel: 'باھاسى (ئىختىيارىي)',
    pricePlaceholder: 'مەسىلەن: ¥98 / $15',
    weightLabel: 'ئېغىرلىقى / مىقدارى',
    weightPlaceholder: 'مەسىلەن: 30ml / 250g',
    qrLabel: 'QR كود ئۇلانمىسى (WhatsApp / تور دۇكان)',
    qrPlaceholder: 'https://wa.me/... ياكى تور ئادرېس',
    sendToMarketingBtn: 'TikTok/Instagram ئىلان تېكىستى →',
    sendToVideoBtn: 'سىن سېنارىيەسى تۈزۈش →',
    whiteJarOpt: 'ئاق مەلھەم قۇتا',
    amberJarOpt: 'ئەينەك شىشە قۇتا',
    customJarOpt: 'ئۆز قۇتا رەسىمىم',
    botanicalStudioOpt: 'تەييار گىياھ ستۇدىيە',
    customPosterPhotoOpt: 'ئۆز رەسىمىم تولۇق',
    aiBgOpt: 'AI گىياھ كۆرۈنۈشى',
    aiBgBusy: 'AI تەبىئىي گىياھ ئارقا كۆرۈنۈشى ياساۋاتىدۇ...',
    aiBgBtn: 'AI بىلەن يېڭى تەبىئىي گىياھ ئارقا كۆرۈنۈشى ياساش (ھەقسىز)',
    aiBgError: 'ئارقا كۆرۈنۈش ياساش مەغلۇپ بولدى.',
    aiBgGenericError: 'AI ئارقا كۆرۈنۈشى ياسالمىدى.',
    chatGptHelperText: 'ChatGPT Plus تا قۇتا/گىياھ رەسىمى ياساپ مۇشۇ يەرگە يۈكلىمەكچىمۇ؟',
    copiedBtn: 'كۆچۈرۈلدى',
    copyPromptBtn: 'بۇيرۇقنى كۆچۈرۈش',
    stampOnPhotoLabel: 'رەسىمدىكى قۇتا يۈزىگە ماركا چاپلاش',
    labelYLabel: 'ماركا ئېگىزلىكى',
    labelScaleLabel: 'ماركا كەڭلىكى',
    themeEmerald: 'زۇمرەت-ئالتۇن',
    themeRoyal: 'شاھانە قىزغۇچ',
    themeOlive: 'زەيتۇن-قايماق',
    ratioSquare: '1:1 (دۇكان / Instagram)',
    ratioPortrait: '4:5 (پلاكات / Telegram)',
    ratioStory: '9:16 (TikTok / Story)',
    showOrnamentsLabel: 'نەقىشلىك ئالتۇن رامكا',
    curvedTitleLabel: 'قۇتا يۈزىگە ئەگىپ يېزىش',
    previewTitle: 'لايىھە كۆرۈنۈشى',
    redrawTitle: 'قايتا سىزىش',
    exportingBtn: 'تەييارلىنىۋاتىدۇ…',
    downloadBtn: 'رەسىم چۈشۈرۈش',
    resolutionLabel: 'ئېنىقلىق',
    formatLabel: 'ھۆججەت تىپى',
    needProductNameHint: 'چۈشۈرۈش ئۈچۈن مەھسۇلات نامىنى كىرگۈزۈڭ.',
    needPhotoVariantHint: 'چۈشۈرۈش ئۈچۈن ياخشىلانغان رەسىمدىن بىرنى تاللاڭ.',
    canvasAriaLabel: 'مەھسۇلات لايىھەسىنىڭ كۆرۈنۈشى',
    renderError: 'رەسىملەرنى تەكشۈرۈپ قايتا يۈكلەڭ، لايىھەنى سىزغىلى بولمىدى.',
    exportError: 'رەسىمنى چۈشۈرۈش مەغلۇپ بولدى.',
    invalidImageType: 'پەقەت JPG، PNG ياكى WEBP رەسىم يۈكلەڭ.',
    imageTooLarge3mb: 'رەسىم ئەڭ كۆپ 3 MB بولۇشى كېرەك.',
    imageReadError: 'رەسىمنى ئوقۇش مەغلۇپ بولدى.',
    imageOpenError: 'بۇ رەسىم ھۆججىتىنى ئاچقىلى بولمىدى.',
    invalidPhoneImageType: 'تېلېفون سۈرىتىنى JPG، PNG ياكى WEBP ھالەتتە يۈكلەڭ.',
    imageTooLarge25mb: 'تېلېفون سۈرىتى 25 MB دىن ئېشىپ كەتمەسلىكى كېرەك.',
  },
  en: {
    freeImageTab: 'Free AI Image Generator',
    title: 'Product Brand & Ad Studio',
    subtitle: '3D Jar Mockups, Flat Labels & Promotional Posters',
    saveDraft: 'Save Draft',
    loadDraft: 'Load Draft',
    draftSavedNotice: 'Draft saved in this browser.',
    draftLoadedNotice: 'Saved draft loaded.',
    noDraftNotice: 'No saved draft found in this browser.',
    draftError: 'Failed to save or load browser draft.',
    templatePlaceholder: 'Template name (e.g. Herbal Oil)',
    saveTemplateBtn: 'Save Template',
    savedTemplatesLabel: 'Saved Templates',
    templateSavedNotice: 'Template saved.',
    templateDeletedNotice: 'Template deleted.',
    deleteTemplateTitle: 'Delete template',
    exportBackupBtn: 'Export (.json)',
    importBackupBtn: 'Import File',
    backupExportedNotice: 'Template backup exported (portable across devices).',
    backupImportedNotice: 'Template imported from file.',
    backupImportError: 'Invalid template backup file.',
    cloudDraftsLabel: 'Cloud Templates',
    cloudSaveBtn: 'Save to Cloud',
    modePhotoPoster: 'Photo Ad Poster',
    modeLabel: 'Jar Label Studio',
    modePoster: 'Promo Poster',
    modeFlatLabel: 'Flat Print Label',
    photoEnhanceSectionLabel: 'Enhance phone photo',
    uploadAnotherPhonePhoto: 'Upload Another Phone Photo',
    uploadPhonePhoto: 'Upload Phone Photo',
    photoLimitsHint: 'JPG, PNG, WEBP · up to 25 MB · enhanced locally on your device.',
    enhancingVariantsStatus: 'Preparing 3 enhanced versions…',
    chooseEnhancedPhotoLabel: 'Choose photo version for poster',
    enhancedPhotoPlacedStatus: 'Selected photo placed into poster.',
    photoEnhanceError: 'Could not enhance photo. Check file and try again.',
    jarEnhanceNotice: 'Container photo enhanced.',
    jarEnhanceError: 'Could not enhance container photo. Please re-upload.',
    brandProfileTitle: 'Saved Brand Profile (Logo & Name)',
    clearLogoTitle: 'Remove logo',
    clearLogoText: 'Remove Logo',
    savedCheck: 'Saved ✓',
    savePermanent: 'Save Profile',
    brandNamePlaceholder: 'Brand or Shop Name (optional)',
    changeLogo: 'Change Logo',
    uploadLogo: 'Upload Logo',
    showContactLabel: 'Show contact info',
    contactAriaLabel: 'Contact address',
    contactPlaceholder: 'Phone or @handle',
    brandSaveError: 'Failed to save brand profile (image may be too large).',
    productDescLabel: 'Product Description',
    sampleCopyBtn: 'Sample Copy',
    rawDescPlaceholder: 'Put product name on first line, details on following lines.',
    extractLocalBtn: 'Extract Locally',
    extractAiBusy: 'AI extracting copy...',
    extractAiBtn: 'Extract with AI',
    extractAiPrivacyHint: 'Choosing AI sends the description text to the AI service.',
    extractFailError: 'Failed to extract copy.',
    extractLocalFallbackNotice: 'AI unavailable. Local extraction result is ready.',
    extractErrorGeneric: 'Error extracting product copy.',
    applyCopyBtn: 'Apply to Design',
    cancelBtn: 'Cancel',
    productNameLabel: 'Product Name',
    badgeLabel: 'Stamp Badge',
    badgePlaceholder: 'NEW',
    labelLeftDescLabel: 'Left Label Description (up to 3 lines)',
    shortSubtitleLabel: 'Short Subtitle',
    highlightsLabel: 'Product Highlights (max 4 lines)',
    usageNoteLabel: 'Usage & Storage Note',
    jarSectionTitle: 'Jar Shape or Your Own Photo',
    posterSectionTitle: 'Poster Backdrop & Product',
    removeUploadedPhoto: 'Remove Uploaded Photo',
    jarEnhancingBusy: 'Enhancing container photo…',
    replaceProductPhoto: 'Replace Jar / Product Photo',
    uploadProductPhoto: 'Upload Your Jar / Product Photo (optional)',
    enhanceExistingJarBtn: 'Enhance Current Jar Photo',
    closeUpJarLabel: 'Close-up Jar Framing',
    dropperBottleOpt: 'Dropper Bottle',
    teaBoxOpt: 'Tea / Powder Box',
    priceLabel: 'Price (optional)',
    pricePlaceholder: 'e.g. $15 / ¥98',
    weightLabel: 'Weight / Volume',
    weightPlaceholder: 'e.g. 30ml / 250g',
    qrLabel: 'QR Code URL (WhatsApp / Shop)',
    qrPlaceholder: 'https://wa.me/... or store URL',
    sendToMarketingBtn: 'Create Ad Copy →',
    sendToVideoBtn: 'Make Video Storyboard →',
    whiteJarOpt: 'White Balm Jar',
    amberJarOpt: 'Amber Glass Jar',
    customJarOpt: 'My Jar Photo',
    botanicalStudioOpt: 'Botanical Studio',
    customPosterPhotoOpt: 'Full Custom Photo',
    aiBgOpt: 'AI Botanical Scene',
    aiBgBusy: 'Generating AI botanical backdrop...',
    aiBgBtn: 'Generate Natural Botanical Backdrop with AI (Free)',
    aiBgError: 'Failed to generate backdrop.',
    aiBgGenericError: 'AI backdrop could not be generated.',
    chatGptHelperText: 'Want to create a clean jar/herb photo in ChatGPT Plus and upload it here?',
    copiedBtn: 'Copied',
    copyPromptBtn: 'Copy Prompt',
    stampOnPhotoLabel: 'Stamp brand label onto container photo',
    labelYLabel: 'Label Vertical Pos',
    labelScaleLabel: 'Label Width',
    themeEmerald: 'Emerald & Gold',
    themeRoyal: 'Royal Copper',
    themeOlive: 'Olive & Cream',
    ratioSquare: '1:1 (Shop / Instagram)',
    ratioPortrait: '4:5 (Poster / Telegram)',
    ratioStory: '9:16 (TikTok / Story)',
    showOrnamentsLabel: 'Ornate Gold Frame',
    curvedTitleLabel: 'Curved Jar Typography',
    previewTitle: 'Live Preview',
    redrawTitle: 'Redraw canvas',
    exportingBtn: 'Exporting…',
    downloadBtn: 'Download Image',
    resolutionLabel: 'Resolution',
    formatLabel: 'Format',
    needProductNameHint: 'Enter a product name to enable download.',
    needPhotoVariantHint: 'Select an enhanced photo to enable download.',
    canvasAriaLabel: 'Product design preview canvas',
    renderError: 'Could not render design. Please check your uploaded images.',
    exportError: 'Image export failed.',
    invalidImageType: 'Please upload JPG, PNG, or WEBP only.',
    imageTooLarge3mb: 'Image must be at most 3 MB.',
    imageReadError: 'Failed to read image file.',
    imageOpenError: 'Could not open this image file.',
    invalidPhoneImageType: 'Please upload phone photo as JPG, PNG, or WEBP.',
    imageTooLarge25mb: 'Phone photo must not exceed 25 MB.',
  },
  tr: {
    freeImageTab: 'Serbest Görsel Üretimi',
    title: 'Ürün Markası ve Reklam Stüdyosu',
    subtitle: 'Kutu Görünümü, Düz Etiket ve Tanıtım Afişi',
    saveDraft: 'Taslağı Kaydet',
    loadDraft: 'Taslağı Yükle',
    draftSavedNotice: 'Taslak bu tarayıcıda kaydedildi.',
    draftLoadedNotice: 'Kayıtlı taslak yüklendi.',
    noDraftNotice: 'Bu tarayıcıda kayıtlı taslak yok.',
    draftError: 'Tarayıcı taslağı kaydedilemedi veya yüklenemedi.',
    templatePlaceholder: 'Şablon adı (Örn: Bitkisel Yağ)',
    saveTemplateBtn: 'Şablon Kaydet',
    savedTemplatesLabel: 'Kayıtlı Şablonlar',
    templateSavedNotice: 'Şablon kaydedildi.',
    templateDeletedNotice: 'Şablon silindi.',
    deleteTemplateTitle: 'Şablonu sil',
    exportBackupBtn: 'Dışa Aktar (.json)',
    importBackupBtn: 'Dosyadan Aç',
    backupExportedNotice: 'Şablon dosyası indirildi (tüm cihazlara taşınabilir).',
    backupImportedNotice: 'Şablon dosyadan yüklendi.',
    backupImportError: 'Geçersiz şablon dosyası.',
    cloudDraftsLabel: 'Bulut Şablonları',
    cloudSaveBtn: 'Buluta Kaydet',
    modePhotoPoster: 'Fotoğraftan Afiş',
    modeLabel: 'Kutuya Etiket Bas',
    modePoster: 'Tanıtım Afişi',
    modeFlatLabel: 'Düz Baskı Etiketi',
    photoEnhanceSectionLabel: 'Telefon fotoğrafını iyileştir',
    uploadAnotherPhonePhoto: 'Başka Telefon Fotoğrafı Yükle',
    uploadPhonePhoto: 'Telefon Fotoğrafı Yükle',
    photoLimitsHint: 'JPG, PNG, WEBP · 25 MB kadar · cihazınızda iyileştirilir.',
    enhancingVariantsStatus: 'Üç iyileştirilmiş sürüm hazırlanıyor…',
    chooseEnhancedPhotoLabel: 'Afiş için fotoğrafı seçin',
    enhancedPhotoPlacedStatus: 'Seçilen fotoğraf afişe yerleştirildi.',
    photoEnhanceError: 'Fotoğraf iyileştirilemedi. Dosyayı kontrol edip tekrar deneyin.',
    jarEnhanceNotice: 'Kutu fotoğrafı iyileştirildi.',
    jarEnhanceError: 'Kutu fotoğrafı iyileştirilemedi. Tekrar yükleyin.',
    brandProfileTitle: 'Kalıcı Marka Profili (Logo ve Ad)',
    clearLogoTitle: 'Logoyu kaldır',
    clearLogoText: 'Logoyu Kaldır',
    savedCheck: 'Kaydedildi ✓',
    savePermanent: 'Kalıcı Kaydet',
    brandNamePlaceholder: 'Marka veya Mağaza Adı (isteğe bağlı)',
    changeLogo: 'Logoyu Değiştir',
    uploadLogo: 'Logo Yükle',
    showContactLabel: 'İletişim bilgisini göster',
    contactAriaLabel: 'İletişim adresi',
    contactPlaceholder: 'Telefon veya @adres',
    brandSaveError: 'Marka profili kaydedilemedi (görsel çok büyük olabilir).',
    productDescLabel: 'Ürün Açıklaması',
    sampleCopyBtn: 'Örnek Metin',
    rawDescPlaceholder: 'İlk satıra ürün adını, sonraki satırlara detayları yazın.',
    extractLocalBtn: 'Cihazda Ayrıştır',
    extractAiBusy: 'AI metni ayrıştırıyor...',
    extractAiBtn: 'AI ile Ayrıştır',
    extractAiPrivacyHint: 'AI seçildiğinde açıklama metni AI hizmetine gönderilir.',
    extractFailError: 'Metin ayrıştırılamadı.',
    extractLocalFallbackNotice: 'AI kullanılamadı. Yerel ayrıştırma sonucu hazır.',
    extractErrorGeneric: 'Metin ayrıştırılırken hata oluştu.',
    applyCopyBtn: 'Tasarıma Uygula',
    cancelBtn: 'İptal',
    productNameLabel: 'Ürün Adı',
    badgeLabel: 'Mühür Etiketi',
    badgePlaceholder: 'YENİ',
    labelLeftDescLabel: 'Sol Etiket Açıklaması (en fazla 3 satır)',
    shortSubtitleLabel: 'Kısa Alt Başlık',
    highlightsLabel: 'Ürün Detayları (en fazla 4 satır)',
    usageNoteLabel: 'Kullanım ve Saklama Notu',
    jarSectionTitle: 'Kutu Şekli veya Kendi Fotoğrafınız',
    posterSectionTitle: 'Afiş Arka Planı ve Ürün',
    removeUploadedPhoto: 'Yüklenen Fotoğrafı Kaldır',
    jarEnhancingBusy: 'Kutu fotoğrafı iyileştiriliyor…',
    replaceProductPhoto: 'Kutu / Ürün Fotoğrafını Değiştir',
    uploadProductPhoto: 'Kendi Ürün Kutunuzun Fotoğrafını Yükleyin',
    enhanceExistingJarBtn: 'Mevcut Kutu Fotoğrafını İyileştir',
    closeUpJarLabel: 'Kutuyu Yakından Göster',
    dropperBottleOpt: 'Damlalıklı Şişe',
    teaBoxOpt: 'Çay / Toz Kutusu',
    priceLabel: 'Fiyat (isteğe bağlı)',
    pricePlaceholder: 'Örn: ₺350 / $15',
    weightLabel: 'Ağırlık / Hacim',
    weightPlaceholder: 'Örn: 30ml / 250g',
    qrLabel: 'QR Kod Bağlantısı (WhatsApp / Mağaza)',
    qrPlaceholder: 'https://wa.me/... veya mağaza linki',
    sendToMarketingBtn: 'Reklam Metni Oluştur →',
    sendToVideoBtn: 'Video Senaryosu Hazırla →',
    whiteJarOpt: 'Beyaz Krem Kutusu',
    amberJarOpt: 'Amber Cam Şişe',
    customJarOpt: 'Kendi Kutu Fotoğrafım',
    botanicalStudioOpt: 'Bitkisel Stüdyo',
    customPosterPhotoOpt: 'Tam Özel Fotoğraf',
    aiBgOpt: 'AI Bitkisel Sahne',
    aiBgBusy: 'AI doğal bitkisel arka plan oluşturuyor...',
    aiBgBtn: 'AI ile Doğal Bitkisel Arka Plan Oluştur (Ücretsiz)',
    aiBgError: 'Arka plan oluşturulamadı.',
    aiBgGenericError: 'AI arka planı üretilemedi.',
    chatGptHelperText: 'ChatGPT Plus ile temiz bir ürün görseli oluşturup buraya yüklemek ister misiniz?',
    copiedBtn: 'Kopyalandı',
    copyPromptBtn: 'Komutu Kopyala',
    stampOnPhotoLabel: 'Fotoğraftaki kutu yüzeyine etiket bas',
    labelYLabel: 'Etiket Yüksekliği',
    labelScaleLabel: 'Etiket Genişliği',
    themeEmerald: 'Zümrüt-Altın',
    themeRoyal: 'Kraliyet Bakırı',
    themeOlive: 'Zeytin-Krem',
    ratioSquare: '1:1 (Mağaza / Instagram)',
    ratioPortrait: '4:5 (Afiş / Telegram)',
    ratioStory: '9:16 (TikTok / Hikaye)',
    showOrnamentsLabel: 'Motifli Altın Çerçeve',
    curvedTitleLabel: 'Kutu Yüzeyine Kavisli Yazı',
    previewTitle: 'Tasarım Önizlemesi',
    redrawTitle: 'Yeniden çiz',
    exportingBtn: 'Hazırlanıyor…',
    downloadBtn: 'Görseli İndir',
    resolutionLabel: 'Çözünürlük',
    formatLabel: 'Dosya Türü',
    needProductNameHint: 'İndirmek için ürün adını girin.',
    needPhotoVariantHint: 'İndirmek için iyileştirilmiş fotoğraflardan birini seçin.',
    canvasAriaLabel: 'Ürün tasarımı önizlemesi',
    renderError: 'Görseller kontrol edilip tekrar yüklenmeli, tasarım çizilemedi.',
    exportError: 'Görsel indirilemedi.',
    invalidImageType: 'Yalnızca JPG, PNG veya WEBP görsel yükleyin.',
    imageTooLarge3mb: 'Görsel en fazla 3 MB olmalıdır.',
    imageReadError: 'Görsel dosyası okunamadı.',
    imageOpenError: 'Bu görsel dosyası açılamadı.',
    invalidPhoneImageType: 'Telefon fotoğrafını JPG, PNG veya WEBP olarak yükleyin.',
    imageTooLarge25mb: 'Telefon fotoğrafı 25 MB sınırını aşmamalıdır.',
  },
  ar: {
    freeImageTab: 'توليد صور حر بالذكاء الاصطناعي',
    title: 'استوديو العلامة التجارية والإعلانات',
    subtitle: 'مجسمات العبوات، الملصقات المسطحة وبوسترات الترويج',
    saveDraft: 'حفظ المسودة',
    loadDraft: 'فتح المسودة المحفوظة',
    draftSavedNotice: 'تم حفظ المسودة في هذا المتصفح.',
    draftLoadedNotice: 'تم فتح المسودة المحفوظة.',
    noDraftNotice: 'لا توجد مسودة محفوظة في هذا المتصفح.',
    draftError: 'تعذر حفظ أو فتح المسودة في المتصفح.',
    templatePlaceholder: 'اسم القالب (مثال: زيت الأعشاب)',
    saveTemplateBtn: 'حفظ كقالب',
    savedTemplatesLabel: 'القوالب المحفوظة',
    templateSavedNotice: 'تم حفظ القالب.',
    templateDeletedNotice: 'تم حذف القالب.',
    deleteTemplateTitle: 'حذف القالب',
    exportBackupBtn: 'تصدير ملف (.json)',
    importBackupBtn: 'استيراد من ملف',
    backupExportedNotice: 'تم تنزيل ملف القالب (يعمل على أي جهاز).',
    backupImportedNotice: 'تم فتح القالب من الملف بنجاح.',
    backupImportError: 'ملف القالب غير صالح.',
    cloudDraftsLabel: 'قوالب السحابة',
    cloudSaveBtn: 'حفظ في السحابة',
    modePhotoPoster: 'إعلان احترافي من الصورة',
    modeLabel: 'طباعة الملصق على العبوة',
    modePoster: 'بوستر ترويجي للمنتج',
    modeFlatLabel: 'ملصق طباعة مسطح',
    photoEnhanceSectionLabel: 'تحسين صورة الهاتف',
    uploadAnotherPhonePhoto: 'رفع صورة هاتف أخرى',
    uploadPhonePhoto: 'رفع صورة ملتقطة بالهاتف',
    photoLimitsHint: 'JPG، PNG، WEBP · حتى 25 MB · يتم التحسين محلياً على جهازك.',
    enhancingVariantsStatus: 'جارٍ تجهيز ثلاث نسخ محسّنة…',
    chooseEnhancedPhotoLabel: 'اختر الصورة المناسبة للإعلان',
    enhancedPhotoPlacedStatus: 'تم وضع الصورة المختارة في الإعلان.',
    photoEnhanceError: 'تعذر تحسين الصورة. تحقق من الملف وحاول مجدداً.',
    jarEnhanceNotice: 'تم تحسين صورة العبوة.',
    jarEnhanceError: 'تعذر تحسين صورة العبوة. أعد رفعها.',
    brandProfileTitle: 'ملف العلامة التجارية الثابت (الشعار والاسم)',
    clearLogoTitle: 'حذف الشعار',
    clearLogoText: 'حذف الشعار',
    savedCheck: 'تم الحفظ ✓',
    savePermanent: 'حفظ دائم',
    brandNamePlaceholder: 'اسم العلامة التجارية أو المتجر (اختياري)',
    changeLogo: 'تغيير الشعار',
    uploadLogo: 'رفع الشعار',
    showContactLabel: 'إظهار بيانات التواصل',
    contactAriaLabel: 'عنوان التواصل',
    contactPlaceholder: 'رقم الهاتف أو المعرّف',
    brandSaveError: 'تعذر حفظ ملف العلامة التجارية (قد يكون حجم الصورة كبيراً).',
    productDescLabel: 'وصف المنتج',
    sampleCopyBtn: 'نص تجريبي',
    rawDescPlaceholder: 'اكتب اسم المنتج في السطر الأول والتفاصيل في الأسطر التالية.',
    extractLocalBtn: 'استخراج على الجهاز',
    extractAiBusy: 'الذكاء الاصطناعي يستخرج النص...',
    extractAiBtn: 'استخراج بالذكاء الاصطناعي',
    extractAiPrivacyHint: 'عند اختيار الذكاء الاصطناعي يُرسل الوصف إلى مزود الخدمة.',
    extractFailError: 'فشل استخراج النص.',
    extractLocalFallbackNotice: 'الذكاء الاصطناعي غير متاح. نتيجة الاستخراج المحلي جاهزة.',
    extractErrorGeneric: 'حدث خطأ أثناء استخراج النص.',
    applyCopyBtn: 'تطبيق على التصميم',
    cancelBtn: 'إلغاء',
    productNameLabel: 'اسم المنتج',
    badgeLabel: 'ختم التمييز',
    badgePlaceholder: 'جديد',
    labelLeftDescLabel: 'وصف الجانب الأيسر من الملصق (حتى 3 أسطر)',
    shortSubtitleLabel: 'وصف مختصر',
    highlightsLabel: 'مزايا المنتج (بحد أقصى 4 أسطر)',
    usageNoteLabel: 'ملاحظة الاستخدام والحفظ',
    jarSectionTitle: 'شكل العبوة أو صورتك الخاصة',
    posterSectionTitle: 'خلفية البوستر والمنتج',
    removeUploadedPhoto: 'حذف الصورة المرفوعة',
    jarEnhancingBusy: 'جارٍ تحسين صورة العبوة…',
    replaceProductPhoto: 'تغيير صورة العبوة / المنتج',
    uploadProductPhoto: 'رفع صورة عبوة منتجك (اختياري)',
    enhanceExistingJarBtn: 'تحسين صورة العبوة الحالية',
    closeUpJarLabel: 'تقريب عرض العبوة',
    dropperBottleOpt: 'زجاجة قطارة عمودية',
    teaBoxOpt: 'علبة شاي / مسحوق',
    priceLabel: 'السعر (اختياري)',
    pricePlaceholder: 'مثال: $15 / ¥98',
    weightLabel: 'الوزن / الحجم',
    weightPlaceholder: 'مثال: 30ml / 250g',
    qrLabel: 'رابط رمز QR (واتساب / متجر)',
    qrPlaceholder: 'https://wa.me/... أو رابط المتجر',
    sendToMarketingBtn: 'توليد نص إعلاني ←',
    sendToVideoBtn: 'إعداد سيناريو فيديو ←',
    whiteJarOpt: 'عبوة بيضاء',
    amberJarOpt: 'قارورة زجاجية داكنة',
    customJarOpt: 'صورتي الخاصة',
    botanicalStudioOpt: 'استوديو أعشاب جاهز',
    customPosterPhotoOpt: 'صورتي الكاملة',
    aiBgOpt: 'خلفية أعشاب بالذكاء الاصطناعي',
    aiBgBusy: 'جارٍ إنشاء خلفية عشبية بالذكاء الاصطناعي...',
    aiBgBtn: 'إنشاء خلفية عشبية طبيعية بالذكاء الاصطناعي (مجاني)',
    aiBgError: 'فشل إنشاء الخلفية.',
    aiBgGenericError: 'تعذر إنشاء خلفية الذكاء الاصطناعي.',
    chatGptHelperText: 'هل تريد إنشاء صورة عبوة نظيفة عبر ChatGPT Plus ورفعها هنا؟',
    copiedBtn: 'تم النسخ',
    copyPromptBtn: 'نسخ الأمر',
    stampOnPhotoLabel: 'لصق العلامة على العبوة في الصورة',
    labelYLabel: 'ارتفاع الملصق',
    labelScaleLabel: 'عرض الملصق',
    themeEmerald: 'زمردي وذهبي',
    themeRoyal: 'نحاسي ملكي',
    themeOlive: 'زيتوني وكريمي',
    ratioSquare: '1:1 (المتجر / Instagram)',
    ratioPortrait: '4:5 (بوستر / Telegram)',
    ratioStory: '9:16 (TikTok / Story)',
    showOrnamentsLabel: 'إطار ذهبي مزخرف',
    curvedTitleLabel: 'كتابة منحنية على العبوة',
    previewTitle: 'معاينة التصميم',
    redrawTitle: 'إعادة الرسم',
    exportingBtn: 'جارٍ التجهيز…',
    downloadBtn: 'تنزيل الصورة',
    resolutionLabel: 'الدقة',
    formatLabel: 'صيغة الملف',
    needProductNameHint: 'أدخل اسم المنتج لتفعيل التنزيل.',
    needPhotoVariantHint: 'اختر إحدى الصور المحسّنة لتفعيل التنزيل.',
    canvasAriaLabel: 'معاينة تصميم المنتج',
    renderError: 'تعذر رسم التصميم. يرجى التحقق من الصور المرفوعة.',
    exportError: 'فشل تنزيل الصورة.',
    invalidImageType: 'يرجى رفع صور بصيغة JPG أو PNG أو WEBP فقط.',
    imageTooLarge3mb: 'يجب ألا يتجاوز حجم الصورة 3 MB.',
    imageReadError: 'فشل قراءة ملف الصورة.',
    imageOpenError: 'تعذر فتح ملف الصورة هذا.',
    invalidPhoneImageType: 'يرجى رفع صورة الهاتف بصيغة JPG أو PNG أو WEBP.',
    imageTooLarge25mb: 'يجب ألا يتجاوز حجم صورة الهاتف 25 MB.',
  },
};
