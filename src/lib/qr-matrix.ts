/**
 * Pure TypeScript ISO/IEC 18004 QR Code matrix generator (Byte mode, ECC Level M, Versions 1-6).
 * Generates scannable QR codes on Canvas without external runtime dependencies.
 */

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsComputeEcc(data: Uint8Array, eccLen: number): Uint8Array {
  let gen = new Uint8Array([1]);
  for (let i = 0; i < eccLen; i++) {
    const next = new Uint8Array(gen.length + 1);
    const factor = GF_EXP[i];
    for (let j = 0; j < gen.length; j++) {
      next[j] ^= gen[j];
      next[j + 1] ^= gfMul(gen[j], factor);
    }
    gen = next;
  }
  const res = new Uint8Array(eccLen);
  for (let i = 0; i < data.length; i++) {
    const lead = data[i] ^ res[0];
    res.copyWithin(0, 1);
    res[eccLen - 1] = 0;
    if (lead !== 0) {
      for (let j = 0; j < eccLen; j++) {
        res[j] ^= gfMul(gen[j + 1], lead);
      }
    }
  }
  return res;
}

// Version, module size, total data bytes, ecc bytes/block, block count, data bytes/block, alignment center
const VERSION_SPECS = [
  { version: 1, size: 21, dataBytes: 16, eccPerBlock: 10, blocks: 1, blockData: 16, align: 0, remainder: 0 },
  { version: 2, size: 25, dataBytes: 28, eccPerBlock: 16, blocks: 1, blockData: 28, align: 18, remainder: 7 },
  { version: 3, size: 29, dataBytes: 44, eccPerBlock: 26, blocks: 1, blockData: 44, align: 22, remainder: 7 },
  { version: 4, size: 33, dataBytes: 64, eccPerBlock: 18, blocks: 2, blockData: 32, align: 26, remainder: 7 },
  { version: 5, size: 37, dataBytes: 86, eccPerBlock: 24, blocks: 2, blockData: 43, align: 30, remainder: 7 },
  { version: 6, size: 41, dataBytes: 108, eccPerBlock: 16, blocks: 4, blockData: 27, align: 34, remainder: 7 },
] as const;

