'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Sparkles,
  Download,
  Upload,
  Wand2,
  RefreshCw,
  Stamp,
  LayoutTemplate,
  RotateCcw,
  BookmarkCheck,
  AlertCircle,
  AtSign,
  Image as ImageIcon,
  Copy,
  Check,
  Trash2,
  BookmarkPlus,
  FileDown,
  FileUp,
  Cloud,
  QrCode,
  Megaphone,
  Video,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { IMAGE_ACCEPT, MAX_UPLOAD_BYTES } from '../lib/media-limits';
import { drawQrOnCanvas } from '../lib/qr-matrix';
import { extractPosterHighlights, extractStudioCopy, type StudioCopy } from '../lib/studio-copy';
import {
  deleteNamedStudioDraft,
  listStudioDrafts,
  loadNamedStudioDraft,
  saveNamedStudioDraft,
  studioDraftRequest,
  type StudioDraftMeta,
} from '../lib/studio-draft';
import { enhanceStudioPhoto, MAX_STUDIO_PHOTO_BYTES, type PhotoVariant } from '../lib/studio-photo';
import { stageToolTransfer } from '../lib/transfer';
import { studioLocales } from '../locales/studio';

const DEFAULT_LOGO_PATH = '';
const DEFAULT_BRAND_NAME = '';
const DEFAULT_CONTACT = '';
const BRAND_STORAGE_KEY = 'brand_studio_profile_v1';

type StudioMode = 'label' | 'poster' | 'flat-label' | 'photo-poster';
type ContainerType = 'white-jar' | 'amber-jar' | 'dropper-bottle' | 'tea-box' | 'custom-photo';
type PosterBgType = 'botanical-studio' | 'custom-photo' | 'ai-bg';
type LabelTheme = 'emerald-gold' | 'royal-copper' | 'olive-cream';
type StudioRatio = '1:1' | '4:5' | '9:16';

const THEME_PALETTES: Record<
  LabelTheme,
  {
    primary: string;
    secondary: string;
    accent: string;
    gold: string;
    goldLight: string;
    cardBg: string;
    textDark: string;
    textLight: string;
  }
> = {
  'emerald-gold': {
    primary: '#14452F',
    secondary: '#1D5B3E',
    accent: '#C6923A',
    gold: '#C59B43',
    goldLight: '#F0D78C',
    cardBg: '#F9F6EE',
    textDark: '#133524',
    textLight: '#FFFDF7',
  },
  'royal-copper': {
    primary: '#5C1E14',
    secondary: '#8C3522',
    accent: '#B45309',
    gold: '#C8923E',
    goldLight: '#F5D692',
    cardBg: '#FFFBF5',
    textDark: '#47150D',
    textLight: '#FFFDF9',
  },
  'olive-cream': {
    primary: '#3F4E2B',
    secondary: '#5D7042',
    accent: '#A16207',
    gold: '#B89446',
    goldLight: '#EAD392',
    cardBg: '#FCFBF7',
    textDark: '#2C371E',
    textLight: '#FDFDFB',
  },
};

const RATIO_DIMENSIONS: Record<StudioRatio, { w: number; h: number }> = {
  '1:1': { w: 1080, h: 1080 },
  '4:5': { w: 1080, h: 1350 },
  '9:16': { w: 1080, h: 1920 },
};
const PHOTO_POSTER_SIZE = { w: 1920, h: 1080 };

const SAMPLE_RAW_COPY = `گىياھ مېيى
• 30 مىللىلىتىرلىق ئەينەك قۇتا
• قاپقىقى بۇرمىلىنىپ ئېچىلىدۇ
ساقلاش: سالقىن ۋە قۇرغاق جايدا ساقلاڭ.`;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Image load failed'));
    if (!src) {
      reject(new Error('Image source is empty'));
      return;
    }
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapTextLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];
  for (let i = 1; i < words.length; i++) {
    const test = `${current} ${words[i]}`;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

function fitLabelDescription(ctx: CanvasRenderingContext2D, text: string): string[] {
  const paragraphs = text.trim().split(/\r?\n/u).map((line) => line.trim()).filter(Boolean);
  if (paragraphs.length === 1) {
    const words = paragraphs[0].split(/\s+/u);
    const rowCount = Math.min(words.length, 3);
    const balanced: string[] = [];
    for (let remaining = rowCount; remaining > 0; remaining--) {
      const target = ctx.measureText(words.join(' ')).width / remaining;
      let row = words.shift() ?? '';
      while (words.length >= remaining && ctx.measureText(`${row} ${words[0]}`).width <= target * 1.15) {
        row += ` ${words.shift()}`;
      }
      if (remaining === 1 && words.length) row = [row, ...words.splice(0)].join(' ');
      balanced.push(row);
    }
    paragraphs.splice(0, 1, ...balanced);
  }
  return paragraphs.length > 3
    ? [paragraphs[0], paragraphs[1], paragraphs.slice(2).join(' ')]
    : paragraphs;
}

/**
 * Renders connected Uyghur Arabic-script text onto an offscreen canvas first so
 * ligatures remain 100% intact, then slices it vertically along a smooth arc.
 */
function drawCurvedUyghurText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  font: string,
  fillStyle: string,
  maxWidth: number,
  curveAmount: number,
  shadowColor?: string,
) {
  if (!text.trim()) return;
  const off = document.createElement('canvas');
  const offCtx = off.getContext('2d');
  if (!offCtx) return;

  offCtx.font = font;
  const measured = Math.ceil(offCtx.measureText(text).width);
  const safeMaxW = maxWidth * 0.86;
  const scale = measured > safeMaxW ? safeMaxW / measured : 1;
  const fontSizeMatch = /(\d+(?:\.\d+)?)px/.exec(font);
  const basePx = fontSizeMatch ? parseFloat(fontSizeMatch[1]) : 48;
  const adjustedFont = scale < 1 ? font.replace(/(\d+(?:\.\d+)?)px/, `${Math.max(20, Math.floor(basePx * scale))}px`) : font;

  offCtx.font = adjustedFont;
  const w = Math.min(maxWidth, Math.ceil(offCtx.measureText(text).width) + 48);
  const h = Math.ceil(basePx * 2.2);
  off.width = w;
  off.height = h;

  offCtx.font = adjustedFont;
  offCtx.direction = 'rtl';
  offCtx.textAlign = 'center';
  offCtx.textBaseline = 'middle';
  if (shadowColor) {
    offCtx.shadowColor = shadowColor;
    offCtx.shadowBlur = 4;
    offCtx.shadowOffsetX = 1;
    offCtx.shadowOffsetY = 2;
  }
  offCtx.fillStyle = fillStyle;
  offCtx.fillText(text, w / 2, h / 2);

  const stripW = 2;
  const halfW = w / 2;
  for (let sx = 0; sx < w; sx += stripW) {
    const sw = Math.min(stripW, w - sx);
    const norm = (sx + sw / 2 - halfW) / Math.max(1, halfW);
    const yOffset = curveAmount * (norm * norm);
    ctx.drawImage(off, sx, 0, sw, h, cx - halfW + sx, cy - h / 2 + yOffset, sw, h);
  }
}

function drawFloralCorner(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scaleX: number,
  scaleY: number,
  color: string,
  size: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scaleX, scaleY);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(1.5, size * 0.018);

  // Corner rosette
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.06, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * size * 0.09, Math.sin(a) * size * 0.09, size * 0.055, size * 0.028, a, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Sweeping botanical vine curves along horizontal & vertical edges
  ctx.beginPath();
  ctx.moveTo(size * 0.14, 0);
  ctx.bezierCurveTo(size * 0.45, size * 0.08, size * 0.72, -size * 0.06, size, size * 0.05);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0, size * 0.14);
  ctx.bezierCurveTo(size * 0.08, size * 0.45, -size * 0.06, size * 0.72, size * 0.05, size);
  ctx.stroke();

  // Delicate leaves along the vine
  const drawLeaf = (lx: number, ly: number, angle: number, leafScale = 1) => {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(size * 0.09 * leafScale, -size * 0.055 * leafScale, size * 0.16 * leafScale, 0);
    ctx.quadraticCurveTo(size * 0.09 * leafScale, size * 0.055 * leafScale, 0, 0);
    ctx.stroke();
    ctx.restore();
  };

  drawLeaf(size * 0.28, size * 0.03, 0.55, 0.9);
  drawLeaf(size * 0.54, size * 0.02, -0.5, 0.8);
  drawLeaf(size * 0.78, size * 0.02, 0.4, 0.7);
  drawLeaf(size * 0.03, size * 0.28, 1.0, 0.9);
  drawLeaf(size * 0.02, size * 0.54, 2.05, 0.8);
  drawLeaf(size * 0.02, size * 0.78, 1.15, 0.7);

  ctx.restore();
}

function drawOrnateFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  goldColor: string,
  accentColor: string,
  margin: number,
) {
  ctx.save();
  ctx.strokeStyle = goldColor;
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, margin, margin, w - margin * 2, h - margin * 2, 18);
  ctx.stroke();

  ctx.strokeStyle = accentColor;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, margin + 10, margin + 10, w - (margin + 10) * 2, h - (margin + 10) * 2, 12);
  ctx.stroke();
  ctx.globalAlpha = 1;

  const cornerSize = Math.min(w, h) * 0.14;
  const pad = margin + 16;
  drawFloralCorner(ctx, pad, pad, 1, 1, goldColor, cornerSize);
  drawFloralCorner(ctx, w - pad, pad, -1, 1, goldColor, cornerSize);
  drawFloralCorner(ctx, pad, h - pad, 1, -1, goldColor, cornerSize);
  drawFloralCorner(ctx, w - pad, h - pad, -1, -1, goldColor, cornerSize);
  ctx.restore();
}

