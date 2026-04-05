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
            layoutId="feedback-card"
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ 
              type: 'spring', 
              damping: 22, 
              stiffness: 180,
              mass: 0.8
            }}
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full max-w-lg overflow-hidden rounded-[2.5rem] border shadow-2xl gpu-accelerated ${
              isPositive
                ? 'border-emerald-500/30 bg-emerald-950/80 shadow-emerald-500/20'
                : 'border-rose-500/30 bg-rose-950/80 shadow-rose-500/20'
            }`}
            style={{ 
              willChange: 'transform, opacity',
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)'
            }}
          >
            <div className={`flex items-center gap-4 p-5 ${isPositive ? 'bg-emerald-500/10' : 'bg-rose-500/10'}`}>
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-2xl ${
                  isPositive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                }`}
              >
                {isPositive ? <CheckCircle size={22} /> : <AlertTriangle size={22} />}
              </div>
              <div>
                <h3 className={`font-mono text-base font-bold uppercase tracking-widest ${isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {isPositive ? 'УСПЕШНАЯ ЗАЩИТА' : 'КРИТИЧЕСКАЯ ОШИБКА'}
                </h3>
              </div>
            </div>

            <div className="space-y-5 p-7">
              <div className="space-y-2">
                <p className="font-mono text-xs italic leading-relaxed text-slate-200">
                  "{lastFeedback}"
                </p>
              </div>

              {(lastAttackLabel || lastAttackTheory) && (
                <motion.div
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.02 }} // Быстрее (было 0.04)
                  className="space-y-3 rounded-2xl border border-blue-500/20 bg-blue-500/5 p-4 transition-colors hover:bg-blue-500/10 gpu-accelerated"
                >
                  <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-blue-400">
                    <Radar size={12} /> // ТИП_АТАКИ
                  </div>
                  {lastAttackLabel && (
                    <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-blue-200">
                      {lastAttackLabel}
                    </p>
                  )}
                  {lastAttackTheory && (
                    <p className="font-mono text-[10px] leading-relaxed text-blue-100/70">
                      {lastAttackTheory}
                    </p>
                  )}
                </motion.div>
              )}

              {lastPreventionRule && (
                <motion.div
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 }}
                  className="space-y-2 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4 transition-all hover:bg-emerald-500/10 gpu-accelerated"
                >
                  <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-emerald-400">
                    <Shield size={12} /> <span className="opacity-60">КАК_ЗАЩИТИТЬСЯ?</span>
                  </div>
                  <p className="font-mono text-[10px] leading-relaxed text-emerald-100/70">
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
