'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Sparkles,
  Download,
  Copy,
  Check,
  RefreshCw,
  Image as ImageIcon,
  AlertCircle,
  Upload,
  X,
  Key,
  Wand2,
  ZoomIn,
  Stamp,
} from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { ModelBadge } from '../../components/ModelBadge';
import { MedicineBrandStudio } from '../../components/MedicineBrandStudio';
import { IMAGE_ACCEPT, MAX_UPLOAD_BYTES } from '../../lib/media-limits';

interface GeneratedItem {
  imageUrl: string;
  enhancedPrompt: string;
  model: string;
}

function createThumbnailDataUrl(dataUrl: string, maxSize = 360): Promise<string> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.onload = () => {
      try {
        const scale = Math.min(1, maxSize / Math.max(img.width || maxSize, img.height || maxSize));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve('');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.72));
      } catch {
        resolve('');
      }
    };
    img.onerror = () => resolve('');
    img.src = dataUrl;
  });
}

const PROMPT_TEMPLATES = [
  {
    label: 'تەبىئەت مەنزىرىسى',
    prompt: 'تەڭرىتاغ ئېتىكىدىكى سۈزۈك كۆل، ئاپتاپ چىققان تاغ مەنزىرىسى، ئاق ئاتلار، سۈپەتلىك رەسىم',
  },
  {
    label: 'مەھسۇلات ئىلانى',
    prompt: 'ئالىي دەرىجىلىك ئەتىر شىشىسى، قارا مەرمەر تاش ئۈستىدە، ئالتۇن رەڭلىك يورۇقلۇق، ستۇدىيە سۈرىتى',
  },
  {
    label: 'لوگو لايىھەسى',
    prompt: 'ئۇيغۇرچە گېئومېتىرىيەلىك نەقىش بىلەن بېزەلگەن زامانىۋى تېخنىكا لوگوسى، ساپ ئاق تەگلىك، مىنىمال ئۇسلۇب',
  },
  {
    label: 'كىتاب مۇقاۋىسى',
    prompt: 'قەدىمىي يىپەك يولى كارۋىنى، يۇلتۇزلۇق كېچە ئاسمىنى، كىنولۇق كەڭ مەنزىرە',
  },
];

