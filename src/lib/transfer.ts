/**
 * Shared client-side session transfer helper for tool-to-tool workflows.
 */

export const TRANSFER_TEXT_KEY = 'aqil_transfer_text';
export const TRANSFER_SPEECH_KEY = 'aqil_transfer_speech';
export const TRANSFER_PRODUCT_KEY = 'aqil_transfer_product';

export function stageToolTransfer(payload: { text: string; title?: string; language?: string }) {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(TRANSFER_TEXT_KEY, payload.text);
    sessionStorage.setItem(
      TRANSFER_SPEECH_KEY,
      JSON.stringify({ text: payload.text, language: payload.language }),
    );
    if (payload.title !== undefined) {
      sessionStorage.setItem(
        TRANSFER_PRODUCT_KEY,
        JSON.stringify({ title: payload.title, text: payload.text }),
      );
    }
  } catch {}
}

export function consumeProductTransfer(): { title: string; text: string } | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(TRANSFER_PRODUCT_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(TRANSFER_PRODUCT_KEY);
    const parsed = JSON.parse(raw) as { title?: unknown; text?: unknown };
    return {
      title: typeof parsed.title === 'string' ? parsed.title : '',
      text: typeof parsed.text === 'string' ? parsed.text : '',
    };
  } catch {
    return null;
  }
}
