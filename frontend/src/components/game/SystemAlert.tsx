'use client';
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';

export default function SystemAlert() {
  const { nextEvent, performAction, isLoading, setActiveApp } = useGameStore();
  const [visible, setVisible] = useState(false);

  const payload = nextEvent?.payload ?? {};
  const sender  = payload.sender  ?? 'System';
  const subject = payload.subject ?? 'System Notification';
  const body    = payload.body    ?? payload.payload ?? '';
  const choices = nextEvent?.choices ?? [];

  // Entrance delay
  useEffect(() => {
    setVisible(false);
    const t = setTimeout(() => setVisible(true), 300);
    return () => clearTimeout(t);
  }, [nextEvent?.id]);

  const { showFeedback, lastFeedback } = useGameStore();
  const [showCloseButton, setShowCloseButton] = useState(false);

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
           <span className="text-emerald-500 font-mono text-[10px] uppercase tracking-[0.3em] font-bold">System Protected</span>
           <button 
             onClick={() => setActiveApp('desktop')}
             className="px-6 py-2 bg-white/5 hover:bg-white/10 rounded-full border border-white/10 text-slate-400 hover:text-white text-[10px] uppercase font-mono tracking-widest transition-all"
           >
             Return to Desktop
           </button>
        </div>
      </div>
    );
  }

  const isSecurity = sender.toLowerCase().includes('wi-fi') || sender.toLowerCase().includes('system');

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
            className="relative w-full max-w-md z-10"
          >
            {/* Window chrome */}
            <div className="bg-[#1c1c1e] border border-white/15 rounded-2xl overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.7)]">
              
              {/* Title bar */}
              <div className="flex items-center gap-2 px-4 py-3 bg-[#252528] border-b border-white/10">
                {/* macOS-style dots */}
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-rose-500" />
                  <div className="w-3 h-3 rounded-full bg-amber-400" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500" />
                </div>
                <div className="flex-1 text-center">
                  <span className="text-slate-400 text-[11px] font-medium font-mono">{sender}</span>
                </div>
                <div className="w-12" /> {/* spacer */}
              </div>

              {/* Alert icon + subject */}
              <div className="px-6 pt-6 pb-4 flex gap-4 items-start">
                <div className={`shrink-0 w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-lg ${
                  isSecurity ? 'bg-amber-500/15 border border-amber-500/30' : 'bg-blue-500/15 border border-blue-500/30'
                }`}>
                  {isSecurity ? '⚠️' : '🔔'}
                </div>
                <div>
                  <h3 className="text-white font-bold text-base leading-tight">{subject}</h3>
                  <p className="text-slate-400 text-[10px] font-mono mt-1 uppercase tracking-widest">
                    {sender.toUpperCase()}
                  </p>
                </div>
              </div>

              {/* Body */}
              <div className="px-6 pb-5">
                <div className="bg-white/5 border border-white/8 rounded-xl p-4 font-mono text-sm text-slate-300 leading-relaxed min-h-[80px]">
                  {showFeedback ? (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                       <span className="text-blue-400 block mb-2 uppercase text-[10px] tracking-widest font-bold">// SIMULATION_AUTOPSY</span>
                       {lastFeedback}
                    </motion.div>
                  ) : body}
                </div>
              </div>

              {/* Divider */}
              <div className="h-px bg-white/8 mx-6" />

              {/* Action buttons */}
              <div className="p-4 flex flex-col gap-2">
                {showFeedback ? (
                  showCloseButton ? (
                    <motion.button
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      onClick={() => {
                        useGameStore.setState({ showFeedback: false });
                        setActiveApp('desktop');
                      }}
                      className="w-full py-3 bg-blue-600 hover:bg-blue-500 rounded-xl text-white font-bold text-xs uppercase tracking-widest shadow-xl transition-all"
                    >
                      Acknowledge & Close
                    </motion.button>
                  ) : (
                    <div className="py-2.5 text-center text-[10px] font-mono text-slate-500 animate-pulse tracking-widest">
                      CALCULATING SYSTEM IMPACT...
                    </div>
                  )
                ) : choices.length === 0 ? (
                  <p className="text-slate-600 text-xs font-mono text-center animate-pulse">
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
                        className={`w-full py-2.5 px-4 rounded-xl text-sm font-medium transition-all border flex items-center gap-3 disabled:opacity-50 ${
                          i === 0
                            ? isDanger
                              ? 'bg-rose-600/20 hover:bg-rose-600/35 border-rose-500/30 text-rose-300 hover:text-white'
                              : 'bg-blue-600/20 hover:bg-blue-600/35 border-blue-500/30 text-blue-300 hover:text-white'
                            : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-300 hover:text-white'
                        }`}
                      >
                        <span className={`text-lg ${i === 0 && isDanger ? '⚠️' : ''}`}>
                          {i === 0 && isDanger ? '⚠' : '✓'}
                        </span>
                        <span className="flex-1 text-left font-mono text-xs">{choice.text}</span>
                      </motion.button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Shadow glow */}
            <div className="absolute inset-0 -z-10 rounded-2xl bg-blue-500/5 blur-xl" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
