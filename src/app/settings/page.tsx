'use client';

import React, { useState, useEffect } from 'react';
import {
  Settings,
  Key,
  Cpu,
  Save,
  Check,
  Shield,
  ExternalLink,
  Sparkles,
  CheckCircle2,
  Globe,
  Lock,
  ArrowRight,
  Trash2,
} from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { DEFAULT_MODELS } from '../../lib/constants';
import { settingsLocales } from '../../locales/pages';

export default function SettingsPage() {
  const {
    t,
    language,
    setLanguage,
    openRouterApiKey,
    setOpenRouterApiKey,
    geminiApiKey,
    setGeminiApiKey,
    selectedModels,
    setModelForCategory,
    resetDefaultModels,
    customModels,
    setCustomModelForCategory,
  } = useSettings();

  const [localOpenRouterKey, setLocalOpenRouterKey] = useState(openRouterApiKey);
  const [localGeminiKey, setLocalGeminiKey] = useState(geminiApiKey);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [keysCleared, setKeysCleared] = useState(false);
  const [batchApplied, setBatchApplied] = useState(false);
  const [testingKeys, setTestingKeys] = useState(false);
  const [keyTestError, setKeyTestError] = useState('');
  const [testResults, setTestResults] = useState<{
    openRouter?: { valid: boolean; message: string };
    gemini?: { valid: boolean; message: string };
  } | null>(null);
  const st = settingsLocales[language];

  // Sync API keys when loaded from localStorage
  useEffect(() => {
    setLocalOpenRouterKey(openRouterApiKey);
  }, [openRouterApiKey]);

  useEffect(() => {
    setLocalGeminiKey(geminiApiKey);
  }, [geminiApiKey]);

  const categories = [
    { key: 'chat', label: t.navChat, desc: st.categoryDesc.chat },
    { key: 'translate', label: t.navTranslate, desc: st.categoryDesc.translate },
    { key: 'image', label: t.navImage, desc: st.categoryDesc.image },
    { key: 'tts', label: t.navTts, desc: st.categoryDesc.tts },
    { key: 'video', label: t.navVideo, desc: st.categoryDesc.video },
    { key: 'ocr', label: t.navOcr, desc: st.categoryDesc.ocr },
    { key: 'writer', label: t.navWriter, desc: st.categoryDesc.writer },
    { key: 'stt', label: t.navStt, desc: st.categoryDesc.stt },
    { key: 'marketing', label: t.navMarketing, desc: st.categoryDesc.marketing },
  ] as const;

  const handleApplyAll = () => {
    resetDefaultModels();
    setBatchApplied(true);
    setTimeout(() => setBatchApplied(false), 3500);
  };

  const handleClearKeys = () => {
    setLocalOpenRouterKey('');
    setLocalGeminiKey('');
    setOpenRouterApiKey('');
    setGeminiApiKey('');
    setTestResults(null);
    setKeyTestError('');
    setKeysCleared(true);
    setTimeout(() => setKeysCleared(false), 3500);
  };

  const handleVerifyKeys = async () => {
    setKeyTestError('');
    setTestResults(null);
    if (!localOpenRouterKey.trim() && !localGeminiKey.trim()) {
      setKeyTestError(st.needKeyForTest);
      return;
    }
    setTestingKeys(true);
    try {
      const res = await fetch('/api/verify-keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          openRouterApiKey: localOpenRouterKey.trim(),
          geminiApiKey: localGeminiKey.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setTestResults(data.results || {});
    } catch (error) {
      setKeyTestError(error instanceof Error ? error.message : st.connectionFail);
    } finally {
      setTestingKeys(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setOpenRouterApiKey(localOpenRouterKey.trim());
    setGeminiApiKey(localGeminiKey.trim());
    
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3500);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-4">
      
      {/* Page Header */}
      <div className="flex items-center justify-between pb-6 border-b border-slate-200 dark:border-slate-800 flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
            <Settings className="w-6 h-6 text-blue-500" />
            <span>{t.navSettings}</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            {st.subtitle}
          </p>
        </div>

        {/* Top Success Badge */}
        {savedSuccess && (
          <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-500/20 animate-bounce">
            <CheckCircle2 className="w-4 h-4" />
            <span>{st.savedToast}</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-8">
        
        {/* Section 0: Language Selection */}
        <div className="studio-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Globe className="w-4 h-4 text-blue-500" />
              <span>{st.langSectionTitle}</span>
            </h2>
            <span className="text-xs text-blue-600 dark:text-blue-400 font-semibold">{st.fontBadge}</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { code: 'ug', label: 'ئۇيغۇرچە', flag: '🌙', desc: 'Uyghurche (RTL)' },
              { code: 'en', label: 'English', flag: '🇬🇧', desc: 'English (LTR)' },
              { code: 'ar', label: 'العربية', flag: '🇸🇦', desc: 'Arabic (RTL)' },
              { code: 'tr', label: 'Türkçe', flag: '🇹🇷', desc: 'Turkish (LTR)' },
            ].map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => setLanguage(item.code as any)}
                className={`p-3.5 rounded-2xl border text-start transition flex flex-col justify-between ${
                  language === item.code
                    ? 'border-blue-500 bg-blue-50/80 dark:bg-blue-950/60 ring-2 ring-blue-500/20'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/50 dark:bg-slate-950/50'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xl">{item.flag}</span>
                  {language === item.code && (
                    <span className="w-5 h-5 rounded-full bg-blue-500 text-white flex items-center justify-center text-xs font-bold">
                      ✓
                    </span>
                  )}
                </div>
                <div className="font-bold text-xs text-slate-900 dark:text-white">
                  {item.label}
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">{item.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Section 1: API Keys */}
        <div className="studio-card p-6 space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Key className="w-4 h-4 text-purple-500" />
              <span>{st.apiKeysTitle}</span>
            </h2>
            <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
              <Shield className="w-3.5 h-3.5" />
              <span>{t.apiKeyNotice}</span>
            </div>
          </div>

          {(openRouterApiKey || geminiApiKey) && (
            <div className="p-3.5 rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/80 flex items-center justify-between gap-3 flex-wrap text-xs text-amber-800 dark:text-amber-200">
              <span>{st.activePersonalKeyBanner}</span>
              <button
                type="button"
                onClick={handleClearKeys}
                className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold flex items-center gap-1.5 whitespace-nowrap transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{st.clearKeysBtn}</span>
              </button>
            </div>
          )}

          {keysCleared && (
            <p role="status" className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              {st.keysClearedToast}
            </p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* OpenRouter Key */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t.openRouterKey}
                </label>
                <a
                  href="https://openrouter.ai/settings/keys"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[11px] text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1"
                >
                  <span>{st.getKeyLink}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <input
                type="password"
                value={localOpenRouterKey}
                onChange={(e) => setLocalOpenRouterKey(e.target.value)}
                placeholder="sk-or-v1-..."
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white font-mono focus:ring-2 focus:ring-purple-500 outline-none"
              />
            </div>

            {/* Gemini Key */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t.geminiKey}
                </label>
                <a
                  href="https://aistudio.google.com/app/apikey"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[11px] text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
                >
                  <span>{st.geminiHint}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <input
                type="password"
                value={localGeminiKey}
                onChange={(e) => setLocalGeminiKey(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white font-mono focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
          </div>

          {/* Test Keys Action & Feedback */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleVerifyKeys}
                disabled={testingKeys}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold rounded-xl transition flex items-center gap-2 border border-slate-200 dark:border-slate-700 disabled:opacity-50"
              >
                <Sparkles className="w-3.5 h-3.5 text-purple-500" />
                <span>{testingKeys ? st.testingKeysBtn : st.testKeysBtn}</span>
              </button>
              {(localOpenRouterKey || localGeminiKey) && !(openRouterApiKey || geminiApiKey) && (
                <button
                  type="button"
                  onClick={handleClearKeys}
                  className="px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{st.clearKeysBtn}</span>
                </button>
              )}
            </div>

            {keyTestError && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{keyTestError}</p>}
            {testResults && (
              <div className="flex flex-col sm:flex-row gap-2 text-xs">
                {testResults.openRouter && (
                  <div
                    className={`px-3 py-1.5 rounded-lg border flex items-center gap-1.5 ${
                      testResults.openRouter.valid
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                        : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                    }`}
                  >
                    <span>OpenRouter: {testResults.openRouter.message}</span>
                  </div>
                )}
                {testResults.gemini && (
                  <div
                    className={`px-3 py-1.5 rounded-lg border flex items-center gap-1.5 ${
                      testResults.gemini.valid
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                        : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                    }`}
                  >
                    <span>Gemini: {testResults.gemini.message}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Section 2: Model Routing for Each Feature */}
        <div className="studio-card p-6 space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Cpu className="w-4 h-4 text-blue-500" />
                <span>{st.modelRoutingTitle}</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {st.modelRoutingDesc}
              </p>
            </div>

            {/* Batch Button with Live Status */}
            <button
              type="button"
              onClick={handleApplyAll}
              className={`px-5 py-3 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg transition transform active:scale-95 ${
                batchApplied
                  ? 'bg-emerald-600 text-white ring-2 ring-emerald-400 ring-offset-2 dark:ring-offset-slate-900'
                  : 'bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 text-white shadow-blue-500/25'
              }`}
            >
              {batchApplied ? (
                <>
                  <CheckCircle2 className="w-4 h-4 animate-bounce" />
                  <span>{st.batchAppliedBtn}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 animate-pulse" />
                  <span>{st.batchApplyBtn}</span>
                </>
              )}
            </button>
          </div>

          {/* Model cards */}
          <div className="space-y-5">
            {categories.map((cat) => {
              const currentModel = selectedModels[cat.key];
              const presets = DEFAULT_MODELS[cat.key] || [];
              const isCustomSelected = !presets.some((m) => m.id === currentModel);

              return (
                <div
                  key={cat.key}
                  className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 space-y-3"
                >
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <span className="font-bold text-sm text-slate-900 dark:text-white">
                        {cat.label}
                      </span>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {cat.desc}
                      </p>
                    </div>

                    <span className="text-[11px] font-mono px-3 py-1 rounded-xl bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 font-semibold border border-blue-200/50 dark:border-blue-800/50">
                      {currentModel}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    {/* Preset Selector */}
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 block mb-1">
                        {st.presetSelectLabel}
                      </label>
                      <select
                        value={currentModel}
                        onChange={(e) => {
                          setModelForCategory(cat.key, e.target.value);
                          setCustomModelForCategory(cat.key, '');
                        }}
                        className="w-full p-2.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        {presets.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name} ({m.provider})
                          </option>
                        ))}
                        {isCustomSelected && (
                          <option value={currentModel}>{st.customOptionPrefix} {currentModel}</option>
                        )}
                      </select>
                    </div>

                    {/* Custom Model ID Entry */}
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 block mb-1">
                        {st.customInputLabel}
                      </label>
                      <input
                        type="text"
                        value={customModels[cat.key] || ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          setCustomModelForCategory(cat.key, val);
                          if (val.trim()) setModelForCategory(cat.key, val.trim());
                        }}
                        placeholder={st.customInputPlaceholder}
                        className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-mono outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Save Bar with Immediate Visual State */}
        <div className="flex items-center justify-between p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex-wrap gap-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {savedSuccess ? (
              <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1.5 animate-pulse">
                <CheckCircle2 className="w-4 h-4" />
                <span>{st.saveBarSaved}</span>
              </span>
            ) : (
              <span>{st.saveBarPrompt}</span>
            )}
          </div>

          <button
            type="submit"
            className={`px-8 py-3.5 rounded-2xl text-white font-bold text-sm shadow-lg transition transform active:scale-95 flex items-center gap-2 ${
              savedSuccess
                ? 'bg-emerald-600 hover:bg-emerald-700 ring-2 ring-emerald-400 shadow-emerald-500/25'
                : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-blue-500/25'
            }`}
          >
            {savedSuccess ? (
              <>
                <Check className="w-4 h-4 animate-bounce" />
                <span>{st.saveBtnDone}</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>{t.saveSettings}</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
