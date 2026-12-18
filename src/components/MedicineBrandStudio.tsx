'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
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
  Phone,
  Image as ImageIcon,
  Copy,
  Check,
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { IMAGE_ACCEPT, MAX_UPLOAD_BYTES } from '../lib/media-limits';

const DEFAULT_LOGO_PATH = '/images/alhayat-logo.jpg';
const DEFAULT_BRAND_NAME = 'ئەلھايات ئۇيغۇر تىبابەتچىلىكى';
const DEFAULT_PHONE = '+90 531 374 95 99';
const BRAND_STORAGE_KEY = 'alhayat_brand_profile_v1';

type StudioMode = 'label' | 'poster';
type ContainerType = 'white-jar' | 'amber-jar' | 'custom-photo';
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

const RATIO_DIMENSIONS: Record<StudioRatio, { w: number; h: number; label: string }> = {
  '1:1': { w: 1080, h: 1080, label: '1:1 (دۇكان / Instagram)' },
  '4:5': { w: 1080, h: 1350, label: '4:5 (پلاكات / Telegram)' },
  '9:16': { w: 1080, h: 1920, label: '9:16 (TikTok / Story)' },
};

const SAMPLE_RAW_COPY = `بۇۋاسىر مېيى
ئىچكى ۋە تاشقى گىمورويد سەۋەبىدىن مەقئەتتە كىچىك مونچاققا ئوخشاش گۆش چىقىپ قالسا:
• ئاچچىق يەپ قالغاندا ئاغرىش، قىچىشىش بولىدۇ.
• قەۋزىيەت بولۇپ قالغاندا قاناش بولىدۇ، ئولتۇرۇش، مېڭىش تەسلىشىدۇ.
ساغلاملىق - ئەڭ چوڭ بايلىق! سۇنى كۆپ ئىچىشكە ئەھمىيەت بېرىش ۋە ئاچچىق يېمەكلىكلەردىن پەرھىز تۇتۇش بىلەن بىللە بۇۋاسىر مېيىمىزنى ئىشلىتىپ بېقىشىڭىزنى تەۋسىيە قىلىمىز.`;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Image load failed'));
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

