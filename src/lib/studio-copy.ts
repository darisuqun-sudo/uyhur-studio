export interface StudioCopy {
  productName: string;
  subtitle: string;
  highlights: string[];
  usageNote: string;
  badgeText: string;
}

const NOTE_PREFIX = /^(?:ئىشلىتىش(?: ئۇسۇلى)?|ئەسكەرتىش|ساقلاش(?: ئۇسۇلى)?)\s*[:：-]\s*/u;

export function limitStudioText(text: string, limit: number): string {
  const clean = text.replace(/[\p{Extended_Pictographic}\uFE0F]/gu, '').replace(/\s+/g, ' ').trim();
  if (clean.length <= limit) return clean;
  const clipped = clean.slice(0, limit);
  const boundary = clipped.lastIndexOf(' ');
  return (boundary > limit / 2 ? clipped.slice(0, boundary) : clipped).trim();
}

export function extractStudioCopy(raw: string, nameHint = ''): StudioCopy {
  const [first = '', ...details] = raw
    .split(/\r?\n/)
    .map((line) => line.trim().replace(/^[-•*·\s]+/u, ''))
    .filter(Boolean);
  const productName = limitStudioText(nameHint || first, 60);
  const lines = nameHint && first !== nameHint.trim() ? [first, ...details] : details;
  const notes = lines.filter((line) => NOTE_PREFIX.test(line));

  return {
    productName,
    subtitle: '',
    highlights: lines.filter((line) => !NOTE_PREFIX.test(line)).slice(0, 4)
      .map((line) => limitStudioText(line, 95)).filter(Boolean),
    usageNote: limitStudioText(notes.map((line) => line.replace(NOTE_PREFIX, '')).join('، '), 220),
    badgeText: '',
  };
}

export function extractPosterHighlights(raw: string, productName: string): string[] {
  const normalizedName = productName.trim().replace(/[:：.]$/u, '');
  const seen = new Set<string>();
  const candidates = raw.split(/\r?\n/u).flatMap((line, order) => {
    const bullet = /^\s*(?:[-•*·]|\d+[.)])/u.test(line);
    const detail = line.replace(/^\s*(?:[-•*·]|\d+[.)])\s*/u, '').trim();
    if (!detail || NOTE_PREFIX.test(detail) || detail.replace(/[:：.]$/u, '') === normalizedName) return [];
    return detail.split(/(?<=[.!؟؛。])\s+/u).map((sentence) => ({
      text: limitStudioText(sentence, 118),
      order,
      bullet,
    }));
  });
  return candidates.sort((a, b) => Number(b.bullet) - Number(a.bullet) || a.order - b.order)
    .filter(({ text }) => {
      if (!text || seen.has(text)) return false;
      seen.add(text);
      return true;
    })
    .slice(0, 4)
    .map(({ text }) => text);
}
