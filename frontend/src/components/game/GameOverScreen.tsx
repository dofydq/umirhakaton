'use client';
import React from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';

// Glitch text effect
const GlitchText = ({ text }: { text: string }) => (
  <div className="relative select-none">
    <span
      className="absolute inset-0 text-rose-500 opacity-80"
      style={{ clipPath: 'inset(30% 0 50% 0)', transform: 'translateX(-3px)' }}
      aria-hidden
    >{text}</span>
    <span
      className="absolute inset-0 text-cyan-400 opacity-60"
      style={{ clipPath: 'inset(60% 0 10% 0)', transform: 'translateX(3px)' }}
      aria-hidden
    >{text}</span>
    <span className="relative text-white">{text}</span>
  </div>
);

export default function GameOverScreen() {
  const { reputation, hp, restartLevel } = useGameStore();

  return (
    <motion.div
      key="game-over"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="absolute inset-0 z-40 bg-black flex flex-col items-center justify-center overflow-hidden"
    >
      {/* Animated noise / static */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        animate={{ opacity: [0.04, 0.08, 0.03, 0.07, 0.04] }}
        transition={{ repeat: Infinity, duration: 0.15 }}
        style={{
          backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 256 256\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/%3E%3C/svg%3E")',
          backgroundSize: '128px',
        }}
      />

      {/* Red scanlines */}
      <div
        className="absolute inset-0 pointer-events-none opacity-30"
        style={{
          background: 'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(220,38,38,0.06) 3px, rgba(220,38,38,0.06) 6px)',
        }}
      />

      {/* Central content */}
      <div className="relative z-10 flex flex-col items-center gap-8 px-8 text-center max-w-lg">

        {/* Warning icon */}
        <motion.div
          animate={{ scale: [1, 1.08, 1], opacity: [1, 0.8, 1] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="w-24 h-24 rounded-full border-4 border-rose-500 flex items-center justify-center shadow-[0_0_60px_rgba(239,68,68,0.5)]"
        >
          <span className="text-rose-500 text-5xl font-black">!</span>
        </motion.div>

        {/* Main heading */}
        <div className="space-y-2">
          <motion.div
            animate={{ x: [0, -2, 2, -2, 0] }}
            transition={{ repeat: Infinity, duration: 0.4, repeatDelay: 2 }}
            className="text-4xl font-black tracking-[0.15em] uppercase"
          >
            <GlitchText text="СИСТЕМА СКОМПРОМЕТИРОВАНА" />
          </motion.div>
          <p className="font-mono text-rose-500/70 text-sm tracking-widest uppercase">
            СИСТЕМА СКОМПРОМЕТИРОВАНА · ДОСТУП ЗАПРЕЩЕН
          </p>
        </div>

        {/* Divider */}
        <div className="w-full h-px bg-rose-500/20" />

        {/* Stats */}
        <div className="grid grid-cols-2 gap-6 w-full font-mono text-sm">
          <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
            <div className="text-slate-300 text-xs uppercase tracking-widest mb-1">HP осталось</div>
            <div className="text-3xl font-black text-rose-500">{hp}</div>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
            <div className="text-slate-300 text-xs uppercase tracking-widest mb-1">Репутация</div>
            <div className="text-3xl font-black text-amber-400">{reputation}</div>
          </div>
        </div>

        <p className="text-slate-300 text-sm font-mono leading-relaxed">
          Злоумышленник получил доступ к вашей системе.<br />
          Перезагрузите систему и попробуйте снова.
        </p>

        {/* Restart button */}
        <motion.button
          onClick={restartLevel}
          whileHover={{ scale: 1.03, boxShadow: '0 0 40px rgba(239,68,68,0.4)' }}
          whileTap={{ scale: 0.97 }}
          className="w-full py-4 px-8 bg-rose-600 hover:bg-rose-500 text-white font-bold tracking-[0.15em] uppercase rounded-xl transition-colors border border-rose-500/50 shadow-[0_0_20px_rgba(239,68,68,0.2)] font-mono"
        >
          ⟳ ПЕРЕЗАГРУЗИТЬ СИСТЕМУ
        </motion.button>
      </div>
    </motion.div>
  );
}