const MASK_FNS: Array<(r: number, c: number) => boolean> = [
  (r, c) => (r + c) % 2 === 0,
  (r) => r % 2 === 0,
  (_r, c) => c % 3 === 0,
  (r, c) => (r + c) % 3 === 0,
  (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
  (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
  (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
  (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
];

function computeFormatBits(maskIndex: number): number {
  // ECC Level M = 0b00
  const data = maskIndex & 0x7;
  let rem = data << 10;
  for (let i = 14; i >= 10; i--) {
    if ((rem >> i) & 1) rem ^= 0x537 << (i - 10);
  }
  return ((data << 10) | rem) ^ 0x5412;
}

function buildBaseMatrix(size: number, alignCenter: number) {
  const modules = Array.from({ length: size }, () => new Uint8Array(size));
  const reserved = Array.from({ length: size }, () => new Uint8Array(size));

  const setModule = (r: number, c: number, dark: boolean) => {
    if (r < 0 || r >= size || c < 0 || c >= size) return;
    modules[r][c] = dark ? 1 : 0;
    reserved[r][c] = 1;
  };

  const drawFinder = (r0: number, c0: number) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = r0 + dr;
        const c = c0 + dc;
        if (r < 0 || r >= size || c < 0 || c >= size) continue;
        const inBorder = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const isDark =
          inBorder &&
          (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
        setModule(r, c, isDark);
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  if (alignCenter > 0) {
    for (let dr = -2; dr <= 2; dr++) {
      for (let dc = -2; dc <= 2; dc++) {
        const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
        setModule(alignCenter + dr, alignCenter + dc, dark);
      }
    }
  }

  for (let i = 8; i < size - 8; i++) {
    const dark = i % 2 === 0;
    setModule(6, i, dark);
    setModule(i, 6, dark);
  }

  // Dark module
  setModule(size - 8, 8, true);

  // Reserve format info zones
  for (let i = 0; i <= 8; i++) {
    if (i !== 6) {
      reserved[8][i] = 1;
      reserved[i][8] = 1;
    }
  }
  for (let i = 0; i < 8; i++) {
    reserved[8][size - 1 - i] = 1;
  }
  for (let i = 0; i < 7; i++) {
    reserved[size - 1 - i][8] = 1;
  }

  return { modules, reserved };
}

function writeFormatInfo(modules: Uint8Array[], size: number, maskIndex: number) {
  const bits = computeFormatBits(maskIndex);
  for (let i = 0; i < 15; i++) {
    const dark = ((bits >> i) & 1) === 1 ? 1 : 0;
    if (i < 6) modules[i][8] = dark;
    else if (i < 8) modules[i + 1][8] = dark;
    else modules[8][14 - i] = dark;

    if (i < 8) modules[8][size - 1 - i] = dark;
    else modules[size - 15 + i][8] = dark;
  }
}

function scoreMatrix(modules: Uint8Array[], size: number): number {
  let penalty = 0;
  let darkCount = 0;

  for (let r = 0; r < size; r++) {
    let runColor = modules[r][0];
    let runLen = 1;
    for (let c = 0; c < size; c++) {
      const val = modules[r][c];
      darkCount += val;
      if (c > 0) {
        if (val === runColor) {
          runLen++;
        } else {
          if (runLen >= 5) penalty += 3 + (runLen - 5);
          runColor = val;
          runLen = 1;
        }
      }
      if (r < size - 1 && c < size - 1) {
        if (val === modules[r + 1][c] && val === modules[r][c + 1] && val === modules[r + 1][c + 1]) {
          penalty += 3;
        }
      }
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5);
  }

  for (let c = 0; c < size; c++) {
    let runColor = modules[0][c];
    let runLen = 1;
    for (let r = 1; r < size; r++) {
      const val = modules[r][c];
      if (val === runColor) {
        runLen++;
      } else {
        if (runLen >= 5) penalty += 3 + (runLen - 5);
        runColor = val;
        runLen = 1;
      }
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5);
  }

  const percent = (darkCount * 100) / (size * size);
  penalty += Math.floor(Math.abs(percent - 50) / 5) * 10;
  return penalty;
}

/**
 * Generates a boolean 2D QR code matrix (`true` = dark module) for up to 106 UTF-8 bytes.
 * Returns `null` if input is empty or exceeds Version 6 ECC-M capacity.
 */
export function encodeQrMatrix(input: string): boolean[][] | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const rawBytes = new TextEncoder().encode(trimmed);
  const spec = VERSION_SPECS.find((item) => item.dataBytes >= 2 + rawBytes.length);
  if (!spec) return null;

  // Pack bitstream: mode 0100 (4b) + length (8b) + payload + terminator + padding
  const bits: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
  };
  pushBits(0b0100, 4);
  pushBits(rawBytes.length, 8);
  for (const byte of rawBytes) pushBits(byte, 8);

  const totalDataBits = spec.dataBytes * 8;
  for (let i = 0; i < 4 && bits.length < totalDataBits; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);

  const dataBytes = new Uint8Array(spec.dataBytes);
  for (let i = 0; i < bits.length; i += 8) {
    let val = 0;
    for (let b = 0; b < 8; b++) val = (val << 1) | bits[i + b];
    dataBytes[i / 8] = val;
  }
  const padBytes = [0xec, 0x11];
  for (let idx = bits.length / 8, p = 0; idx < spec.dataBytes; idx++, p++) {
    dataBytes[idx] = padBytes[p % 2];
  }

  // Split into blocks, compute ECC, interleave
  const dataBlocks: Uint8Array[] = [];
  const eccBlocks: Uint8Array[] = [];
  for (let b = 0; b < spec.blocks; b++) {
    const slice = dataBytes.subarray(b * spec.blockData, (b + 1) * spec.blockData);
    dataBlocks.push(slice);
    eccBlocks.push(rsComputeEcc(slice, spec.eccPerBlock));
  }

  const finalBits: number[] = [];
  for (let i = 0; i < spec.blockData; i++) {
    for (let b = 0; b < spec.blocks; b++) {
      const byte = dataBlocks[b][i];
      for (let bit = 7; bit >= 0; bit--) finalBits.push((byte >> bit) & 1);
    }
  }
  for (let i = 0; i < spec.eccPerBlock; i++) {
    for (let b = 0; b < spec.blocks; b++) {
      const byte = eccBlocks[b][i];
      for (let bit = 7; bit >= 0; bit--) finalBits.push((byte >> bit) & 1);
    }
  }
  for (let r = 0; r < spec.remainder; r++) finalBits.push(0);

  let bestScore = Infinity;
  let bestModules: Uint8Array[] | null = null;

  for (let maskIdx = 0; maskIdx < MASK_FNS.length; maskIdx++) {
    const { modules, reserved } = buildBaseMatrix(spec.size, spec.align);
    const maskFn = MASK_FNS[maskIdx];
    let bitIdx = 0;
    let upward = true;

    for (let rightCol = spec.size - 1; rightCol >= 1; rightCol -= 2) {
      if (rightCol === 6) rightCol = 5;
      for (let step = 0; step < spec.size; step++) {
        const r = upward ? spec.size - 1 - step : step;
        for (let offset = 0; offset < 2; offset++) {
          const c = rightCol - offset;
          if (reserved[r][c]) continue;
          const rawBit = bitIdx < finalBits.length ? finalBits[bitIdx++] : 0;
          modules[r][c] = rawBit ^ (maskFn(r, c) ? 1 : 0);
        }
      }
      upward = !upward;
    }

    writeFormatInfo(modules, spec.size, maskIdx);
    const score = scoreMatrix(modules, spec.size);
    if (score < bestScore) {
      bestScore = score;
      bestModules = modules;
    }
  }

  return bestModules ? bestModules.map((row) => Array.from(row, (v) => v === 1)) : null;
}

/**
 * Draws a crisp quiet-zoned QR code square onto a 2D canvas context.
 */
export function drawQrOnCanvas(
  ctx: CanvasRenderingContext2D,
  value: string,
  x: number,
  y: number,
  boxSize: number,
  darkColor = '#111827',
  lightColor = '#FFFFFF',
): boolean {
  const matrix = encodeQrMatrix(value);
  if (!matrix) return false;
  const count = matrix.length;
  const quiet = 2;
  const cell = boxSize / (count + quiet * 2);

  ctx.save();
  ctx.fillStyle = lightColor;
  ctx.fillRect(x, y, boxSize, boxSize);
  ctx.fillStyle = darkColor;
  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (matrix[r][c]) {
        ctx.fillRect(
          x + (c + quiet) * cell,
          y + (r + quiet) * cell,
          Math.ceil(cell),
          Math.ceil(cell),
        );
      }
    }
  }
  ctx.restore();
  return true;
}
