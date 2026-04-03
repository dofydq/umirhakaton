'use client';
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { apiClient } from '@/lib/api';
import { Lock, Zap, Shield, AlertTriangle, ChevronRight, Home } from 'lucide-react';

// ─── Config ──────────────────────────────────────────────────
interface LevelInfo {
  id: string;
  name: string;
  order_index: number;
  background_key: string;
  base_hp: number;
  base_rep: number;
  is_locked: boolean;
}

const BG_META: Record<string, { emoji: string; subtitle: string; color: string; threat: string; desc: string }> = {
  office: {
    emoji: '🏢',
    subtitle: 'CORPORATE_HQ',
    color: 'from-blue-600/20 to-blue-900/40',
    threat: 'Фишинг · Соц. инженерия',
    desc: 'Обычный день в офисе превращается в битву за данные компании. Следите за подозрительными письмами.',
  },
  home: {
    emoji: '🏠',
    subtitle: 'REMOTE_STATION',
    color: 'from-teal-600/20 to-teal-900/40',
    threat: 'Слабые пароли · Вредонос',
    desc: 'Домашняя сеть уязвима. Хакеры пытаются проникнуть через незащищенные устройства и "умный дом".',
  },
  cafe: {
    emoji: '☕',
    subtitle: 'PUBLIC_ZONE',
    color: 'from-amber-600/20 to-amber-900/40',
    threat: 'MITM · Evil Twin',
    desc: 'Открытый Wi-Fi в кафе — идеальное место для перехвата трафика. Защитите свой тоннель.',
  },
};

