'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Unlock, Home, Eye, ShieldCheck } from 'lucide-react';

interface SmartDoorClientProps {
  event: any;
  onApply: (choiceId: string) => void;
}

export default function SmartDoorClient({
  event,
  onApply,
}: SmartDoorClientProps) {
  const [cameraViewed, setCameraViewed] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const choices = Array.isArray(event?.choices) ? event.choices : [];

  const safeChoice =
    choices.find((choice: any) => {
      const text = String(choice?.text ?? '').toLowerCase();
      return text.includes('отказ') || text.includes('камер');
    }) ?? choices[0];

  const wrongChoice =
    choices.find((choice: any) => {
      const text = String(choice?.text ?? '').toLowerCase();
      return text.includes('разблок') || text.includes('замок');
    }) ?? choices[1];

  const handleCamera = () => {
    setCameraViewed(true);
    setShowCamera(true);
    setTimeout(() => setShowCamera(false), 3000);
  };

  return (
    <div className="flex h-full max-h-[500px] flex-col overflow-hidden bg-[#0d1117]">
      <div className="flex shrink-0 items-center gap-2 border-b border-white/10 bg-[#161b22] px-2.5 py-1.5">
        <div className="flex h-5 w-5 items-center justify-center rounded-lg bg-green-500/20">
          <Home size={12} className="text-green-400" />
        </div>
        <div>
          <p className="text-[10px] font-semibold leading-none text-white">
            SmartHome Lock
          </p>
          <p className="mt-0.5 font-mono text-[7px] uppercase tracking-tighter text-slate-500">
            ONLINE • v3.9.2
          </p>
        </div>
        <div className="ml-auto rounded-full border border-green-500/20 bg-green-500/10 px-1 py-0.5">
          <span className="animate-pulse text-[7px] font-bold tracking-widest text-green-400">
            ACTIVE
          </span>
        </div>
      </div>

      <div className="mx-2.5 mt-1.5 shrink-0 rounded-lg border border-amber-500/20 bg-amber-500/10 p-1.5">
        <p className="truncate text-center font-mono text-[9px] uppercase tracking-tighter text-amber-300">
          {event.payload.body || 'Сбой связи: проверьте камеру'}
        </p>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center gap-3 bg-slate-900/40 p-4">
        <div className="relative flex min-h-[220px] w-full flex-1 items-center justify-center">
          <AnimatePresence mode="wait">
            {showCamera ? (
              <motion.div
                key="cam"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 overflow-hidden rounded-xl border border-white/10 bg-cover bg-no-repeat shadow-inner"
                style={{
                  backgroundImage: "url('/backgrounds/cam_door_desk.png')",
                  backgroundPosition: 'center 72%',
                }}
              >
                <div className="absolute left-1 top-1 rounded bg-red-600 px-1.5 py-0.5 text-[8px] font-bold uppercase text-white animate-pulse">
                  REC
                </div>
              </motion.div>
            ) : cameraViewed ? (
              <motion.div
                key="alert"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute top-0 w-full rounded-2xl border border-rose-500/30 bg-rose-500/20 p-6 text-center shadow-lg"
              >
                <p className="font-mono text-xs font-bold tracking-tighter text-rose-400">
                  На камере нет курьера
                </p>
                <p className="mt-1 font-mono text-[8px] uppercase tracking-widest text-rose-300/80">
                  Possible Social Engineering
                </p>
              </motion.div>
            ) : (
              <motion.div key="idle" className="text-center opacity-50">
                <ShieldCheck size={40} className="mx-auto mb-2 text-slate-700" />
                <p className="font-mono text-[10px] tracking-widest text-slate-500">
                  CAM_STANDBY_MODE
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="mt-auto grid w-full grid-cols-2 gap-2">
          <button
            onClick={handleCamera}
            className="flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/5 py-2 transition-colors hover:bg-white/10"
          >
            <Eye size={14} className="text-cyan-400" />
            <span className="text-[9px] font-bold uppercase text-slate-400">
              Камера
            </span>
          </button>
          <button
            disabled={!safeChoice?.id}
            onClick={() => safeChoice?.id && onApply(safeChoice.id)}
            className="flex items-center justify-center gap-2 rounded-lg border border-rose-500/30 bg-rose-600/20 py-2 transition-colors hover:bg-rose-600/30 disabled:opacity-50"
          >
            <Lock size={14} className="text-rose-400" />
            <span className="text-[9px] font-bold uppercase text-rose-400">
              Отказ
            </span>
          </button>
        </div>

        <button
          disabled={!wrongChoice?.id}
          onClick={() => wrongChoice?.id && onApply(wrongChoice.id)}
          className="group flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 shadow-lg transition-all hover:bg-emerald-500 active:bg-emerald-700 disabled:opacity-50"
        >
          <Unlock
            size={16}
            className="text-white transition-transform group-hover:scale-110"
          />
          <span className="text-[10px] font-black uppercase tracking-widest text-white">
            Разблокировать дверь
          </span>
        </button>
      </div>
    </div>
  );
}
