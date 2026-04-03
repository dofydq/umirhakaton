'use client';
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import FeedbackModal from '@/components/game/FeedbackModal';
import SystemConfigClient from '@/components/game/SystemConfigClient';

export default function SystemAlert() {
  const { nextEvent, performAction, isLoading, setActiveApp, showFeedback, lastFeedback } = useGameStore();
  const [visible, setVisible] = useState(false);
  const [showCloseButton, setShowCloseButton] = useState(false);

  const payload = nextEvent?.payload ?? {};
  const sender  = payload.sender  ?? 'Система';
  const subject = payload.subject ?? 'Системное уведомление';
  const body    = payload.body    ?? payload.payload ?? '';
  const choices = nextEvent?.choices ?? [];
  const isConfigurator = payload.is_configurator === true;

  // Entrance delay
  useEffect(() => {
    setVisible(false);
    const t = setTimeout(() => setVisible(true), 300);
    return () => clearTimeout(t);
  }, [nextEvent?.id]);

  useEffect(() => {
    if (showFeedback) {
      const t = setTimeout(() => setShowCloseButton(true), 2000);
      return () => clearTimeout(t);
    } else {
      setShowCloseButton(false);
    }
  }, [showFeedback]);

  if (!nextEvent || nextEvent.event_type !== 'system_alert') {
    return (
      <div className="relative w-full h-full flex items-center justify-center bg-slate-950/60 p-6">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900/80 to-slate-950/90 backdrop-blur-sm" />
        <div className="relative z-10 flex flex-col items-center gap-4">
           <div className="w-20 h-20 rounded-full border-4 border-emerald-500/20 flex items-center justify-center animate-pulse">
              <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center">🛡️</div>
           </div>
           <span className="text-emerald-500 font-mono text-[11px] uppercase tracking-[0.3em] font-bold">Система Защищена</span>
           <button 
             onClick={() => setActiveApp('desktop')}
             className="px-6 py-2 bg-white/5 hover:bg-white/10 rounded-full border border-white/10 text-slate-400 hover:text-white text-[11px] uppercase font-mono tracking-widest transition-all"
           >
             Вернуться на рабочий стол
           </button>
        </div>
      </div>
    );
  }

  const isSecurity = sender.toLowerCase().includes('wi-fi') || sender.toLowerCase().includes('system') || sender.toLowerCase().includes('система');

  return (
    <div className="relative w-full h-full flex items-center justify-center bg-slate-950/60 p-6">
      {/* Desktop-style blur bg */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900/80 to-slate-950/90 backdrop-blur-sm" />

      <AnimatePresence>
        {visible && (
          <motion.div
            key="alert-window"
            initial={{ opacity: 0, scale: 0.88, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.88 }}
            transition={{ type: 'spring', damping: 22, stiffness: 280 }}
            className="relative w-full max-w-[480px] z-10"
          >
            {/* Window chrome */}
            <div className="bg-[#1c1c1e] border border-white/15 rounded-3xl overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.7)] flex flex-col min-h-[500px]">
              
              {/* Title bar (macOS Style) */}
              <div className="shrink-0 flex items-center gap-2 px-4 py-3 bg-[#252528] border-b border-white/10">
                <div className="flex gap-1.5">
                  <div className="w-3" /> {/* fake dot spacer */}
                </div>
                <div className="flex-1 text-center">
                  <span className="text-slate-400 text-[11px] font-medium font-mono">
                    {isConfigurator ? 'Settings' : sender}
                  </span>
                </div>
                <div className="w-4" /> 
              </div>

              {/* Main Window Content */}
              <div className="flex-1 overflow-hidden">
                {isConfigurator && !showFeedback ? (
                  <SystemConfigClient 
                    event={nextEvent} 
                    onApply={(choiceId) => performAction(nextEvent.id, choiceId)} 
                  />
                ) : (
                  <div className="flex flex-col h-full">
                    {/* Alert icon + subject */}
                    <div className="px-6 pt-8 pb-4 flex gap-4 items-start">
                      <div className={`shrink-0 w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-lg ${
                        isSecurity ? 'bg-amber-500/15 border border-amber-500/30' : 'bg-blue-500/15 border border-blue-500/30'
                      }`}>
                        {isSecurity ? '⚠️' : '🔔'}
                      </div>
                      <div>
                        <h3 className="text-white font-bold text-lg leading-tight">{subject}</h3>
                        <p className="text-slate-400 text-[11px] font-mono mt-1 uppercase tracking-widest">
                          {sender.toUpperCase()}
                        </p>
                      </div>
                    </div>

                    {/* Body */}
                    <div className="px-6 pb-5 flex-1">
                      <div className="bg-white/5 border border-white/8 rounded-2xl p-6 font-mono text-sm text-slate-300 leading-relaxed min-h-[140px] shadow-inner">
                        {showFeedback ? (
                          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                             <span className="text-blue-400 block mb-2 uppercase text-[11px] tracking-widest font-bold">// АНАЛИЗ_СИМУЛЯЦИИ</span>
                             <p className="text-slate-200">{lastFeedback}</p>
                          </motion.div>
                        ) : body}
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="p-6 pt-2 flex flex-col gap-3">
                      {showFeedback ? (
                        showCloseButton ? (
                          <motion.button
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            onClick={() => {
                              useGameStore.setState({ showFeedback: false });
                              setActiveApp('desktop');
                            }}
                            className="w-full py-4 bg-blue-600 hover:bg-blue-500 rounded-2xl text-white font-bold text-xs uppercase tracking-widest shadow-xl transition-all"
                          >
                            Принять и Закрыть
                          </motion.button>
                        ) : (
                          <div className="py-4 text-center text-[11px] font-mono text-slate-300 animate-pulse tracking-widest uppercase">
                            РАСЧЕТ ВЛИЯНИЯ НА СИСТЕМУ...
                          </div>
                        )
                      ) : choices.length === 0 ? (
                        <p className="text-slate-400 text-xs font-mono text-center animate-pulse">
                          Загрузка вариантов...
                        </p>
                      ) : (
                        choices.map((choice: any, i: number) => {
                          const isDanger = choice.text.toLowerCase().includes('default') ||
                                          choice.text.toLowerCase().includes('оставить') ||
                                          choice.text.toLowerCase().includes('free') ||
                                          choice.text.toLowerCase().includes('скачать') ||
                                          choice.text.toLowerCase().includes('подключиться к free');
                          return (
                            <motion.button
                              key={choice.id}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: i * 0.07 }}
                              disabled={isLoading}
                              onClick={() => performAction(nextEvent!.id, choice.id)}
                              className={`w-full py-3.5 px-5 rounded-2xl text-sm font-medium transition-all border flex items-center gap-4 disabled:opacity-50 ${
                                i === 0
                                  ? isDanger
                                    ? 'bg-rose-600/20 hover:bg-rose-600/35 border-rose-500/30 text-rose-300 hover:text-white'
                                    : 'bg-blue-600/20 hover:bg-blue-600/35 border-blue-500/30 text-blue-300 hover:text-white'
                                  : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-300 hover:text-white'
                              }`}
                            >
                              <div className={`w-6 h-6 shrink-0 rounded-full flex items-center justify-center text-xs ${
                                i === 0 && isDanger ? 'bg-rose-500/20 text-rose-500' : 'bg-white/10 text-slate-400'
                              }`}>
                                {i === 0 && isDanger ? '⚠️' : (i + 1)}
                              </div>
                              <span className="flex-1 text-left font-mono text-xs">{choice.text}</span>
                            </motion.button>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Shadow glow */}
            <div className="absolute inset-0 -z-10 rounded-3xl bg-blue-500/5 blur-2xl" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
