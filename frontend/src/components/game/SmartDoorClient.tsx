'use client';
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, Lock, Unlock, Home, Eye, ShieldCheck } from 'lucide-react';

interface SmartDoorClientProps {
  event: any;
  onApply: (choiceId: string) => void;
}

export default function SmartDoorClient({ event, onApply }: SmartDoorClientProps) {
  const [cameraViewed, setCameraViewed] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const choices = event.choices ?? [];

  const wrongChoice = choices.find((c: any) => c.hp_delta < 0);
  const safeChoice = choices.find((c: any) => c.hp_delta >= 0);

  const handleCamera = () => {
    setCameraViewed(true);
    setShowCamera(true);
    setTimeout(() => setShowCamera(false), 3000);
  };

  return (
    <div className="flex flex-col h-full bg-[#0d1117] overflow-hidden max-h-[500px]">
      {/* App header */}
      <div className="shrink-0 bg-[#161b22] border-b border-white/10 px-2.5 py-1.5 flex items-center gap-2">
        <div className="w-5 h-5 rounded-lg bg-green-500/20 flex items-center justify-center">
          <Home size={12} className="text-green-400" />
        </div>
        <div>
          <p className="text-white text-[10px] font-semibold leading-none">SmartHome Lock</p>
          <p className="text-slate-500 text-[7px] font-mono mt-0.5 uppercase tracking-tighter">ONLINE • v3.9.2</p>
        </div>
        <div className="ml-auto px-1 py-0.5 bg-green-500/10 border border-green-500/20 rounded-full">
          <span className="text-[7px] text-green-400 font-bold tracking-widest animate-pulse">ACTIVE</span>
        </div>
      </div>

      {/* Context message */}
      <div className="shrink-0 mx-2.5 mt-1.5 p-1.5 bg-amber-500/10 border border-amber-500/20 rounded-lg">
        <p className="text-amber-300 text-[9px] leading-tight font-mono truncate text-center uppercase tracking-tighter">
          💬 {event.payload.body || 'Сбой связи: проверьте камеру'}
        </p>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col items-center justify-center p-4 gap-3 bg-slate-900/40">
        {/* Camera preview area */}
        <div className="w-full relative min-h-[140px] flex items-center justify-center">
          <AnimatePresence mode="wait">
            {showCamera ? (
              <motion.div
                key="cam" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="absolute inset-0 bg-[#050505] border border-white/10 rounded-xl overflow-hidden flex items-center justify-center shadow-inner"
              >
                <div className="absolute top-1 left-1 flex items-center gap-1 bg-red-600 px-1.5 py-0.5 rounded text-[8px] font-bold text-white uppercase animate-pulse">
                   REC
                </div>
                <div className="text-center opacity-30">
                   <div className="text-3xl mb-1 truncate">🏚️</div>
                   <div className="text-[8px] font-mono whitespace-nowrap">CAM_FRONT_ENTRANCE: EMPTY</div>
                </div>
              </motion.div>
            ) : cameraViewed ? (
              <motion.div
                key="alert" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                className="w-full p-6 bg-rose-500/20 border border-rose-500/30 rounded-2xl text-center shadow-lg"
              >
                <p className="text-rose-400 text-xs font-bold font-mono tracking-tighter">
                  ⚠️ КУРЬЕРА НЕТ НА КАМЕРЕ
                </p>
                <p className="text-[8px] text-rose-300/80 mt-1 uppercase tracking-widest font-mono">Possible Social Engineering</p>
              </motion.div>
            ) : (
              <motion.div key="idle" className="text-center opacity-50">
                 <ShieldCheck size={40} className="text-slate-700 mx-auto mb-2" />
                 <p className="text-[10px] text-slate-500 font-mono tracking-widest">CAM_STANDBY_MODE</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Buttons and controls */}
        <div className="w-full grid grid-cols-2 gap-2 mt-auto">
          <button
            onClick={handleCamera}
            className="py-2 bg-white/5 border border-white/10 rounded-lg flex items-center justify-center gap-2 hover:bg-white/10 transition-colors"
          >
            <Eye size={14} className="text-cyan-400" />
            <span className="text-[9px] font-bold text-slate-400 uppercase">Камера</span>
          </button>
          <button
            onClick={() => onApply(safeChoice?.id)}
            className="py-2 bg-rose-600/20 border border-rose-500/30 rounded-lg flex items-center justify-center gap-2 hover:bg-rose-600/30 transition-colors"
          >
            <Lock size={14} className="text-rose-400" />
            <span className="text-[9px] font-bold text-rose-400 uppercase">Отказ</span>
          </button>
        </div>

        <button
          onClick={() => onApply(wrongChoice?.id)}
          className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 rounded-xl flex items-center justify-center gap-2 shadow-lg transition-all group"
        >
          <Unlock size={16} className="text-white group-hover:scale-110 transition-transform" />
          <span className="text-white font-black text-[10px] uppercase tracking-widest">РАЗБЛОКИРОВАТЬ ДВЕРЬ</span>
        </button>
      </div>
    </div>
  );
}
