'use client';
import React from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { Trophy, ArrowRight, Home, Zap } from 'lucide-react';
import { playSfx } from '@/lib/sounds';

export default function LevelComplete() {
  const { hp, reputation, setActiveApp, fetchLevels } = useGameStore();

  React.useEffect(() => {
    playSfx('success');
  }, []);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-[#050608]/90 backdrop-blur-xl p-8 font-mono">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="text-center"
      >
        <motion.div
          animate={{ y: [0, -20, 0], rotate: [0, 10, -10, 0] }}
          transition={{ repeat: Infinity, duration: 4 }}
          className="inline-block p-6 rounded-full bg-yellow-500/20 border border-yellow-500/50 mb-8 shadow-[0_0_50px_rgba(234,179,8,0.3)]"
        >
          <Trophy size={64} className="text-yellow-500" />
        </motion.div>

        <h1 className="text-6xl font-black text-white tracking-tighter uppercase mb-2 italic">
          Уровень Пройден!
        </h1>
        <p className="text-blue-400 font-bold tracking-[0.3em] mb-12 uppercase text-sm">
          МИССИЯ_ВЫПОЛНЕНА // РЕЗУЛЬТАТЫ_ПОДТВЕРЖДЕНЫ
        </p>

        <div className="flex gap-12 justify-center mb-16">
          <div className="text-center">
            <p className="text-[11px] text-slate-300 uppercase tracking-widest mb-2 font-bold">Остаток Здоровья</p>
            <p className="text-4xl font-black text-rose-500">{hp}%</p>
          </div>
          <div className="w-px h-12 bg-white/10 self-center" />
          <div className="text-center">
            <p className="text-[11px] text-slate-300 uppercase tracking-widest mb-2 font-bold">Итоговая Репутация</p>
            <p className="text-4xl font-black text-emerald-500">{reputation}</p>
          </div>
        </div>

        <div className="flex gap-6 justify-center">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              useGameStore.setState({ levelStatus: null, levelSelected: false, nextEvent: null });
              fetchLevels();
              setActiveApp('levels');
            }}
            className="flex items-center gap-3 px-8 py-4 bg-white/5 border border-white/10 rounded-2xl text-white font-bold uppercase tracking-widest hover:bg-white/10 transition-colors"
          >
            <Home size={18} />
            К уровням
          </motion.button>
          
          <motion.button
            whileHover={{ scale: 1.05, x: 5 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              useGameStore.setState({ levelStatus: null, levelSelected: false, nextEvent: null });
              fetchLevels();
              setActiveApp('levels');
            }}
            className="flex items-center gap-3 px-8 py-4 bg-blue-600 rounded-2xl text-white font-bold uppercase tracking-widest shadow-[0_0_30px_rgba(37,99,235,0.4)] hover:bg-blue-500 transition-colors"
          >
            Следующая миссия
            <ArrowRight size={18} />
          </motion.button>
        </div>
      </motion.div>

      {/* Decorative Binary Rain Background Snippet */}
      <div className="absolute inset-0 pointer-events-none opacity-10 overflow-hidden select-none">
        {[...Array(10)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ y: -100 }}
            animate={{ y: 1000 }}
            transition={{ duration: 10 + Math.random() * 20, repeat: Infinity, ease: "linear" }}
            className="absolute text-emerald-500 text-[11px] whitespace-pre"
            style={{ left: `${i * 10}%` }}
          >
            {Math.random() > 0.5 ? '101010101' : '010101010'}<br />
            {Math.random() > 0.5 ? '010101010' : '101010101'}<br />
            {Math.random() > 0.5 ? '111100001' : '000011110'}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
