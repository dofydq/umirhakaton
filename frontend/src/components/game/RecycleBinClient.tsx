'use client';

import { motion } from 'framer-motion';
import { ArrowLeft, Trash2 } from 'lucide-react';
import { useGameStore } from '@/store/gameStore';

export default function RecycleBinClient() {
  const { setActiveApp } = useGameStore();

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="flex h-full flex-col overflow-hidden rounded-[2rem] border border-white/10 bg-[linear-gradient(180deg,#0b1320_0%,#0d1726_48%,#101b2c_100%)] text-white shadow-2xl backdrop-blur-xl"
    >
      <div className="flex items-center gap-3 border-b border-white/10 bg-white/5 px-5 py-3">
        <button
          onClick={() => setActiveApp('desktop')}
          className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-[11px] font-bold uppercase tracking-[0.2em] text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
        >
          <ArrowLeft size={14} />
          Desktop
        </button>
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-slate-900/70 text-slate-200 shadow-lg">
          <Trash2 size={18} />
        </div>
        <div>
          <div className="text-sm font-black tracking-tight text-white">
            Корзина
          </div>
          <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-slate-500">
            System Utility
          </div>
        </div>
      </div>

      <div className="relative flex flex-1 items-center justify-center overflow-hidden px-8">
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(148,163,184,0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.2) 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(56,189,248,0.12),transparent_48%)]" />

        <div className="relative z-10 flex max-w-md flex-col items-center text-center">
          <div className="mb-6 flex h-28 w-28 items-center justify-center rounded-[2rem] border border-white/10 bg-white/5 shadow-[0_20px_50px_rgba(15,23,42,0.35)]">
            <Trash2 size={44} className="text-slate-300" />
          </div>
          <h2 className="text-3xl font-black tracking-tight text-white">
            Корзина пуста...
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            Удаленных файлов нет. Рабочее пространство выглядит подозрительно аккуратно.
          </p>
        </div>
      </div>
    </motion.div>
  );
}
