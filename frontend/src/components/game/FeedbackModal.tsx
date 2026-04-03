'use client';
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';

export default function FeedbackModal() {
  const { lastFeedback, showFeedback, closeFeedback, hp, isLastActionCorrect } = useGameStore();

  const isPositive = isLastActionCorrect;

  return (
    <AnimatePresence>
      {showFeedback && lastFeedback && (
        <motion.div
          key="feedback-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
          onClick={closeFeedback}
        >
          <motion.div
            key="feedback-card"
            initial={{ opacity: 0, scale: 0.85, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -10 }}
            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
            className={`relative max-w-md w-full mx-6 rounded-2xl border p-8 shadow-2xl ${
              isPositive
                ? 'bg-emerald-950/90 border-emerald-500/30 shadow-emerald-500/10'
                : 'bg-rose-950/90 border-rose-500/30 shadow-rose-500/10'
            }`}
          >
            {/* Icon */}
            <div className={`w-14 h-14 rounded-full flex items-center justify-center mb-5 text-3xl ${
              isPositive ? 'bg-emerald-500/20' : 'bg-rose-500/20'
            }`}>
              {isPositive ? '✓' : '✕'}
            </div>

            {/* Title */}
            <h3 className={`text-lg font-bold mb-3 ${isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
              {isPositive ? 'Правильный выбор!' : 'Ошибка безопасности'}
            </h3>

            {/* Message */}
            <p className="text-slate-300 text-sm leading-relaxed font-mono">
              {lastFeedback}
            </p>

            {/* HP indicator */}
            <div className="mt-6 flex items-center gap-3">
              <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${isPositive ? 'bg-emerald-500' : 'bg-rose-500'}`}
                  style={{ width: `${hp}%` }}
                />
              </div>
              <span className="text-xs font-mono text-slate-300">HP: {hp}</span>
            </div>

            {/* CTA */}
            <button
              onClick={closeFeedback}
              className={`mt-6 w-full py-3 rounded-xl text-sm font-mono uppercase tracking-widest transition-all ${
                isPositive
                  ? 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/30'
                  : 'bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 border border-rose-500/30'
              }`}
            >
              {isPositive ? 'Продолжить →' : 'Понял, продолжаем'}
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