export default function ImageStudioPage() {
  const { t, selectedModels, setModelForCategory, openRouterApiKey, geminiApiKey, addHistory, isMounted } = useSettings();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [activeStudioTab, setActiveStudioTab] = useState<'free' | 'brand'>('brand');
  const [prompt, setPrompt] = useState('');
  const [negativePrompt, setNegativePrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [style, setStyle] = useState('realistic');
  const [imageSize, setImageSize] = useState<'1K' | '2K'>('1K');
  const [imageCount, setImageCount] = useState<1 | 2 | 4>(1);
  const [enhancePrompt, setEnhancePrompt] = useState(true);
  const [referenceImage, setReferenceImage] = useState<string | null>(null);
  const [referenceMimeType, setReferenceMimeType] = useState<string>('image/jpeg');
  const [loading, setLoading] = useState(false);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [resultModel, setResultModel] = useState<string | null>(null);
  const [enhancedPrompt, setEnhancedPrompt] = useState<string | null>(null);
  const [sessionGallery, setSessionGallery] = useState<GeneratedItem[]>([]);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const aspectRatios = [
    { id: '1:1', label: '1:1 (كۋادرات)', desc: 'Instagram / تېز كۆرۈنۈش' },
    { id: '16:9', label: '16:9 (يانچە كىنو)', desc: 'YouTube / ئېكران' },
    { id: '9:16', label: '9:16 (بويچە قىسقا)', desc: 'TikTok / Stories / Reels' },
    { id: '4:3', label: '4:3 (ئۆلچەملىك)', desc: 'iPad / فوتوگرافىيە' },
    { id: '3:4', label: '3:4 (پورتېرىت)', desc: 'سۈرەت / كىتاب مۇقاۋىسى' },
    { id: '3:2', label: '3:2 (فوتو نىسبىتى)', desc: 'DSLR كەسپىي كامېرا' },
    { id: '2:3', label: '2:3 (تىك پورتېرىت)', desc: 'ئېلان / پلاكات' },
  ];

  const styles = [
    { id: 'realistic', label: t.styleRealistic },
    { id: 'cinematic', label: t.styleCinematic },
    { id: '3d', label: t.style3D },
    { id: 'anime', label: t.styleAnime },
    { id: 'oil', label: t.styleOil },
    { id: 'cyberpunk', label: t.styleCyberpunk },
  ];

  const handleReferenceUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!IMAGE_ACCEPT.split(',').includes(file.type)) {
      setError('پەقەت JPG، PNG ياكى WEBP رەسىم يۈكلەڭ.');
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setError('پايدىلىنىش رەسىمى ئەڭ كۆپ 3 MB بولۇشى كېرەك.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setReferenceImage(reader.result);
        setReferenceMimeType(file.type);
        setError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const isPollinations = selectedModels.image.startsWith('pollinations:');

  const requestSingleImage = async () => {
    const res = await fetch('/api/image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt,
        negativePrompt: negativePrompt.trim() || undefined,
        aspectRatio,
        style,
        imageSize,
        enhancePrompt,
        referenceImage: !isPollinations && referenceImage ? referenceImage : undefined,
        referenceMimeType: !isPollinations && referenceImage ? referenceMimeType : undefined,
        model: selectedModels.image,
        openRouterApiKey,
        geminiApiKey,
        apiKey: geminiApiKey || openRouterApiKey,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'رەسىم ھاسىل قىلىش مەغلۇپ بولدى.');
    }
    return data as { imageUrl: string; enhancedPrompt: string; model: string };
  };

  const runGeneration = async () => {
    if (!prompt.trim() || loading) return;

    setLoading(true);
    setError(null);
    setResultImage(null);
    setResultModel(null);
    setEnhancedPrompt(null);

    try {
      const results = await Promise.allSettled(
        Array.from({ length: imageCount }, () => requestSingleImage()),
      );
      const successes = results
        .filter((r): r is PromiseFulfilledResult<{ imageUrl: string; enhancedPrompt: string; model: string }> => r.status === 'fulfilled')
        .map((r) => r.value);

      if (successes.length === 0) {
        const firstErr = results.find((r): r is PromiseRejectedResult => r.status === 'rejected');
        throw firstErr?.reason instanceof Error ? firstErr.reason : new Error('رەسىم ھاسىل قىلىش مەغلۇپ بولدى.');
      }

      const primary = successes[0];
      setResultImage(primary.imageUrl);
      setResultModel(primary.model);
      setEnhancedPrompt(primary.enhancedPrompt);
      setSessionGallery((prev) => [...successes, ...prev].slice(0, 8));

      const thumbnailUrl = await createThumbnailDataUrl(primary.imageUrl);
      addHistory({
        type: 'image',
        title: prompt.slice(0, 40) + (prompt.length > 40 ? '...' : ''),
        input: { prompt, aspectRatio, style, imageSize, enhancedPrompt: primary.enhancedPrompt },
        output: thumbnailUrl || primary.enhancedPrompt,
        modelUsed: primary.model,
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'خاتالىق كۆرۈلدى');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    await runGeneration();
  };

  const handleDownload = async () => {
    if (!resultImage) return;
    try {
      const response = await fetch(resultImage);
      const blob = await response.blob();
      const extension = blob.type === 'image/jpeg' ? 'jpg' : blob.type === 'image/webp' ? 'webp' : 'png';
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = `art-${Date.now()}.${extension}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(blobUrl);
    } catch {
      setError('رەسىمنى چۈشۈرگىلى بولمىدى.');
    }
  };

  const copyPromptText = async () => {
    const text = enhancedPrompt || prompt;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('كۆچۈرۈشكە رۇخسەت بېرىلمىدى.');
    }
  };

  const missingApiKey =
    isMounted &&
    !geminiApiKey &&
    !openRouterApiKey &&
    !selectedModels.image.startsWith('pollinations:');

  return (
    <div className="space-y-6">
      {/* Studio Mode Tabs */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm w-fit">
        <button
          type="button"
          onClick={() => setActiveStudioTab('brand')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
            activeStudioTab === 'brand'
              ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-500/20'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Stamp className="w-4 h-4" />
          <span>ئەلھايات — دورا ماركىسى ۋە ئىلان ستۇدىيەسى</span>
          <span className="px-1.5 py-0.5 text-[10px] rounded-md bg-amber-400/20 text-amber-200 border border-amber-300/30">
            يېڭى
          </span>
        </button>
        <button
          type="button"
          onClick={() => setActiveStudioTab('free')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
            activeStudioTab === 'free'
              ? 'bg-gradient-to-r from-pink-600 to-rose-600 text-white shadow-md shadow-pink-500/20'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>ئەركىن رەسىم ياساش</span>
        </button>
      </div>

      {activeStudioTab === 'brand' ? (
        <MedicineBrandStudio />
      ) : (
        <>
          <ModelBadge category="image" />

      {missingApiKey && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/80 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-800 dark:text-amber-300">
          <div className="flex items-center gap-2">
            <Key className="w-4 h-4 flex-shrink-0" />
            <span>ئەگەر `.env.local` دا `GEMINI_API_KEY` تەڭشەلمىگەن بولسا، تەڭشەك بېتىدىن Google AI Studio ئاچقۇچىڭىزنى كىرگۈزۈڭ.</span>
          </div>
          <Link
            href="/settings"
            className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold transition"
          >
            تەڭشەككە بېرىش
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Controls Column */}
        <div className="lg:col-span-5 space-y-5 bg-white dark:bg-slate-900/80 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-pink-500" />
              <span>{t.featureImageTitle}</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t.featureImageDesc}</p>
          </div>

          <form onSubmit={handleGenerate} className="space-y-5">
            {/* Quick Prompt Templates */}
            <div>
              <span className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-2">
                تەييار ئىلھام قېلىپلىرى:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {PROMPT_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.label}
                    type="button"
                    onClick={() => setPrompt(tpl.prompt)}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-slate-100 dark:bg-slate-800 hover:bg-pink-50 dark:hover:bg-pink-950/40 text-slate-700 dark:text-slate-300 hover:text-pink-600 dark:hover:text-pink-300 border border-slate-200 dark:border-slate-700 transition"
                  >
                    {tpl.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Prompt Input */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                {t.imagePromptLabel}
              </label>
              <textarea
                rows={4}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={t.imagePromptPlaceholder}
                className="w-full p-3.5 text-sm rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-pink-500 outline-none leading-relaxed resize-none"
              />
            </div>

            {/* Enhance Prompt Toggle */}
            <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 cursor-pointer">
              <div className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                <Wand2 className="w-4 h-4 text-pink-500 flex-shrink-0" />
                <span>ئۇيغۇرچە تەسۋىرنى ئىنگلىزچىغا تەرجىمە قىلىپ كۈچەيتىش</span>
              </div>
              <input
                type="checkbox"
                checked={enhancePrompt}
                onChange={(e) => setEnhancePrompt(e.target.checked)}
                className="w-4 h-4 accent-pink-600 rounded"
              />
            </label>

            {/* Reference Image Upload (Image-to-Image) */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  پايدىلىنىش رەسىمى (ئىختىيارىي — رەسىم تەھرىرلەش)
                </label>
                {referenceImage && (
                  <button
                    type="button"
                    onClick={() => {
                      setReferenceImage(null);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    className="text-[11px] text-red-500 hover:underline flex items-center gap-1"
                  >
                    <X className="w-3 h-3" />
                    ئۆچۈرۈش
                  </button>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept={IMAGE_ACCEPT}
                onChange={handleReferenceUpload}
                className="hidden"
              />
              {isPollinations ? (
                <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 text-[11px] text-slate-500 dark:text-slate-400">
                  ھەقسىز Pollinations مودېلى پەقەت تېكىستتىن رەسىم ياسايدۇ. رەسىم تەھرىرلەش ئۈچۈن ئۈستىدىن Gemini مودېلىنى تاللاڭ.
                </div>
              ) : referenceImage ? (
                <div className="flex items-center gap-3 p-2.5 rounded-xl border border-pink-300 dark:border-pink-800 bg-pink-50/40 dark:bg-pink-950/20">
                  <Image
                    unoptimized
                    src={referenceImage}
                    alt="Reference"
                    width={56}
                    height={56}
                    className="w-14 h-14 object-cover rounded-lg border border-slate-200 dark:border-slate-700"
                  />
                  <span className="text-xs text-slate-600 dark:text-slate-300">
                    پايدىلىنىش رەسىمى قوشۇلدى. تەسۋىردە نېمىنى ئۆزگەرتىشنى يېزىڭ.
                  </span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-2.5 px-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 hover:border-pink-400 text-xs text-slate-500 dark:text-slate-400 flex items-center justify-center gap-2 transition"
                >
                  <Upload className="w-4 h-4" />
                  <span>ئاساس رەسىم يۈكلەش (JPG / PNG / WEBP، ئەڭ كۆپ 3MB)</span>
                </button>
              )}
            </div>

            {/* Aspect Ratio Options */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                {t.aspectRatioLabel}
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {aspectRatios.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setAspectRatio(item.id)}
                    className={`p-2.5 rounded-xl border text-xs font-medium text-start transition flex flex-col justify-between ${
                      aspectRatio === item.id
                        ? 'border-pink-500 bg-pink-50/60 dark:bg-pink-950/40 text-pink-700 dark:text-pink-300 ring-1 ring-pink-500'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <span className="font-bold">{item.label}</span>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 truncate">
                      {item.desc}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Style Selector */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                {t.styleLabel}
              </label>
              <div className="grid grid-cols-2 gap-2">
                {styles.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setStyle(s.id)}
                    className={`py-2 px-3 rounded-xl border text-xs font-medium transition text-center ${
                      style === s.id
                        ? 'border-pink-500 bg-pink-50/60 dark:bg-pink-950/40 text-pink-700 dark:text-pink-300 ring-1 ring-pink-500'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Resolution, Count & Negative Prompt */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  سۈزۈكلۈك دەرىجىسى
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['1K', '2K'] as const).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setImageSize(sz)}
                      className={`py-2 rounded-xl border text-xs font-semibold transition ${
                        imageSize === sz
                          ? 'border-pink-500 bg-pink-50/60 dark:bg-pink-950/40 text-pink-700 dark:text-pink-300 ring-1 ring-pink-500'
                          : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  رەسىم سانى
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {([1, 2, 4] as const).map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => setImageCount(cnt)}
                      className={`py-2 rounded-xl border text-xs font-semibold transition ${
                        imageCount === cnt
                          ? 'border-pink-500 bg-pink-50/60 dark:bg-pink-950/40 text-pink-700 dark:text-pink-300 ring-1 ring-pink-500'
                          : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {cnt}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                چىقماسلىقى كېرەك مەزمۇن
              </label>
              <input
                type="text"
                value={negativePrompt}
                onChange={(e) => setNegativePrompt(e.target.value)}
                placeholder="مەسىلەن: تۇمان، تېكىست، لوگو..."
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-pink-500 outline-none"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || !prompt.trim()}
              className="w-full py-3.5 px-4 bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 disabled:opacity-50 text-white font-semibold text-sm rounded-2xl shadow-lg shadow-pink-500/25 transition flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>{t.generatingImage}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>{t.generateImageBtn}</span>
                </>
              )}
            </button>

            {error && (
              <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-xs space-y-2">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
                {!selectedModels.image.startsWith('pollinations:') && (
                  <button
                    type="button"
                    onClick={() => {
                      setModelForCategory('image', 'pollinations:flux');
                      setError(null);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition"
                  >
                    ھەقسىز مودېلغا (Pollinations Flux) ئالماشتۇرۇش
                  </button>
                )}
              </div>
            )}
          </form>
        </div>

        {/* Output & Preview Column */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white dark:bg-slate-900/80 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm min-h-[460px] flex flex-col justify-between">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2 flex-wrap">
                <ImageIcon className="w-4 h-4 text-pink-500" />
                <span>{t.imageResultTitle}</span>
                {resultModel && (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    {resultModel} · {aspectRatio} · {imageSize}
                  </span>
                )}
              </h3>
              {resultImage && (
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition"
                    title="چوڭايتىپ كۆرۈش"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                  {!isPollinations && (
                    <button
                      type="button"
                      onClick={() => {
                        setReferenceImage(resultImage);
                        setReferenceMimeType('image/png');
                      }}
                      className="text-xs font-semibold px-2.5 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-100 border border-indigo-200 dark:border-indigo-800 transition"
                    >
                      تەھرىرلەش
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={runGeneration}
                    disabled={loading}
                    className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                    <span>قايتا ھاسىل قىلىش</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-pink-50 dark:bg-pink-950/60 text-pink-600 dark:text-pink-300 hover:bg-pink-100 border border-pink-200 dark:border-pink-800 transition"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{t.downloadImage}</span>
                  </button>
                  <button
                    type="button"
                    onClick={copyPromptText}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition"
                    title={t.copyPrompt}
                  >
                    {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              )}
            </div>

            {/* Display Box */}
            <div className="flex-1 my-4 flex items-center justify-center bg-slate-50 dark:bg-slate-950/50 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 overflow-hidden relative p-4">
              {loading ? (
                <div className="flex flex-col items-center justify-center gap-3 text-slate-500 dark:text-slate-400 p-8 text-center animate-pulse">
                  <div className="w-14 h-14 rounded-2xl bg-pink-500/10 flex items-center justify-center text-pink-500">
                    <Sparkles className="w-7 h-7 animate-spin" />
                  </div>
                  <p className="text-sm font-medium">{t.generatingImage}</p>
                </div>
              ) : resultImage ? (
                <div className="max-w-full max-h-[500px] flex items-center justify-center">
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    className="group relative focus:outline-none"
                    title="چوڭايتىپ كۆرۈش"
                  >
                    <Image
                      unoptimized
                      width={1024}
                      height={1024}
                      src={resultImage}
                      alt={prompt}
                      onError={() => {
                        setResultImage(null);
                        setError('ھاسىللانغان رەسىمنى ئاچقىلى بولمىدى.');
                      }}
                      className="rounded-xl shadow-lg object-contain max-h-[480px] max-w-full h-auto w-auto border border-slate-200 dark:border-slate-800 cursor-zoom-in transition group-hover:brightness-95"
                    />
                  </button>
                </div>
              ) : (
                <div className="text-center p-8 space-y-3 text-slate-400 dark:text-slate-500 max-w-sm">
                  <ImageIcon className="w-12 h-12 mx-auto stroke-1" />
                  <p className="text-xs leading-relaxed">{t.noImageYet}</p>
                </div>
              )}
            </div>

            {/* Enhanced Prompt Display */}
            {enhancedPrompt && (
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 space-y-1">
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  كۈچەيتىلگەن تەسۋىر (Master Prompt):
                </span>
                <p className="font-mono text-[11px] leading-relaxed">{enhancedPrompt}</p>
              </div>
            )}

            {/* Session Gallery */}
            {sessionGallery.length > 1 && (
              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  بۇ قېتىملىق رەسىملەر:
                </span>
                <div className="grid grid-cols-4 gap-2">
                  {sessionGallery.map((item, idx) => (
                    <button
                      key={`${item.imageUrl.slice(-16)}-${idx}`}
                      type="button"
                      onClick={() => {
                        setResultImage(item.imageUrl);
                        setResultModel(item.model);
                        setEnhancedPrompt(item.enhancedPrompt);
                      }}
                      className={`rounded-xl overflow-hidden border-2 transition ${
                        resultImage === item.imageUrl
                          ? 'border-pink-500'
                          : 'border-transparent hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <Image
                        unoptimized
                        src={item.imageUrl}
                        alt={`Variant ${idx + 1}`}
                        width={160}
                        height={160}
                        className="w-full h-20 object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox Modal */}
      {lightboxOpen && resultImage && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <div className="relative max-w-5xl max-h-[90vh] flex flex-col items-center gap-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-2 self-end">
              <button
                type="button"
                onClick={handleDownload}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-pink-600 hover:bg-pink-700 text-white text-xs font-semibold transition"
              >
                <Download className="w-4 h-4" />
                <span>{t.downloadImage}</span>
              </button>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition"
                title="تاقاش"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <Image
              unoptimized
              src={resultImage}
              alt={prompt}
              width={1440}
              height={1440}
              className="max-h-[80vh] max-w-full w-auto h-auto rounded-2xl shadow-2xl object-contain"
            />
          </div>
        </div>
      )}
        </>
      )}
    </div>
  );
}