// ─── Component ────────────────────────────────────────────────
export default function LevelSelector() {
  const { startLevel, setActiveApp } = useGameStore();
  const [levels, setLevels] = useState<LevelInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState<string | null>(null);
  const [errorToast, setErrorToast] = useState<string | null>(null);

  useEffect(() => {
    apiClient('/api/v1/game/levels')
      .then(setLevels)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleStart = async (level: LevelInfo) => {
    if (level.is_locked) {
      setErrorToast(`ACCESS_DENIED: Пройдите Уровень ${level.order_index - 1} для разблокировки.`);
      setTimeout(() => setErrorToast(null), 3000);
      return;
    }
    setStarting(level.id);
    await startLevel(level.id);
    setActiveApp('game'); 
    setStarting(null);
  };

  return (
    <div className="w-full h-full flex flex-col items-center p-8 bg-[#050608] relative overflow-y-auto font-mono custom-scrollbar">
      {/* ─── Cyber Background ─────────────────────────────────── */}
      <div className="fixed inset-0 opacity-[0.03] pointer-events-none"
           style={{ backgroundImage: 'radial-gradient(circle, #3b82f6 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      
      {/* ─── Top Bar ─────────────────────────────────────────── */}
      <div className="w-full max-w-7xl flex justify-between items-center mb-12 relative z-20">
        <motion.button
          whileHover={{ x: -5 }}
          onClick={() => setActiveApp('desktop')}
          className="flex items-center gap-3 px-5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white/50 hover:text-white hover:bg-white/10 transition-all font-bold text-[10px] uppercase tracking-widest"
        >
          <Home size={14} />
          Выйти на рабочий стол
        </motion.button>
        
        <div className="flex items-center gap-4 px-4 py-2 bg-blue-500/10 border border-blue-500/20 rounded-full">
          <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
          <span className="text-[10px] text-blue-400 font-black uppercase tracking-[0.2em]">System_Online</span>
        </div>
      </div>

      {/* ─── Header ─────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-16 relative z-10"
      >
        <p className="text-[10px] tracking-[0.5em] text-blue-500 font-black uppercase mb-4 flex items-center justify-center gap-4">
          <span className="h-px w-8 bg-blue-500/30" />
          Mission_Select_v.4.2
          <span className="h-px w-8 bg-blue-500/30" />
        </p>
        <h1 className="text-6xl font-black text-white tracking-tighter uppercase mb-6 italic drop-shadow-[0_0_20px_rgba(255,255,255,0.1)]">
          Доступные Сценарии
        </h1>
        <div className="h-1.5 w-32 bg-blue-600 mx-auto rounded-full shadow-[0_0_25px_rgba(37,99,235,0.8)]" />
      </motion.div>

      {/* ─── Cards Grid ─────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 relative z-10 max-w-7xl w-full pb-16">
        {loading ? (
          [0, 1, 2].map(i => (
            <div key={i} className="w-full h-[520px] bg-white/5 rounded-[40px] animate-pulse border border-white/5" />
          ))
        ) : (
          levels.map((level, idx) => {
            const meta = BG_META[level.background_key] ?? BG_META.office;
            const isStarting = starting === level.id;
            const isLocked = level.is_locked;

            return (
              <motion.div
                key={level.id}
                initial={{ opacity: 0, scale: 0.95, y: 30 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ delay: idx * 0.1, type: 'spring', stiffness: 100 }}
                onClick={() => !isStarting && handleStart(level)}
                className="relative w-full h-[520px] cursor-pointer group select-none flex"
              >
                {/* Main Card */}
                <div className={`
                  w-full h-full rounded-[40px] border-2 transition-all duration-700 overflow-hidden relative flex flex-col p-10
                  ${isLocked 
                    ? 'bg-black/80 border-white/5 grayscale saturate-50' 
                    : 'bg-black/60 border-white/10 group-hover:border-blue-500/60 group-hover:shadow-[0_0_60px_rgba(37,99,235,0.2)] group-hover:-translate-y-2'
                  }
                `}>
                  {/* Background Gradient */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${meta.color} opacity-40 z-0 transition-opacity group-hover:opacity-60`} />
                  <div className="absolute inset-0 bg-black/40 z-0" />

                  {/* Header: Order & Title */}
                  <div className="relative z-10 flex justify-between items-start mb-10">
                     <div className="flex flex-col">
                        <span className="text-[10px] font-black tracking-widest text-white/30 uppercase mb-1">Scenario</span>
                        <span className="text-xl font-black text-white/40">#0{level.order_index}</span>
                     </div>
                     {!isLocked ? (
                       <div className="p-3 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-500">
                        <Shield size={20} />
                       </div>
                     ) : (
                       <Lock size={20} className="text-white/20" />
                     )}
                  </div>

                  {/* Content Body */}
                  <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center">
                    <motion.div 
                      animate={!isLocked ? { 
                        y: [0, -10, 0],
                        filter: ["drop-shadow(0 0 20px rgba(59,130,246,0.3))", "drop-shadow(0 0 40px rgba(59,130,246,0.6))", "drop-shadow(0 0 20px rgba(59,130,246,0.3))"]
                      } : {}}
                      transition={{ repeat: Infinity, duration: 4 }}
                      className="text-8xl mb-8"
                    >
                      {isLocked ? '🚫' : meta.emoji}
                    </motion.div>
                    
                    <h2 className="text-3xl font-black text-white tracking-widest uppercase mb-2 group-hover:text-blue-400 transition-colors">
                      {level.name}
                    </h2>
                    <p className="text-emerald-400 font-bold text-[11px] tracking-[0.3em] mb-6 uppercase opacity-80">{meta.subtitle}</p>
                    
                    {!isLocked && (
                      <p className="text-slate-400 text-sm leading-relaxed max-w-[240px] mb-8 font-medium">
                        {meta.desc}
                      </p>
                    )}

                    {/* Threat Tags */}
                    <div className="flex flex-wrap gap-2 justify-center opacity-80 group-hover:opacity-100 transition-opacity">
                       {meta.threat.split('·').map((t, i) => (
                         <span key={i} className="px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-[9px] text-slate-300 font-bold uppercase tracking-wider">
                           {t.trim()}
                         </span>
                       ))}
                    </div>
                  </div>

                  {/* Footer Button / Info */}
                  <div className="relative z-10 mt-10 pt-8 border-t border-white/5 flex items-center justify-between">
                     <div className="flex flex-col">
                        <span className="text-[9px] text-slate-600 uppercase font-black mb-2 tracking-widest">Complexity_LVL</span>
                        <div className="flex gap-1.5">
                            {[...Array(3)].map((_, i) => (
                              <motion.div 
                                key={i} 
                                animate={i < level.order_index ? { opacity: [0.4, 1, 0.4] } : {}}
                                transition={{ repeat: Infinity, duration: 2, delay: i * 0.3 }}
                                className={`w-6 h-1.5 rounded-full ${i < level.order_index ? 'bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.5)]' : 'bg-white/10'}`} 
                              />
                            ))}
                        </div>
                     </div>
                     
                     <motion.div 
                        whileHover={{ x: 5, backgroundColor: '#3b82f6' }}
                        className={`p-4 rounded-3xl transition-all ${isLocked ? 'bg-white/5 text-slate-700' : 'bg-white/5 text-white group-hover:bg-blue-600 shadow-xl group-hover:shadow-blue-500/30'}`}
                     >
                        {isStarting ? (
                          <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                          <ChevronRight size={24} />
                        )}
                     </motion.div>
                  </div>

                  {/* Locked Overlay Text */}
                  {isLocked && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-[2px] z-20">
                       <div className="p-6 rounded-full bg-rose-500/20 border border-rose-500/30 mb-4">
                        <Lock size={32} className="text-rose-500" />
                       </div>
                       <span className="text-[12px] font-black text-rose-500 uppercase tracking-[0.4em] animate-pulse">Access_Denied</span>
                       <span className="text-[10px] text-rose-500/50 uppercase mt-2">Complete Stage 0{level.order_index - 1}</span>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {/* ─── Interactive Overlay: Error Toast ────────────────── */}
      <AnimatePresence>
        {errorToast && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-12 left-1/2 -translate-x-1/2 px-10 py-5 bg-rose-600 rounded-3xl text-white font-bold text-[10px] uppercase tracking-widest shadow-[0_20px_50px_rgba(225,29,72,0.4)] z-[100] flex items-center gap-4 border border-rose-400/50 backdrop-blur-md"
          >
            <AlertTriangle size={20} />
            {errorToast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── Bottom Hint ──────────────────────────────────── */}
      <motion.div 
        animate={{ opacity: [0.3, 0.6, 0.3] }}
        transition={{ repeat: Infinity, duration: 4 }}
        className="my-12 flex items-center gap-6 text-slate-700 text-[10px] uppercase font-bold tracking-[1em]"
      >
        <div className="h-px w-20 bg-white/5" />
        Mission_Protocol_v.4.0.1
        <div className="h-px w-20 bg-white/5" />
      </motion.div>
    </div>
  );
}
