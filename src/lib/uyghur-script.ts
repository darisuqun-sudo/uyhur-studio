/**
 * Uyghur Script Conversion & Orthography Engine
 * Converts Uyghur Cyrillic (ئۇيغۇر كىرىل يېزىقى) and Uyghur Latin / Phonetic (ULY)
 * into Standard Uyghur Arabic Script (ئۇيغۇر ئەرەب يېزىقى — كونا يېزىق).
 */

const UYGHUR_ARABIC_VOWELS = new Set(['ا', 'ە', 'ې', 'ى', 'و', 'ۆ', 'ۇ', 'ۈ']);

const COMMON_PHRASE_MAP: Record<string, string> = {
  assalamualaikum: 'ئەسسالامۇئەلەيكۇم',
  'assalamu alaikum': 'ئەسسالامۇئەلەيكۇم',
  'essalamu eleykum': 'ئەسسالامۇئەلەيكۇم',
  essalamueleykum: 'ئەسسالامۇئەلەيكۇم',
  'ассаламу әләйкум': 'ئەسسالامۇئەلەيكۇم',
  ассаламуәләйкум: 'ئەسسالامۇئەلەيكۇم',
  ассаламу: 'ئەسسالامۇ',
  salam: 'سالام',
  waalaikumsalam: 'ۋەئەلەيكۇم ئەسسالام',
  yaxshimusiz: 'ياخشىمۇسىز',
  yahshimusiz: 'ياخشىمۇسىز',
  qandaqraq: 'قانداقراق',
  rehmet: 'رەھمەت',
  rahmat: 'رەھمەت',
  merhemet: 'مەرھەمەت',
  xush: 'خۇش',
  keldingiz: 'كەلدىڭىز',
  uyghur: 'ئۇيغۇر',
  uyghurche: 'ئۇيغۇرچە',
  shinjang: 'شىنجاڭ',
  urumqi: 'ئۈرۈمچى',
  kashgar: 'قەشقەر',
  qeshqer: 'قەشقەر',
  hotan: 'خوتەن',
  xoten: 'خوتەن',
  ghulja: 'غۇلجا',
  aqsu: 'ئاقسۇ',
  korla: 'كورلا',
  turpan: 'تۇرپان',
  kumul: 'قۇمۇل',
  atux: 'ئاتۇش',
  atush: 'ئاتۇش',
};

const CYRILLIC_CONSONANT_MAP: Record<string, string> = {
  б: 'ب',
  в: 'ۋ',
  г: 'گ',
  ғ: 'غ',
  д: 'د',
  ж: 'ژ',
  җ: 'ج',
  з: 'ز',
  й: 'ي',
  к: 'ك',
  қ: 'ق',
  л: 'ل',
  м: 'م',
  н: 'ن',
  ң: 'ڭ',
  п: 'پ',
  р: 'ر',
  с: 'س',
  т: 'ت',
  ф: 'ف',
  х: 'خ',
  һ: 'ھ',
  ц: 'تس',
  ч: 'چ',
  ш: 'ش',
  щ: 'ش',
};

const CYRILLIC_VOWEL_MAP: Record<string, string> = {
  а: 'ا',
  ә: 'ە',
  е: 'ې',
  э: 'ې',
  и: 'ى',
  ы: 'ى',
  і: 'ى',
  о: 'و',
  ө: 'ۆ',
  у: 'ۇ',
  ў: 'ۇ',
  ұ: 'ۇ',
  ү: 'ۈ',
};

const CYRILLIC_COMPOUND_VOWELS: Record<string, { initial: string; medial: string }> = {
  ю: { initial: 'يۇ', medial: 'يۇ' },
  я: { initial: 'يا', medial: 'يا' },
  ё: { initial: 'يو', medial: 'يو' },
};

/**
 * Converts a single Cyrillic word into Uyghur Arabic script with proper word-initial & hiatus Hemze (ئ).
 */
function convertCyrillicWordToUyghur(word: string): string {
  const lower = word.toLowerCase();
  if (COMMON_PHRASE_MAP[lower]) {
    return COMMON_PHRASE_MAP[lower];
  }
  let result = '';
  let prevWasVowel = true; // Start of word requires Hemze (ئ) before a vowel

  for (let i = 0; i < lower.length; i++) {
    const ch = lower[i];

    // Skip hard/soft signs, but treat them as syllable break (next vowel gets hemze)
    if (ch === 'ъ' || ch === 'ь') {
      prevWasVowel = true;
      continue;
    }

    if (CYRILLIC_COMPOUND_VOWELS[ch]) {
      result += prevWasVowel ? CYRILLIC_COMPOUND_VOWELS[ch].initial : CYRILLIC_COMPOUND_VOWELS[ch].medial;
      prevWasVowel = true;
      continue;
    }

    if (CYRILLIC_VOWEL_MAP[ch]) {
      const uyVowel = CYRILLIC_VOWEL_MAP[ch];
      // In Cyrillic, word-initial 'е' is often 'يې' or 'ئې'; in Uyghur Cyrillic 'е' at start of native words is 'ئې'
      result += (prevWasVowel ? 'ئ' : '') + uyVowel;
      prevWasVowel = true;
      continue;
    }

    if (CYRILLIC_CONSONANT_MAP[ch]) {
      result += CYRILLIC_CONSONANT_MAP[ch];
      prevWasVowel = false;
      continue;
    }

    // Non-Cyrillic character inside token
    result += ch;
    prevWasVowel = !UYGHUR_ARABIC_VOWELS.has(ch);
  }

  return result;
}

