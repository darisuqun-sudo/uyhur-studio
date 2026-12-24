'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import {
  Video,
  Upload,
  ShieldCheck,
  Sparkles,
  Clapperboard,
  Film,
  Camera,
  Copy,
  Check,
  AlertCircle,
  RefreshCw,
  Clock,
  Play,
} from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { ModelBadge } from '../../components/ModelBadge';
import { IMAGE_ACCEPT, MAX_UPLOAD_BYTES } from '../../lib/media-limits';
import { consumeProductTransfer } from '../../lib/transfer';
import Link from 'next/link';

const videoLabels = {
  ug: ['MP4 فىلىمى', 'MP4 ئۈچۈن 9:16 ياكى 16:9 نى تاللاپ، سېنارىيەنى قايتا ھاسىللاڭ.', 'Gemini Omni مودېلى ۋە ھەقلىق Gemini API رۇخسىتى كېرەك.', 'MP4 ھاسىللاش', 'فىلىم ھاسىللىنىۋاتىدۇ ۋە تەكشۈرۈلىۋاتىدۇ…', 'MP4 چۈشۈرۈش'],
  en: ['MP4 video', 'For MP4, select 9:16 or 16:9 and generate a new storyboard.', 'Requires paid Gemini API access to Gemini Omni.', 'Generate MP4', 'Generating and reviewing the video…', 'Download MP4'],
  ar: ['فيديو MP4', 'اختر 9:16 أو 16:9 وأعد إنشاء لوحة المشاهد لاستخدام MP4.', 'تتطلب هذه الميزة وصولاً مدفوعاً إلى Gemini Omni عبر واجهة Gemini API.', 'إنشاء MP4', 'يتم إنشاء الفيديو ومراجعته…', 'تنزيل MP4'],
  tr: ['MP4 video', 'MP4 için 9:16 veya 16:9 seçip yeni bir çekim planı oluşturun.', 'Gemini Omni için ücretli Gemini API erişimi gerekir.', 'MP4 oluştur', 'Video oluşturuluyor ve inceleniyor…', 'MP4 indir'],
};

