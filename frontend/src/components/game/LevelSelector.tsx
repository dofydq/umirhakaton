'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { Lock, Shield, AlertTriangle, ChevronRight, Home } from 'lucide-react';

interface LevelInfo {
  id: string;
  name: string;
  order_index: number;
  background_key: string;
  base_hp: number;
  base_rep: number;
  is_locked: boolean;
}

const BG_META: Record<
  string,
  { emoji: string; subtitle: string; color: string; threat: string; desc: string }
> = {
  office: {
    emoji: '📧',
    subtitle: 'MAIL_CHAT_SECURITY',
    color: 'from-sky-500/20 via-cyan-400/10 to-blue-600/5',
    threat: 'Фишинг · Ссылки · Пароли',
    desc: 'Первый этап: учимся отличать настоящие письма от подделок и защищать свои аккаунты.',
  },
  home: {
    emoji: '⚙️',
    subtitle: 'SMART_HOME_SETUP',
    color: 'from-emerald-500/20 via-teal-400/10 to-cyan-500/5',
    threat: 'Роутеры · Умный дом · Обновления',
    desc: 'Настраиваем защиту домашнего интернета и гаджетов, чтобы они не стали лазейкой для хакеров.',
  },
  cafe: {
    emoji: '📶',
    subtitle: 'PUBLIC_NET_DEFENSE',
    color: 'from-amber-500/20 via-orange-400/10 to-yellow-600/5',
    threat: 'Wi-Fi · MITM · Трекинг',
    desc: 'Финальный тест: как безопасно пользоваться интернетом в кафе, аэропортах и других людных местах.',
  },
};