const LATIN_CONSONANT_MAP: Record<string, string> = {
  b: 'ب',
  c: 'ك',
  d: 'د',
  f: 'ف',
  g: 'گ',
  h: 'ھ',
  j: 'ج',
  k: 'ك',
  l: 'ل',
  m: 'م',
  n: 'ن',
  p: 'پ',
  q: 'ق',
  r: 'ر',
  s: 'س',
  t: 'ت',
  v: 'ۋ',
  w: 'ۋ',
  x: 'خ',
  y: 'ي',
  z: 'ز',
};

const LATIN_VOWEL_MAP: Record<string, string> = {
  a: 'ا',
  e: 'ە',
  é: 'ې',
  ë: 'ې',
  i: 'ى',
  o: 'و',
  ö: 'ۆ',
  u: 'ۇ',
  ü: 'ۈ',
};

/**
 * Converts a single Latin / ULY word into Uyghur Arabic script with proper Hemze (ئ) rules.
 */
function convertLatinWordToUyghur(word: string): string {
  const cleanLower = word.toLowerCase();
  if (COMMON_PHRASE_MAP[cleanLower]) {
    return COMMON_PHRASE_MAP[cleanLower];
  }

  let result = '';
  let prevWasVowel = true; // Start of word requires Hemze (ئ) before a vowel
  let i = 0;

  while (i < cleanLower.length) {
    const ch = cleanLower[i];
    const next = cleanLower[i + 1] || '';
    const pair = ch + next;

    // Apostrophe / glottal stop marks syllable boundary
    if (ch === "'" || ch === '’' || ch === '`') {
      prevWasVowel = true;
      i += 1;
      continue;
    }

    // Check 2-letter digraphs first
    if (pair === 'sh') {
      result += 'ش';
      prevWasVowel = false;
      i += 2;
      continue;
    }
    if (pair === 'ch') {
      result += 'چ';
      prevWasVowel = false;
      i += 2;
      continue;
    }
    if (pair === 'gh') {
      result += 'غ';
      prevWasVowel = false;
      i += 2;
      continue;
    }
    if (pair === 'ng') {
      result += 'ڭ';
      prevWasVowel = false;
      i += 2;
      continue;
    }
    if (pair === 'zh') {
      result += 'ژ';
      prevWasVowel = false;
      i += 2;
      continue;
    }
    if (pair === 'kh') {
      result += 'خ';
      prevWasVowel = false;
      i += 2;
      continue;
    }
    if (pair === 'ph') {
      result += 'ف';
      prevWasVowel = false;
      i += 2;
      continue;
    }
    if (pair === 'oo') {
      result += (prevWasVowel ? 'ئ' : '') + 'ۇ';
      prevWasVowel = true;
      i += 2;
      continue;
    }
    if (pair === 'ee') {
      result += (prevWasVowel ? 'ئ' : '') + 'ى';
      prevWasVowel = true;
      i += 2;
      continue;
    }
    if (pair === 'aa') {
      result += (prevWasVowel ? 'ئ' : '') + 'ا';
      prevWasVowel = true;
      i += 2;
      continue;
    }

    // Single Latin vowel
    if (LATIN_VOWEL_MAP[ch]) {
      const uyVowel = LATIN_VOWEL_MAP[ch];
      result += (prevWasVowel ? 'ئ' : '') + uyVowel;
      prevWasVowel = true;
      i += 1;
      continue;
    }

    // Single Latin consonant
    if (LATIN_CONSONANT_MAP[ch]) {
      result += LATIN_CONSONANT_MAP[ch];
      prevWasVowel = false;
      i += 1;
      continue;
    }

    result += ch;
    i += 1;
  }

  return result;
}

/**
 * Detects whether a text contains Cyrillic or Latin letters that need conversion into Uyghur Arabic script.
 */
export function containsNonArabicLetters(text: string): boolean {
  return /[А-Яа-яЁёӘәҒғҖҗҚқҢңӨөҮүҺһІіҰұЎўA-Za-zÉéËëÖöÜü]/.test(text);
}

/**
 * Converts any Uyghur text written in Cyrillic or Latin script into Standard Uyghur Arabic Script (ئۇيغۇر ئەرەب يېزىقى).
 * Preserves existing Uyghur Arabic script characters untouched.
 */
export function convertToUyghurArabicScript(input: string): string {
  if (!input || !input.trim()) return input;

  let text = input;

  // Replace multi-word common phrases first
  for (const [latinPhrase, uyghurPhrase] of Object.entries(COMMON_PHRASE_MAP)) {
    if (latinPhrase.includes(' ')) {
      const regex = new RegExp(`\\b${latinPhrase}\\b`, 'gi');
      text = text.replace(regex, uyghurPhrase);
    }
  }

  // Convert Cyrillic words
  text = text.replace(/[А-Яа-яЁёӘәҒғҖҗҚқҢңӨөҮүҺһІіҰұЎўЪъЬь]+/g, (match) =>
    convertCyrillicWordToUyghur(match)
  );

  // Convert Latin words
  text = text.replace(/[A-Za-zÉéËëÖöÜü'’`]+/g, (match) =>
    convertLatinWordToUyghur(match)
  );

  // Normalize punctuation for Uyghur Arabic script
  text = text
    .replace(/,/g, '،')
    .replace(/;/g, '؛')
    .replace(/\?/g, '؟');

  return text;
}
