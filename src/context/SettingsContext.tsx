'use client';

import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { Language, Theme, HistoryItem, FeatureCategory } from '../types';
import { ug } from '../locales/ug';
import { en } from '../locales/en';
import { ar } from '../locales/ar';
import { tr } from '../locales/tr';
import { DEFAULT_SELECTED_MODELS } from '../lib/constants';
import { browserHistory } from '../lib/browser-history';
import { useAuth } from './AuthContext';

interface SettingsContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  openRouterApiKey: string;
  setOpenRouterApiKey: (key: string) => void;
  geminiApiKey: string;
  setGeminiApiKey: (key: string) => void;
  selectedModels: Record<FeatureCategory, string>;
  setModelForCategory: (category: FeatureCategory, modelId: string) => void;
  resetDefaultModels: () => void;
  customModels: Record<FeatureCategory, string>;
  setCustomModelForCategory: (category: FeatureCategory, modelId: string) => void;
  history: HistoryItem[];
  addHistory: (item: Omit<HistoryItem, 'id' | 'timestamp'>) => void;
  removeHistoryItem: (id: string) => void;
  clearHistory: () => void;
  t: typeof ug;
  isMounted: boolean;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>('ug');
  const [theme, setThemeState] = useState<Theme>('dark');
  const [openRouterApiKey, setOpenRouterApiKeyState] = useState<string>('');
  const [geminiApiKey, setGeminiApiKeyState] = useState<string>('');
  const [selectedModels, setSelectedModelsState] = useState<Record<FeatureCategory, string>>(DEFAULT_SELECTED_MODELS);
  const [customModels, setCustomModelsState] = useState<Record<FeatureCategory, string>>({
    chat: '',
    translate: '',
    image: '',
    tts: '',
    video: '',
    ocr: '',
    writer: '',
    stt: '',
    marketing: '',
  });
  const { user, isLoading } = useAuth();
  const scope = user?.id ?? 'guest';
  const scopeRef = useRef(scope);
  const [storedHistory, setHistoryState] = useState<{ scope: string; items: HistoryItem[] }>();
  const history = !isLoading && storedHistory?.scope === scope ? storedHistory.items : [];
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    scopeRef.current = scope;
    if (isLoading) return;
    let active = true;
    void browserHistory(scope).then((items) => {
      if (active) setHistoryState((current) => current?.scope === scope ? current : { scope, items });
    }).catch(() => {});
    return () => { active = false; };
  }, [scope, isLoading]);

  useEffect(() => {
    setIsMounted(true);
    try {
      if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
        navigator.serviceWorker.getRegistrations().then((registrations) => {
          for (const reg of registrations) {
            if (reg.active?.scriptURL?.includes('dev-sw.js')) {
              reg.unregister();
            }
          }
        }).catch(() => {});
      }

      const savedLang = localStorage.getItem('app_language') as Language;
      if (savedLang && (savedLang === 'ug' || savedLang === 'en' || savedLang === 'ar' || savedLang === 'tr')) {
        setLanguageState(savedLang);
      }

      const savedTheme = localStorage.getItem('app_theme') as Theme;
      if (savedTheme === 'light' || savedTheme === 'dark') {
        setThemeState(savedTheme);
      }

      const savedOpenRouterKey = localStorage.getItem('app_openrouter_key');
      if (savedOpenRouterKey) setOpenRouterApiKeyState(savedOpenRouterKey);

      const savedGeminiKey = localStorage.getItem('app_gemini_key');
      if (savedGeminiKey) setGeminiApiKeyState(savedGeminiKey);

      const savedModels = localStorage.getItem('app_selected_models');
      const defaults = { ...DEFAULT_SELECTED_MODELS };
      if (savedModels) {
        const stored = JSON.parse(savedModels);
        for (const category of Object.keys(defaults) as FeatureCategory[]) {
          if (typeof stored?.[category] === 'string' && stored[category].trim()) {
            defaults[category] = stored[category];
          }
        }
        if (defaults.image === 'google/gemini-3.8-flash' || defaults.image === 'google/gemini-3.1-flash-image') defaults.image = DEFAULT_SELECTED_MODELS.image;
        if (['google/gemini-3.8-flash', 'gemini-direct:gemini-3.8-flash', 'gemini-direct:gemini-2.5-flash-preview-tts', 'gemini-direct:gemini-2.5-pro-preview-tts'].includes(defaults.tts)) defaults.tts = DEFAULT_SELECTED_MODELS.tts;
        if (defaults.video === 'google/veo-2.0-generate-001') defaults.video = DEFAULT_SELECTED_MODELS.video;
        for (const category of Object.keys(defaults) as FeatureCategory[]) {
          if (defaults[category] === 'gemini-direct:gemini-2.5-flash') {
            defaults[category] = DEFAULT_SELECTED_MODELS[category];
          }
        }
        setSelectedModelsState(defaults);
      }

      const savedCustomModels = localStorage.getItem('app_custom_models');
      if (savedCustomModels) {
        const stored = JSON.parse(savedCustomModels);
        setCustomModelsState((current) => ({ ...current, ...stored }));
      }

    } catch (e) {
      console.error('Error loading settings from localStorage', e);
    }
  }, []);

  useEffect(() => {
    let active = true;
    void fetch('/api/models', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((payload: { models?: Partial<Record<FeatureCategory, string>> | null } | null) => {
        if (!active || !payload?.models) return;
        setSelectedModelsState((current) => {
          const updated = { ...current };
          for (const [key, modelId] of Object.entries(payload.models || {})) {
            const category = key as FeatureCategory;
            if (
              Object.hasOwn(DEFAULT_SELECTED_MODELS, category) &&
              current[category] === DEFAULT_SELECTED_MODELS[category] &&
              typeof modelId === 'string' &&
              modelId !== 'google/gemini-3.8-flash'
            ) {
              updated[category] = modelId;
            }
          }
          return updated;
        });
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!isMounted) return;
    const isRtl = language === 'ug' || language === 'ar';
    document.documentElement.lang = language;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    document.body.classList.add('font-uyghur', 'font-ekran');
  }, [language, isMounted]);

  useEffect(() => {
    if (!isMounted) return;
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme, isMounted]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem('app_language', lang);
    } catch {}
    if (typeof document !== 'undefined') {
      const isRtl = lang === 'ug' || lang === 'ar';
      document.documentElement.lang = lang;
      document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    }
  };

  const setTheme = (th: Theme) => {
    setThemeState(th);
    try {
      localStorage.setItem('app_theme', th);
    } catch {}
  };

  const setOpenRouterApiKey = (key: string) => {
    setOpenRouterApiKeyState(key);
    try {
      localStorage.setItem('app_openrouter_key', key);
    } catch {}
  };

  const setGeminiApiKey = (key: string) => {
    setGeminiApiKeyState(key);
    try {
      localStorage.setItem('app_gemini_key', key);
    } catch {}
  };

  const setModelForCategory = (category: FeatureCategory, modelId: string) => {
    setSelectedModelsState((prev) => {
      const updated = { ...prev, [category]: modelId };
      try {
        localStorage.setItem('app_selected_models', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const resetDefaultModels = () => {
    const clearedCustom: Record<FeatureCategory, string> = {
      chat: '',
      translate: '',
      image: '',
      tts: '',
      video: '',
      ocr: '',
      writer: '',
      stt: '',
      marketing: '',
    };
    setSelectedModelsState(DEFAULT_SELECTED_MODELS);
    setCustomModelsState(clearedCustom);
    try {
      localStorage.setItem('app_selected_models', JSON.stringify(DEFAULT_SELECTED_MODELS));
      localStorage.setItem('app_custom_models', JSON.stringify(clearedCustom));
    } catch {}
  };

  const setCustomModelForCategory = (category: FeatureCategory, modelId: string) => {
    setCustomModelsState((prev) => {
      const updated = { ...prev, [category]: modelId };
      try {
        localStorage.setItem('app_custom_models', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const updateHistory = (update: (items: HistoryItem[]) => HistoryItem[]) => {
    if (scopeRef.current === scope) {
      setHistoryState((current) => ({ scope, items: update(current?.scope === scope ? current.items : []) }));
    }
    void browserHistory(scope, update).then((items) => {
      if (scopeRef.current === scope) setHistoryState({ scope, items });
    }).catch(() => {});
  };

  const addHistory = (item: Omit<HistoryItem, 'id' | 'timestamp'>) => {
    const newItem: HistoryItem = {
      ...item,
      id: Math.random().toString(36).substring(2, 9),
      timestamp: Date.now(),
    };
    updateHistory((items) => [newItem, ...items].slice(0, 100));
  };

  const removeHistoryItem = (id: string) => {
    updateHistory((items) => items.filter((item) => item.id !== id));
  };

  const clearHistory = () => {
    updateHistory(() => []);
  };

  const locales: Record<Language, typeof ug> = { ug, en, ar, tr };
  const t = locales[language] || ug;

  return (
    <SettingsContext.Provider
      value={{
        language,
        setLanguage,
        theme,
        setTheme,
        openRouterApiKey,
        setOpenRouterApiKey,
        geminiApiKey,
        setGeminiApiKey,
        selectedModels,
        setModelForCategory,
        resetDefaultModels,
        customModels,
        setCustomModelForCategory,
        history,
        addHistory,
        removeHistoryItem,
        clearHistory,
        t,
        isMounted,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
