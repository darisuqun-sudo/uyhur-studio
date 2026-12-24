export const PHOTO_ENHANCEMENTS = [
  { id: 'natural', label: 'تەبىئىي ۋە ئېنىق', exposure: 0.13, contrast: 1.07, saturation: 1.04, warmth: 0, sharpness: 0.16 },
  { id: 'bright', label: 'يورۇق ستۇدىيە', exposure: 0.32, contrast: 1.03, saturation: 0.96, warmth: -2, sharpness: 0.1 },
  { id: 'warm', label: 'ئىللىق رەڭ', exposure: 0.19, contrast: 1.14, saturation: 1.1, warmth: 7, sharpness: 0.18 },
] as const;

export type PhotoVariant = {
  id: typeof PHOTO_ENHANCEMENTS[number]['id'];
  label: string;
  src: string;
};

export const MAX_STUDIO_PHOTO_BYTES = 25 * 1024 * 1024;

function canvasJpeg(canvas: HTMLCanvasElement): Promise<string> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Photo encoding failed'));
        return;
      }
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    }, 'image/jpeg', 0.94);
  });
}

export async function enhanceStudioPhoto(
  file: Blob,
  signal: AbortSignal,
  versions: 'natural' | 'all' = 'all',
): Promise<PhotoVariant[]> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  let source: ImageData;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  try {
    signal.throwIfAborted();
    if (!ctx || !bitmap.width || !bitmap.height) throw new Error('Photo decoding failed');
    const longest = Math.max(bitmap.width, bitmap.height);
    const scale = Math.min(2, 1800 / longest);
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    source = ctx.getImageData(0, 0, canvas.width, canvas.height);
  } finally {
    bitmap.close();
  }

  const variants: PhotoVariant[] = [];
  const { width, height, data } = source;
  const stride = width * 4;
  const output = ctx.createImageData(width, height);
  for (const preset of versions === 'natural' ? PHOTO_ENHANCEMENTS.slice(0, 1) : PHOTO_ENHANCEMENTS) {
    signal.throwIfAborted();
    const tone = Array.from({ length: 256 }, (_, channel) =>
      ((255 * Math.pow(channel / 255, 1 / (1 + preset.exposure))) - 128) * preset.contrast + 128,
    );
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = y * stride + x * 4;
        const luma = data[i] * 0.2126 + data[i + 1] * 0.7152 + data[i + 2] * 0.0722;
        const interior = x > 0 && x < width - 1 && y > 0 && y < height - 1;
        for (let channel = 0; channel < 3; channel++) {
          const offset = i + channel;
          const original = data[offset];
          const detail = interior
            ? original - (data[offset - 4] + data[offset + 4] + data[offset - stride] + data[offset + stride]) / 4
            : 0;
          const warmth = channel === 0 ? preset.warmth : channel === 2 ? -preset.warmth : 0;
          output.data[offset] = tone[original] + (original - luma) * (preset.saturation - 1)
            + Math.max(-22, Math.min(22, detail)) * preset.sharpness + warmth;
        }
        output.data[i + 3] = 255;
      }
    }
    ctx.putImageData(output, 0, 0);
    variants.push({ id: preset.id, label: preset.label, src: await canvasJpeg(canvas) });
  }
  signal.throwIfAborted();
  return variants;
}
