'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  MessageSquare,
  X,
  Send,
  Sparkles,
  Bot,
  User,
  Volume2,
  Copy,
  Check,
  RefreshCw,
  Maximize2,
  Minimize2,
  Zap,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSettings } from '../context/SettingsContext';

interface MiniChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

export const FloatingChatbot: React.FC = () => {
  const pathname = usePathname();
  const { language, selectedModels, openRouterApiKey, geminiApiKey, addHistory } = useSettings();
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<MiniChatMessage[]>([
    {
      id: 'init-1',
      role: 'assistant',
      content: 'ئەسسالامۇئەلەيكۇم! مەن ئاقىل ياردەمچىڭىز. سىزگە قانداق ياردەم بېرەلەيمەن؟',
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const isRtl = language === 'ug' || language === 'ar';

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const quickPrompts = [
    { label: '🌐 تېز تەرجىمە', prompt: 'تۆۋەندىكى تېكىستنى ئۇيغۇرچىغا چىرايلىق تەرجىمە قىلىپ بەر:' },
    { label: '✍️ ئىملا تۈزىتىش', prompt: 'مۇنۇ ئۇيغۇرچە جۈملىنىڭ ئىملا خاتالىقىنى تۈزىتىپ بەر:' },
    { label: '📢 ئىلان پىلانلاش', prompt: 'TikTok ئۈچۈن قىزىقارلىق سېتىش ئىلان تېمىسى تۈزۈپ بەر.' },
    { label: '💡 ئەقلىي ئىجادىيەت', prompt: 'سۈنئىي ئىدراك تەرەققىياتى ھەققىدە قىسقا ماقالە يېزىپ بەر.' },
  ];

  const handleSend = async (customText?: string) => {
    const textToSend = customText || input;
    if (!textToSend.trim() || loading) return;

    const userMsg: MiniChatMessage = {
      id: Math.random().toString(36).substring(2, 9),
      role: 'user',
      content: textToSend.trim(),
    };

    const updated = [...messages, userMsg];
    setMessages(updated);
    if (!customText) setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updated.map((m) => ({ role: m.role, content: m.content })),
          model: selectedModels.chat || 'google/gemini-3.8-flash',
          openRouterApiKey,
          geminiApiKey,
          apiKey: openRouterApiKey || geminiApiKey,
        }),
      });

      const data = await res.json();
      const replyContent = data.reply || 'جاۋاب ئېلىشتا كاشىلا كۆرۈلدى.';

      const botMsg: MiniChatMessage = {
        id: Math.random().toString(36).substring(2, 9),
        role: 'assistant',
        content: replyContent,
      };

      setMessages((prev) => [...prev, botMsg]);

      addHistory({
        type: 'chat',
        title: `ئاقىل پاراڭ: ${userMsg.content.slice(0, 30)}...`,
        input: userMsg.content,
        output: replyContent.slice(0, 70) + '...',
        modelUsed: selectedModels.chat,
      });
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: Math.random().toString(36).substring(2, 9),
          role: 'assistant',
          content: 'تور ئۇلىنىشىدا خاتالىق كۆرۈلدى. تەڭشەكتىن API ئاچقۇچىڭىزنى تەكشۈرۈپ بېقىڭ.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSpeak = (text: string) => {
    if (typeof window === 'undefined') return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(utterance);
  };

  if (pathname === '/chat') return null;

  return (
    <div
      className={`fixed z-50 transition-all duration-300 ${
        isRtl ? 'left-6' : 'right-6'
      } bottom-6 flex flex-col ${isRtl ? 'items-start' : 'items-end'}`}
    >
      {/* Floating Chat Window Modal */}
      {isOpen && (
        <div
          className={`mb-4 w-[360px] sm:w-[400px] bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl rounded-3xl shadow-2xl border border-slate-200/80 dark:border-slate-800/90 overflow-hidden flex flex-col transition-all duration-300 animate-in fade-in zoom-in-95 ${
            isMinimized ? 'h-14' : 'h-[520px]'
          }`}
          style={{
            boxShadow: '0 25px 50px -12px rgba(59, 130, 246, 0.25), 0 0 35px 0 rgba(99, 102, 241, 0.15)',
          }}
        >
          {/* Header */}
          <div className="p-4 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="relative">
                <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center font-bold">
                  <Bot className="w-4 h-4" />
                </div>
                <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-400 border-2 border-blue-600 rounded-full animate-ping" />
                <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-400 border-2 border-blue-600 rounded-full" />
              </div>
              <div>
                <h4 className="text-xs font-bold leading-tight flex items-center gap-1.5">
                  <span>ئاقىل سۈنئىي ئىدراك</span>
                  <span className="text-[10px] px-1.5 py-0.2 bg-white/20 rounded-full">Gemini</span>
                </h4>
                <span className="text-[10px] text-blue-100 opacity-90 block">
                  نەق مەيدان ئەقلىي ياردەمچى
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setIsMinimized(!isMinimized)}
                className="p-1.5 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition"
                title={isMinimized ? 'چوڭايتىش' : 'كىچىكلىتىش'}
              >
                {isMinimized ? <Maximize2 className="w-3.5 h-3.5" /> : <Minimize2 className="w-3.5 h-3.5" />}
              </button>

              <Link
                href="/chat"
                onClick={() => setIsOpen(false)}
                className="p-1.5 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition"
                title="تولۇق كۆزنەككە كۆچۈش"
              >
                <Zap className="w-3.5 h-3.5" />
              </Link>

              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {!isMinimized && (
            <>
              {/* Messages Body */}
              <div className="flex-1 p-4 overflow-y-auto space-y-3.5 text-xs">
                {messages.map((m) => {
                  const isUser = m.role === 'user';
                  return (
                    <div
                      key={m.id}
                      className={`flex items-start gap-2 ${isUser ? 'flex-row-reverse' : ''}`}
                    >
                      <div
                        className={`w-7 h-7 rounded-xl flex items-center justify-center flex-shrink-0 text-white text-[11px] ${
                          isUser
                            ? 'bg-slate-700 dark:bg-slate-600'
                            : 'bg-gradient-to-tr from-blue-600 to-indigo-600 shadow-sm'
                        }`}
                      >
                        {isUser ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
                      </div>

                      <div
                        className={`max-w-[82%] p-3 rounded-2xl leading-relaxed whitespace-pre-wrap ${
                          isUser
                            ? 'bg-blue-600 text-white rounded-br-none shadow-sm'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-bl-none border border-slate-200/60 dark:border-slate-700/60'
                        }`}
                      >
                        <div>{m.content}</div>

                        {!isUser && (
                          <div className="mt-2 pt-1.5 border-t border-slate-200/50 dark:border-slate-700/50 flex items-center justify-end gap-1.5 text-slate-400">
                            <button
                              onClick={() => handleSpeak(m.content)}
                              className="p-1 hover:text-blue-500 rounded"
                              title="ئاڭلاش"
                            >
                              <Volume2 className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => handleCopy(m.id, m.content)}
                              className="p-1 hover:text-blue-500 rounded"
                              title="كۆچۈرۈش"
                            >
                              {copiedId === m.id ? (
                                <Check className="w-3 h-3 text-emerald-500" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}

                {loading && (
                  <div className="flex items-center gap-2 text-slate-400 p-2 text-xs">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-500" />
                    <span>جاۋاب ھازىرلىنىۋاتىدۇ...</span>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Quick Pills */}
              <div className="px-3 pb-2 flex items-center gap-1.5 overflow-x-auto text-[11px]">
                {quickPrompts.map((qp, i) => (
                  <button
                    key={i}
                    onClick={() => handleSend(qp.prompt)}
                    className="whitespace-nowrap px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-slate-600 dark:text-slate-300 hover:text-blue-600 border border-slate-200 dark:border-slate-700 transition"
                  >
                    {qp.label}
                  </button>
                ))}
              </div>

              {/* Input Footer */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="p-3 border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/70 flex items-center gap-2"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="سوئالىڭىزنى بۇ يەرگە يېزىڭ..."
                  className="flex-1 px-3.5 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  className="p-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white shadow-md shadow-blue-500/20 transition flex items-center justify-center"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </>
          )}
        </div>
      )}

      {/* Floating Glowing Button with Animated Soft Aura */}
      {!isOpen && (
        <div className="relative group cursor-pointer flex items-center gap-3">
          
          {/* Greeting Bubble Badge */}
          <div
            onClick={() => setIsOpen(true)}
            className="hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 shadow-xl text-xs font-bold text-slate-800 dark:text-slate-100 hover:scale-105 transition-transform"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            <span>ئاقىل سۈنئىي ئىدراك ياردەمچىسى 👋</span>
          </div>

          {/* Launcher Trigger Button with Multi-layered Glowing Light Rings */}
          <div className="relative flex items-center justify-center">
            
            {/* 1. Pulsing Ambient Soft Light Rings (ھەرىكەتچان يۇمشاق نۇر چاچقۇچى) */}
            <div className="absolute -inset-4 bg-gradient-to-r from-blue-500/40 via-cyan-400/30 to-indigo-500/40 rounded-full blur-xl opacity-75 group-hover:opacity-100 transition duration-1000 group-hover:duration-200 animate-pulse pointer-events-none" />
            <div className="absolute -inset-2 bg-blue-500/30 rounded-full blur-md animate-ping pointer-events-none" />

            {/* 2. Main Button Core */}
            <button
              onClick={() => setIsOpen(true)}
              aria-label="Open AI Chatbot"
              className="relative w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-500 text-white shadow-2xl flex items-center justify-center transform group-hover:scale-110 group-active:scale-95 transition-all duration-300 ring-4 ring-white/60 dark:ring-slate-900/60"
              style={{
                boxShadow: '0 0 30px rgba(59, 130, 246, 0.6), 0 10px 25px rgba(14, 165, 233, 0.4)',
              }}
            >
              <Sparkles className="w-6 h-6 animate-pulse" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

