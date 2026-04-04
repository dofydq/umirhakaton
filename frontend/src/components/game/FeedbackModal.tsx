'use client';
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { BookOpen, Shield, CheckCircle, AlertTriangle, ArrowRight, Radar } from 'lucide-react';

export default function FeedbackModal() {
  const {
    lastFeedback,
    lastAttackLabel,
    lastAttackTheory,
    lastPreventionRule,
    showFeedback,
    closeFeedback,
    hp,
    isLastActionCorrect,
  } = useGameStore();

  const isPositive = isLastActionCorrect;

  return (
    <AnimatePresence>
      {showFeedback && lastFeedback && (
        <motion.div
          key="feedback-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 z-[100] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md"
          onClick={closeFeedback}
        >
          <motion.div
            key="feedback-card"
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -10 }}
            transition={{ type: 'spring', damping: 24, stiffness: 360 }}
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full max-w-xl overflow-hidden rounded-3xl border shadow-2xl ${
              isPositive
                ? 'border-emerald-500/30 bg-emerald-950/40 shadow-emerald-500/10'
                : 'border-rose-500/30 bg-rose-950/40 shadow-rose-500/10'
            }`}
          >
            <div className={`flex items-center gap-4 p-6 ${isPositive ? 'bg-emerald-500/10' : 'bg-rose-500/10'}`}>
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
                  isPositive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                }`}
              >
                {isPositive ? <CheckCircle size={24} /> : <AlertTriangle size={24} />}
              </div>
              <div>
                <h3 className={`font-mono text-lg font-bold uppercase tracking-widest ${isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {isPositive ? 'УСПЕШНАЯ ЗАЩИТА' : 'КРИТИЧЕСКАЯ ОШИБКА'}
                </h3>
                <div className="flex items-center gap-2 font-mono text-xs text-slate-400">
                  <span>ТЕКУЩЕЕ СОСТОЯНИЕ СИСТЕМЫ:</span>
                  <span className={isPositive ? 'text-emerald-500' : 'text-rose-500'}>{hp}% HP</span>
                </div>
              </div>
            </div>

            <div className="space-y-6 p-8">
              <div className="space-y-2">
                <p className="font-mono text-sm italic leading-relaxed text-slate-200">
                  "{lastFeedback}"
                </p>
              </div>

              {(lastAttackLabel || lastAttackTheory) && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.08 }}
                  className="space-y-3 rounded-2xl border border-blue-500/20 bg-blue-500/5 p-4 transition-colors hover:bg-blue-500/10"
                >
                  <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-blue-400">
                    <Radar size={14} /> // ТИП_АТАКИ
                  </div>
                  {lastAttackLabel && (
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-blue-200">
                      {lastAttackLabel}
                    </p>
                  )}
                  {lastAttackTheory && (
                    <>
                      <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-blue-400">
                        <BookOpen size={14} /> // ЧТО_ЭТО_ЗНАЧИТ
                      </div>
                      <p className="font-mono text-xs leading-relaxed text-blue-100/80">
                        {lastAttackTheory}
                      </p>
                    </>
                  )}
                </motion.div>
              )}

              {lastPreventionRule && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.16 }}
                  className="space-y-2 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4 transition-colors hover:bg-emerald-500/10"
                >
                  <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-emerald-400">
                    <Shield size={14} /> // КАК_ЗАЩИТИТЬСЯ
                  </div>
                  <p className="font-mono text-xs leading-relaxed text-emerald-100/80">
                    {lastPreventionRule}
                  </p>
                </motion.div>
              )}

              <button
                onClick={closeFeedback}
                className={`group relative flex w-full items-center justify-center gap-3 overflow-hidden rounded-2xl py-4 font-mono text-xs font-bold uppercase tracking-[0.2em] text-white transition-all ${
                  isPositive
                    ? 'bg-emerald-600 shadow-lg shadow-emerald-900/20 hover:bg-emerald-500'
                    : 'bg-rose-600 shadow-lg shadow-rose-900/20 hover:bg-rose-500'
                }`}
              >
                <span className="relative z-10">
                  {isPositive ? 'Продолжить сессию' : 'Принято, исправить'}
                </span>
                <ArrowRight size={14} className="relative z-10 transition-transform group-hover:translate-x-1" />
                <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-white/0 via-white/10 to-white/0 transition-transform duration-1000 group-hover:translate-x-full" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
