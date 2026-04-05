'use client';
import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';

// ---------------------------------------------------------------------------
// Single log line with typewriter
// ---------------------------------------------------------------------------
const LogLine = ({ line, delay }: { line: string; delay: number }) => {
  const color =
    line.startsWith('[УСПЕХ]') || line.startsWith('[ЗАЩИТА]') ? 'text-emerald-400' :
    line.startsWith('[ИНФО]') || line.startsWith('[АНАЛИЗ]') ? 'text-cyan-400' :
    line.startsWith('[ERR]')  ? 'text-rose-400' :
    'text-slate-300';

  return (
    <motion.p 
      initial={{ opacity: 0, x: -5 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: delay / 1000, duration: 0.05 }}
      className={`font-mono text-xs leading-tight ${color}`}
    >
      <span className="text-slate-600 mr-2 select-none">{'>'}</span>
      {line}
    </motion.p>
  );
};

// ---------------------------------------------------------------------------
// HackerConsole
// ---------------------------------------------------------------------------
const L1_ID = '11111111-1111-1111-1111-111111111111';

export default function HackerConsole() {
  const { hackerPayload, isHackerMode, setHackerMode, closeFeedback, levelId, fetchCurrentLevel, hp, lastAttackTheory, lastPreventionRule } = useGameStore();
  const containerRef = useRef<HTMLDivElement>(null);
  const [showFixButton, setShowFixButton] = React.useState(false);

  const rawLines: string[] = hackerPayload?.terminal
    ? hackerPayload.terminal.split('\n').filter(Boolean)
    : ['[ERR] СИСТЕМА СКОМПРОМЕТИРОВАНА.'];

  // Лимитируем количество строк для производительности (последние 50)
  const lines = [
    ...rawLines,
    lastAttackTheory ? `[АНАЛИЗ] ${lastAttackTheory}` : null,
    lastPreventionRule ? `[ЗАЩИТА] ${lastPreventionRule}` : null,
  ].filter(Boolean).slice(-50) as string[];

  useEffect(() => {
    const el = containerRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [isHackerMode, lines]);

  useEffect(() => {
    // Почти мгновенное появление кнопки
    const totalDuration = lines.length * 5 + 20; 
    const timer = setTimeout(() => setShowFixButton(true), totalDuration);
    return () => clearTimeout(timer);
  }, [lines.length]);

  const handleFix = async () => {
    setHackerMode(false);
    closeFeedback();
    if (hp > 0) {
      await fetchCurrentLevel(true);
    }
  };

  return (
    <motion.div
      key="hacker-console"
      initial={{ opacity: 0, filter: 'blur(10px)' }}
      animate={{ opacity: 1, filter: 'blur(0px)' }}
      exit={{ opacity: 0, filter: 'blur(10px)' }}
      transition={{ duration: 0.15 }}
      className="absolute inset-0 z-30 flex items-center justify-center p-4 md:p-10 bg-slate-950/60 backdrop-blur-md"
    >
      <motion.div 
        initial={{ scale: 0.98, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative w-full max-w-3xl h-full max-h-[600px] bg-black rounded-2xl border border-emerald-500/40 flex flex-col overflow-hidden shadow-[0_0_80px_rgba(16,185,129,0.2)]"
      >
        <div className="shrink-0 p-3 bg-emerald-500/5 border-b border-emerald-500/20 flex items-center gap-3">
          <motion.div
            animate={{ opacity: [1, 0.4, 1] }}
            transition={{ repeat: Infinity, duration: 0.5 }}
            className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]"
          />
          <span className="font-mono text-emerald-500 text-[10px] tracking-widest uppercase opacity-70">
            terminal — intrusion_detected
          </span>
          <span className="ml-auto font-mono text-[10px] text-rose-500 tracking-tighter animate-pulse uppercase font-bold">
            ⚠ payload_active
          </span>
        </div>

        <div
          ref={containerRef}
          className="flex-1 overflow-y-auto p-5 space-y-0.5 custom-scrollbar scroll-smooth"
        >
          {lines.map((line, i) => (
            <LogLine key={i} line={line} delay={i * 5} />
          ))}
          
          <AnimatePresence>
            {showFixButton && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 pt-4 border-t border-emerald-500/10"
              >
                <button
                  onClick={handleFix}
                  className="w-full py-3 bg-emerald-500/20 border border-emerald-400 text-emerald-300 font-mono font-bold text-sm hover:bg-emerald-500 hover:text-black transition-all rounded-xl shadow-[0_0_20px_rgba(16,185,129,0.1)]"
                >
                  <span className="uppercase tracking-widest">
                    [ Устранить угрозу ]
                  </span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="shrink-0 p-3 border-t border-emerald-500/10 bg-black/40">
          <div className="flex justify-between text-[9px] font-mono text-emerald-700/80 mb-1">
            <span>{showFixButton ? "CRITICAL_ERROR_LOGGED" : "EXECUTING_REMOTE_SHELL"}</span>
            <span className="animate-pulse">{showFixButton ? "DONE" : "RUNNING..."}</span>
          </div>
          <div className="h-0.5 bg-emerald-500/5 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-emerald-500"
              initial={{ width: '0%' }}
              animate={showFixButton ? { width: '100%' } : { width: '100%' }}
              transition={{ duration: 0.1 }}
            />
          </div>
        </div>
      </motion.div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(16,185,129,0.2); border-radius: 10px; }
      `}</style>
    </motion.div>
  );
}
