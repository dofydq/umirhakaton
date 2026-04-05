'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert, ShieldX, X, ShieldCheck } from 'lucide-react';

interface Props {
  event: any;
  onApply: (choiceId: string) => void;
}

export default function AuthPushClient({ event, onApply }: Props) {
  const choices = Array.isArray(event?.choices) ? event.choices : [];

  const safeChoice =
    choices.find((choice: any) => {
      const text = String(choice?.text ?? '').toLowerCase();
      return text.includes('нет') || text.includes('отклон');
    }) ?? choices[0];

  const wrongChoice =
    choices.find((choice: any) => {
      const text = String(choice?.text ?? '').toLowerCase();
      return text.includes('да') || text.includes('это я');
    }) ?? choices[1];

  const handleApprove = () => {
    if (wrongChoice?.id) {
      onApply(wrongChoice.id);
    }
  };

  const handleReject = () => {
    if (safeChoice?.id) {
      onApply(safeChoice.id);
    }
  };

  return (
    <div className="flex h-full items-center justify-center bg-slate-900/40 p-4">
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="relative flex h-[520px] w-[280px] flex-col overflow-hidden rounded-[3rem] border-[6px] border-slate-800 bg-black pb-10 pt-12 shadow-2xl"
      >
        <div className="absolute left-1/2 top-0 z-10 h-6 w-24 -translate-x-1/2 rounded-b-2xl bg-slate-800" />
        <div className="absolute inset-0 z-0 bg-gradient-to-b from-blue-900/40 to-black" />

        <div className="relative z-10 flex flex-col items-center px-4 pt-8 text-center">
          <h2 className="mb-4 text-5xl font-black tracking-tighter text-white shadow-lg">
            04:15
          </h2>
          <p className="mb-10 text-[10px] font-bold uppercase tracking-widest text-blue-400">
            Суббота, 4 апреля
          </p>
        </div>

        <div className="relative z-20 flex flex-col gap-3 px-4">
          <motion.div
            animate={{
              x: [-2, 2, -2, 2, 0],
              rotate: [-1, 1, -1, 1, 0],
            }}
            transition={{ repeat: Infinity, duration: 0.5, repeatDelay: 1.5 }}
            className="flex flex-col gap-4 rounded-3xl border border-white/20 bg-white/10 p-5 shadow-2xl backdrop-blur-xl"
          >
            <div className="flex items-start gap-4">
              <div className="rounded-xl bg-blue-600 p-2.5 shadow-lg shadow-blue-900/50">
                <ShieldAlert size={20} className="text-white" />
              </div>
              <div className="min-w-0">
                <h3 className="text-[13px] font-bold leading-tight text-slate-100">
                  Системное уведомление
                </h3>
                <p className="mt-1 text-[9px] leading-relaxed text-slate-400">
                  Попытка входа в аккаунт с устройства{' '}
                  <span className="font-bold italic text-slate-100">
                    Mac OS (London, UK)
                  </span>
                  . Это вы?
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <button
                onClick={handleApprove}
                disabled={!wrongChoice?.id}
                className="flex w-full items-center justify-between rounded-2xl bg-blue-600 px-5 py-3 text-[10px] font-black uppercase tracking-widest text-white shadow-lg shadow-blue-900/30 transition-all hover:bg-blue-500 active:scale-95 disabled:opacity-50"
              >
                Да, это я <ShieldCheck size={14} />
              </button>
              <button
                onClick={handleReject}
                disabled={!safeChoice?.id}
                className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-[10px] font-black uppercase tracking-widest text-slate-300 transition-all hover:bg-white/10 hover:text-white active:scale-95 disabled:opacity-50"
              >
                Нет, отклонить <X size={14} />
              </button>
            </div>
          </motion.div>

          <div className="-mt-2 origin-top scale-95 opacity-40 blur-[1px] pointer-events-none">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-md">
              <div className="flex items-start gap-4">
                <div className="rounded-xl bg-slate-800 p-2.5">
                  <ShieldAlert size={20} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-[13px] font-bold text-slate-100">
                    Системное уведомление
                  </h3>
                </div>
              </div>
            </div>
          </div>

          <div className="-mt-2 origin-top scale-90 opacity-20 blur-[2px] pointer-events-none">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-md">
              <div className="flex items-start gap-4">
                <div className="rounded-xl bg-slate-800 p-2.5">
                  <ShieldAlert size={20} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-[13px] font-bold text-slate-100">
                    Системное уведомление
                  </h3>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-auto px-8 pb-8 text-center">
          <div className="flex flex-col gap-2 rounded-2xl border border-rose-500/20 bg-rose-600/10 p-3">
            <div className="flex items-center justify-center gap-2 text-rose-500">
              <ShieldX size={14} className="animate-pulse" />
              <span className="text-[8px] font-black uppercase tracking-widest">
                ВНИМАНИЕ: атака повторными запросами
              </span>
            </div>
            <p className="text-[7px] leading-tight text-slate-500">
              Никогда не подтверждайте вход, если вы не авторизуетесь сами в
              этот момент.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
