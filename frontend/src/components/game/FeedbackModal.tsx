'use client';
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { BookOpen, Shield, CheckCircle, AlertTriangle, ArrowRight } from 'lucide-react';

export default function FeedbackModal() {
  const { 
    lastFeedback, 
    lastAttackTheory, 
    lastPreventionRule, 
    showFeedback, 
    closeFeedback, 
    hp, 
    isLastActionCorrect 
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
          className="absolute inset-0 z-[100] flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4"
          onClick={closeFeedback}
        >
          <motion.div
            key="feedback-card"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ type: 'spring', damping: 25, stiffness: 400 }}
            onClick={(e) => e.stopPropagation()}
            className={`relative max-w-lg w-full rounded-3xl border shadow-2xl overflow-hidden ${
              isPositive
                ? 'bg-emerald-950/40 border-emerald-500/30 shadow-emerald-500/10'
                : 'bg-rose-950/40 border-rose-500/30 shadow-rose-500/10'
            }`}
          >
            {/* Header / Status */}
            <div className={`p-6 flex items-center gap-4 ${isPositive ? 'bg-emerald-500/10' : 'bg-rose-500/10'}`}>
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl ${
                isPositive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
              }`}>
                {isPositive ? <CheckCircle size={24} /> : <AlertTriangle size={24} />}
              </div>
              <div>
                <h3 className={`text-lg font-bold uppercase tracking-widest font-mono ${isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {isPositive ? 'УСПЕШНАЯ ЗАЩИТА' : 'КРИТИЧЕСКАЯ ОШИБКА'}
                </h3>
                <div className="text-xs font-mono text-slate-400 flex items-center gap-2">
                  <span>ТЕКУЩЕЕ СОСТОЯНИЕ_СИСТЕМЫ:</span>
                  <span className={isPositive ? 'text-emerald-500' : 'text-rose-500'}>{hp}% HP</span>
                </div>
              </div>
            </div>

            <div className="p-8 space-y-6">
                {/* Standard Feedback */}
                <div className="space-y-2">
                    <p className="text-slate-200 text-sm leading-relaxed font-mono italic">
                        "{lastFeedback}"
                    </p>
                </div>

                {/* Theory Block - Only if exists */}
                {lastAttackTheory && (
                    <motion.div 
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 }}
                        className="rounded-2xl bg-blue-500/5 border border-blue-500/20 p-4 space-y-2 group hover:bg-blue-500/10 transition-colors"
                    >
                        <div className="flex items-center gap-2 text-blue-400 text-[11px] font-bold uppercase tracking-widest">
                            <BookOpen size={14} /> // АНАЛИЗ_УГРОЗЫ
                        </div>
                        <p className="text-blue-100/80 text-xs leading-relaxed font-mono">
                            {lastAttackTheory}
                        </p>
                    </motion.div>
                )}

                {/* Prevention Block - Only if exists */}
                {lastPreventionRule && (
                    <motion.div 
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                        className="rounded-2xl bg-emerald-500/5 border border-emerald-500/20 p-4 space-y-2 group hover:bg-emerald-500/10 transition-colors"
                    >
                        <div className="flex items-center gap-2 text-emerald-400 text-[11px] font-bold uppercase tracking-widest">
                            <Shield size={14} /> // ПРАВИЛО_ЗАЩИТЫ
                        </div>
                        <p className="text-emerald-100/80 text-xs leading-relaxed font-mono">
                            {lastPreventionRule}
                        </p>
                    </motion.div>
                )}

                {/* CTA */}
                <button
                onClick={closeFeedback}
                className={`w-full py-4 rounded-2xl text-xs font-mono font-bold uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-3 overflow-hidden group relative ${
                    isPositive
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-900/20'
                    : 'bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-900/20'
                }`}
                >
                <span className="relative z-10">{isPositive ? 'Продолжить сессию' : 'Принято, исправить'}</span>
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform relative z-10" />
                <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
