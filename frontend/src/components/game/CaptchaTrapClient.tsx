'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Lock,
  Globe,
  Bell,
  X,
  ChevronRight,
  ShieldCheck,
  Download,
  AlertTriangle,
  Layout,
  RefreshCw,
  Search,
  MoreVertical,
} from 'lucide-react';

interface Props {
  event: any;
  onApply: (choiceId: string) => void;
}

export default function CaptchaTrapClient({ event, onApply }: Props) {
  const [showPopup] = useState(true);
  const payload = event?.payload ?? {};
  const choices = Array.isArray(event?.choices) ? event.choices : [];

  const handleAction = (isTrapped: boolean) => {
    const correctChoice =
      choices.find((choice: any) => choice?.hp_delta >= 0) ?? choices[0];
    const wrongChoice =
      choices.find((choice: any) => choice?.hp_delta < 0) ?? choices[1];

    const choiceId = isTrapped ? wrongChoice?.id : correctChoice?.id;
    if (!choiceId) {
      return;
    }

    onApply(choiceId);
  };

  return (
    <div className="flex h-full min-h-[560px] flex-col overflow-hidden rounded-3xl border border-white bg-[#f1f3f4] font-sans text-slate-800 shadow-2xl">
      <div className="flex h-12 items-center gap-4 border-b border-slate-200 bg-white px-6">
        <div className="flex gap-1.5 grayscale opacity-40">
          <div className="h-3 w-3 rounded-full bg-rose-500" />
          <div className="h-3 w-3 rounded-full bg-amber-500" />
          <div className="h-3 w-3 rounded-full bg-emerald-500" />
        </div>
        <div className="flex h-8 flex-1 items-center gap-2 rounded-full border border-slate-100 bg-slate-50 px-4 text-slate-400">
          <Lock size={12} className="text-emerald-500" />
          <span className="truncate text-[10px] font-medium">
            https://free-subtitles-download.com/movie/intercept_2024
          </span>
          <RefreshCw size={10} className="ml-auto" />
        </div>
        <div className="flex gap-4 text-slate-300">
          <Search size={16} />
          <Layout size={16} />
          <MoreVertical size={16} />
        </div>
      </div>

      <div className="relative flex flex-1 items-stretch overflow-hidden bg-white p-4">
        <div className="mx-auto flex h-full w-full max-w-4xl flex-col items-center justify-center gap-6 blur-[6px] opacity-40 pointer-events-none select-none">
          <h1 className="text-center text-2xl font-black uppercase italic tracking-tighter text-slate-900">
            Загрузка субтитров...
          </h1>
          <div className="grid w-full max-w-xl grid-cols-1 gap-4">
            <div className="mx-auto flex aspect-video w-full max-w-[280px] items-center justify-center rounded-2xl bg-slate-800">
              <Download size={40} className="text-white opacity-20" />
            </div>
            <div className="space-y-2 pt-2">
              <div className="mx-auto h-3 w-48 rounded-full bg-slate-200" />
              <div className="mx-auto h-3 w-64 rounded-full bg-slate-200" />
            </div>
          </div>
        </div>

        <AnimatePresence>
          {showPopup && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-10 bg-black/5 backdrop-blur-[2px]"
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showPopup && (
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className="absolute inset-x-0 top-[27%] z-50 flex -translate-y-1/2 justify-center px-4"
            >
              <div className="w-full max-w-[360px]">
                <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl">
                  <div className="absolute left-0 top-0 h-1 w-full bg-blue-600" />

                  <div className="mb-6 flex items-start gap-4 pt-2">
                    <div className="rounded-full bg-blue-100 p-3 text-blue-600 shadow-inner">
                      <Bell size={24} className="animate-bounce" />
                    </div>
                    <div className="flex-1">
                      <h3 className="mb-1 text-lg font-bold uppercase italic leading-tight tracking-tight text-slate-900">
                        Проверка бота
                      </h3>
                      <p className="text-xs font-medium leading-relaxed text-slate-500">
                        {payload.body ||
                          'Сайт просит разрешение на отправку уведомлений. Нажмите «Разрешить», чтобы подтвердить, что вы человек.'}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleAction(true)}
                    className="mb-4 flex w-full items-center justify-center gap-3 rounded-2xl bg-blue-600 py-4 text-xs font-black uppercase tracking-[0.2em] text-white shadow-xl shadow-blue-900/20 transition-all hover:bg-blue-500 active:scale-[0.98]"
                  >
                    Разрешить <ChevronRight size={16} />
                  </button>

                  <div className="flex items-center justify-between gap-2">
                    <button
                      onClick={() => handleAction(false)}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-[10px] font-bold uppercase tracking-widest text-slate-400 transition-all hover:bg-slate-100 hover:text-slate-600"
                    >
                      Блокировать
                    </button>
                    <button
                      onClick={() => handleAction(false)}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-slate-400 transition-all hover:bg-slate-100"
                    >
                      <X size={14} />
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex flex-col gap-2">
                  <div className="flex items-center gap-2 rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-2 text-rose-600">
                    <AlertTriangle size={14} className="animate-pulse" />
                    <span className="text-[9px] font-black uppercase leading-none tracking-widest">
                      Обнаружена ловушка
                    </span>
                  </div>
                  <div className="flex items-center gap-2 rounded-xl border border-slate-900/10 bg-slate-900/5 px-4 py-2 text-slate-400">
                    <ShieldCheck size={14} />
                    <span className="text-[9px] font-bold uppercase leading-none tracking-widest">
                      Некоторые сайты маскируют подписку на спам под капчу
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex h-12 items-center gap-10 border-t border-slate-200 bg-white px-8">
        <div className="flex items-center gap-2 grayscale opacity-40">
          <Globe size={16} />
          <span className="font-mono text-[10px] font-black tracking-widest">
            STATUS: PENDING_SECURE_VERIFICATION
          </span>
        </div>
      </div>
    </div>
  );
}