export default function LevelSelector() {
  const { startLevel, setActiveApp, levels, fetchLevels } = useGameStore();
  const [starting, setStarting] = useState<string | null>(null);
  const [errorToast, setErrorToast] = useState<string | null>(null);
  const loading = levels.length === 0;

  useEffect(() => {
    fetchLevels();
  }, [fetchLevels]);

  const handleStart = async (level: LevelInfo) => {
    if (level.is_locked) {
      setErrorToast(`Доступ закрыт: сначала завершите сценарий ${level.order_index - 1}.`);
      setTimeout(() => setErrorToast(null), 2800);
      return;
    }
    setStarting(level.id);
    await startLevel(level.id);
    setActiveApp('game');
    setStarting(null);
  };

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center bg-transparent p-6 font-mono overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.35) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      <div className="relative z-20 mb-12 flex w-full max-w-7xl items-center justify-between">
        <motion.button
          whileHover={{ x: -5 }}
          onClick={() => setActiveApp('desktop')}
          className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/10 px-5 py-2.5 text-[10px] font-bold uppercase tracking-widest text-slate-100 transition-all hover:bg-white/15"
        >
          <Home size={14} />
          Рабочий стол
        </motion.button>

        <div className="flex items-center gap-4 rounded-full border border-cyan-300/20 bg-cyan-200/10 px-4 py-2">
          <div className="h-2 w-2 animate-pulse rounded-full bg-cyan-200" />
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-cyan-100">
            Система_Онлайн
          </span>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 mb-2 text-center"
      >
        <p className="mb-0.5 flex items-center justify-center gap-4 text-[8px] font-black uppercase tracking-[0.5em] text-cyan-100/60">
          <span className="h-px w-8 bg-cyan-100/30" />
          ВЫБОР_МИССИИ_v4.2
          <span className="h-px w-8 bg-cyan-100/30" />
        </p>
        <h1 className="mb-1 text-2xl font-black uppercase italic tracking-widest text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.08)]">
          Сценарии
        </h1>
        <div className="mx-auto h-1 w-20 rounded-full bg-cyan-300 shadow-[0_0_25px_rgba(103,232,249,0.45)]" />
      </motion.div>

      <div className="relative z-10 grid w-full max-w-7xl grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          [0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-[460px] w-full animate-pulse rounded-[40px] border border-white/10 bg-white/10"
            />
          ))
        ) : (
          levels.map((level, idx) => {
            const meta = BG_META[level.background_key] ?? BG_META.office;
            const isStarting = starting === level.id;
            const isLocked = level.is_locked;

            return (
              <motion.div
                key={level.id}
                initial={{ opacity: 0, scale: 0.95, y: 30 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ delay: idx * 0.1, type: 'spring', stiffness: 100 }}
                onClick={() => !isStarting && handleStart(level)}
                className="group relative flex h-[460px] w-full cursor-pointer select-none"
              >
                <div
                  className={`relative flex h-full w-full flex-col overflow-hidden rounded-[40px] border-2 p-8 transition-all duration-700 ${
                    isLocked
                      ? 'border-white/10 bg-slate-900/45 grayscale saturate-50'
                      : 'border-white/15 bg-white/10 group-hover:-translate-y-2 group-hover:border-cyan-300/40 group-hover:shadow-[0_0_60px_rgba(103,232,249,0.14)]'
                  }`}
                >
                  <div className={`absolute inset-0 z-0 bg-gradient-to-br ${meta.color} opacity-80 transition-opacity group-hover:opacity-100`} />
                  <div className="absolute inset-0 z-0 bg-slate-950/25" />

                  <div className="relative z-10 mb-10 flex items-start justify-between">
                    <div className="flex flex-col">
                      <span className="mb-1 text-[10px] font-black uppercase tracking-widest text-white/45">
                        Сценарий
                      </span>
                      <span className="text-xl font-black text-white/60">#0{level.order_index}</span>
                    </div>
                    {!isLocked ? (
                      <div className="rounded-2xl border border-cyan-200/20 bg-cyan-200/10 p-3 text-cyan-100">
                        <Shield size={20} />
                      </div>
                    ) : (
                      <Lock size={20} className="text-white/25" />
                    )}
                  </div>

                  <div className="relative z-10 flex flex-1 flex-col items-center justify-center text-center">
                    <div className="mb-8 text-6xl font-black text-white/95 drop-shadow-[0_0_18px_rgba(255,255,255,0.12)]">
                      {isLocked ? 'LOCK' : meta.emoji}
                    </div>

                    <h2 className="mb-4 text-3xl font-black uppercase tracking-widest text-white transition-colors group-hover:text-cyan-100">
                      {level.name}
                    </h2>

                    {!isLocked && (
                      <p className="mb-4 max-w-[240px] text-sm font-medium leading-relaxed text-slate-100/85">
                        {meta.desc}
                      </p>
                    )}
                  </div>

                  <div className="relative z-10 mt-10 flex items-center justify-between border-t border-white/10 pt-8">
                    <div className="flex flex-col">
                      <span className="mb-2 text-[9px] font-black uppercase tracking-widest text-slate-200/55">
                        Уровень_сложности
                      </span>
                      <div className="flex gap-1.5">
                        {[...Array(3)].map((_, i) => (
                          <motion.div
                            key={i}
                            animate={i < level.order_index ? { opacity: [0.5, 1, 0.5] } : {}}
                            transition={{ repeat: Infinity, duration: 2, delay: i * 0.3 }}
                            className={`h-1.5 w-6 rounded-full ${
                              i < level.order_index
                                ? 'bg-amber-200 shadow-[0_0_10px_rgba(253,230,138,0.45)]'
                                : 'bg-white/15'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <motion.div
                      whileHover={{ x: 5, backgroundColor: '#a5f3fc', color: '#082f49' }}
                      className={`rounded-3xl p-4 transition-all ${
                        isLocked
                          ? 'bg-white/8 text-slate-500'
                          : 'bg-white/10 text-white shadow-xl group-hover:shadow-cyan-200/20'
                      }`}
                    >
                      {isStarting ? (
                        <div className="h-6 w-6 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      ) : (
                        <ChevronRight size={24} />
                      )}
                    </motion.div>
                  </div>

                  {isLocked && (
                    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-950/45 backdrop-blur-[2px]">
                      <div className="mb-4 rounded-full border border-rose-300/30 bg-rose-400/12 p-6">
                        <Lock size={32} className="text-rose-200" />
                      </div>
                      <span className="text-[12px] font-black uppercase tracking-[0.4em] text-rose-100">
                        Доступ_Закрыт
                      </span>
                      <span className="mt-2 text-[10px] uppercase text-rose-100/60">
                        Пройдите этап 0{level.order_index - 1}
                      </span>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      <AnimatePresence>
        {errorToast && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-12 left-1/2 z-[100] flex -translate-x-1/2 items-center gap-4 rounded-3xl border border-rose-300/30 bg-rose-500/90 px-10 py-5 text-[10px] font-bold uppercase tracking-widest text-white shadow-[0_20px_50px_rgba(225,29,72,0.35)] backdrop-blur-md"
          >
            <AlertTriangle size={20} />
            {errorToast}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        animate={{ opacity: [0.3, 0.6, 0.3] }}
        transition={{ repeat: Infinity, duration: 4 }}
        className="mt-16 pb-12 flex items-center gap-6 text-[9px] font-bold uppercase tracking-[1em] text-slate-200/35"
      >
        <div className="h-px w-20 bg-white/10" />
        ПРОТОКОЛ_МИССИИ_v.4.0.1
        <div className="h-px w-20 bg-white/10" />
      </motion.div>
    </div>
  );
}