export default function AdVideoPage() {
  const { t, language, selectedModels, openRouterApiKey, geminiApiKey, addHistory } = useSettings();
  const [videoTitle, ratioHint, accessHint, generateLabel, progressLabel, downloadLabel] = videoLabels[language];

  const [productName, setProductName] = useState('');
  const [productDesc, setProductDesc] = useState('');
  const [style, setStyle] = useState('luxury');
  const [ratio, setRatio] = useState('9:16');
  const [duration, setDuration] = useState('8s');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [storyboard, setStoryboard] = useState<any | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [videoInput, setVideoInput] = useState<{ productName: string; ratio: string; duration: string; image: string | null; prompt: string } | null>(null);
  const [videoUrl, setVideoUrl] = useState('');
  const [generatingVideo, setGeneratingVideo] = useState(false);
  const [videoError, setVideoError] = useState<string | null>(null);
  const videoRequest = useRef<AbortController | null>(null);

  useEffect(() => () => videoRequest.current?.abort(), []);
  useEffect(() => () => { if (videoUrl) URL.revokeObjectURL(videoUrl); }, [videoUrl]);
  useEffect(() => {
    const product = consumeProductTransfer();
    if (!product) return;
    if (product.title) setProductName(product.title.slice(0, 200));
    if (product.text) setProductDesc(product.text.slice(0, 3000));
  }, []);

  const generateVideo = async () => {
    if (!videoInput || videoRequest.current) return;
    const controller = new AbortController();
    videoRequest.current = controller;
    setGeneratingVideo(true);
    setVideoError(null);
    try {
      const response = await fetch('/api/video/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...videoInput, geminiApiKey }),
        signal: controller.signal,
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || 'MP4 فىلىمى ھاسىللاش مەغلۇپ بولدى.');
      }
      const video = await response.blob();
      if (!controller.signal.aborted) setVideoUrl(URL.createObjectURL(video));
    } catch (error) {
      if (!controller.signal.aborted) setVideoError(error instanceof Error ? error.message : 'MP4 فىلىمى ھاسىللاش مەغلۇپ بولدى.');
    } finally {
      videoRequest.current = null;
      if (!controller.signal.aborted) setGeneratingVideo(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    setError(null);
    if (!IMAGE_ACCEPT.split(',').includes(file.type) || !file.size || file.size > MAX_UPLOAD_BYTES) {
      setError('PNG، JPG ياكى WebP فورماتىدىكى 3 MB دىن كىچىك سۈرەتنى تاللاڭ.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setImagePreview(reader.result);
    };
    reader.onerror = () => setError('رەسىم ھۆججىتىنى ئوقۇغىلى بولمىدى.');
    reader.readAsDataURL(file);
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productName.trim() || loading || generatingVideo) return;

    setLoading(true);
    setError(null);
    setStoryboard(null);
    setVideoInput(null);
    setVideoUrl('');
    setVideoError(null);

    try {
      const res = await fetch('/api/video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productName,
          productDesc,
          style,
          ratio,
          duration,
          image: imagePreview,
          model: selectedModels.video,
          openRouterApiKey,
          geminiApiKey,
          apiKey: openRouterApiKey || geminiApiKey,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate ad video storyboard');

      setStoryboard(data.storyboard);
      setVideoInput({ productName, ratio, duration, image: imagePreview, prompt: data.storyboard.videoPromptVeo });

      // Save to history
      addHistory({
        type: 'video',
        title: `ئىلان فىلىمى: ${productName}`,
        input: { productName, productDesc, style, ratio, duration },
        output: data.storyboard,
        modelUsed: data.model || selectedModels.video,
      });
    } catch (err: any) {
      setError(err.message || 'خاتالىق كۆرۈلدى');
    } finally {
      setLoading(false);
    }
  };

  const copyScript = async () => {
    if (!storyboard) return;
    let textToCopy = '';
    if (typeof storyboard === 'string') {
      textToCopy = storyboard;
    } else {
      textToCopy = `🎬 ${storyboard.title || `${productName} ئىلان فىلىمى`}\n\n` +
        `💡 ئۇقۇم: ${storyboard.concept || ''}\n` +
        (storyboard.lightingAndAtmosphere ? `✨ يورۇقلۇق ۋە مۇھىت: ${storyboard.lightingAndAtmosphere}\n\n` : '\n') +
        `كۆرۈنۈشلەر:\n` +
        (storyboard.shots || [])
          .map(
            (s: any, idx: number) =>
              `[${idx + 1}-كۆرۈنۈش: ${s.name || ''} (${s.duration || ''})]\n` +
              `• كامېرا: ${s.cameraMotion || ''}\n` +
              `• كۆرۈنۈش: ${s.visualDescription || ''}\n` +
              (s.voiceoverUg ? `• ئاۋاز (ئۇيغۇرچە): «${s.voiceoverUg}»\n` : '') +
              (s.voiceoverEn ? `• ئاۋاز (English): "${s.voiceoverEn}"\n` : '')
          )
          .join('\n') +
        (storyboard.videoPromptVeo ? `\n\n🎥 سىن Prompt (Veo/Kling): ${storyboard.videoPromptVeo}` : '');
    }
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError(t.copyFailed);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Model Selector Badge */}
      <ModelBadge category="video" />

      {/* Safety Compliance Banner */}
      <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 flex items-center gap-3 text-xs shadow-sm">
        <ShieldCheck className="w-5 h-5 flex-shrink-0 text-emerald-600 dark:text-emerald-400" />
        <div>
          <span className="font-bold block">{t.humanFreeBadge}</span>
          <span className="text-[11px] opacity-80 mt-0.5 block">
            مەھسۇلاتلا بار سۈرەت ئىشلىتىڭ. MP4 ھاسىللاشتا پايدىلىنىش سۈرىتى بىلەن فىلىمنىڭ كادىرلىرى تەكشۈرۈلىدۇ.
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Form Inputs */}
        <div className="lg:col-span-5 space-y-5 studio-card p-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Clapperboard className="w-5 h-5 text-purple-500" />
              <span>{t.featureVideoTitle}</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {t.featureVideoDesc}
            </p>
          </div>

          <form onSubmit={handleGenerate} className="space-y-4">
            
            {/* Image Upload */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                {t.productImageLabel}
              </label>
              <label className="relative flex flex-col items-center justify-center p-4 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-2xl hover:border-purple-500 cursor-pointer bg-slate-50 dark:bg-slate-950 transition overflow-hidden">
                <input
                  type="file"
                  accept={IMAGE_ACCEPT}
                  onChange={handleImageUpload}
                  className="hidden"
                />
                {imagePreview ? (
                  <div className="relative w-full h-32 flex items-center justify-center">
                    <Image
                      unoptimized
                      width={320}
                      height={128}
                      src={imagePreview}
                      alt="Product"
                      className="max-h-full max-w-full h-auto w-auto object-contain rounded-xl"
                    />
                    <span className="absolute bottom-1 right-1 bg-black/60 text-white text-[10px] px-2 py-0.5 rounded">
                      ئالماشتۇرۇش
                    </span>
                  </div>
                ) : (
                  <div className="text-center space-y-1.5 py-3">
                    <Upload className="w-7 h-7 mx-auto text-slate-400" />
                    <span className="text-xs text-slate-600 dark:text-slate-300 block font-medium">
                      {t.uploadImageHint}
                    </span>
                  </div>
                )}
              </label>
            </div>

            {/* Product Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t.productNameLabel}
              </label>
              <input
                type="text"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                placeholder={t.productNamePlaceholder}
                aria-label={t.productNameLabel}
                maxLength={200}
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            {/* Product Brief */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t.productDescLabel}
              </label>
              <textarea
                rows={3}
                value={productDesc}
                onChange={(e) => setProductDesc(e.target.value)}
                placeholder={t.productDescPlaceholder}
                aria-label={t.productDescLabel}
                maxLength={3000}
                className="w-full p-3 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-purple-500 resize-none"
              />
            </div>

            {/* Ratio & Duration Row */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t.videoRatioLabel}
                </label>
                <select
                  value={ratio}
                  onChange={(e) => setRatio(e.target.value)}
                  className="w-full p-2.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white outline-none"
                >
                  <option value="9:16">9:16 (TikTok / Reels)</option>
                  <option value="16:9">16:9 (YouTube)</option>
                  <option value="1:1">1:1 (Square)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t.videoDurationLabel}
                </label>
                <select
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="w-full p-2.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white outline-none"
                >
                  <option value="5s">{t.duration5s}</option>
                  <option value="8s">{t.duration8s}</option>
                  <option value="15s">{t.duration15s}</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || generatingVideo || !productName.trim()}
              className="w-full py-3.5 px-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 disabled:opacity-50 text-white font-semibold text-xs rounded-2xl shadow-lg shadow-purple-500/25 transition flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>{t.generatingVideo}</span>
                </>
              ) : (
                <>
                  <Clapperboard className="w-4 h-4" />
                  <span>{t.generateVideoBtn}</span>
                </>
              )}
            </button>
          </form>

          {error && (
            <div role="alert" className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Right Column: Storyboard & Shots Output */}
        <div className="lg:col-span-7 space-y-4">
          <div className="studio-card p-6 min-h-[460px]">
            
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Film className="w-4 h-4 text-purple-500" />
                <span>{t.storyboardTitle}</span>
              </h3>
              {storyboard && (
                <button
                  onClick={copyScript}
                  className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-300 hover:bg-purple-100 border border-purple-200 dark:border-purple-800 transition font-semibold"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{t.copyScript}</span>
                </button>
              )}
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center p-12 text-center text-slate-500 dark:text-slate-400 space-y-3 animate-pulse">
                <div className="w-14 h-14 rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-500">
                  <Film className="w-7 h-7 animate-spin" />
                </div>
                <p className="text-sm font-semibold">{t.generatingVideo}</p>
                <p className="text-xs text-slate-400 max-w-sm">
                  مەھسۇلاتنىڭ يورۇقلۇقى، كامېرا ھەرىكىتى ۋە ئادەمسىز كۆرۈنۈش تەرتىپى پىلانلىنىۋاتىدۇ...
                </p>
              </div>
            ) : storyboard ? (
              <div className="space-y-6 mt-4">
                
                {/* Header Concept */}
                <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40 space-y-2">
                  <h4 className="font-bold text-purple-900 dark:text-purple-200 text-sm">
                    {storyboard.title || `${productName} ئىلان فىلىمى`}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {storyboard.concept}
                  </p>
                  {storyboard.lightingAndAtmosphere && (
                    <div className="text-[11px] text-purple-700 dark:text-purple-300 pt-1">
                      💡 <strong>يورۇقلۇق ۋە مۇھىت:</strong> {storyboard.lightingAndAtmosphere}
                    </div>
                  )}
                </div>

                {/* Shots list */}
                <div className="space-y-3">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                    كۆرۈنۈشلەر تەرتىپى (Shots List):
                  </span>
                  {storyboard.shots?.map((shot: any, index: number) => (
                    <div
                      key={index}
                      className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 space-y-2"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                          <Camera className="w-3.5 h-3.5 text-purple-500" />
                          <span>{shot.name || `${index + 1}-كۆرۈنۈش`}</span>
                        </span>
                        <span className="font-mono text-purple-600 dark:text-purple-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>{shot.duration}</span>
                        </span>
                      </div>

                      <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
                        <p><strong>كامېرا:</strong> {shot.cameraMotion}</p>
                        <p><strong>كۆرۈنۈش:</strong> {shot.visualDescription}</p>
                        {shot.voiceoverUg && (
                          <p className="text-purple-700 dark:text-purple-300 bg-purple-100/50 dark:bg-purple-950/30 p-2 rounded-lg">
                            🎙 <strong>ئۇيغۇرچە ئاۋاز تېكىستى:</strong> «{shot.voiceoverUg}»
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Veo / Video Model Master Prompt */}
                {storyboard.videoPromptVeo && (
                  <div className="p-3.5 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs space-y-1">
                    <span className="font-semibold text-slate-700 dark:text-slate-300 block">
                      فىلىم ھاسىللاش تەسۋىرى
                    </span>
                    <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                      {storyboard.videoPromptVeo}
                    </p>
                  </div>
                )}
                {videoInput && (
                  <section className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                    <h3 className="text-sm font-bold">{videoTitle}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {videoInput.ratio === '1:1' ? ratioHint : accessHint}
                    </p>
                    {videoInput.ratio !== '1:1' && !geminiApiKey && (
                      <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 text-[11px] text-amber-800 dark:text-amber-200 flex items-center justify-between gap-2 flex-wrap">
                        <span>
                          {language === 'ug'
                            ? 'سىن سېنارىيەسى ھەقسىز؛ MP4 سىن ياساش ئۈچۈن «تەڭشەك» بېتىگە Gemini API ئاچقۇچىڭىزنى كىرگۈزۈڭ.'
                            : 'Storyboards are free; MP4 generation requires a personal Gemini API key in Settings.'}
                        </span>
                        <Link href="/settings" className="font-bold underline whitespace-nowrap">
                          {t.navSettings} →
                        </Link>
                      </div>
                    )}
                    {videoInput.ratio !== '1:1' && !videoUrl && (
                      <button type="button" onClick={() => void generateVideo()} disabled={generatingVideo}
                        className="rounded-xl bg-purple-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
                        {generatingVideo ? progressLabel : generateLabel}
                      </button>
                    )}
                    {videoError && <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">{videoError}</p>}
                    {videoUrl && (
                      <>
                        <video controls playsInline src={videoUrl} aria-label={videoTitle} className="max-h-96 w-full rounded-xl bg-black" />
                        <a href={videoUrl} download="product-video.mp4" className="inline-block text-sm font-semibold text-purple-600 dark:text-purple-400">{downloadLabel}</a>
                      </>
                    )}
                  </section>
                )}
              </div>
            ) : (
              <div className="text-center p-12 text-slate-400 dark:text-slate-500 space-y-3">
                <Clapperboard className="w-12 h-12 mx-auto stroke-1" />
                <p className="text-xs">
                  مەھسۇلات رەسىمى ۋە چۈشەندۈرۈشىنى كىرگۈزۈپ «ھاسىل قىلىش» نى بېسىڭ. سىستېما سىزگە كىنولۇق ئىلان فىلىمى سېنارىيەسى تۈزۈپ بېرىدۇ.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
