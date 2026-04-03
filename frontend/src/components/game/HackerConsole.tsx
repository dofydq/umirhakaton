'use client';
import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';

// ---------------------------------------------------------------------------
// Single log line with typewriter
// ---------------------------------------------------------------------------
const LogLine = ({ line, delay }: { line: string; delay: number }) => {
  const [text, setText] = React.useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      let i = 0;
      const iv = setInterval(() => {
        setText(line.slice(0, i + 1));
        i++;
        if (i >= line.length) clearInterval(iv);
      }, 18);
      return () => clearInterval(iv);
    }, delay);
    return () => clearTimeout(timer);
  }, [line, delay]);

  const color =
    line.startsWith('[SUCCESS]') ? 'text-emerald-400' :
    line.startsWith('[INFO]')    ? 'text-cyan-400' :
    line.startsWith('[WARN]')    ? 'text-amber-400' :
    line.startsWith('[ERR]')     ? 'text-rose-400' :
    'text-slate-300';

  return (
    <p className={`font-mono text-sm leading-snug ${color}`}>
      <span className="text-slate-600 mr-2 select-none">{'>'}</span>
      {text}
      {text.length < line.length && (
        <span className="animate-pulse ml-0.5 text-emerald-400">█</span>
      )}
    </p>
  );
};

// ---------------------------------------------------------------------------
// HackerConsole
// ---------------------------------------------------------------------------
export default function HackerConsole() {
  const { hackerPayload, isHackerMode } = useGameStore();
  const containerRef = useRef<HTMLDivElement>(null);

  const rawLines: string[] = hackerPayload?.terminal
    ? hackerPayload.terminal.split('\n').filter(Boolean)
    : ['[INFO] Accessing target system...', '[SUCCESS] Payload injected.'];

  // Pad with atmosphere lines
  const lines = [
    '[INFO] Establishing encrypted tunnel...',
    '[INFO] Bypassing firewall rules...',
    ...rawLines,
    '[INFO] Exfiltrating data...',
    '[WARN] IDS alert triggered — suppressing...',
  ];

  useEffect(() => {
    const el = containerRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [isHackerMode]);

  return (
    <motion.div
      key="hacker-console"
      initial={{ opacity: 0, scale: 1.03, filter: 'blur(8px)' }}
      animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
      exit={{ opacity: 0, scale: 0.97, filter: 'blur(8px)' }}
      transition={{ duration: 0.35 }}
      className="absolute inset-0 z-30 bg-black flex flex-col overflow-hidden"
    >
      {/* scanlines */}
      <div className="absolute inset-0 pointer-events-none z-10"
        style={{
          background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,255,80,0.018) 2px, rgba(0,255,80,0.018) 4px)',
        }}
      />

      {/* glitch overlay */}
      <motion.div
        className="absolute inset-0 pointer-events-none z-20"
        animate={{ opacity: [0, 0.08, 0, 0.12, 0] }}
        transition={{ repeat: Infinity, duration: 0.4, repeatDelay: 1.2 }}
        style={{ background: 'rgba(0,255,80,0.06)' }}
      />

      {/* Header */}
      <div className="shrink-0 p-4 border-b border-emerald-500/20 flex items-center gap-3">
        <motion.div
          animate={{ opacity: [1, 0.3, 1] }}
          transition={{ repeat: Infinity, duration: 0.8 }}
          className="w-2.5 h-2.5 rounded-full bg-emerald-500"
        />
        <span className="font-mono text-emerald-500 text-xs tracking-[0.2em] uppercase">
          root@target-machine — bash — 80×24
        </span>
        <span className="ml-auto font-mono text-xs text-rose-400 tracking-widest animate-pulse uppercase">
          ⚠ INTRUSION IN PROGRESS
        </span>
      </div>

      {/* Log area */}
      <div
        ref={containerRef}
        className="flex-1 overflow-y-auto p-6 space-y-1 custom-scrollbar"
      >
        {lines.map((line, i) => (
          <LogLine key={i} line={line} delay={i * 500} />
        ))}
      </div>

      {/* Progress bar */}
      <div className="shrink-0 p-4 border-t border-emerald-500/10">
        <div className="flex justify-between text-[10px] font-mono text-emerald-600 mb-1">
          <span>PAYLOAD TRANSFER</span>
          <motion.span
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ repeat: Infinity, duration: 1 }}
          >
            DOWNLOADING...
          </motion.span>
        </div>
        <div className="h-1 bg-emerald-500/10 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-emerald-500 rounded-full"
            initial={{ width: '0%' }}
            animate={{ width: '100%' }}
            transition={{ duration: 4.2, ease: 'linear' }}
          />
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(16,185,129,0.2); border-radius: 10px; }
      `}</style>
    </motion.div>
  );
}
