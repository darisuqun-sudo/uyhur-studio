'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  MessageSquare,
  Send,
  Trash2,
  Copy,
  Check,
  Volume2,
  Sparkles,
  Bot,
  User,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { ModelBadge } from '../../components/ModelBadge';
import { ChatMessage } from '../../types';

export default function ChatPage() {
  const { t, selectedModels, openRouterApiKey, geminiApiKey, addHistory } = useSettings();

  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [persona, setPersona] = useState('assistant');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const messageListRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef<AbortController | null>(null);

  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 0) {
        return [
          {
            id: 'welcome',
            role: 'assistant',
            content: t.welcomeChatMessage,
            timestamp: Date.now(),
            model: selectedModels.chat,
          },
        ];
      }
      return prev.map((m) =>
        m.id === 'welcome'
          ? { ...m, content: t.welcomeChatMessage, model: selectedModels.chat }
          : m
      );
    });
  }, [t.welcomeChatMessage, selectedModels.chat]);

  useEffect(() => {
    return () => {
      requestRef.current?.abort();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    const list = messageListRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages, loading]);

  const personas = [
    { id: 'assistant', label: t.chatAssistantRole },
    { id: 'translator', label: t.chatTranslatorRole },
    { id: 'tutor', label: t.chatTutorRole },
    { id: 'writer', label: t.chatCreativeRole },
  ];

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || requestRef.current) return;
    const request = new AbortController();
    requestRef.current = request;

    const userMsg: ChatMessage = {
      id: Math.random().toString(36).substring(2, 9),
      role: 'user',
      content: input.trim(),
      timestamp: Date.now(),
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setLoading(true);
    setError(null);

    try {
      const systemInstructionMap: Record<string, string> = {
        assistant:
          'You are a smart, polite, and helpful AI assistant proficient in Uyghur and English. Reply fluently in natural Uyghur Arabic script when prompted in Uyghur.',
        translator:
          'You are a professional literary and linguistic translation expert. Provide accurate translations and cross-cultural explanations.',
        tutor:
          'You are a patient and inspiring teacher. Explain concepts step by step in clear, simple, and engaging language.',
        writer:
          'You are a creative writer and poet. Express thoughts with artistic flair, vivid metaphors, and literary elegance.',
      };

      const context: Pick<ChatMessage, 'role' | 'content'>[] = [];
      const encoder = new TextEncoder();
      let remaining = 200 * 1024;
      for (const { role, content } of newMessages.filter((message) => message.id !== 'welcome').slice(-24).reverse()) {
        const message = { role, content: content.slice(0, 12_000) };
        remaining -= encoder.encode(JSON.stringify(message)).length + 1;
        if (remaining < 0) break;
        context.unshift(message);
      }
      const apiMessages = [{ role: 'system', content: systemInstructionMap[persona] || systemInstructionMap.assistant }, ...context];

      const res = await fetch('/api/chat', {
        method: 'POST',
        signal: request.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: apiMessages,
          model: selectedModels.chat,
          openRouterApiKey,
          geminiApiKey,
          apiKey: openRouterApiKey || geminiApiKey,
        }),
      });

      const data = await res.json();
      if (request.signal.aborted) return;
      if (!res.ok) throw new Error(data.error || 'Chat request failed');

      const botMsg: ChatMessage = {
        id: Math.random().toString(36).substring(2, 9),
        role: 'assistant',
        content: data.reply,
        timestamp: Date.now(),
        model: data.model,
      };

      setMessages((prev) => [...prev, botMsg]);

      // Save to history
      addHistory({
        type: 'chat',
        title: userMsg.content.slice(0, 35) + '...',
        input: userMsg.content,
        output: data.reply,
        modelUsed: data.model || selectedModels.chat,
      });
    } catch (err: any) {
      if (request.signal.aborted) return;
      setError(err.message || 'خاتالىق كۆرۈلدى');
      setMessages((current) => current.filter((message) => message.id !== userMsg.id));
      setInput((current) => current || userMsg.content);
    } finally {
      if (requestRef.current === request) {
        requestRef.current = null;
        setLoading(false);
      }
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setError(t.copyFailed);
    }
  };

  const handleSpeak = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(utterance);
  };

  const handleClear = () => {
    requestRef.current?.abort();
    requestRef.current = null;
    setLoading(false);
    setError(null);
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content: t.welcomeChatMessage,
        timestamp: Date.now(),
        model: selectedModels.chat,
      },
    ]);
  };

  return (
    <div className="flex min-h-[28rem] h-[calc(100dvh-7rem)] flex-col gap-4 sm:gap-6">
      
      {/* Model Selector Badge */}
      <ModelBadge category="chat" />

      {/* Persona Strip & Clear Bar */}
      <div className="flex items-center justify-between studio-strip p-3 px-4 flex-wrap gap-2">
        <div className="flex min-w-0 max-w-full items-center gap-2 overflow-x-auto pb-1">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap">
            رول:
          </span>
          {personas.map((p) => (
            <button
              key={p.id}
              onClick={() => setPersona(p.id)}
              className={`px-3 py-1 rounded-xl text-xs font-medium whitespace-nowrap transition ${
                persona === p.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <button
          onClick={handleClear}
          className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-red-500 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          title={t.clearChat}
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>{t.clearChat}</span>
        </button>
      </div>

      {/* Messages Scroll Area */}
      <div ref={messageListRef} role="log" className="min-h-0 flex-1 overflow-y-auto studio-card p-3 sm:p-6 space-y-5">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
            >
              <div
                className={`w-9 h-9 rounded-2xl flex items-center justify-center flex-shrink-0 text-white shadow-sm ${
                  isUser
                    ? 'bg-slate-700 dark:bg-slate-600'
                    : 'bg-gradient-to-tr from-blue-600 to-indigo-600'
                }`}
              >
                {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div
                className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                  isUser
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="whitespace-pre-wrap">{msg.content}</div>

                {/* Footer tools on bot messages */}
                {!isUser && msg.id !== 'welcome' && (
                  <div className="mt-3 pt-2 border-t border-slate-200/60 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
                    <span className="font-mono text-[10px]">
                      {msg.model || selectedModels.chat}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleSpeak(msg.content)}
                        className="p-1 hover:text-blue-500 transition rounded"
                        title="ئاڭلاش"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleCopy(msg.id, msg.content)}
                        className="p-1 hover:text-blue-500 transition rounded"
                        title="كۆچۈرۈش"
                      >
                        {copiedId === msg.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-blue-600 text-white flex items-center justify-center">
              <Bot className="w-4 h-4" />
            </div>
            <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-500 flex items-center gap-2">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-500" />
              <span>جاۋاب تەييارلىنىۋاتىدۇ...</span>
            </div>
          </div>
        )}

      </div>

      {error && (
        <div role="alert" className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Input Box */}
      <form onSubmit={handleSend} className="relative">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t.chatPlaceholder}
          maxLength={12000}
          className="w-full py-4 pe-14 ps-5 text-xs sm:text-sm rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-md focus:ring-2 focus:ring-blue-500 outline-none"
        />
        <button
          type="submit"
          aria-label={t.send}
          disabled={loading || !input.trim()}
          className="absolute end-2 top-2 bottom-2 px-3.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white rounded-xl shadow-sm transition flex items-center justify-center"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
