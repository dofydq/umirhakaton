'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { removeToast, subscribeToToasts, type AppToast } from '@/lib/toast';

export default function AppToaster() {
  const [toasts, setToasts] = useState<AppToast[]>([]);

  useEffect(() => subscribeToToasts(setToasts), []);

  return (
    <div className="pointer-events-none fixed right-6 top-6 z-[200] flex w-[360px] max-w-[calc(100vw-2rem)] flex-col gap-3">
      <AnimatePresence initial={false}>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, x: 40, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 30, scale: 0.96 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="pointer-events-auto overflow-hidden rounded-2xl border border-white/10 bg-[#10131d]/95 text-white shadow-[0_20px_60px_rgba(0,0,0,0.45)] backdrop-blur-xl"
          >
            <div className="flex items-start gap-4 px-4 py-3">
              <div className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border ${toast.accentBorderClass} ${toast.accentBgClass} ${toast.accentTextClass}`}>
                <toast.icon size={18} />
              </div>
              <div className="min-w-0 flex-1">
                <p className={`text-[10px] font-black uppercase tracking-[0.25em] ${toast.accentTextClass}`}>
                  {toast.kicker}
                </p>
                <p className="mt-1 text-sm font-semibold leading-5 text-white">
                  {toast.title}
                </p>
                <p className="mt-1 text-xs leading-5 text-slate-400">
                  {toast.description}
                </p>
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-slate-500 transition-colors hover:text-white"
                aria-label="Dismiss notification"
              >
                x
              </button>
            </div>
            <motion.div
              className={`h-px origin-left ${toast.progressClass}`}
              initial={{ scaleX: 1 }}
              animate={{ scaleX: 0 }}
              transition={{ duration: toast.duration / 1000, ease: 'linear' }}
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