function drawProceduralJar(
  ctx: CanvasRenderingContext2D,
  type: 'white-jar' | 'amber-jar',
  cx: number,
  cy: number,
  jarW: number,
  jarH: number,
) {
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

export function MedicineBrandStudio() {
  const { openRouterApiKey, geminiApiKey, addHistory } = useSettings();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const productPhotoInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  // Saved brand profile
  const [brandName, setBrandName] = useState(DEFAULT_BRAND_NAME);
  const [phone, setPhone] = useState(DEFAULT_PHONE);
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
  const [aiBgSrc, setAiBgSrc] = useState<string | null>(null);
  const [stampOnPhoto, setStampOnPhoto] = useState(true);
  const [labelYPercent, setLabelYPercent] = useState(58);
  const [labelScalePercent, setLabelScalePercent] = useState(56);
  const [copiedChatGptPrompt, setCopiedChatGptPrompt] = useState(false);

  // Medicine copy
  const [rawDescription, setRawDescription] = useState(SAMPLE_RAW_COPY);
  const [productName, setProductName] = useState('بۇۋاسىر مېيى');
  const [subtitle, setSubtitle] = useState('ساپ تەبىئىي ئۇيغۇر تىبابەت مەلھىمى');
  const [highlightsText, setHighlightsText] = useState(
    'ئىچكى ۋە تاشقى گىمورويد بىئاراملىقىنى پەسەيتىشكە ياردەم بېرىدۇ\nقىچىشىش ۋە ئاغرىشنى يېنىكلىتىدۇ\nتەبىئىي ئۆسۈملۈك جەۋھىرىدىن تەييارلانغان',
  );
  const [usageNote, setUsageNote] = useState(
    'سۇنى كۆپ ئىچىش ۋە ئاچچىق يېمەكلىكلەردىن پەرھىز تۇتۇش بىلەن بىللە ئىشلىتىش تەۋسىيە قىلىنىدۇ.',
  );
  const [badgeText, setBadgeText] = useState('يېڭى');

  // Status
  const [extracting, setExtracting] = useState(false);
  const [generatingBg, setGeneratingBg] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [renderTick, setRenderTick] = useState(0);

  // Load saved brand profile on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(BRAND_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.brandName === 'string' && parsed.brandName.trim()) setBrandName(parsed.brandName);
        if (typeof parsed.phone === 'string') setPhone(parsed.phone);
        if (typeof parsed.logoSrc === 'string' && parsed.logoSrc.trim()) setLogoSrc(parsed.logoSrc);
      }
    } catch {}
  }, []);

  const saveBrandProfile = () => {
    try {
      localStorage.setItem(BRAND_STORAGE_KEY, JSON.stringify({ brandName, phone, logoSrc }));
      setBrandSavedNote(true);
      setTimeout(() => setBrandSavedNote(false), 2000);
    } catch {
      setError('ماركا ئارخىپىنى ساقلاش مەغلۇپ بولدى (رەسىم چوڭ بولۇپ كەتكەن بولۇشى مۇمكىن).');
    }
  };

  const resetBrandLogo = () => {
    setLogoSrc(DEFAULT_LOGO_PATH);
    setBrandName(DEFAULT_BRAND_NAME);
    try {
      localStorage.setItem(
        BRAND_STORAGE_KEY,
        JSON.stringify({ brandName: DEFAULT_BRAND_NAME, phone, logoSrc: DEFAULT_LOGO_PATH }),
      );
    } catch {}
  };

  const handleUploadImage = (
    e: React.ChangeEvent<HTMLInputElement>,
    onLoad: (dataUrl: string) => void,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!IMAGE_ACCEPT.split(',').includes(file.type)) {
      setError('پەقەت JPG، PNG ياكى WEBP رەسىم يۈكلەڭ.');
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setError('رەسىم ئەڭ كۆپ 3 MB بولۇشى كېرەك.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onLoad(reader.result);
        setError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleExtractCopy = async () => {
    if (!rawDescription.trim() || extracting) return;
    setExtracting(true);
    setError(null);
    try {
      const res = await fetch('/api/image/extract-copy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawDescription,
          productName,
          openRouterApiKey,
          geminiApiKey,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'مەزمۇن سۈزۈش مەغلۇپ بولدى.');
      if (data.productName) setProductName(data.productName);
      if (data.subtitle) setSubtitle(data.subtitle);
      if (Array.isArray(data.highlights)) setHighlightsText(data.highlights.join('\n'));
      if (data.usageNote) setUsageNote(data.usageNote);
      if (data.badgeText) setBadgeText(data.badgeText);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'مەزمۇن سۈزۈشتە خاتالىق كۆرۈلدى.');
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
          prompt: `Warm natural herbal apothecary studio table background with chamomile flowers, lavender, fresh green leaves, soft golden sunlight, blurred bokeh background, clean uncluttered space in center for a medicine product, NO text, NO letters, NO watermark. Product context: ${productName}`,
          aspectRatio: ratio === '9:16' ? '9:16' : ratio === '4:5' ? '3:4' : '1:1',
          style: 'realistic',
          imageSize: '1K',
          enhancePrompt: false,
          model: 'pollinations:flux',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'ئارقا كۆرۈنۈش ياساش مەغلۇپ بولدى.');
      setAiBgSrc(data.imageUrl);
      setPosterBgType('ai-bg');
    } catch {
      setPosterBgType('botanical-studio');
      setError('ھەقسىز AI ئارقا كۆرۈنۈش مۇلازىمىتى ۋاقىتلىق ئالدىراش، شۇڭا تەييار گىياھ ستۇدىيەسى ئىشلىتىلدى. ياكى ChatGPT Plus بىلەن رەسىم ياساپ يۈكلىسىڭىزمۇ بولىدۇ.');
    } finally {
      setGeneratingBg(false);
    }
  };

  const chatGptHelperPrompt = `Take this medicine jar photo (or create a luxury studio product photo of an apothecary jar for "${productName}"). Place it on a clean warm wooden table surrounded by subtle fresh chamomile flowers, green herbal leaves, and soft natural golden sunlight. Keep the front center of the jar completely clean and blank (no text, no words, no letters, no watermark) so I can overlay my own Uyghur label.`;

  const copyChatGptHelperPrompt = async () => {
    try {
      await navigator.clipboard.writeText(chatGptHelperPrompt);
      setCopiedChatGptPrompt(true);
      setTimeout(() => setCopiedChatGptPrompt(false), 2500);
    } catch {}
  };

  const renderCanvas = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    try {
      await document.fonts.ready;
      await document.fonts.load('700 48px "UKIJ Ekran"');
    } catch {}

    const { w, h } = RATIO_DIMENSIONS[ratio];
    canvas.width = w;
    canvas.height = h;
    const palette = THEME_PALETTES[labelTheme];

    let logoImg: HTMLImageElement | null = null;
    try {
      logoImg = await loadImage(logoSrc);
    } catch {
      try {
        logoImg = await loadImage(DEFAULT_LOGO_PATH);
      } catch {}
    }

    let productImg: HTMLImageElement | null = null;
    if (productPhotoSrc) {
      try {
        productImg = await loadImage(productPhotoSrc);
      } catch {}
    }

    let aiBgImg: HTMLImageElement | null = null;
    if (aiBgSrc) {
      try {
        aiBgImg = await loadImage(aiBgSrc);
      } catch {}
    }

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
      const titleFontSize = Math.round(lw * 0.11);
      const titleFont = `700 ${titleFontSize}px "UKIJ Ekran", "Noto Naskh Arabic", sans-serif`;
      const titleY = ly - lh * 0.27;

      if (curvedTitle) {
        drawCurvedUyghurText(
          ctx,
          productName,
          lx,
          titleY,
          titleFont,
          palette.primary,
          lw * 0.84,
          -Math.round(lh * 0.06),
          'rgba(197, 155, 67, 0.45)',
        );
      } else {
        ctx.save();
        ctx.font = titleFont;
        ctx.direction = 'rtl';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = palette.primary;
        ctx.fillText(productName, lx, titleY, lw * 0.84);
        ctx.restore();
      }

      // Circular Alhayat Logo
      const logoR = Math.min(lw * 0.135, lh * 0.205);
      const logoY = ly + lh * 0.01;
      if (logoImg) {
        drawCircularLogo(ctx, logoImg, lx, logoY, logoR, palette.gold);
      }

      // Brand Name Line
      ctx.save();
      ctx.font = `700 ${Math.round(lw * 0.052)}px "UKIJ Ekran", "Noto Naskh Arabic", sans-serif`;
      ctx.direction = 'rtl';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = palette.textDark;
      ctx.fillText(brandName, lx, ly + lh * 0.29, lw * 0.84);

      // Subtitle
      if (subtitle.trim()) {
        ctx.font = `400 ${Math.round(lw * 0.036)}px "UKIJ Ekran", "Noto Naskh Arabic", sans-serif`;
        ctx.fillStyle = palette.secondary;
        ctx.fillText(subtitle, lx, ly + lh * 0.40, lw * 0.82);
      }
      ctx.restore();

      // Cylindrical edge lighting overlay when on jar
      const cylShade = ctx.createLinearGradient(lx - lw / 2, ly, lx + lw / 2, ly);
      cylShade.addColorStop(0, 'rgba(0,0,0,0.08)');
      cylShade.addColorStop(0.22, 'rgba(255,255,255,0.06)');
      cylShade.addColorStop(0.5, 'rgba(255,255,255,0)');
      cylShade.addColorStop(0.82, 'rgba(0,0,0,0.04)');
      cylShade.addColorStop(1, 'rgba(0,0,0,0.1)');
      ctx.fillStyle = cylShade;
      drawRoundedRect(ctx, lx - lw / 2, ly - lh / 2, lw, lh, 18);
      ctx.fill();

      ctx.restore();
    };

    if (studioMode === 'label') {
      // Clean luxury studio backdrop
      const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.05, w * 0.5, h * 0.5, w * 0.78);
      bgGrad.addColorStop(0, '#FFFFFF');
      bgGrad.addColorStop(1, '#F5F2EA');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      if (containerType === 'custom-photo' && productImg) {
        // Draw uploaded jar photo fitted nicely inside studio frame
        const imgAspect = productImg.width / productImg.height;
        const targetW = w * 0.86;
        const targetH = h * 0.86;
        let dw = targetW;
        let dh = dw / imgAspect;
        if (dh > targetH) {
          dh = targetH;
          dw = dh * imgAspect;
        }
        const dx = (w - dw) / 2;
        const dy = (h - dh) / 2;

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

        // Composite curved sticker onto user's uploaded jar
        const scale = labelScalePercent / 100;
        const labelW = Math.min(dw * 0.88, dw * scale);
        const labelH = Math.min(dh * 0.44, labelW * 0.64);
        const labelY = dy + (dh * labelYPercent) / 100;
        drawStickerOnJar(w / 2, labelY, labelW, labelH, true);
      } else {
        const jarStyle = containerType === 'amber-jar' ? 'amber-jar' : 'white-jar';
        const jarW = w * 0.68;
        const jarH = jarW * 0.78;
        const jarCy = h * 0.52;
        drawProceduralJar(ctx, jarStyle, w / 2, jarCy, jarW, jarH);

        const labelY = jarCy + jarH * 0.1;
        const labelW = jarW * 0.86;
        const labelH = jarH * 0.62;
        drawStickerOnJar(w / 2, labelY, labelW, labelH, jarStyle === 'amber-jar');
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
        ctx.font = '700 28px "Inter", system-ui, sans-serif';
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
            drawStickerOnJar(w / 2, dy + (dh * labelYPercent) / 100, lw, lh, true);
          }
        } else {
          const jarW = w * 0.54;
          const jarH = jarW * 0.78;
          const jarCy = h * 0.41;
          drawProceduralJar(
            ctx,
            containerType === 'amber-jar' ? 'amber-jar' : 'white-jar',
            w / 2,
            jarCy,
            jarW,
            jarH,
          );
          drawStickerOnJar(
            w / 2,
            jarCy + jarH * 0.1,
            jarW * 0.86,
            jarH * 0.6,
            containerType === 'amber-jar',
          );
        }
      }

      // Header: Alhayat circular logo + Product Title + Phone Pill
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
        ctx.font = '700 30px "Inter", system-ui, sans-serif';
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

      const bodyFontSize = Math.round(w * 0.025);
      const lineStep = Math.round(bodyFontSize * 1.48);
      ctx.font = `400 ${bodyFontSize}px "UKIJ Ekran", "Noto Naskh Arabic", sans-serif`;
      ctx.fillStyle = '#FFFFFF';

      for (const bullet of bullets) {
        const lines = wrapTextLines(ctx, `• ${bullet}`, textMaxW);
        for (const line of lines) {
          if (cursorY + lineStep > cardY + cardH - 86) break;
          ctx.fillText(line, textRightX, cursorY);
          cursorY += lineStep;
        }
      }

      if (usageNote.trim() && cursorY + lineStep < cardY + cardH - 22) {
        cursorY += 8;
        ctx.strokeStyle = 'rgba(240, 215, 140, 0.25)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cardMargin + 36, cursorY);
        ctx.lineTo(w - cardMargin - 36, cursorY);
        ctx.stroke();
        cursorY += 12;

        ctx.font = `400 ${Math.round(w * 0.022)}px "UKIJ Ekran", "Noto Naskh Arabic", sans-serif`;
        ctx.fillStyle = '#E2F1E8';
        const noteLines = wrapTextLines(ctx, cleanLine(usageNote), textMaxW);
        for (const line of noteLines.slice(0, 2)) {
          if (cursorY + lineStep > cardY + cardH - 14) break;
          ctx.fillText(line, textRightX, cursorY);
          cursorY += Math.round(w * 0.032);
        }
      }
      ctx.restore();

      if (showOrnaments) {
        drawOrnateFrame(ctx, w, h, palette.gold, palette.primary, 18);
      }
    }
  }, [
    aiBgSrc,
    badgeText,
    brandName,
    containerType,
    curvedTitle,
    highlightsText,
    labelScalePercent,
    labelTheme,
    labelYPercent,
    logoSrc,
    phone,
    posterBgType,
    productName,
    productPhotoSrc,
    ratio,
    showOrnaments,
    showPhone,
    stampOnPhoto,
    studioMode,
    subtitle,
    usageNote,
  ]);

  useEffect(() => {
    void renderCanvas();
  }, [renderCanvas, renderTick]);

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `alhayat-${studioMode}-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      // Save lightweight preview to History
      const thumb = canvas.toDataURL('image/jpeg', 0.72);
      addHistory({
        type: 'image',
        title: `${productName} (${studioMode === 'label' ? 'قۇتا ماركىسى' : 'دورا ئىلانى'})`,
        input: { prompt: `${productName} — ${subtitle}`, brandName, studioMode, ratio },
        output: thumb,
        modelUsed: 'alhayat-brand-studio',
      });
    } catch {
      setError('رەسىمنى چۈشۈرۈش مەغلۇپ بولدى.');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left / Right Controls */}
      <div className="lg:col-span-5 space-y-5 bg-white dark:bg-slate-900/80 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Stamp className="w-5 h-5 text-emerald-600" />
              <span>ئەلھايات — دورا ماركىسى ۋە ئىلان ستۇدىيەسى</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              ئېنىق ئۇيغۇرچە خەت، مۇقىم لوگو ۋە نەقىشلىك قۇتا ماركىسى / تەشۋىقات پلاكاتى ياساش
            </p>
          </div>
        </div>

        {/* Studio Mode Switcher */}
        <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setStudioMode('label')}
            className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
              studioMode === 'label'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-900'
            }`}
          >
            <Stamp className="w-3.5 h-3.5" />
            <span>قۇتا يۈزىگە ماركا چاپلاش</span>
          </button>
          <button
            type="button"
            onClick={() => setStudioMode('poster')}
            className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
              studioMode === 'poster'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-900'
            }`}
          >
            <LayoutTemplate className="w-3.5 h-3.5" />
            <span>دورا تەشۋىقات ئىلانى</span>
          </button>
        </div>

        {/* Brand Identity Card (Permanent Logo + Brand Name + Phone) */}
        <div className="p-4 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-900/60 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-emerald-900 dark:text-emerald-300">
              مۇقىم ماركا ئارخىپى (لوگو ۋە نام)
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={resetBrandLogo}
                className="text-[11px] px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 flex items-center gap-1"
                title="ئەسلىي ئەلھايات لوگوسىغا قايتۇرۇش"
              >
                <RotateCcw className="w-3 h-3" />
                <span>ئەسلىي لوگو</span>
              </button>
              <button
                type="button"
                onClick={saveBrandProfile}
                className="text-[11px] px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center gap-1"
              >
                <BookmarkCheck className="w-3 h-3" />
                <span>{brandSavedNote ? 'ساقلاندى ✓' : 'مۇقىم ساقلاش'}</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative w-14 h-14 rounded-full overflow-hidden border-2 border-amber-500/80 bg-white flex-shrink-0">
              <Image unoptimized src={logoSrc} alt="Alhayat Logo" width={56} height={56} className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 space-y-2">
              <input
                type="text"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                placeholder="ماركا نامى"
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
                  باشقا لوگو ئالماشتۇرۇش
                </button>
                <label className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showPhone}
                    onChange={(e) => setShowPhone(e.target.checked)}
                    className="accent-emerald-600"
                  />
                  <span>تېلېفون كۆرسىتىش</span>
                </label>
              </div>
            </div>
          </div>

          {showPhone && (
            <div className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
              <input
                type="text"
                dir="ltr"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+90 531 374 95 99"
                className="w-full px-3 py-1.5 text-xs font-mono rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          )}
        </div>

        {/* AI Smart Copy Extractor */}
        <div className="space-y-3 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50">
          <div className="flex items-center justify-between gap-2">
            <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
              1. دورىنىڭ تولۇق چۈشەندۈرۈشىنى يوللاڭ (AI ئۆزى سۈزۈپ تىزىدۇ)
            </label>
            <button
              type="button"
              onClick={() => setRawDescription(SAMPLE_RAW_COPY)}
              className="text-[11px] text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              ئۈلگە مەزمۇن
            </button>
          </div>
          <textarea
            rows={4}
            value={rawDescription}
            onChange={(e) => setRawDescription(e.target.value)}
            placeholder="دورىنىڭ ئىسمى، پايدىسى، ئىشلىتىش ئۇسۇلى يېزىلغان ئۇزۇن تېكىستنى مۇشۇ يەرگە چاپلاڭ..."
            className="w-full p-3 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500 leading-relaxed resize-none"
          />
          <button
            type="button"
            onClick={handleExtractCopy}
            disabled={extracting || !rawDescription.trim()}
            className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 disabled:opacity-50 text-white text-xs font-bold flex items-center justify-center gap-2 transition shadow-sm"
          >
            {extracting ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>AI مەزمۇن سۈزۈۋاتىدۇ...</span>
              </>
            ) : (
              <>
                <Wand2 className="w-3.5 h-3.5" />
                <span>AI بىلەن مەزمۇننى سۈزۈپ ماركىغا تىزىش</span>
              </>
            )}
          </button>
        </div>

        {/* Fine-tune Extracted Copy */}
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                دورا ئىسمى
              </label>
              <input
                type="text"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                className="w-full px-3 py-2 text-xs font-bold rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                تامغا بەلگىسى
              </label>
              <input
                type="text"
                value={badgeText}
                onChange={(e) => setBadgeText(e.target.value)}
                placeholder="يېڭى"
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
              قىسقا چۈشەندۈرۈش
            </label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {studioMode === 'poster' && (
            <>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  ئاساسلىق ئۈنۈملىرى (ھەر قۇردا بىردىن)
                </label>
                <textarea
                  rows={3}
                  value={highlightsText}
                  onChange={(e) => setHighlightsText(e.target.value)}
                  className="w-full p-2.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  ئىشلىتىش ۋە ساغلاملىق ئەسكەرتمىسى
                </label>
                <textarea
                  rows={2}
                  value={usageNote}
                  onChange={(e) => setUsageNote(e.target.value)}
                  className="w-full p-2.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                />
              </div>
            </>
          )}
        </div>

        {/* Container / Background Controls */}
        <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
              {studioMode === 'label' ? 'قۇتا شەكلى ياكى ئۆز رەسىمىڭىز' : 'پلاكات ئارقا كۆرۈنۈشى ۋە مەھسۇلات'}
            </span>
            {productPhotoSrc && (
              <button
                type="button"
                onClick={() => {
                  setProductPhotoSrc(null);
                  if (containerType === 'custom-photo') setContainerType('white-jar');
                  if (posterBgType === 'custom-photo') setPosterBgType('botanical-studio');
                }}
                className="text-[11px] text-red-500 hover:underline"
              >
                يۈكلەنگەن رەسىمنى ئۆچۈرۈش
              </button>
            )}
          </div>

          <input
            ref={productPhotoInputRef}
            type="file"
            accept={IMAGE_ACCEPT}
            onChange={(e) =>
              handleUploadImage(e, (dataUrl) => {
                setProductPhotoSrc(dataUrl);
                if (studioMode === 'label') setContainerType('custom-photo');
              })
            }
            className="hidden"
          />

          <button
            type="button"
            onClick={() => productPhotoInputRef.current?.click()}
            className="w-full py-2.5 px-3 rounded-xl border border-dashed border-emerald-400 dark:border-emerald-700 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/30 text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex items-center justify-center gap-2 transition"
          >
            <Upload className="w-4 h-4" />
            <span>
              {productPhotoSrc
                ? 'باشقا قۇتا / دورا رەسىمى ئالماشتۇرۇش'
                : 'ئۆز دورا قۇتىڭىزنىڭ رەسىمىنى يۈكلەش (ئىختىيارىي)'}
            </span>
          </button>

          {studioMode === 'label' ? (
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'white-jar' as const, label: 'ئاق مەلھەم قۇتا' },
                { id: 'amber-jar' as const, label: 'ئەينەك شىشە قۇتا' },
                { id: 'custom-photo' as const, label: 'ئۆز قۇتا رەسىمىم', disabled: !productPhotoSrc },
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
                  { id: 'botanical-studio' as const, label: 'تەييار گىياھ ستۇدىيە' },
                  { id: 'custom-photo' as const, label: 'ئۆز رەسىمىم تولۇق', disabled: !productPhotoSrc },
                  { id: 'ai-bg' as const, label: 'AI گىياھ كۆرۈنۈشى', disabled: !aiBgSrc },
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
                    <span>AI تەبىئىي گىياھ ئارقا كۆرۈنۈشى ياساۋاتىدۇ...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>AI بىلەن يېڭى تەبىئىي گىياھ ئارقا كۆرۈنۈشى ياساش (ھەقسىز)</span>
                  </>
                )}
              </button>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                <span className="text-[11px] text-slate-600 dark:text-slate-300">
                  ChatGPT Plus تا قۇتا/گىياھ رەسىمى ياساپ مۇشۇ يەرگە يۈكلىمەكچىمۇ؟
                </span>
                <button
                  type="button"
                  onClick={copyChatGptHelperPrompt}
                  className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold flex items-center gap-1 whitespace-nowrap"
                >
                  {copiedChatGptPrompt ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedChatGptPrompt ? 'كۆچۈرۈلدى' : 'بۇيرۇقنى كۆچۈرۈش'}</span>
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
                  <span>رەسىمدىكى قۇتا يۈزىگە ماركا چاپلاش</span>
                </label>
              )}
              {(studioMode === 'label' || stampOnPhoto) && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="flex justify-between text-[11px] text-slate-600 dark:text-slate-300 mb-1">
                      <span>ماركا ئېگىزلىكى</span>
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
                      <span>ماركا كەڭلىكى</span>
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

          {/* Theme + Ratio + Toggles */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'emerald-gold' as const, label: 'زۇمرەت-ئالتۇن' },
              { id: 'royal-copper' as const, label: 'شاھانە قىزغۇچ' },
              { id: 'olive-cream' as const, label: 'زەيتۇن-قايماق' },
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

          <div className="grid grid-cols-3 gap-2">
            {(Object.keys(RATIO_DIMENSIONS) as StudioRatio[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRatio(r)}
                className={`py-2 px-2 rounded-xl border text-[10px] font-semibold transition ${
                  ratio === r
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {RATIO_DIMENSIONS[r].label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-4 text-xs text-slate-700 dark:text-slate-300 pt-1">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showOrnaments}
                onChange={(e) => setShowOrnaments(e.target.checked)}
                className="accent-emerald-600"
              />
              <span>نەقىشلىك ئالتۇن رامكا</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={curvedTitle}
                onChange={(e) => setCurvedTitle(e.target.checked)}
                className="accent-emerald-600"
              />
              <span>قۇتا يۈزىگە ئەگىپ يېزىش</span>
            </label>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Live High-Res Canvas Preview Column */}
      <div className="lg:col-span-7 space-y-4">
        <div className="bg-white dark:bg-slate-900/80 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-emerald-500" />
              <span>نەق مەيدان لايىھە كۆرۈنۈشى ({RATIO_DIMENSIONS[ratio].w}×{RATIO_DIMENSIONS[ratio].h})</span>
            </h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setRenderTick((n) => n + 1)}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition"
                title="قايتا سىزىش"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleDownloadPng}
                className="flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-md shadow-emerald-500/20 transition"
              >
                <Download className="w-4 h-4" />
                <span>سۈپەتلىك PNG چۈشۈرۈش</span>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-center bg-slate-100 dark:bg-slate-950/60 rounded-2xl p-4 border border-dashed border-slate-200 dark:border-slate-800">
            <canvas
              ref={canvasRef}
              className="max-w-full max-h-[620px] w-auto h-auto rounded-xl shadow-xl border border-slate-200 dark:border-slate-800"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