function drawScallopedBadge(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  text: string,
  bgColor: string,
  borderColor: string,
  textColor: string,
) {
  if (!text.trim()) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.12);

  // Scalloped seal edge
  const points = 16;
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? radius : radius * 0.88;
    const angle = (i * Math.PI) / points;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r * 0.72;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.shadowColor = 'rgba(0,0,0,0.2)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = bgColor;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 3;
  ctx.strokeStyle = borderColor;
  ctx.stroke();

  ctx.fillStyle = textColor;
  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${Math.round(radius * 0.42)}px "UKIJ Ekran", "Noto Naskh Arabic", sans-serif`;
  ctx.fillText(text, 0, 2);
  ctx.restore();
}

function drawCircularLogo(
  ctx: CanvasRenderingContext2D,
  logoImg: HTMLImageElement,
  cx: number,
  cy: number,
  radius: number,
  ringColor: string,
) {
  ctx.save();
  // Soft shadow behind circular emblem
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.shadowColor = 'rgba(0,0,0,0.24)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.shadowBlur = 0;

  // Clip slightly inside so square white corners of JPG are removed cleanly
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.96, 0, Math.PI * 2);
  ctx.clip();
  const side = radius * 2.04;
  ctx.drawImage(logoImg, cx - side / 2, cy - side / 2, side, side);
  ctx.restore();

  // Metallic gold outer border
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.97, 0, Math.PI * 2);
  ctx.lineWidth = Math.max(2.5, radius * 0.06);
  ctx.strokeStyle = ringColor;
  ctx.stroke();
  ctx.restore();
}

type ProceduralPkg = 'white-jar' | 'amber-jar' | 'dropper-bottle' | 'tea-box';

function drawProceduralJar(
  ctx: CanvasRenderingContext2D,
  type: ProceduralPkg,
  cx: number,
  cy: number,
  jarW: number,
  jarH: number,
  palette?: (typeof THEME_PALETTES)[LabelTheme],
): { labelCy: number; labelW: number; labelH: number; darkSurface: boolean } {
  if (type === 'dropper-bottle') {
    const bw = jarW * 0.62;
    const bh = jarH * 1.18;
    const x = cx - bw / 2;
    const y = cy - bh / 2;
    ctx.save();
    const shadowGrad = ctx.createRadialGradient(cx, y + bh + 12, bw * 0.1, cx, y + bh + 12, bw * 0.65);
    shadowGrad.addColorStop(0, 'rgba(0,0,0,0.3)');
    shadowGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = shadowGrad;
    ctx.beginPath();
    ctx.ellipse(cx, y + bh + 10, bw * 0.6, bh * 0.06, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rubber pipette bulb
    const bulbW = bw * 0.24;
    const bulbH = bh * 0.16;
    const bulbGrad = ctx.createLinearGradient(cx - bulbW / 2, y, cx + bulbW / 2, y);
    bulbGrad.addColorStop(0, '#111827');
    bulbGrad.addColorStop(0.45, '#374151');
    bulbGrad.addColorStop(1, '#0F172A');
    ctx.fillStyle = bulbGrad;
    drawRoundedRect(ctx, cx - bulbW / 2, y, bulbW, bulbH + 10, bulbW * 0.48);
    ctx.fill();

    // Ribbed gold/black dropper collar
    const collarW = bw * 0.4;
    const collarH = bh * 0.11;
    const collarY = y + bulbH - 2;
    const collarGrad = ctx.createLinearGradient(cx - collarW / 2, collarY, cx + collarW / 2, collarY);
    collarGrad.addColorStop(0, '#6B4E13');
    collarGrad.addColorStop(0.35, '#F5D692');
    collarGrad.addColorStop(0.7, '#C59B43');
    collarGrad.addColorStop(1, '#573E0E');
    ctx.fillStyle = collarGrad;
    drawRoundedRect(ctx, cx - collarW / 2, collarY, collarW, collarH, 8);
    ctx.fill();

    // Glass bottle shoulders & cylinder body
    const bodyTop = collarY + collarH;
    const shoulderH = bh * 0.14;
    const bodyGrad = ctx.createLinearGradient(x, bodyTop, x + bw, bodyTop);
    bodyGrad.addColorStop(0, '#4A2105');
    bodyGrad.addColorStop(0.2, '#A45B12');
    bodyGrad.addColorStop(0.38, '#E08F28');
    bodyGrad.addColorStop(0.7, '#99500D');
    bodyGrad.addColorStop(1, '#361703');

    ctx.beginPath();
    ctx.moveTo(cx - collarW * 0.42, bodyTop);
    ctx.lineTo(cx + collarW * 0.42, bodyTop);
    ctx.quadraticCurveTo(x + bw, bodyTop + shoulderH * 0.45, x + bw, bodyTop + shoulderH);
    ctx.lineTo(x + bw, y + bh - 18);
    ctx.quadraticCurveTo(x + bw, y + bh, x + bw - 22, y + bh);
    ctx.lineTo(x + 22, y + bh);
    ctx.quadraticCurveTo(x, y + bh, x, y + bh - 18);
    ctx.lineTo(x, bodyTop + shoulderH);
    ctx.quadraticCurveTo(x, bodyTop + shoulderH * 0.45, cx - collarW * 0.42, bodyTop);
    ctx.closePath();
    ctx.fillStyle = bodyGrad;
    ctx.fill();

    const refl = ctx.createLinearGradient(x + bw * 0.14, bodyTop, x + bw * 0.27, bodyTop);
    refl.addColorStop(0, 'rgba(255,255,255,0)');
    refl.addColorStop(0.5, 'rgba(255,248,225,0.34)');
    refl.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = refl;
    ctx.fill();
    ctx.restore();

    return {
      labelCy: bodyTop + shoulderH + (y + bh - (bodyTop + shoulderH)) * 0.5,
      labelW: bw * 0.9,
      labelH: bh * 0.44,
      darkSurface: true,
    };
  }

  if (type === 'tea-box') {
    const boxW = jarW * 0.78;
    const boxH = jarH * 1.12;
    const sideW = boxW * 0.18;
    const frontX = cx - (boxW + sideW) / 2;
    const y = cy - boxH / 2;
    const pal = palette ?? THEME_PALETTES['emerald-gold'];

    ctx.save();
    const shadowGrad = ctx.createRadialGradient(cx, y + boxH + 12, boxW * 0.1, cx, y + boxH + 12, boxW * 0.75);
    shadowGrad.addColorStop(0, 'rgba(0,0,0,0.32)');
    shadowGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = shadowGrad;
    ctx.beginPath();
    ctx.ellipse(cx, y + boxH + 10, boxW * 0.65, boxH * 0.065, 0, 0, Math.PI * 2);
    ctx.fill();

    // Front carton face
    const frontGrad = ctx.createLinearGradient(frontX, y, frontX + boxW, y + boxH);
    frontGrad.addColorStop(0, pal.secondary);
    frontGrad.addColorStop(1, pal.primary);
    ctx.fillStyle = frontGrad;
    drawRoundedRect(ctx, frontX, y, boxW, boxH, 10);
    ctx.fill();

    // 3D right side bevel
    ctx.beginPath();
    ctx.moveTo(frontX + boxW - 2, y + 4);
    ctx.lineTo(frontX + boxW + sideW, y + 20);
    ctx.lineTo(frontX + boxW + sideW, y + boxH - 16);
    ctx.lineTo(frontX + boxW - 2, y + boxH - 2);
    ctx.closePath();
    ctx.fillStyle = pal.textDark;
    ctx.fill();

    // Metallic gold trim & tuck crease
    ctx.strokeStyle = pal.gold;
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, frontX + 10, y + 10, boxW - 20, boxH - 20, 6);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(frontX + 12, y + boxH * 0.14);
    ctx.lineTo(frontX + boxW - 12, y + boxH * 0.14);
    ctx.stroke();
    ctx.restore();

    return {
      labelCy: cy + boxH * 0.04,
      labelW: boxW * 0.86,
      labelH: boxH * 0.56,
      darkSurface: true,
    };
  }

  const x = cx - jarW / 2;
  const y = cy - jarH / 2;
  const lidH = jarH * 0.24;
  const rimH = jarH * 0.045;
  const bodyY = y + lidH + rimH * 0.4;
  const bodyH = jarH - lidH - rimH * 0.4;

  ctx.save();

  // Ground shadow
  const shadowGrad = ctx.createRadialGradient(cx, y + jarH + 14, jarW * 0.1, cx, y + jarH + 14, jarW * 0.58);
  shadowGrad.addColorStop(0, 'rgba(0,0,0,0.28)');
  shadowGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = shadowGrad;
  ctx.beginPath();
  ctx.ellipse(cx, y + jarH + 12, jarW * 0.55, jarH * 0.09, 0, 0, Math.PI * 2);
  ctx.fill();

  // Jar Body
  const bodyGrad = ctx.createLinearGradient(x, bodyY, x + jarW, bodyY);
  if (type === 'white-jar') {
    bodyGrad.addColorStop(0, '#D4D6DC');
    bodyGrad.addColorStop(0.14, '#F5F6F8');
    bodyGrad.addColorStop(0.35, '#FFFFFF');
    bodyGrad.addColorStop(0.7, '#F2F3F6');
    bodyGrad.addColorStop(0.92, '#D9DCE2');
    bodyGrad.addColorStop(1, '#BFC4CC');
  } else {
    bodyGrad.addColorStop(0, '#592B09');
    bodyGrad.addColorStop(0.18, '#B86914');
    bodyGrad.addColorStop(0.36, '#E89B2D');
    bodyGrad.addColorStop(0.65, '#B05D10');
    bodyGrad.addColorStop(0.9, '#6C350B');
    bodyGrad.addColorStop(1, '#3E1C04');
  }

  ctx.beginPath();
  ctx.moveTo(x + 10, bodyY);
  ctx.lineTo(x + jarW - 10, bodyY);
  ctx.quadraticCurveTo(x + jarW, bodyY + bodyH * 0.85, x + jarW - 44, y + jarH - 8);
  ctx.quadraticCurveTo(cx, y + jarH + 18, x + 44, y + jarH - 8);
  ctx.quadraticCurveTo(x, bodyY + bodyH * 0.85, x + 10, bodyY);
  ctx.closePath();
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  // Subtle vertical specular glass reflection on amber jar
  if (type === 'amber-jar') {
    const refl = ctx.createLinearGradient(x + jarW * 0.14, bodyY, x + jarW * 0.28, bodyY);
    refl.addColorStop(0, 'rgba(255,255,255,0)');
    refl.addColorStop(0.5, 'rgba(255,245,220,0.28)');
    refl.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = refl;
    ctx.fill();
  }

  // Metallic Rim Band
  const rimGrad = ctx.createLinearGradient(x, bodyY - rimH, x + jarW, bodyY - rimH);
  if (type === 'white-jar') {
    rimGrad.addColorStop(0, '#8B9099');
    rimGrad.addColorStop(0.25, '#E4E6EC');
    rimGrad.addColorStop(0.45, '#FFFFFF');
    rimGrad.addColorStop(0.75, '#B5BAC2');
    rimGrad.addColorStop(1, '#757A82');
  } else {
    rimGrad.addColorStop(0, '#785719');
    rimGrad.addColorStop(0.3, '#E8C56E');
    rimGrad.addColorStop(0.5, '#FFF2B8');
    rimGrad.addColorStop(0.78, '#B8892D');
    rimGrad.addColorStop(1, '#6B4C12');
  }
  ctx.fillStyle = rimGrad;
  drawRoundedRect(ctx, x + 6, bodyY - rimH * 0.7, jarW - 12, rimH, 6);
  ctx.fill();

  // Lid
  const lidGrad = ctx.createLinearGradient(x, y, x + jarW, y);
  if (type === 'white-jar') {
    lidGrad.addColorStop(0, '#CFD2D9');
    lidGrad.addColorStop(0.2, '#F4F5F8');
    lidGrad.addColorStop(0.45, '#FFFFFF');
    lidGrad.addColorStop(0.8, '#E6E8EE');
    lidGrad.addColorStop(1, '#B8BCC4');
  } else {
    lidGrad.addColorStop(0, '#7E5E1B');
    lidGrad.addColorStop(0.22, '#D9B155');
    lidGrad.addColorStop(0.45, '#F9E596');
    lidGrad.addColorStop(0.75, '#C49435');
    lidGrad.addColorStop(1, '#6E4E13');
  }
  ctx.fillStyle = lidGrad;
  drawRoundedRect(ctx, x + 4, y + 10, jarW - 8, lidH - 6, 14);
  ctx.fill();

  // Lid Top Elliptical Cap
  const capGrad = ctx.createLinearGradient(x, y, x + jarW, y + 26);
  if (type === 'white-jar') {
    capGrad.addColorStop(0, '#EAECEF');
    capGrad.addColorStop(0.5, '#FFFFFF');
    capGrad.addColorStop(1, '#D6D9E0');
  } else {
    capGrad.addColorStop(0, '#B88E34');
    capGrad.addColorStop(0.5, '#FBE9A6');
    capGrad.addColorStop(1, '#9A7220');
  }
  ctx.fillStyle = capGrad;
  ctx.beginPath();
  ctx.ellipse(cx, y + 14, jarW / 2 - 4, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  return {
    labelCy: cy + jarH * 0.1,
    labelW: jarW * 0.86,
    labelH: jarH * 0.62,
    darkSurface: type === 'amber-jar',
  };
}

function drawBotanicalBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  palette: (typeof THEME_PALETTES)[LabelTheme],
) {
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#F7F2E4');
  grad.addColorStop(0.5, '#EDE4CE');
  grad.addColorStop(1, '#DDD2B7');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Soft warm spotlight behind product
  const glow = ctx.createRadialGradient(w * 0.5, h * 0.44, 40, w * 0.5, h * 0.44, w * 0.52);
  glow.addColorStop(0, 'rgba(255, 253, 244, 0.96)');
  glow.addColorStop(1, 'rgba(255, 253, 244, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Subtle decorative botanical leaves & herbal sprigs around sides
  ctx.save();
  const drawBotanicalSprig = (bx: number, by: number, angle: number, scale: number, alpha: number) => {
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = palette.secondary;
    ctx.strokeStyle = palette.primary;
    ctx.lineWidth = 2;

    // Stem
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(30, -80, 10, -190);
    ctx.stroke();

    // Paired herbal leaves
    const leafPositions = [
      { x: 14, y: -40, a: -0.7, s: 1.0 },
      { x: 16, y: -45, a: 0.7, s: 0.95 },
      { x: 22, y: -85, a: -0.65, s: 0.9 },
      { x: 22, y: -90, a: 0.65, s: 0.85 },
      { x: 18, y: -135, a: -0.6, s: 0.75 },
      { x: 18, y: -140, a: 0.6, s: 0.72 },
      { x: 10, y: -185, a: 0, s: 0.7 },
    ];
    for (const lf of leafPositions) {
      ctx.save();
      ctx.translate(lf.x, lf.y);
      ctx.rotate(lf.a);
      ctx.scale(lf.s, lf.s);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(22, -26, 0, -56);
      ctx.quadraticCurveTo(-22, -26, 0, 0);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  };

  drawBotanicalSprig(w * 0.08, h * 0.68, 0.35, 1.35, 0.16);
  drawBotanicalSprig(w * 0.92, h * 0.68, -0.35, 1.35, 0.16);
  drawBotanicalSprig(w * 0.14, h * 0.38, 0.55, 0.9, 0.12);
  drawBotanicalSprig(w * 0.86, h * 0.38, -0.55, 0.9, 0.12);
  ctx.restore();
}

function drawPhotoPoster(
  ctx: CanvasRenderingContext2D,
  photo: HTMLImageElement | null,
  logo: HTMLImageElement | null,
  palette: (typeof THEME_PALETTES)[LabelTheme],
  content: {
    brand: string; title: string; subtitle: string; highlights: string[];
    note: string; phone: string; ornaments: boolean;
    price?: string; weight?: string; qrUrl?: string;
  },
) {
  const { w, h } = PHOTO_POSTER_SIZE;
  const split = 990;
  const fill = ctx.createLinearGradient(split, 0, w, h);
  fill.addColorStop(0, palette.textLight);
  fill.addColorStop(1, palette.cardBg);
  ctx.fillStyle = fill;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, split, h);
  ctx.clip();
  drawBotanicalBackdrop(ctx, split, h, palette);
  if (photo) {
    const cover = Math.max(split / photo.width, h / photo.height) * 1.12;
    const bw = photo.width * cover;
    const bh = photo.height * cover;
    ctx.filter = 'blur(35px)';
    ctx.drawImage(photo, (split - bw) / 2, (h - bh) / 2, bw, bh);
    ctx.filter = 'none';
    ctx.fillStyle = 'rgba(15,28,20,.35)';
    ctx.fillRect(0, 0, split, h);

    const contain = Math.min((split - 124) / photo.width, (h - 124) / photo.height);
    const pw = photo.width * contain;
    const ph = photo.height * contain;
    const px = (split - pw) / 2;
    const py = (h - ph) / 2;
    ctx.shadowColor = 'rgba(0,0,0,.45)';
    ctx.shadowBlur = 32;
    drawRoundedRect(ctx, px, py, pw, ph, 22);
    ctx.fillStyle = palette.cardBg;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.save();
    ctx.clip();
    ctx.drawImage(photo, px, py, pw, ph);
    ctx.restore();
    ctx.strokeStyle = palette.goldLight;
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.restore();

  const left = split + 75;
  const right = w - 83;
  const panelWidth = right - left;
  ctx.fillStyle = palette.gold;
  ctx.fillRect(split, 0, 5, h);
  if (content.ornaments) {
    ctx.strokeStyle = palette.gold;
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, split + 25, 25, w - split - 50, h - 50, 20);
    ctx.stroke();
    drawFloralCorner(ctx, w - 43, 43, -1, 1, palette.gold, 130);
  }

  ctx.direction = 'rtl';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  const font = (size: number, weight = 400) => `${weight} ${size}px "UKIJ Ekran", "Noto Naskh Arabic", sans-serif`;
  if (logo) drawCircularLogo(ctx, logo, left + 54, 121, 49, palette.gold);
  ctx.font = font(39, 700);
  ctx.fillStyle = palette.secondary;
  ctx.fillText(content.brand, right, 122, panelWidth - (logo ? 130 : 0));
  ctx.fillStyle = palette.gold;
  ctx.fillRect(right - 100, 171, 100, 4);

  ctx.font = font(74, 700);
  ctx.fillStyle = palette.primary;
  const titleLines = wrapTextLines(ctx, content.title, panelWidth);
  if (titleLines.length === 2) {
    ctx.fillText(titleLines[0], right, 222, panelWidth);
    ctx.fillText(titleLines[1], right, 286, panelWidth);
  } else {
    ctx.fillText(content.title, right, 249, panelWidth);
  }
  if (content.subtitle) {
    ctx.font = font(34);
    ctx.fillStyle = palette.secondary;
    ctx.fillText(content.subtitle, right, 333, panelWidth);
  }

  const start = content.subtitle ? 407 : 362;
  const bodyBottom = content.note ? 820 : 930;
  let size = 42;
  let lines: string[][] = [];
  for (; size >= 23; size--) {
    ctx.font = font(size);
    lines = content.highlights.map((text) => wrapTextLines(ctx, text, panelWidth - 30));
    if (lines.reduce((total, item) => total + item.length * size * 1.38 + 14, 0) <= bodyBottom - start) break;
  }
  const lineHeight = Math.max(23, size) * 1.38;
  ctx.font = font(Math.max(23, size));
  let y = start;
  for (const item of lines) {
    ctx.fillStyle = palette.gold;
    ctx.beginPath();
    ctx.arc(right - 5, y, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = palette.textDark;
    for (const line of item) {
      ctx.fillText(line, right - 28, y, panelWidth - 30);
      y += lineHeight;
    }
    y += 14;
  }
  if (content.note) {
    ctx.fillStyle = palette.gold;
    ctx.fillRect(left, 851, panelWidth, 1);
    ctx.fillStyle = palette.secondary;
    ctx.font = font(29);
    const note = wrapTextLines(ctx, content.note, panelWidth);
    note.forEach((line, index) => ctx.fillText(line, right, 887 + index * 38, panelWidth));
  }
  if (content.phone) {
    ctx.direction = 'ltr';
    ctx.font = '600 28px "Inter", "UKIJ Ekran", system-ui, sans-serif';
    ctx.fillStyle = palette.primary;
    ctx.fillText(content.phone, right, h - 70, panelWidth - (content.qrUrl?.trim() ? 140 : 0));
  }
  const metaParts = [content.price?.trim(), content.weight?.trim()].filter(Boolean);
  if (metaParts.length > 0) {
    ctx.save();
    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
    ctx.font = '700 28px "UKIJ Ekran", "Inter", system-ui, sans-serif';
    ctx.fillStyle = palette.secondary;
    ctx.fillText(metaParts.join(' · '), right, h - 118, panelWidth - (content.qrUrl?.trim() ? 140 : 0));
    ctx.restore();
  }
  if (content.qrUrl?.trim()) {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.16)';
    ctx.shadowBlur = 12;
    drawRoundedRect(ctx, left, h - 168, 122, 122, 12);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = palette.gold;
    ctx.lineWidth = 2;
    ctx.stroke();
    drawQrOnCanvas(ctx, content.qrUrl.trim(), left + 7, h - 161, 108, palette.primary, '#FFFFFF');
    ctx.restore();
  }
}

export function MedicineBrandStudio() {
  const router = useRouter();
  const { openRouterApiKey, geminiApiKey, selectedModels, language } = useSettings();
  const { isAdmin } = useAuth();
  const s = studioLocales[language];
  const isRtl = language === 'ug' || language === 'ar';
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const productPhotoInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const enhancementInputRef = useRef<HTMLInputElement>(null);
  const importBackupInputRef = useRef<HTMLInputElement>(null);
  const enhancementRequest = useRef<AbortController | null>(null);

  // Saved brand profile
  const [brandName, setBrandName] = useState(DEFAULT_BRAND_NAME);
  const [phone, setPhone] = useState(DEFAULT_CONTACT);
  const [logoSrc, setLogoSrc] = useState(DEFAULT_LOGO_PATH);
  const [brandSavedNote, setBrandSavedNote] = useState(false);

  // Studio layout & theme
  const [studioMode, setStudioMode] = useState<StudioMode>('label');
  const [containerType, setContainerType] = useState<ContainerType>('white-jar');
  const [posterBgType, setPosterBgType] = useState<PosterBgType>('botanical-studio');
  const [labelTheme, setLabelTheme] = useState<LabelTheme>('emerald-gold');
  const [ratio, setRatio] = useState<StudioRatio>('1:1');
  const [showOrnaments, setShowOrnaments] = useState(true);
  const [curvedTitle, setCurvedTitle] = useState(true);
  const [showPhone, setShowPhone] = useState(true);

  // Uploaded product photo + label placement
  const [productPhotoSrc, setProductPhotoSrc] = useState<string | null>(null);
  const [productPhotoEnhanced, setProductPhotoEnhanced] = useState(false);
  const [posterPhotoSrc, setPosterPhotoSrc] = useState<string | null>(null);
  const [photoVariants, setPhotoVariants] = useState<PhotoVariant[]>([]);
  const [enhancingPhoto, setEnhancingPhoto] = useState(false);
  const [enhancementFileName, setEnhancementFileName] = useState('');
  const [aiBgSrc, setAiBgSrc] = useState<string | null>(null);
  const [stampOnPhoto, setStampOnPhoto] = useState(true);
  const [labelYPercent, setLabelYPercent] = useState(58);
  const [labelScalePercent, setLabelScalePercent] = useState(56);
  const [closeUpJar, setCloseUpJar] = useState(false);
  const [copiedChatGptPrompt, setCopiedChatGptPrompt] = useState(false);

  // Medicine copy
  const [rawDescription, setRawDescription] = useState('');
  const [productName, setProductName] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [labelDescription, setLabelDescription] = useState<string | undefined>();
  const [highlightsText, setHighlightsText] = useState('');
  const [usageNote, setUsageNote] = useState('');
  const [badgeText, setBadgeText] = useState('');
  const [priceText, setPriceText] = useState('');
  const [weightText, setWeightText] = useState('');
  const [qrUrl, setQrUrl] = useState('');
  const [exportScale, setExportScale] = useState<1 | 2>(1);
  const [exportFormat, setExportFormat] = useState<'png' | 'jpeg'>('png');
  const [exporting, setExporting] = useState(false);
  const [pendingCopy, setPendingCopy] = useState<StudioCopy | null>(null);
  const [draftBusy, setDraftBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [savedTemplates, setSavedTemplates] = useState<StudioDraftMeta[]>([]);
  const [templateName, setTemplateName] = useState('');
  const [cloudConfigured, setCloudConfigured] = useState(false);
  const [cloudDrafts, setCloudDrafts] = useState<Array<{ id: string; name: string; savedAt: number; data: typeof draft }>>([]);

  // Status
  const [extracting, setExtracting] = useState(false);
  const [generatingBg, setGeneratingBg] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [renderTick, setRenderTick] = useState(0);
  const [rendered, setRendered] = useState<{ draw: unknown; tick: number } | null>(null);

  const previewDimensions = studioMode === 'photo-poster'
    ? PHOTO_POSTER_SIZE
    : { w: RATIO_DIMENSIONS[ratio].w, h: studioMode === 'flat-label' ? 680 : RATIO_DIMENSIONS[ratio].h };
  const labelMode = studioMode === 'label' || studioMode === 'flat-label';
  const automaticLabelDescription = subtitle.trim()
    || extractPosterHighlights(rawDescription, productName).slice(0, 3).join('\n')
    || highlightsText.trim().split(/\r?\n/u).slice(0, 3).join('\n');
  const legacyLabelDescription = labelMode && labelDescription === undefined && !automaticLabelDescription
    && productName.trim().split(/\s+/u).length >= 7;
  const labelCopy = labelDescription ?? (legacyLabelDescription ? productName : automaticLabelDescription);
  const labelTitle = legacyLabelDescription ? '' : productName;

  useEffect(() => () => enhancementRequest.current?.abort(), []);

  const draft = {
    brandName, phone, logoSrc, studioMode, containerType, posterBgType, labelTheme, ratio,
    showOrnaments, curvedTitle, showPhone, productPhotoSrc, aiBgSrc, stampOnPhoto, labelYPercent,
    labelScalePercent, rawDescription, productName, subtitle, highlightsText, usageNote, badgeText,
    priceText, weightText, qrUrl,
    exportScale, exportFormat, posterPhotoSrc, productPhotoEnhanced, labelDescription, closeUpJar,
  };

  useEffect(() => {
    void listStudioDrafts().then(setSavedTemplates).catch(() => {});
    if (!isAdmin) return;
    void fetch('/api/cloud-drafts', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((payload: { configured?: boolean; drafts?: Array<{ id: string; name: string; savedAt: number; data: typeof draft }> } | null) => {
        if (!payload) return;
        setCloudConfigured(Boolean(payload.configured));
        if (Array.isArray(payload.drafts)) setCloudDrafts(payload.drafts);
      })
      .catch(() => {});
  }, [isAdmin]);

  const applyDraftSnapshot = async (saved: typeof draft) => {
    setBrandName(saved.brandName);
    setPhone(saved.phone);
    setLogoSrc(saved.logoSrc);
    setStudioMode(saved.studioMode);
    setContainerType(saved.containerType);
    setPosterBgType(saved.posterBgType);
    setLabelTheme(saved.labelTheme);
    setRatio(saved.ratio);
    setShowOrnaments(saved.showOrnaments);
    setCurvedTitle(saved.curvedTitle);
    setShowPhone(saved.showPhone);
    setProductPhotoSrc(saved.productPhotoSrc);
    setProductPhotoEnhanced(saved.productPhotoEnhanced ?? false);
    setPosterPhotoSrc(saved.posterPhotoSrc ?? null);
    setPhotoVariants([]);
    setEnhancementFileName('');
    setAiBgSrc(saved.aiBgSrc);
    setStampOnPhoto(saved.stampOnPhoto);
    setLabelYPercent(saved.labelYPercent);
    setLabelScalePercent(saved.labelScalePercent);
    setCloseUpJar(saved.closeUpJar ?? false);
    setRawDescription(saved.rawDescription);
    setProductName(saved.productName);
    setSubtitle(saved.subtitle);
    setLabelDescription(saved.labelDescription);
    setHighlightsText(saved.highlightsText);
    setUsageNote(saved.usageNote);
    setBadgeText(saved.badgeText);
    setPriceText(saved.priceText ?? '');
    setWeightText(saved.weightText ?? '');
    setQrUrl(saved.qrUrl ?? '');
    setExportScale(saved.exportScale);
    setExportFormat(saved.exportFormat);
    setPendingCopy(null);
    if (saved.productPhotoSrc && !saved.productPhotoEnhanced) {
      await enhanceJarPhoto(saved.productPhotoSrc, false);
    }
  };

  const handleDraft = async (action: 'save' | 'load') => {
    setDraftBusy(true);
    setError(null);
    setNotice('');
    try {
      if (action === 'save') {
        await studioDraftRequest('readwrite', (store) => store.put(draft, 'current'));
        setNotice(s.draftSavedNotice);
        return;
      }
      const saved = await studioDraftRequest<typeof draft | undefined>('readonly', (store) => store.get('current'));
      if (!saved) {
        setNotice(s.noDraftNotice);
        return;
      }
      await applyDraftSnapshot(saved);
      setNotice(s.draftLoadedNotice);
    } catch {
      setError(s.draftError);
    } finally {
      setDraftBusy(false);
    }
  };

  const handleSaveTemplate = async () => {
    setDraftBusy(true);
    setError(null);
    setNotice('');
    try {
      const label = templateName.trim() || productName.trim() || brandName.trim() || new Date().toLocaleTimeString();
      const updated = await saveNamedStudioDraft(label, draft);
      setSavedTemplates(updated);
      setTemplateName('');
      setNotice(s.templateSavedNotice);
    } catch {
      setError(s.draftError);
    } finally {
      setDraftBusy(false);
    }
  };

  const handleLoadTemplate = async (id: string) => {
    setDraftBusy(true);
    setError(null);
    setNotice('');
    try {
      const saved = await loadNamedStudioDraft<typeof draft>(id);
      if (!saved) {
        setNotice(s.noDraftNotice);
        return;
      }
      await applyDraftSnapshot(saved);
      setNotice(s.draftLoadedNotice);
    } catch {
      setError(s.draftError);
    } finally {
      setDraftBusy(false);
    }
  };

  const handleDeleteTemplate = async (id: string) => {
    setDraftBusy(true);
    setError(null);
    try {
      const updated = await deleteNamedStudioDraft(id);
      setSavedTemplates(updated);
      setNotice(s.templateDeletedNotice);
    } catch {
      setError(s.draftError);
    } finally {
      setDraftBusy(false);
    }
  };

  const handleExportBackup = () => {
    try {
      const payload = JSON.stringify({ version: 1, exportedAt: Date.now(), data: draft }, null, 2);
      const blob = new Blob([payload], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const slug = (productName || brandName || 'studio-template').trim().replace(/[^\p{L}\p{N}\s-]/gu, '').replace(/\s+/g, '-').slice(0, 48) || 'studio-template';
      a.href = url;
      a.download = `${slug}.izden.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      setNotice(s.backupExportedNotice);
    } catch {
      setError(s.draftError);
    }
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.currentTarget.files?.[0];
    e.currentTarget.value = '';
    if (!file) return;
    setDraftBusy(true);
    setError(null);
    setNotice('');
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as { data?: typeof draft } | typeof draft;
      const snapshot = parsed && typeof parsed === 'object' && 'data' in parsed && parsed.data ? parsed.data : parsed;
      if (!snapshot || typeof snapshot !== 'object' || !('studioMode' in snapshot)) {
        setError(s.backupImportError);
        return;
      }
      await applyDraftSnapshot({ ...draft, ...snapshot });
      setNotice(s.backupImportedNotice);
    } catch {
      setError(s.backupImportError);
    } finally {
      setDraftBusy(false);
    }
  };

  const handleCloudDraft = async (action: 'save' | 'delete', id?: string) => {
    if (!isAdmin || !cloudConfigured) return;
    setDraftBusy(true);
    setError(null);
    setNotice('');
    try {
      const res = await fetch('/api/cloud-drafts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          action === 'delete'
            ? { action: 'delete', id }
            : { action: 'save', name: templateName.trim() || productName.trim() || brandName.trim() || 'Cloud Template', data: draft },
        ),
      });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload.error || s.draftError);
      if (Array.isArray(payload.drafts)) setCloudDrafts(payload.drafts);
      if (action === 'save') setTemplateName('');
      setNotice(action === 'delete' ? s.templateDeletedNotice : s.templateSavedNotice);
    } catch (err) {
      setError(err instanceof Error ? err.message : s.draftError);
    } finally {
      setDraftBusy(false);
    }
  };

  // Load saved brand profile on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(BRAND_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.brandName === 'string') setBrandName(parsed.brandName);
        if (typeof parsed.phone === 'string') setPhone(parsed.phone);
        if (typeof parsed.logoSrc === 'string') setLogoSrc(parsed.logoSrc);
      }
    } catch {}
  }, []);

  const saveBrandProfile = () => {
    try {
      localStorage.setItem(BRAND_STORAGE_KEY, JSON.stringify({ brandName, phone, logoSrc }));
      setBrandSavedNote(true);
      setTimeout(() => setBrandSavedNote(false), 2000);
    } catch {
      setError(s.brandSaveError);
    }
  };

  const clearBrandLogo = () => {
    setLogoSrc('');
    try {
      localStorage.setItem(
        BRAND_STORAGE_KEY,
        JSON.stringify({ brandName, phone, logoSrc: '' }),
      );
    } catch {}
  };

  const handleUploadImage = (
    e: React.ChangeEvent<HTMLInputElement>,
    onLoad: (dataUrl: string) => void,
  ) => {
    const file = e.currentTarget.files?.[0];
    e.currentTarget.value = '';
    if (!file) return;
    if (!IMAGE_ACCEPT.split(',').includes(file.type)) {
      setError(s.invalidImageType);
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setError(s.imageTooLarge3mb);
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => setError(s.imageReadError);
    reader.onload = async () => {
      if (typeof reader.result === 'string') {
        try {
          await loadImage(reader.result);
          onLoad(reader.result);
          setError(null);
        } catch {
          setError(s.imageOpenError);
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const enhanceJarPhoto = async (source: Blob | string, selectJar: boolean) => {
    enhancementRequest.current?.abort();
    const controller = new AbortController();
    enhancementRequest.current = controller;
    setEnhancingPhoto(true);
    setError(null);
    try {
      const file = typeof source === 'string'
        ? await (await fetch(source, { signal: controller.signal })).blob()
        : source;
      const [natural] = await enhanceStudioPhoto(file, controller.signal, 'natural');
      if (!controller.signal.aborted) {
        setProductPhotoSrc(natural.src);
        setProductPhotoEnhanced(true);
        if (selectJar) setContainerType('custom-photo');
        setNotice(s.jarEnhanceNotice);
      }
    } catch {
      if (!controller.signal.aborted) setError(s.jarEnhanceError);
    } finally {
      if (!controller.signal.aborted) setEnhancingPhoto(false);
    }
  };

  const handleEnhancePhoto = async (event: React.ChangeEvent<HTMLInputElement>, target: 'jar' | 'poster') => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;
    if (!IMAGE_ACCEPT.split(',').includes(file.type)) {
      setError(s.invalidPhoneImageType);
      return;
    }
    if (file.size > MAX_STUDIO_PHOTO_BYTES) {
      setError(s.imageTooLarge25mb);
      return;
    }
    if (target === 'jar') {
      await enhanceJarPhoto(file, studioMode === 'label');
      return;
    }

    enhancementRequest.current?.abort();
    const controller = new AbortController();
    enhancementRequest.current = controller;
    setEnhancingPhoto(true);
    setPhotoVariants([]);
    setEnhancementFileName(file.name);
    setError(null);
    try {
      const variants = await enhanceStudioPhoto(file, controller.signal);
      if (!controller.signal.aborted) setPhotoVariants(variants);
    } catch {
      if (!controller.signal.aborted) setError(s.photoEnhanceError);
    } finally {
      if (!controller.signal.aborted) setEnhancingPhoto(false);
    }
  };

  const setSourceDescription = (description: string) => {
    setRawDescription(description);
    setPendingCopy(null);
    if (studioMode === 'photo-poster') {
      const copy = extractStudioCopy(description, productName);
      setHighlightsText(extractPosterHighlights(description, copy.productName).join('\n'));
      setUsageNote(copy.usageNote);
    }
  };

  const selectEnhancedPhoto = (variant: PhotoVariant) => {
    setPosterPhotoSrc(variant.src);
    setError(null);
    const copy = extractStudioCopy(rawDescription, productName);
    if (!productName.trim()) setProductName(copy.productName);
    if (rawDescription.trim() && !highlightsText.trim()) {
      setHighlightsText(extractPosterHighlights(rawDescription, copy.productName).join('\n'));
    }
  };

  const applyCopy = (copy: StudioCopy) => {
    setProductName(copy.productName);
    setSubtitle(copy.subtitle);
    setHighlightsText(copy.highlights.join('\n'));
    setUsageNote(copy.usageNote);
    setBadgeText(copy.badgeText);
    setPendingCopy(null);
  };

  const handleExtractCopy = async (useAI: boolean) => {
    if (!rawDescription.trim() || extracting) return;
    setPendingCopy(null);
    setError(null);
    setNotice('');
    if (!useAI) {
      const copy = extractStudioCopy(rawDescription, studioMode === 'photo-poster' ? productName : '');
      setPendingCopy(studioMode === 'photo-poster' ? {
        ...copy,
        subtitle,
        badgeText,
        highlights: extractPosterHighlights(rawDescription, copy.productName),
      } : copy);
      return;
    }
    setExtracting(true);
    try {
      const res = await fetch('/api/image/extract-copy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(35_000),
        body: JSON.stringify({
          rawDescription,
          productName: studioMode === 'photo-poster' ? productName : undefined,
          openRouterApiKey,
          geminiApiKey,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || s.extractFailError);
      if (data.source === 'local') setNotice(s.extractLocalFallbackNotice);
      setPendingCopy(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : s.extractErrorGeneric);
    } finally {
      setExtracting(false);
    }
  };

  const handleGenerateAiBackground = async () => {
    if (generatingBg) return;
    setGeneratingBg(true);
    setError(null);
    try {
      const res = await fetch('/api/image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: 'Warm natural herbal apothecary studio table background with chamomile flowers, lavender, fresh green leaves and soft golden light. Leave clear space for a product. No text, letters or watermark.',
          aspectRatio: ratio === '9:16' ? '9:16' : ratio === '4:5' ? '3:4' : '1:1',
          style: 'realistic',
          imageSize: '1K',
          enhancePrompt: false,
          model: selectedModels.image,
          openRouterApiKey,
          geminiApiKey,
        }),
        signal: AbortSignal.timeout(65_000),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || s.aiBgError);
      await loadImage(data.imageUrl);
      setAiBgSrc(data.imageUrl);
      setPosterBgType('ai-bg');
    } catch (err) {
      setError(err instanceof Error ? err.message : s.aiBgGenericError);
    } finally {
      setGeneratingBg(false);
    }
  };

  const chatGptHelperPrompt = `Take this product jar/bottle photo (or create a luxury studio product photo for "${productName || 'this product'}"). Place it on a clean warm studio table surrounded by subtle natural botanical leaves and soft golden sunlight. Keep the front center of the container completely clean and blank (no text, no words, no letters, no watermark) so I can overlay my own Uyghur label.`;

  const copyChatGptHelperPrompt = async () => {
    try {
      await navigator.clipboard.writeText(chatGptHelperPrompt);
      setCopiedChatGptPrompt(true);
      setTimeout(() => setCopiedChatGptPrompt(false), 2500);
    } catch {}
  };

  const renderCanvas = useCallback(async (cancelled: () => boolean) => {
    const canvas = canvasRef.current;
    if (!canvas) return false;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    try {
      await document.fonts.ready;
      await document.fonts.load('700 48px "UKIJ Ekran"');
    } catch {}

    const w = studioMode === 'photo-poster' ? PHOTO_POSTER_SIZE.w : RATIO_DIMENSIONS[ratio].w;
    const h = studioMode === 'photo-poster' ? PHOTO_POSTER_SIZE.h : studioMode === 'flat-label' ? 680 : RATIO_DIMENSIONS[ratio].h;
    const palette = THEME_PALETTES[labelTheme];
    const [logoImg, productImg, aiBgImg] = await Promise.all([
      logoSrc ? loadImage(logoSrc).catch(() => null) : null,
      studioMode === 'photo-poster'
        ? (posterPhotoSrc ? loadImage(posterPhotoSrc) : null)
        : (productPhotoSrc ? loadImage(productPhotoSrc) : null),
      studioMode === 'poster' && posterBgType === 'ai-bg' && aiBgSrc ? loadImage(aiBgSrc) : null,
    ]);
    if (cancelled()) return false;
    canvas.width = w * exportScale;
    canvas.height = h * exportScale;
    ctx.scale(exportScale, exportScale);

    const drawStickerOnJar = (
      lx: number,
      ly: number,
      lw: number,
      lh: number,
      useFrostedSticker: boolean,
    ) => {
      ctx.save();
      if (useFrostedSticker) {
        // Curved/cylindrical label sticker on real photo
        const grad = ctx.createLinearGradient(lx - lw / 2, ly, lx + lw / 2, ly);
        grad.addColorStop(0, 'rgba(225, 219, 205, 0.96)');
        grad.addColorStop(0.2, 'rgba(252, 249, 241, 0.98)');
        grad.addColorStop(0.5, 'rgba(255, 254, 250, 0.99)');
        grad.addColorStop(0.8, 'rgba(250, 247, 238, 0.98)');
        grad.addColorStop(1, 'rgba(220, 213, 198, 0.96)');

        ctx.shadowColor = 'rgba(0,0,0,0.28)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 6;
        ctx.fillStyle = grad;
        drawRoundedRect(ctx, lx - lw / 2, ly - lh / 2, lw, lh, 18);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.shadowOffsetY = 0;
        ctx.shadowColor = 'transparent';

        ctx.strokeStyle = palette.gold;
        ctx.lineWidth = 3;
        drawRoundedRect(ctx, lx - lw / 2 + 7, ly - lh / 2 + 7, lw - 14, lh - 14, 13);
        ctx.stroke();

        // Top & bottom thin accent ribbon inside sticker
        ctx.fillStyle = palette.primary;
        drawRoundedRect(ctx, lx - lw / 2 + 16, ly - lh / 2 + 14, lw - 32, 8, 4);
        ctx.fill();
        drawRoundedRect(ctx, lx - lw / 2 + 16, ly + lh / 2 - 22, lw - 32, 8, 4);
        ctx.fill();
      }

      // Product Title (curved or straight)
      const hasLabelCopy = labelMode && Boolean(labelCopy.trim());
      const titleFontSize = Math.round(lw * (hasLabelCopy ? 0.085 : 0.11));
      const titleFont = `700 ${titleFontSize}px "UKIJ Ekran", "Noto Naskh Arabic", sans-serif`;
      const titleY = ly - lh * (hasLabelCopy ? 0.135 : 0.27);
      const stickerTitle = labelMode ? labelTitle : productName;

      if (curvedTitle && studioMode !== 'flat-label') {
        drawCurvedUyghurText(
          ctx,
          stickerTitle,
          lx,
          titleY,
          titleFont,
          palette.primary,
          lw * 0.84,
          -Math.round(lh * (hasLabelCopy ? 0.026 : 0.06)),
          'rgba(197, 155, 67, 0.45)',
        );
      } else {
        ctx.save();
        ctx.font = titleFont;
        ctx.direction = 'rtl';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = palette.primary;
        ctx.fillText(stickerTitle, lx, titleY, lw * 0.84);
        ctx.restore();
      }

      // Circular Brand Logo
      const logoR = hasLabelCopy ? Math.min(lw * 0.068, lh * 0.088) : Math.min(lw * 0.135, lh * 0.205);
      const logoY = ly + lh * (hasLabelCopy ? -0.328 : 0.01);
      if (logoImg) {
        drawCircularLogo(ctx, logoImg, lx, logoY, logoR, palette.gold);
      }

      if (hasLabelCopy) {
        const copyWidth = lw * 0.86;
        const copyRight = lx + copyWidth / 2;
        const lineHeight = lh * 0.115;
        ctx.save();
        ctx.direction = 'rtl';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        const copyFontSize = Math.min(lw * 0.065, lineHeight * 0.82);
        const copyFont = (size: number) => `700 ${size}px "UKIJ Ekran", "Noto Naskh Arabic", sans-serif`;
        ctx.font = copyFont(copyFontSize);
        ctx.fillStyle = '#102018';
        const rows = fitLabelDescription(ctx, labelCopy);
        const widest = Math.max(1, ...rows.map((row) => ctx.measureText(row).width));
        ctx.font = copyFont(copyFontSize * Math.min(1, copyWidth / widest));
        const firstY = ly + lh * 0.133 - ((rows.length - 1) * lineHeight) / 2;
        rows.forEach((row, index) => ctx.fillText(row, copyRight, firstY + index * lineHeight, copyWidth));
        ctx.strokeStyle = palette.gold;
        ctx.lineWidth = Math.max(1, lw * 0.003);
        ctx.beginPath();
        ctx.moveTo(lx - copyWidth / 2, ly + lh * 0.317);
        ctx.lineTo(copyRight, ly + lh * 0.317);
        ctx.stroke();
        ctx.restore();
      }

      // Brand Name Line
      ctx.save();
      ctx.font = `700 ${Math.round(lw * 0.052)}px "UKIJ Ekran", "Noto Naskh Arabic", sans-serif`;
      ctx.direction = 'rtl';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = palette.textDark;
      ctx.fillText(brandName, lx, ly + lh * (hasLabelCopy ? 0.391 : 0.29), lw * 0.84);

      // Subtitle
      if (!labelMode && subtitle.trim()) {
        ctx.font = `400 ${Math.round(lw * 0.036)}px "UKIJ Ekran", "Noto Naskh Arabic", sans-serif`;
        ctx.fillStyle = palette.secondary;
        ctx.fillText(subtitle, lx, ly + lh * 0.40, lw * 0.82);
      }
      ctx.restore();

      // Cylindrical edge lighting overlay when on jar
      if (studioMode !== 'flat-label') {
        const cylShade = ctx.createLinearGradient(lx - lw / 2, ly, lx + lw / 2, ly);
        cylShade.addColorStop(0, 'rgba(0,0,0,0.08)');
        cylShade.addColorStop(0.22, 'rgba(255,255,255,0.06)');
        cylShade.addColorStop(0.5, 'rgba(255,255,255,0)');
        cylShade.addColorStop(0.82, 'rgba(0,0,0,0.04)');
        cylShade.addColorStop(1, 'rgba(0,0,0,0.1)');
        ctx.fillStyle = cylShade;
        drawRoundedRect(ctx, lx - lw / 2, ly - lh / 2, lw, lh, 18);
        ctx.fill();
      }

      ctx.restore();
    };

    if (studioMode === 'photo-poster') {
      drawPhotoPoster(ctx, productImg, logoImg, palette, {
        brand: brandName,
        title: productName,
        subtitle,
        highlights: highlightsText.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).slice(0, 4),
        note: usageNote,
        phone: showPhone ? phone : '',
        ornaments: showOrnaments,
        price: priceText,
        weight: weightText,
        qrUrl,
      });
    } else if (studioMode === 'flat-label') {
      ctx.fillStyle = palette.cardBg;
      ctx.fillRect(0, 0, w, h);
      drawStickerOnJar(w / 2, h * 0.48, w * 0.9, h * 0.86, false);
      if (showOrnaments) drawOrnateFrame(ctx, w, h, palette.gold, palette.primary, 22);
      if (badgeText.trim()) {
        drawScallopedBadge(ctx, w - 132, 116, 56, badgeText, palette.primary, palette.goldLight, palette.textLight);
      }
      if (showPhone && phone.trim()) {
        ctx.font = '700 28px system-ui, sans-serif';
        ctx.fillStyle = palette.primary;
        ctx.textAlign = 'center';
        ctx.direction = 'ltr';
        ctx.fillText(phone, w / 2, h - 44, w * 0.6);
      }
    } else if (studioMode === 'label') {
      // Clean luxury studio backdrop
      const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.05, w * 0.5, h * 0.5, w * 0.78);
      bgGrad.addColorStop(0, '#FFFFFF');
      bgGrad.addColorStop(1, '#F5F2EA');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      if (containerType === 'custom-photo' && productImg) {
        // Draw uploaded jar photo fitted nicely inside studio frame
        const imgAspect = productImg.width / productImg.height;
        const dw = closeUpJar
          ? Math.max(w, h * imgAspect) * 1.13
          : Math.min(w * 0.86, h * 0.86 * imgAspect);
        const dh = dw / imgAspect;
        const dx = (w - dw) / 2;
        const dy = (h - dh) / 2 - (closeUpJar && showPhone && phone.trim() ? h * 0.035 : 0);

        if (closeUpJar) {
          ctx.drawImage(productImg, dx, dy, dw, dh);
        } else {
          ctx.save();
          ctx.shadowColor = 'rgba(0,0,0,0.18)';
          ctx.shadowBlur = 28;
          ctx.shadowOffsetY = 10;
          drawRoundedRect(ctx, dx, dy, dw, dh, 28);
          ctx.fillStyle = '#FFFFFF';
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.clip();
          ctx.drawImage(productImg, dx, dy, dw, dh);
          ctx.restore();
        }

        // Composite curved sticker onto user's uploaded jar
        const scale = labelScalePercent / 100;
        const labelW = Math.min(dw * 0.88, dw * scale);
        const labelH = Math.min(dh * 0.44, labelW * (labelCopy.trim() ? 0.78 : 0.64));
        const labelY = Math.min(dy + dh - labelH / 2, Math.max(dy + labelH / 2, dy + (dh * labelYPercent) / 100));
        drawStickerOnJar(w / 2, labelY, labelW, labelH, true);
      } else {
        const jarStyle: ProceduralPkg =
          containerType === 'amber-jar' || containerType === 'dropper-bottle' || containerType === 'tea-box'
            ? containerType
            : 'white-jar';
        const jarW = w * 0.68;
        const jarH = jarW * 0.78;
        const jarCy = h * 0.52;
        const placement = drawProceduralJar(ctx, jarStyle, w / 2, jarCy, jarW, jarH, palette);
        drawStickerOnJar(w / 2, placement.labelCy, placement.labelW, placement.labelH, placement.darkSurface);
      }

      const labelMetaParts = [priceText.trim(), weightText.trim()].filter(Boolean);
      if (labelMetaParts.length > 0) {
        const pillText = labelMetaParts.join(' · ');
        ctx.save();
        ctx.font = '700 24px "UKIJ Ekran", "Inter", sans-serif';
        const pw = Math.min(w * 0.42, Math.max(150, ctx.measureText(pillText).width + 44));
        const px = w - pw - 54;
        const py = h - 102;
        ctx.fillStyle = palette.goldLight;
        drawRoundedRect(ctx, px, py, pw, 48, 24);
        ctx.fill();
        ctx.strokeStyle = palette.gold;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = palette.textDark;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.direction = 'rtl';
        ctx.fillText(pillText, px + pw / 2, py + 25, pw - 20);
        ctx.restore();
      }
      if (qrUrl.trim()) {
        drawQrOnCanvas(ctx, qrUrl.trim(), 54, h - 156, 108, palette.primary, '#FFFFFF');
      }

      if (showOrnaments) {
        drawOrnateFrame(ctx, w, h, palette.gold, palette.primary, 28);
      }

      if (badgeText.trim()) {
        drawScallopedBadge(
          ctx,
          w * 0.16,
          h * 0.16,
          Math.round(w * 0.082),
          badgeText,
          palette.primary,
          palette.goldLight,
          palette.textLight,
        );
      }

      if (showPhone && phone.trim()) {
        const pillW = Math.min(w * 0.52, 460);
        const pillH = 54;
        const px = w / 2 - pillW / 2;
        const py = h - 98;
        ctx.save();
        ctx.fillStyle = palette.primary;
        drawRoundedRect(ctx, px, py, pillW, pillH, 27);
        ctx.fill();
        ctx.strokeStyle = palette.gold;
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.direction = 'ltr';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '700 28px "Inter", "UKIJ Ekran", system-ui, sans-serif';
        ctx.fillStyle = palette.goldLight;
        ctx.fillText(phone, w / 2, py + pillH / 2 + 1);
        ctx.restore();
      }
    } else {
      // POSTER MODE (like Image 1 + luxury botanical frame)
      if (posterBgType === 'ai-bg' && aiBgImg) {
        const scale = Math.max(w / aiBgImg.width, h / aiBgImg.height);
        const dw = aiBgImg.width * scale;
        const dh = aiBgImg.height * scale;
        ctx.drawImage(aiBgImg, (w - dw) / 2, (h - dh) / 2, dw, dh);
      } else if (posterBgType === 'custom-photo' && productImg) {
        const scale = Math.max(w / productImg.width, h / productImg.height);
        const dw = productImg.width * scale;
        const dh = productImg.height * scale;
        ctx.drawImage(productImg, (w - dw) / 2, (h - dh) / 2, dw, dh);
      } else {
        drawBotanicalBackdrop(ctx, w, h, palette);
      }

      // Top light gradient for crisp header legibility
      const topGrad = ctx.createLinearGradient(0, 0, 0, h * 0.3);
      topGrad.addColorStop(0, 'rgba(250, 246, 236, 0.92)');
      topGrad.addColorStop(0.65, 'rgba(250, 246, 236, 0.65)');
      topGrad.addColorStop(1, 'rgba(250, 246, 236, 0)');
      ctx.fillStyle = topGrad;
      ctx.fillRect(0, 0, w, h * 0.3);

      // Center Product Jar if not full-bleed photo
      if (posterBgType !== 'custom-photo') {
        if (productImg) {
          const maxImgW = w * 0.72;
          const maxImgH = h * 0.41;
          const aspect = productImg.width / productImg.height;
          let dw = maxImgW;
          let dh = dw / aspect;
          if (dh > maxImgH) {
            dh = maxImgH;
            dw = dh * aspect;
          }
          const dx = (w - dw) / 2;
          const dy = h * 0.235 + (maxImgH - dh) / 2;

          ctx.save();
          ctx.shadowColor = 'rgba(0,0,0,0.3)';
          ctx.shadowBlur = 32;
          ctx.shadowOffsetY = 12;
          drawRoundedRect(ctx, dx, dy, dw, dh, 26);
          ctx.fillStyle = '#FFFFFF';
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.clip();
          ctx.drawImage(productImg, dx, dy, dw, dh);
          ctx.restore();

          ctx.save();
          ctx.strokeStyle = palette.gold;
          ctx.lineWidth = 2.5;
          drawRoundedRect(ctx, dx, dy, dw, dh, 26);
          ctx.stroke();
          ctx.restore();

          // Label sticker on center jar (when enabled)
          if (stampOnPhoto) {
            const scale = labelScalePercent / 100;
            const lw = Math.min(dw * 0.88, dw * scale);
            const lh = Math.min(dh * 0.45, lw * 0.64);
            const ly = Math.min(dy + dh - lh / 2, Math.max(dy + lh / 2, dy + (dh * labelYPercent) / 100));
            drawStickerOnJar(w / 2, ly, lw, lh, true);
          }
        } else {
          const jarStyle: ProceduralPkg =
            containerType === 'amber-jar' || containerType === 'dropper-bottle' || containerType === 'tea-box'
              ? containerType
              : 'white-jar';
          const jarW = w * 0.54;
          const jarH = jarW * 0.78;
          const jarCy = h * 0.41;
          const placement = drawProceduralJar(ctx, jarStyle, w / 2, jarCy, jarW, jarH, palette);
          drawStickerOnJar(w / 2, placement.labelCy, placement.labelW, placement.labelH, placement.darkSurface);
        }
      }

      // Header: Brand circular logo + Product Title + Contact Pill
      const topPad = 48;
      if (logoImg) {
        drawCircularLogo(ctx, logoImg, w - 108, 108, 56, palette.gold);
      }
      if (badgeText.trim()) {
        drawScallopedBadge(ctx, 112, 104, 58, badgeText, palette.primary, palette.goldLight, palette.textLight);
      }

      ctx.save();
      ctx.font = `700 ${Math.round(w * 0.082)}px "UKIJ Ekran", "Noto Naskh Arabic", sans-serif`;
      ctx.direction = 'rtl';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(255,255,255,0.9)';
      ctx.shadowBlur = 14;
      ctx.fillStyle = palette.primary;
      ctx.fillText(productName, w / 2, topPad + 54, w * 0.62);

      ctx.shadowBlur = 0;
      ctx.font = `700 ${Math.round(w * 0.028)}px "UKIJ Ekran", "Noto Naskh Arabic", sans-serif`;
      ctx.fillStyle = palette.secondary;
      ctx.fillText(brandName, w / 2, topPad + 114, w * 0.72);
      ctx.restore();

      if (showPhone && phone.trim()) {
        const pillW = 430;
        const pillH = 58;
        const px = w / 2 - pillW / 2;
        const py = topPad + 148;
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.22)';
        ctx.shadowBlur = 14;
        ctx.fillStyle = 'rgba(20, 44, 32, 0.92)';
        drawRoundedRect(ctx, px, py, pillW, pillH, 29);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = palette.gold;
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.direction = 'ltr';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '700 30px "Inter", "UKIJ Ekran", system-ui, sans-serif';
        ctx.fillStyle = palette.goldLight;
        ctx.fillText(phone, w / 2, py + pillH / 2 + 1);
        ctx.restore();
      }

      // Bottom Frosted Description Card (Crisp RTL Uyghur Copy)
      const cleanLine = (s: string) => s.replace(/[\p{Extended_Pictographic}\uFE0F]/gu, '').replace(/\s{2,}/g, ' ').trim();
      const bullets = highlightsText
        .split(/\r?\n/)
        .map((line) => cleanLine(line.replace(/^[-•*·\s]+/, '')))
        .filter(Boolean)
        .slice(0, 4);

      const cardMargin = 42;
      const cardW = w - cardMargin * 2;
      const cardH = Math.round(h * 0.34);
      const cardY = h - cardH - 36;

      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.32)';
      ctx.shadowBlur = 24;
      const cardGrad = ctx.createLinearGradient(0, cardY, 0, cardY + cardH);
      cardGrad.addColorStop(0, 'rgba(13, 38, 26, 0.88)');
      cardGrad.addColorStop(1, 'rgba(9, 25, 18, 0.95)');
      ctx.fillStyle = cardGrad;
      drawRoundedRect(ctx, cardMargin, cardY, cardW, cardH, 26);
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.strokeStyle = palette.gold;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Render crisp RTL text inside card
      const textRightX = w - cardMargin - 36;
      const textMaxW = cardW - 72;
      let cursorY = cardY + 40;

      ctx.direction = 'rtl';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'top';

      if (subtitle.trim()) {
        ctx.font = `700 ${Math.round(w * 0.032)}px "UKIJ Ekran", "Noto Naskh Arabic", sans-serif`;
        ctx.fillStyle = palette.goldLight;
        ctx.fillText(subtitle, textRightX, cursorY, textMaxW);
        cursorY += Math.round(w * 0.048);
      }

      const note = cleanLine(usageNote);
      const contentHeight = cardY + cardH - 18 - cursorY;
      const font = (size: number) => `400 ${size}px "UKIJ Ekran", "Noto Naskh Arabic", sans-serif`;
      let bodyFontSize = Math.round(w * 0.025);
      let lines: string[] = [];
      let noteLines: string[] = [];
      let lineStep = 0;
      let noteStep = 0;
      for (; bodyFontSize >= 16; bodyFontSize--) {
        ctx.font = font(bodyFontSize);
        lines = bullets.flatMap((bullet) => wrapTextLines(ctx, `• ${bullet}`, textMaxW));
        lineStep = Math.ceil(bodyFontSize * 1.48);
        const noteSize = Math.round(bodyFontSize * 0.9);
        ctx.font = font(noteSize);
        noteLines = wrapTextLines(ctx, note, textMaxW);
        noteStep = Math.ceil(noteSize * 1.48);
        if (lines.length * lineStep + noteLines.length * noteStep + (note ? 20 : 0) <= contentHeight) break;
      }

      ctx.font = font(Math.max(16, bodyFontSize));
      ctx.fillStyle = '#FFFFFF';
      for (const line of lines) {
        ctx.fillText(line, textRightX, cursorY, textMaxW);
        cursorY += lineStep;
      }

      if (noteLines.length > 0) {
        cursorY += 8;
        ctx.strokeStyle = 'rgba(240, 215, 140, 0.25)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cardMargin + 36, cursorY);
        ctx.lineTo(w - cardMargin - 36, cursorY);
        ctx.stroke();
        cursorY += 12;

        ctx.font = font(Math.round(Math.max(16, bodyFontSize) * 0.9));
        ctx.fillStyle = '#E2F1E8';
        for (const line of noteLines) {
          ctx.fillText(line, textRightX, cursorY, textMaxW);
          cursorY += noteStep;
        }
      }
      ctx.restore();

      const metaParts = [priceText.trim(), weightText.trim()].filter(Boolean);
      if (metaParts.length > 0) {
        const pillText = metaParts.join(' · ');
        ctx.save();
        ctx.font = '700 26px "UKIJ Ekran", "Inter", sans-serif';
        const pillW = Math.min(w * 0.46, Math.max(160, ctx.measureText(pillText).width + 48));
        const px = w - pillW - 46;
        const py = cardY - 62;
        ctx.fillStyle = palette.goldLight;
        drawRoundedRect(ctx, px, py, pillW, 48, 24);
        ctx.fill();
        ctx.strokeStyle = palette.gold;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = palette.textDark;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.direction = 'rtl';
        ctx.fillText(pillText, px + pillW / 2, py + 25, pillW - 24);
        ctx.restore();
      }
      if (qrUrl.trim()) {
        const qSize = 112;
        const qx = cardMargin + 26;
        const qy = cardY + cardH - qSize - 24;
        ctx.save();
        drawRoundedRect(ctx, qx - 6, qy - 6, qSize + 12, qSize + 12, 12);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.strokeStyle = palette.gold;
        ctx.lineWidth = 2;
        ctx.stroke();
        drawQrOnCanvas(ctx, qrUrl.trim(), qx, qy, qSize, palette.primary, '#FFFFFF');
        ctx.restore();
      }

      if (showOrnaments) {
        drawOrnateFrame(ctx, w, h, palette.gold, palette.primary, 18);
      }
    }
    return true;
  }, [
    aiBgSrc,
    badgeText,
    brandName,
    closeUpJar,
    containerType,
    curvedTitle,
    exportScale,
    highlightsText,
    labelScalePercent,
    labelTheme,
    labelYPercent,
    labelCopy,
    labelMode,
    labelTitle,
    logoSrc,
    phone,
    posterBgType,
    posterPhotoSrc,
    priceText,
    productName,
    productPhotoSrc,
    qrUrl,
    ratio,
    showOrnaments,
    showPhone,
    stampOnPhoto,
    studioMode,
    subtitle,
    usageNote,
    weightText,
  ]);

  useEffect(() => {
    let cancelled = false;
    void renderCanvas(() => cancelled).then((didRender) => {
      if (didRender && !cancelled) setRendered({ draw: renderCanvas, tick: renderTick });
    }).catch(() => {
      if (!cancelled) setError(s.renderError);
    });
    return () => { cancelled = true; };
  }, [renderCanvas, renderTick, s.renderError]);

  const previewReady = rendered?.draw === renderCanvas && rendered.tick === renderTick;
  const handleDownload = async () => {
    const canvas = canvasRef.current;
    if (!canvas || !previewReady || exporting || enhancingPhoto) return;
    const { width, height } = canvas;
    setExporting(true);
    setError(null);
    try {
      const blob = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob((image) => image ? resolve(image) : reject(new Error('Export failed')), `image/${exportFormat}`, 0.94),
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const name = productName.trim().replace(/[^\p{L}\p{N}\s-]/gu, '').replace(/\s+/g, '-').slice(0, 60) || 'product-studio';
      a.href = url;
      a.download = `${name}-${studioMode}-${width}x${height}.${exportFormat === 'jpeg' ? 'jpg' : 'png'}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch {
      setError(s.exportError);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left / Right Controls */}
      <div className="lg:col-span-5 space-y-5 studio-card p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Stamp className="w-5 h-5 text-emerald-600" />
              <span>{s.title}</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {s.subtitle}
            </p>
          </div>
        </div>
        <div className="space-y-2.5">
          <div className="flex flex-wrap gap-2 text-xs">
            <button type="button" disabled={draftBusy || extracting || generatingBg || enhancingPhoto} onClick={() => void handleDraft('save')} className="rounded-xl bg-emerald-600 px-3 py-2 font-bold text-white disabled:opacity-50">{s.saveDraft}</button>
            <button type="button" disabled={draftBusy || extracting || generatingBg || enhancingPhoto} onClick={() => void handleDraft('load')} className="rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 disabled:opacity-50">{s.loadDraft}</button>
            <button type="button" disabled={draftBusy || enhancingPhoto} onClick={handleExportBackup} className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-2.5 py-2 dark:border-slate-700 disabled:opacity-50">
              <FileDown className="w-3.5 h-3.5" />
              <span>{s.exportBackupBtn}</span>
            </button>
            <input ref={importBackupInputRef} type="file" accept="application/json,.json" onChange={(e) => void handleImportBackup(e)} className="hidden" />
            <button type="button" disabled={draftBusy || enhancingPhoto} onClick={() => importBackupInputRef.current?.click()} className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-2.5 py-2 dark:border-slate-700 disabled:opacity-50">
              <FileUp className="w-3.5 h-3.5" />
              <span>{s.importBackupBtn}</span>
            </button>
          </div>

          <div className="p-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                maxLength={60}
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                placeholder={s.templatePlaceholder}
                className="flex-1 min-w-0 px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <button
                type="button"
                disabled={draftBusy || extracting || generatingBg || enhancingPhoto}
                onClick={() => void handleSaveTemplate()}
                className="px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap disabled:opacity-50"
              >
                <BookmarkPlus className="w-3.5 h-3.5" />
                <span>{s.saveTemplateBtn}</span>
              </button>
              {isAdmin && cloudConfigured && (
                <button
                  type="button"
                  disabled={draftBusy || extracting || generatingBg || enhancingPhoto}
                  onClick={() => void handleCloudDraft('save')}
                  className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap disabled:opacity-50"
                >
                  <Cloud className="w-3.5 h-3.5" />
                  <span>{s.cloudSaveBtn}</span>
                </button>
              )}
            </div>
            {savedTemplates.length > 0 && (
              <div className="space-y-1.5 pt-1">
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {s.savedTemplatesLabel} ({savedTemplates.length})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {savedTemplates.map((tpl) => (
                    <div
                      key={tpl.id}
                      className="inline-flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs overflow-hidden"
                    >
                      <button
                        type="button"
                        disabled={draftBusy}
                        onClick={() => void handleLoadTemplate(tpl.id)}
                        className="px-2.5 py-1 font-semibold text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition truncate max-w-[150px]"
                      >
                        {tpl.name}
                      </button>
                      <button
                        type="button"
                        disabled={draftBusy}
                        onClick={() => void handleDeleteTemplate(tpl.id)}
                        title={s.deleteTemplateTitle}
                        aria-label={`${s.deleteTemplateTitle}: ${tpl.name}`}
                        className="px-1.5 py-1 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 transition"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {isAdmin && cloudConfigured && cloudDrafts.length > 0 && (
              <div className="space-y-1.5 pt-1 border-t border-slate-200/70 dark:border-slate-800/70">
                <p className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 flex items-center gap-1">
                  <Cloud className="w-3 h-3" />
                  <span>{s.cloudDraftsLabel} ({cloudDrafts.length})</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {cloudDrafts.map((cd) => (
                    <div
                      key={cd.id}
                      className="inline-flex items-center rounded-xl border border-blue-200 dark:border-blue-800 bg-white dark:bg-slate-900 text-xs overflow-hidden"
                    >
                      <button
                        type="button"
                        disabled={draftBusy}
                        onClick={() => void applyDraftSnapshot({ ...draft, ...cd.data }).then(() => setNotice(s.draftLoadedNotice))}
                        className="px-2.5 py-1 font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition truncate max-w-[150px]"
                      >
                        {cd.name}
                      </button>
                      <button
                        type="button"
                        disabled={draftBusy}
                        onClick={() => void handleCloudDraft('delete', cd.id)}
                        title={s.deleteTemplateTitle}
                        aria-label={`${s.deleteTemplateTitle}: ${cd.name}`}
                        className="px-1.5 py-1 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 transition"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
        {notice && <p role="status" className="text-xs text-emerald-700 dark:text-emerald-300">{notice}</p>}

        {/* Studio Mode Switcher */}
        <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
          <button type="button" aria-pressed={studioMode === 'photo-poster'} onClick={() => {
            setStudioMode('photo-poster');
            if (highlightsText.trim() || !rawDescription.trim()) return;
            setHighlightsText(extractPosterHighlights(rawDescription, productName || extractStudioCopy(rawDescription).productName).join('\n'));
          }} className={`flex items-center justify-center gap-2 rounded-xl px-2 py-2.5 text-xs font-bold ${studioMode === 'photo-poster' ? 'bg-emerald-600 text-white shadow-sm' : 'text-emerald-700 dark:text-emerald-300'}`}>
            <Sparkles className="h-4 w-4 shrink-0" />
            {s.modePhotoPoster}
          </button>
          <button
            type="button"
            onClick={() => setStudioMode('label')}
            aria-pressed={studioMode === 'label'}
            className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
              studioMode === 'label'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-900'
            }`}
          >
            <Stamp className="w-3.5 h-3.5" />
            <span>{s.modeLabel}</span>
          </button>
          <button
            type="button"
            onClick={() => setStudioMode('poster')}
            aria-pressed={studioMode === 'poster'}
            className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
              studioMode === 'poster'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-900'
            }`}
          >
            <LayoutTemplate className="w-3.5 h-3.5" />
            <span>{s.modePoster}</span>
          </button>
          <button type="button" aria-pressed={studioMode === 'flat-label'} onClick={() => setStudioMode('flat-label')}
            className={`rounded-xl px-2 py-2.5 text-xs font-bold ${studioMode === 'flat-label' ? 'bg-emerald-600 text-white' : 'text-slate-600 dark:text-slate-300'}`}>
            {s.modeFlatLabel}
          </button>
        </div>

        {studioMode === 'photo-poster' && (
          <section aria-label={s.photoEnhanceSectionLabel} className="space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 dark:border-emerald-900 dark:bg-emerald-950/25">
            <input ref={enhancementInputRef} type="file" accept={IMAGE_ACCEPT} onChange={(e) => void handleEnhancePhoto(e, 'poster')} className="hidden" />
            <button type="button" onClick={() => enhancementInputRef.current?.click()}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-emerald-500 px-3 py-3 text-xs font-bold text-emerald-800 dark:text-emerald-200">
              <Upload className="h-4 w-4 shrink-0" />
              {photoVariants.length || posterPhotoSrc ? s.uploadAnotherPhonePhoto : s.uploadPhonePhoto}
            </button>
            {enhancementFileName && <p dir="auto" className="truncate text-xs text-slate-600 dark:text-slate-300">{enhancementFileName}</p>}
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {s.photoLimitsHint}
            </p>
            {enhancingPhoto && <p role="status" className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">{s.enhancingVariantsStatus}</p>}
            {photoVariants.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{s.chooseEnhancedPhotoLabel}</p>
                <div className="grid grid-cols-3 gap-2">
                  {photoVariants.map((variant) => {
                    const selected = variant.src === posterPhotoSrc;
                    return (
                      <button type="button" key={variant.id} aria-pressed={selected} onClick={() => selectEnhancedPhoto(variant)}
                        className={`min-w-0 overflow-hidden rounded-xl border bg-white text-xs font-semibold dark:bg-slate-900 ${selected ? 'border-emerald-600 ring-2 ring-emerald-500' : 'border-slate-200 hover:border-emerald-400 dark:border-slate-700'}`}>
                        <span className="relative block aspect-square bg-slate-100 dark:bg-slate-950">
                          <Image src={variant.src} alt="" fill sizes="(max-width: 640px) 28vw, 132px" className="object-contain" unoptimized />
                          {selected && <Check aria-hidden="true" className="absolute end-1 top-1 h-5 w-5 rounded-full bg-emerald-700 p-0.5 text-white" />}
                        </span>
                        <span className="block px-1 py-2">{variant.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            {posterPhotoSrc && <p role="status" className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">{s.enhancedPhotoPlacedStatus}</p>}
          </section>
        )}

        {/* Brand Identity Card (Permanent Logo + Brand Name + Phone) */}
        <div className="p-4 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-900/60 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-emerald-900 dark:text-emerald-300">
              {s.brandProfileTitle}
            </span>
            <div className="flex items-center gap-1.5">
              {logoSrc && (
                <button
                  type="button"
                  onClick={clearBrandLogo}
                  className="text-[11px] px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 flex items-center gap-1"
                  title={s.clearLogoTitle}
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{s.clearLogoText}</span>
                </button>
              )}
              <button
                type="button"
                onClick={saveBrandProfile}
                className="text-[11px] px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center gap-1"
              >
                <BookmarkCheck className="w-3 h-3" />
                <span>{brandSavedNote ? s.savedCheck : s.savePermanent}</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative w-14 h-14 rounded-full overflow-hidden border-2 border-amber-500/80 bg-white dark:bg-slate-900 flex items-center justify-center flex-shrink-0">
              {logoSrc ? (
                <Image unoptimized src={logoSrc} alt={s.brandProfileTitle} width={56} height={56} className="w-full h-full object-cover" />
              ) : (
                <ImageIcon className="w-6 h-6 text-slate-400" />
              )}
            </div>
            <div className="flex-1 space-y-2">
              <input
                type="text"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                placeholder={s.brandNamePlaceholder}
                className="w-full px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <div className="flex items-center gap-2">
                <input
                  ref={logoInputRef}
                  type="file"
                  accept={IMAGE_ACCEPT}
                  onChange={(e) => handleUploadImage(e, setLogoSrc)}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  className="text-[11px] px-2.5 py-1 rounded-lg border border-dashed border-emerald-400 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100/50 transition"
                >
                  {logoSrc ? s.changeLogo : s.uploadLogo}
                </button>
                <label className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showPhone}
                    onChange={(e) => setShowPhone(e.target.checked)}
                    className="accent-emerald-600"
                  />
                  <span>{s.showContactLabel}</span>
                </label>
              </div>
            </div>
          </div>

          {showPhone && (
            <div className="flex items-center gap-2">
              <AtSign className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
              <input
                type="text"
                dir="ltr"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                aria-label={s.contactAriaLabel}
                placeholder={s.contactPlaceholder}
                className="w-full px-3 py-1.5 text-xs font-mono rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          )}
        </div>

        {/* AI Smart Copy Extractor */}
        <div className="space-y-3 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="studio-source" className="text-xs font-bold text-slate-800 dark:text-slate-200">
              {s.productDescLabel}
            </label>
            <button
              type="button"
              disabled={extracting}
              onClick={() => setSourceDescription(SAMPLE_RAW_COPY)}
              className="text-[11px] text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              {s.sampleCopyBtn}
            </button>
          </div>
          <textarea
            id="studio-source"
            rows={4}
            maxLength={4000}
            disabled={extracting}
            value={rawDescription}
            onChange={(e) => setSourceDescription(e.target.value)}
            placeholder={s.rawDescPlaceholder}
            className="w-full p-3 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500 leading-relaxed resize-none"
          />
          <div className="flex flex-wrap gap-2">
          <button type="button" disabled={extracting || !rawDescription.trim()} onClick={() => void handleExtractCopy(false)}
            className="flex-1 rounded-xl bg-emerald-700 px-3 py-2.5 text-xs font-bold text-white disabled:opacity-50">
            {s.extractLocalBtn}
          </button>
          <button
            type="button"
            onClick={() => void handleExtractCopy(true)}
            disabled={extracting || !rawDescription.trim()}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-emerald-600 px-3 py-2.5 text-xs font-bold text-emerald-700 dark:text-emerald-300 disabled:opacity-50"
          >
            {extracting ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>{s.extractAiBusy}</span>
              </>
            ) : (
              <>
                <Wand2 className="w-3.5 h-3.5" />
                <span>{s.extractAiBtn}</span>
              </>
            )}
          </button>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">{s.extractAiPrivacyHint}</p>
          {pendingCopy && (
            <div className="space-y-2 rounded-xl border border-emerald-600/40 p-3 text-xs">
              <p className="font-bold">{pendingCopy.productName}</p>
              {pendingCopy.subtitle && <p>{pendingCopy.subtitle}</p>}
              {pendingCopy.highlights.length > 0 && <ul className="list-inside list-disc">{pendingCopy.highlights.map((item, i) => <li key={i}>{item}</li>)}</ul>}
              {pendingCopy.usageNote && <p>{pendingCopy.usageNote}</p>}
              <div className="flex flex-wrap gap-3">
                <button type="button" className="font-bold text-emerald-700 dark:text-emerald-300" onClick={() => applyCopy(pendingCopy)}>{s.applyCopyBtn}</button>
                <button type="button" onClick={() => setPendingCopy(null)}>{s.cancelBtn}</button>
              </div>
            </div>
          )}
        </div>

        {/* Fine-tune Extracted Copy */}
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div className="sm:col-span-2">
              <label htmlFor="studio-product-name" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                {s.productNameLabel}
              </label>
              <input
                id="studio-product-name"
                type="text"
                maxLength={60}
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                className="w-full px-3 py-2 text-xs font-bold rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                {s.badgeLabel}
              </label>
              <input
                type="text"
                value={badgeText}
                maxLength={24}
                onChange={(e) => setBadgeText(e.target.value)}
                placeholder={s.badgePlaceholder}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {labelMode ? (
            <div>
              <label htmlFor="studio-label-description" className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                {s.labelLeftDescLabel}
              </label>
              <textarea id="studio-label-description" rows={3} maxLength={160} value={labelCopy}
                onChange={(e) => setLabelDescription(e.target.value)}
                className="w-full resize-y rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none focus:ring-2 focus:ring-emerald-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
          ) : (
            <div>
              <label htmlFor="studio-subtitle" className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                {s.shortSubtitleLabel}
              </label>
              <input id="studio-subtitle" type="text" value={subtitle} maxLength={90}
                onChange={(e) => setSubtitle(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none focus:ring-2 focus:ring-emerald-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
          )}

          {(studioMode === 'poster' || studioMode === 'photo-poster') && (
            <>
              <div>
                <label htmlFor="studio-highlights" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {s.highlightsLabel}
                </label>
                <textarea
                  id="studio-highlights"
                  rows={3}
                  value={highlightsText}
                  maxLength={studioMode === 'photo-poster' ? 480 : 380}
                  onChange={(e) => setHighlightsText(e.target.value)}
                  className="w-full p-2.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {s.usageNoteLabel}
                </label>
                <textarea
                  rows={2}
                  value={usageNote}
                  maxLength={220}
                  onChange={(e) => setUsageNote(e.target.value)}
                  className="w-full p-2.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                />
              </div>
            </>
          )}

          {/* Price, Weight, QR Code & Workflow Shortcuts */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
            <div>
              <label htmlFor="studio-price" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                {s.priceLabel}
              </label>
              <input
                id="studio-price"
                type="text"
                maxLength={24}
                value={priceText}
                onChange={(e) => setPriceText(e.target.value)}
                placeholder={s.pricePlaceholder}
                className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label htmlFor="studio-weight" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                {s.weightLabel}
              </label>
              <input
                id="studio-weight"
                type="text"
                maxLength={24}
                value={weightText}
                onChange={(e) => setWeightText(e.target.value)}
                placeholder={s.weightPlaceholder}
                className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>
          <div>
            <label htmlFor="studio-qr" className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
              <QrCode className="w-3.5 h-3.5 text-emerald-600" />
              <span>{s.qrLabel}</span>
            </label>
            <input
              id="studio-qr"
              type="text"
              dir="ltr"
              maxLength={100}
              value={qrUrl}
              onChange={(e) => setQrUrl(e.target.value)}
              placeholder={s.qrPlaceholder}
              className="w-full px-3 py-1.5 text-xs font-mono rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          {(productName.trim() || rawDescription.trim() || highlightsText.trim()) && (
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  const bundle = [productName, subtitle, highlightsText, usageNote].filter((v) => v.trim()).join('\n');
                  stageToolTransfer({ text: bundle || rawDescription, title: productName });
                  router.push('/marketing');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-[11px] font-bold hover:bg-amber-100 transition"
              >
                <Megaphone className="w-3.5 h-3.5" />
                <span>{s.sendToMarketingBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const bundle = [subtitle, highlightsText, usageNote].filter((v) => v.trim()).join('\n');
                  stageToolTransfer({ text: bundle || rawDescription, title: productName });
                  router.push('/ad-video');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 text-purple-800 dark:text-purple-300 text-[11px] font-bold hover:bg-purple-100 transition"
              >
                <Video className="w-3.5 h-3.5" />
                <span>{s.sendToVideoBtn}</span>
              </button>
            </div>
          )}
        </div>

        {/* Container / Background Controls */}
        <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          {(studioMode === 'label' || studioMode === 'poster') && <>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
              {studioMode === 'label' ? s.jarSectionTitle : s.posterSectionTitle}
            </span>
            {productPhotoSrc && (
              <button
                type="button"
                disabled={enhancingPhoto}
                onClick={() => {
                  setProductPhotoSrc(null);
                  setProductPhotoEnhanced(false);
                  if (containerType === 'custom-photo') setContainerType('white-jar');
                  if (posterBgType === 'custom-photo') setPosterBgType('botanical-studio');
                }}
                className="text-[11px] text-red-500 hover:underline"
              >
                {s.removeUploadedPhoto}
              </button>
            )}
          </div>

          <input
            ref={productPhotoInputRef}
            type="file"
            accept={IMAGE_ACCEPT}
            onChange={(e) => void handleEnhancePhoto(e, 'jar')}
            className="hidden"
          />

          <button
            type="button"
            disabled={enhancingPhoto}
            onClick={() => productPhotoInputRef.current?.click()}
            className="w-full py-2.5 px-3 rounded-xl border border-dashed border-emerald-400 dark:border-emerald-700 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/30 text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex items-center justify-center gap-2 transition"
          >
            <Upload className="w-4 h-4" />
            <span>
              {enhancingPhoto
                ? s.jarEnhancingBusy
                : productPhotoSrc
                ? s.replaceProductPhoto
                : s.uploadProductPhoto}
            </span>
          </button>
          {productPhotoSrc && !productPhotoEnhanced && (
            <button type="button" disabled={enhancingPhoto} onClick={() => void enhanceJarPhoto(productPhotoSrc, false)}
              className="text-xs font-semibold text-emerald-700 hover:underline disabled:opacity-50 dark:text-emerald-300">
              {s.enhanceExistingJarBtn}
            </button>
          )}
          {studioMode === 'label' && containerType === 'custom-photo' && productPhotoSrc && (
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
              <input type="checkbox" checked={closeUpJar} onChange={(e) => setCloseUpJar(e.target.checked)} className="accent-emerald-600" />
              {s.closeUpJarLabel}
            </label>
          )}

          {studioMode === 'label' ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {[
                { id: 'white-jar' as const, label: s.whiteJarOpt },
                { id: 'amber-jar' as const, label: s.amberJarOpt },
                { id: 'dropper-bottle' as const, label: s.dropperBottleOpt },
                { id: 'tea-box' as const, label: s.teaBoxOpt },
                { id: 'custom-photo' as const, label: s.customJarOpt, disabled: !productPhotoSrc },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  disabled={opt.disabled}
                  onClick={() => setContainerType(opt.id)}
                  className={`py-2 px-2 rounded-xl border text-[11px] font-semibold transition disabled:opacity-40 ${
                    containerType === opt.id
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'botanical-studio' as const, label: s.botanicalStudioOpt },
                  { id: 'custom-photo' as const, label: s.customPosterPhotoOpt, disabled: !productPhotoSrc },
                  { id: 'ai-bg' as const, label: s.aiBgOpt, disabled: !aiBgSrc },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={opt.disabled}
                    onClick={() => setPosterBgType(opt.id)}
                    className={`py-2 px-2 rounded-xl border text-[11px] font-semibold transition disabled:opacity-40 ${
                      posterBgType === opt.id
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={handleGenerateAiBackground}
                disabled={generatingBg}
                className="w-full py-2 px-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs font-semibold flex items-center justify-center gap-2 hover:bg-amber-100 transition disabled:opacity-50"
              >
                {generatingBg ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>{s.aiBgBusy}</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{s.aiBgBtn}</span>
                  </>
                )}
              </button>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                <span className="text-[11px] text-slate-600 dark:text-slate-300">
                  {s.chatGptHelperText}
                </span>
                <button
                  type="button"
                  onClick={copyChatGptHelperPrompt}
                  className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold flex items-center gap-1 whitespace-nowrap"
                >
                  {copiedChatGptPrompt ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedChatGptPrompt ? s.copiedBtn : s.copyPromptBtn}</span>
                </button>
              </div>
            </div>
          )}

          {/* Label position sliders when real product photo is used */}
          {productPhotoSrc && (containerType === 'custom-photo' || (studioMode === 'poster' && posterBgType !== 'custom-photo')) && (
            <div className="space-y-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              {studioMode === 'poster' && (
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={stampOnPhoto}
                    onChange={(e) => setStampOnPhoto(e.target.checked)}
                    className="accent-emerald-600"
                  />
                  <span>{s.stampOnPhotoLabel}</span>
                </label>
              )}
              {(studioMode === 'label' || stampOnPhoto) && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="flex justify-between text-[11px] text-slate-600 dark:text-slate-300 mb-1">
                      <span>{s.labelYLabel}</span>
                      <span>{labelYPercent}%</span>
                    </div>
                    <input
                      type="range"
                      min={25}
                      max={80}
                      value={labelYPercent}
                      onChange={(e) => setLabelYPercent(Number(e.target.value))}
                      className="w-full accent-emerald-600"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px] text-slate-600 dark:text-slate-300 mb-1">
                      <span>{s.labelScaleLabel}</span>
                      <span>{labelScalePercent}%</span>
                    </div>
                    <input
                      type="range"
                      min={35}
                      max={95}
                      value={labelScalePercent}
                      onChange={(e) => setLabelScalePercent(Number(e.target.value))}
                      className="w-full accent-emerald-600"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          </>}
          {/* Theme + Ratio + Toggles */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'emerald-gold' as const, label: s.themeEmerald },
              { id: 'royal-copper' as const, label: s.themeRoyal },
              { id: 'olive-cream' as const, label: s.themeOlive },
            ].map((th) => (
              <button
                key={th.id}
                type="button"
                onClick={() => setLabelTheme(th.id)}
                className={`py-2 px-2 rounded-xl border text-[11px] font-semibold transition ${
                  labelTheme === th.id
                    ? 'border-amber-500 bg-amber-50/70 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {th.label}
              </button>
            ))}
          </div>

          {(studioMode === 'label' || studioMode === 'poster') && <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: '1:1' as const, label: s.ratioSquare },
                { id: '4:5' as const, label: s.ratioPortrait },
                { id: '9:16' as const, label: s.ratioStory },
              ]
            ).map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setRatio(r.id)}
                className={`py-2 px-2 rounded-xl border text-[10px] font-semibold transition ${
                  ratio === r.id
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>}

          <div className="flex flex-wrap gap-4 text-xs text-slate-700 dark:text-slate-300 pt-1">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showOrnaments}
                onChange={(e) => setShowOrnaments(e.target.checked)}
                className="accent-emerald-600"
              />
              <span>{s.showOrnamentsLabel}</span>
            </label>
            {(studioMode === 'label' || studioMode === 'poster') && <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={curvedTitle}
                onChange={(e) => setCurvedTitle(e.target.checked)}
                className="accent-emerald-600"
              />
              <span>{s.curvedTitleLabel}</span>
            </label>}
          </div>
        </div>

        {error && (
          <div role="alert" className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Live High-Res Canvas Preview Column */}
      <div className="lg:col-span-7 lg:sticky lg:top-24 space-y-4">
        <div className="studio-card p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-emerald-500" />
              <span>{s.previewTitle} <bdi>({previewDimensions.w * exportScale}×{previewDimensions.h * exportScale})</bdi></span>
            </h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setRenderTick((n) => n + 1)}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition"
                title={s.redrawTitle}
              >
                <RefreshCw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => void handleDownload()}
                disabled={!previewReady || exporting || enhancingPhoto || !productName.trim() || (studioMode === 'photo-poster' && !posterPhotoSrc)}
                className="flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-md shadow-emerald-500/20 transition disabled:opacity-50"
              >
                <Download className="w-4 h-4" />
                <span>{exporting ? s.exportingBtn : s.downloadBtn}</span>
              </button>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <label className="flex items-center gap-2">
              {s.resolutionLabel}
              <select className="rounded-lg border border-slate-300 bg-transparent px-2 py-1 dark:border-slate-700 dark:bg-slate-900" value={exportScale} onChange={(e) => setExportScale(e.target.value === '2' ? 2 : 1)}>
                <option value="1">1×</option><option value="2">2×</option>
              </select>
            </label>
            <label className="flex items-center gap-2">
              {s.formatLabel}
              <select className="rounded-lg border border-slate-300 bg-transparent px-2 py-1 dark:border-slate-700 dark:bg-slate-900" value={exportFormat} onChange={(e) => setExportFormat(e.target.value === 'jpeg' ? 'jpeg' : 'png')}>
                <option value="png">PNG</option><option value="jpeg">JPG</option>
              </select>
            </label>
            {!productName.trim() && <span className="text-slate-600 dark:text-slate-400">{s.needProductNameHint}</span>}
            {studioMode === 'photo-poster' && !posterPhotoSrc && <span className="text-slate-600 dark:text-slate-400">{s.needPhotoVariantHint}</span>}
          </div>

          <div aria-busy={!previewReady} className="flex items-center justify-center bg-slate-100 dark:bg-slate-950/60 rounded-2xl p-4 border border-dashed border-slate-200 dark:border-slate-800">
            <canvas
              ref={canvasRef}
              aria-label={s.canvasAriaLabel}
              className="max-w-full max-h-[620px] w-auto h-auto rounded-xl shadow-xl border border-slate-200 dark:border-slate-800"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
