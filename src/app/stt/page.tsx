'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Radio,
  Mic,
  Square,
  Copy,
  Check,
  RefreshCw,
  AlertCircle,
  Sparkles,
  Languages,
  Upload,
  Trash2,
} from 'lucide-react';
import Link from 'next/link';
import { useSettings } from '../../context/SettingsContext';
import { ModelBadge } from '../../components/ModelBadge';
import { containsNonArabicLetters, convertToUyghurArabicScript } from '../../lib/uyghur-script';

export default function STTPage() {
  const { t, selectedModels, openRouterApiKey, geminiApiKey, addHistory } = useSettings();

  const [isRecording, setIsRecording] = useState(false);
  const [speechLang, setSpeechLang] = useState('ug-CN');
  const [transcript, setTranscript] = useState('');
  const [refinedText, setRefinedText] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const latestRawTranscriptRef = useRef<string>('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isUyghurMode = speechLang === 'ug-CN';

  // Ensure any existing transcript is immediately converted if user switches to Uyghur mode
  useEffect(() => {
    if (isUyghurMode) {
      if (transcript && containsNonArabicLetters(transcript)) {
        const converted = convertToUyghurArabicScript(transcript);
        setTranscript(converted);
      }
      if (refinedText && containsNonArabicLetters(refinedText)) {
        const converted = convertToUyghurArabicScript(refinedText);
        setRefinedText(converted);
      }
    }
  }, [isUyghurMode, transcript, refinedText]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = speechLang;

        recognition.onresult = (event: any) => {
          let fullText = '';
          for (let i = 0; i < event.results.length; i++) {
            fullText += event.results[i][0].transcript + ' ';
          }
          const rawTrimmed = fullText.trim();
          if (rawTrimmed) {
            latestRawTranscriptRef.current = rawTrimmed;
            const formatted =
              speechLang === 'ug-CN'
                ? convertToUyghurArabicScript(rawTrimmed)
                : rawTrimmed;
            setTranscript(formatted);
            setRefinedText(formatted);
          }
        };

        recognition.onerror = (event: any) => {
          console.warn('Speech recognition warning:', event.error);
          if (event.error === 'not-allowed') {
            setError('مىكروفون ئىشلىتىش رۇخسىتى بېرىلمىدى. توركۆرگۈچ تەڭشىكىدىن مىكروفونغا يول قويۇڭ.');
            setIsRecording(false);
          }
        };

        recognition.onend = () => {
          setIsRecording(false);
        };

        recognitionRef.current = recognition;
      }
    }
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch {}
      }
    };
  }, [speechLang]);

  const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        const base64 = result.includes(',') ? result.split(',')[1] : result;
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  const processAudioOrTranscript = async (params: {
    audioBase64?: string;
    mimeType?: string;
    rawText?: string;
  }) => {
    const rawToProcess = (params.rawText ?? latestRawTranscriptRef.current) || transcript;
    if (!params.audioBase64 && !rawToProcess.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/stt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          audioBase64: params.audioBase64,
          mimeType: params.mimeType || 'audio/webm',
          rawTranscript: rawToProcess,
          language: speechLang,
          model: selectedModels.stt,
          openRouterApiKey,
          geminiApiKey,
          apiKey: openRouterApiKey || geminiApiKey,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'ئاۋازنى يېزىققا ئايلاندۇرۇش مەغلۇپ بولدى');

      const finalTranscript =
        speechLang === 'ug-CN'
          ? convertToUyghurArabicScript(data.transcript || rawToProcess)
          : data.transcript || rawToProcess;

      const finalRefined =
        speechLang === 'ug-CN'
          ? convertToUyghurArabicScript(data.refinedText || finalTranscript)
          : data.refinedText || finalTranscript;

      setTranscript(finalTranscript);
      setRefinedText(finalRefined);

      addHistory({
        type: 'stt',
        title: `ئاۋازدىن تېكىستكە: ${finalRefined.slice(0, 30)}...`,
        input: finalTranscript,
        output: finalRefined,
        modelUsed: selectedModels.stt,
      });
    } catch (err: any) {
      if (speechLang === 'ug-CN' && rawToProcess.trim()) {
        const localConverted = convertToUyghurArabicScript(rawToProcess.trim());
        setTranscript(localConverted);
        setRefinedText(localConverted);
      } else {
        setError(err.message || 'خاتالىق كۆرۈلدى');
      }
    } finally {
      setLoading(false);
    }
  };

  const startRecording = async () => {
    setError(null);
    latestRawTranscriptRef.current = '';
    audioChunksRef.current = [];

    // 1. Start MediaRecorder for high-accuracy multimodal audio capture
    if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const recorder = new MediaRecorder(stream);
        recorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) {
            audioChunksRef.current.push(e.data);
          }
        };
        recorder.onstop = async () => {
          stream.getTracks().forEach((track) => track.stop());
          if (audioChunksRef.current.length > 0) {
            const audioBlob = new Blob(audioChunksRef.current, {
              type: recorder.mimeType || 'audio/webm',
            });
            try {
              const base64 = await blobToBase64(audioBlob);
              await processAudioOrTranscript({
                audioBase64: base64,
                mimeType: recorder.mimeType || 'audio/webm',
                rawText: latestRawTranscriptRef.current || transcript,
              });
            } catch {}
          }
        };
        recorder.start();
        mediaRecorderRef.current = recorder;
      } catch (err) {
        console.warn('MediaRecorder start warning:', err);
      }
    }

    // 2. Start live Web Speech Recognition with instant Uyghur Arabic script conversion
    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
        setIsRecording(true);
      } catch {
        setIsRecording(true);
      }
    } else {
      setIsRecording(true);
      setTimeout(() => {
        const demoUyghur =
          'ئەسسالامۇئەلەيكۇم! بۈگۈن ھاۋا ئىنتايىن ئوچۇق ۋە كۆڭۈللۈك، بىز يېڭى پىلانلارنى ئەمەلىيلەشتۈرۈۋاتىمىز.';
        setTranscript(demoUyghur);
        setRefinedText(demoUyghur);
        setIsRecording(false);
      }, 2500);
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {}
    }
    setIsRecording(false);
  };

  const handleAudioFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);

    if (file.size > 15 * 1024 * 1024) {
      setError('ئاۋاز ھۆججىتى بەك چوڭ (ئەڭ چوڭ بولغاندا 15MB غىچە يۈكلەڭ).');
      return;
    }

    try {
      setLoading(true);
      const base64 = await blobToBase64(file);
      await processAudioOrTranscript({
        audioBase64: base64,
        mimeType: file.type || 'audio/mp3',
        rawText: transcript,
      });
    } catch {
      setError('ئاۋاز ھۆججىتىنى ئوقۇشتا خاتالىق كۆرۈلدى.');
      setLoading(false);
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Manual or button-triggered Uyghur Arabic Script conversion + AI refinement
  const refineTranscription = async () => {
    const textToClean = transcript.trim();
    if (!textToClean) return;

    // Immediately convert Cyrillic/Latin to Uyghur Arabic script in UI
    if (isUyghurMode) {
      const instantUyghur = convertToUyghurArabicScript(textToClean);
      setTranscript(instantUyghur);
      setRefinedText(instantUyghur);
      await processAudioOrTranscript({ rawText: instantUyghur });
    } else {
      await processAudioOrTranscript({ rawText: textToClean });
    }
  };

  const handleTranscriptChange = (val: string) => {
    if (isUyghurMode && containsNonArabicLetters(val)) {
      const converted = convertToUyghurArabicScript(val);
      setTranscript(converted);
      setRefinedText(converted);
    } else {
      setTranscript(val);
      if (!refinedText) setRefinedText(val);
    }
  };

  const handleCopy = () => {
    const rawOut = refinedText || transcript;
    if (!rawOut) return;
    const text = isUyghurMode ? convertToUyghurArabicScript(rawOut) : rawOut;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClear = () => {
    setTranscript('');
    setRefinedText('');
    latestRawTranscriptRef.current = '';
    setError(null);
  };

  const displayOutput = isUyghurMode
    ? convertToUyghurArabicScript(refinedText || transcript)
    : refinedText || transcript;

  return (
    <div className="space-y-6">
      {/* Model Selector Badge */}
      <ModelBadge category="stt" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Recording Controls */}
        <div className="lg:col-span-5 space-y-6 bg-white dark:bg-slate-900/80 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm text-center">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center justify-center gap-2">
              <Radio className="w-5 h-5 text-rose-500 animate-pulse" />
              <span>{t.featureSttTitle}</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {t.featureSttDesc}
            </p>
          </div>

          {/* Speech Language Selector */}
          <div className="space-y-2">
            <div className="flex items-center justify-center gap-2 flex-wrap">
              {[
                { code: 'ug-CN', label: 'ئۇيغۇرچە (ئەرەب يېزىقى)' },
                { code: 'en-US', label: 'English' },
                { code: 'tr-TR', label: 'Türkçe' },
                { code: 'ar-SA', label: 'العربية' },
                { code: 'zh-CN', label: '中文' },
              ].map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setSpeechLang(l.code)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                    speechLang === l.code
                      ? 'bg-gradient-to-r from-rose-600 to-pink-600 text-white shadow-md shadow-rose-500/20'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
            {isUyghurMode && (
              <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                ✓ كىرىل ۋە لاتىن ھەرپلىرى ئاپتوماتىك ئۇيغۇر ئەرەب يېزىقىغا (كونا يېزىققا) ئايلاندۇرۇلىدۇ
              </p>
            )}
          </div>

          {/* Big Mic Button & Audio Upload */}
          <div className="py-4 flex flex-col items-center justify-center space-y-4">
            <button
              type="button"
              onClick={isRecording ? stopRecording : startRecording}
              className={`w-28 h-28 rounded-full flex items-center justify-center transition transform active:scale-95 shadow-xl ${
                isRecording
                  ? 'bg-rose-600 text-white animate-pulse ring-8 ring-rose-500/20 shadow-rose-500/30'
                  : 'bg-gradient-to-tr from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white shadow-rose-500/25'
              }`}
            >
              {isRecording ? <Square className="w-10 h-10" /> : <Mic className="w-10 h-10" />}
            </button>

            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
              {isRecording
                ? 'ئاۋاز ئېلىنىۋاتىدۇ... (توختىتىش ئۈچۈن بېسىڭ)'
                : 'سۆزلەش ئۈچۈن مىكروفوننى بېسىڭ'}
            </span>

            {/* Audio File Upload */}
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*"
                onChange={handleAudioFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={loading || isRecording}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300 transition disabled:opacity-50"
              >
                <Upload className="w-3.5 h-3.5 text-rose-500" />
                <span>ئاۋاز ھۆججىتى يۈكلەش (.mp3 / .wav / .m4a)</span>
              </button>
            </div>
          </div>

          {/* Transcription Input / Manual Fallback */}
          <div className="text-start space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                ئاڭلانغان دەسلەپكى تېكىست (ئۇيغۇر ئەرەب يېزىقى):
              </label>
              {transcript && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="text-[11px] text-slate-400 hover:text-rose-500 flex items-center gap-1 transition"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>تازىلاش</span>
                </button>
              )}
            </div>
            <textarea
              rows={4}
              dir={isUyghurMode || speechLang === 'ar-SA' ? 'rtl' : 'ltr'}
              value={isUyghurMode ? convertToUyghurArabicScript(transcript) : transcript}
              onChange={(e) => handleTranscriptChange(e.target.value)}
              placeholder="سۆزلىگەن ئاۋاز تېكىستى بۇ يەردە ئۇيغۇر ئەرەب يېزىقىدا كۆرۈنىدۇ..."
              className="w-full p-3.5 text-xs sm:text-sm rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white outline-none leading-relaxed resize-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          <button
            type="button"
            onClick={refineTranscription}
            disabled={!transcript.trim() || loading}
            className="w-full py-3.5 px-4 bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 disabled:opacity-50 text-white font-bold text-xs rounded-2xl shadow-md shadow-rose-500/20 transition flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>ئۇيغۇر ئەرەب يېزىقىدا رەتلىنىۋاتىدۇ...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span>ئۇيغۇر ئەرەب يېزىقىدا ئىملا ۋە تىنىش بەلگىلىرىنى رەتلەش</span>
              </>
            )}
          </button>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Right Column: Refined & Formatted Text */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white dark:bg-slate-900/80 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm min-h-[460px] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-rose-500" />
                  <span>تەييارلانغان تېكىست (ئۇيغۇر ئەرەب يېزىقى)</span>
                </h3>

                {displayOutput && (
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-300 hover:bg-rose-100 transition font-semibold"
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copied ? 'كۆچۈرۈلدى!' : 'كۆچۈرۈش'}</span>
                  </button>
                )}
              </div>

              <div
                dir={isUyghurMode || speechLang === 'ar-SA' ? 'rtl' : 'ltr'}
                className="mt-4 min-h-[280px] text-sm sm:text-base leading-loose overflow-y-auto whitespace-pre-wrap text-slate-900 dark:text-slate-100"
              >
                {displayOutput ? (
                  <div className="p-5 rounded-2xl bg-slate-50/70 dark:bg-slate-950/70 border border-slate-100 dark:border-slate-800 font-uyghur">
                    {displayOutput}
                  </div>
                ) : (
                  <div className="text-center py-16 text-slate-400 dark:text-slate-500 space-y-2">
                    <Radio className="w-12 h-12 mx-auto stroke-1" />
                    <p className="text-xs">
                      مىكروفوننى بېسىپ سۆزلەڭ، نۇتۇق دەرھال ئۆلچەملىك ئۇيغۇر ئەرەب يېزىقىغا ئايلىنىدۇ.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {displayOutput && (
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs flex-wrap gap-2">
                <span className="text-slate-400">{displayOutput.length} ھەرپ</span>
                <Link
                  href="/translate"
                  onClick={() => {
                    try {
                      sessionStorage.setItem('aqil_transfer_text', displayOutput);
                    } catch {}
                  }}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-300 hover:bg-blue-100 border border-blue-200 dark:border-blue-900 transition font-semibold"
                >
                  <Languages className="w-3.5 h-3.5" />
                  <span>تەرجىمىگە كۆچۈرۈش</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
