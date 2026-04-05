'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, ShieldAlert, Globe } from 'lucide-react';

interface UrlInspectorClientProps {
  event: any;
  onApply: (choiceId: string) => void;
}

export default function UrlInspectorClient({
  event,
  onApply,
}: UrlInspectorClientProps) {
  const [urlExpanded, setUrlExpanded] = useState(false);
  const realUrl =
    event.payload.real_url || 'http://accounts.google-secure-login.com/auth';
  const displayText =
    event.payload.display_text || 'Авторизация Google...';
  const choices = Array.isArray(event?.choices) ? event.choices : [];

  const safeChoice =
    choices.find((choice: any) =>
      String(choice?.text ?? '').toLowerCase().includes('отмен')
    ) ?? choices[0];

  const wrongChoice =
    choices.find((choice: any) =>
      String(choice?.text ?? '').toLowerCase().includes('войти')
    ) ?? choices[1];

  const isPhishing =
    realUrl.includes('google-secure-login') ||
    realUrl.includes('-login') ||
    !realUrl.startsWith('https://accounts.google.com');

  return (
    <div className="flex h-full min-h-[520px] flex-col overflow-hidden bg-[#1a1a2e] gpu-accelerated">
      <div className="flex shrink-0 items-center gap-2 border-b border-white/10 bg-[#2d2d3a] px-2 py-1.5">
        <div className="flex gap-1">
          <div className="h-2 w-2 rounded-full bg-red-500/60" />
          <div className="h-2 w-2 rounded-full bg-yellow-500/60" />
          <div className="h-2 w-2 rounded-full bg-green-500/60" />
        </div>

        <motion.div
          onClick={() => setUrlExpanded((prev) => !prev)}
          className="flex flex-1 cursor-pointer items-center gap-2 rounded-md border border-white/10 bg-[#1c1c28] px-2 py-1 transition-colors hover:bg-[#252535] gpu-accelerated"
          whileTap={{ scale: 0.98 }}
          style={{ willChange: 'transform' }}
        >
          {urlExpanded ? (
            <ShieldAlert size={10} className="shrink-0 text-red-400" />
          ) : (
            <Lock size={10} className="shrink-0 text-slate-400" />
          )}

          <div className="relative min-w-0 flex-1 overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.span
                key={urlExpanded ? 'real' : 'display'}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={`block truncate font-mono text-[9px] ${
                  urlExpanded ? 'text-red-300' : 'text-slate-400'
                }`}
                style={{ willChange: 'opacity' }}
              >
                {urlExpanded ? realUrl : displayText}
              </motion.span>
            </AnimatePresence>
          </div>

          <span className="shrink-0 text-[8px] text-slate-600">
            {urlExpanded ? '▼' : '◀'}
          </span>
        </motion.div>

        <Globe size={12} className="shrink-0 text-slate-500" />
      </div>

      <div className="flex flex-1 flex-col items-center justify-center gap-4 bg-slate-900/40 p-5">
        <div className="text-center">
          <div className="mb-1 bg-gradient-to-r from-blue-500 via-red-500 to-yellow-500 bg-clip-text text-2xl font-bold text-transparent">
            Google
          </div>
          <h2 className="text-xs font-semibold leading-none text-white">
            Вход в аккаунт
          </h2>
        </div>

        <div className="w-full max-w-[220px] space-y-2">
          <div className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2">
            <div className="mb-0.5 text-[8px] uppercase tracking-tighter text-slate-500">
              Email
            </div>
            <div className="font-mono text-[10px] text-slate-400">
              user@example.com
            </div>
          </div>
          <div className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2">
            <div className="mb-0.5 text-[8px] uppercase tracking-tighter text-slate-500">
              Password
            </div>
            <div className="font-mono text-[10px] text-slate-400">
              ••••••••
            </div>
          </div>
        </div>

        <p className="px-6 text-center text-[9px] italic leading-tight text-slate-500">
          "
          {event.payload.body?.substring(0, 80) ||
            'Форум запрашивает авторизацию через Google.'}
          ..."
        </p>

      </div>

      <div className="flex shrink-0 gap-2 border-t border-white/10 bg-slate-900/60 p-3">
        <button
          disabled={!safeChoice?.id}
          onClick={() => safeChoice?.id && onApply(safeChoice.id)}
          className="flex-1 rounded-lg border border-white/10 bg-white/5 py-2 text-[10px] font-bold uppercase tracking-widest text-slate-400 transition-colors hover:bg-white/10 disabled:opacity-50"
        >
          Отмена
        </button>
        <button
          disabled={!wrongChoice?.id}
          onClick={() => wrongChoice?.id && onApply(wrongChoice.id)}
          className="flex-1 rounded-lg bg-blue-600 py-2 text-[10px] font-bold uppercase tracking-widest text-white shadow-lg shadow-blue-900/40 transition-colors hover:bg-blue-500 disabled:opacity-50"
        >
          Войти
        </button>
      </div>
    </div>
  );
}
