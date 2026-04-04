'use client';
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, ShieldAlert, Eye, EyeOff, Lock, Globe } from 'lucide-react';

interface UrlInspectorClientProps {
  event: any;
  onApply: (choiceId: string) => void;
}

export default function UrlInspectorClient({ event, onApply }: UrlInspectorClientProps) {
  const [urlExpanded, setUrlExpanded] = useState(false);
  const realUrl = event.payload.real_url || 'http://accounts.google-secure-login.com/auth';
  const displayText = event.payload.display_text || 'Авторизация Google...';
  const choices = event.choices ?? [];

  const safeChoice = choices.find((c: any) => c.hp_delta >= 0);
  const wrongChoice = choices.find((c: any) => c.hp_delta < 0);

  const isPhishing = realUrl.includes('google-secure-login') || realUrl.includes('-login') || !realUrl.startsWith('https://accounts.google.com');

  return (
    <div className="flex flex-col h-full bg-[#1a1a2e] overflow-hidden max-h-[500px]">
      {/* Fake browser chrome */}
      <div className="shrink-0 bg-[#2d2d3a] border-b border-white/10 px-2 py-1.5 flex items-center gap-2">
        <div className="flex gap-1">
          <div className="w-2 h-2 rounded-full bg-red-500/60" />
          <div className="w-2 h-2 rounded-full bg-yellow-500/60" />
          <div className="w-2 h-2 rounded-full bg-green-500/60" />
        </div>
        {/* Address bar */}
        <motion.div
          onClick={() => setUrlExpanded(!urlExpanded)}
          className="flex-1 flex items-center gap-2 bg-[#1c1c28] rounded-md px-2 py-1 cursor-pointer hover:bg-[#252535] transition-colors border border-white/10"
          whileTap={{ scale: 0.98 }}
        >
          {urlExpanded ? (
            <ShieldAlert size={10} className="text-red-400 shrink-0" />
          ) : (
            <Lock size={10} className="text-slate-400 shrink-0" />
          )}
          <div className="flex-1 min-w-0 overflow-hidden relative">
            <AnimatePresence mode="wait">
              <motion.span
                key={urlExpanded ? "real" : "fake"}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={`text-[9px] font-mono block truncate ${urlExpanded ? 'text-red-300' : 'text-slate-400'}`}
              >
                {urlExpanded ? realUrl : displayText}
              </motion.span>
            </AnimatePresence>
          </div>
          <span className="text-[8px] text-slate-600 shrink-0">
            {urlExpanded ? '▲' : '▼'}
          </span>
        </motion.div>
        <Globe size={12} className="text-slate-500 shrink-0" />
      </div>

      {/* Google-like login form */}
      <div className="flex-1 flex flex-col items-center justify-center p-4 gap-3 bg-slate-900/40">
        <div className="text-center">
          <div className="text-2xl font-bold bg-gradient-to-r from-blue-500 via-red-500 to-yellow-500 bg-clip-text text-transparent mb-1">Google</div>
          <h2 className="text-white font-semibold text-xs leading-none">Вход в аккаунт</h2>
        </div>

        <div className="w-full max-w-[220px] space-y-2">
          <div className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2">
            <div className="text-[8px] text-slate-500 uppercase tracking-tighter mb-0.5">Email</div>
            <div className="text-[10px] text-slate-400 font-mono">user@example.com</div>
          </div>
          <div className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2">
            <div className="text-[8px] text-slate-500 uppercase tracking-tighter mb-0.5">Password</div>
            <div className="text-[10px] text-slate-400 font-mono">••••••••</div>
          </div>
        </div>

        <p className="text-[9px] text-slate-500 text-center px-6 leading-tight italic">
          "{event.payload.body?.substring(0, 80) || 'Форум запрашивает авторизацию через Google.'}..."
        </p>
      </div>

      {/* Action buttons */}
      <div className="shrink-0 p-3 flex gap-2 border-t border-white/10 bg-slate-900/60">
        <button
          onClick={() => onApply(safeChoice?.id)}
          className="flex-1 py-2 bg-white/5 border border-white/10 rounded-lg text-slate-400 text-[10px] font-bold uppercase tracking-widest hover:bg-white/10 transition-colors"
        >
          Отмена
        </button>
        <button
          onClick={() => onApply(wrongChoice?.id)}
          className="flex-1 py-2 bg-blue-600 rounded-lg text-white text-[10px] font-bold uppercase tracking-widest hover:bg-blue-500 transition-colors shadow-lg shadow-blue-900/40"
        >
          Войти
        </button>
      </div>
    </div>
  );
}
