'use client';
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, ShieldAlert, FileText, X, Minus, Square, Terminal, AlertTriangle, Monitor } from 'lucide-react';

interface Props {
  event: any;
  onChoice: (choiceId: string) => void;
}

export default function LaptopTimerClient({ event, onChoice }: Props) {
  const [timeLeft, setTimeLeft] = useState(5);
  const [isDone, setIsDone] = useState(false);
  const choices = event?.choices || [];

  useEffect(() => {
    if (timeLeft <= 0 || isDone) {
      if (timeLeft <= 0 && !isDone) {
        setIsDone(true);
        // Choice 1: Loss (Nothing done)
        onChoice(choices[1]?.id || 'loss');
      }
      return;
    };

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, isDone, choices, onChoice]);

  const handleLock = () => {
    setIsDone(true);
    // Choice 0: Win (Lock Screen)
    onChoice(choices[0]?.id || 'win');
  };

  return (
    <div className="flex flex-col h-full bg-[#0a0a0c] text-white font-mono overflow-hidden relative p-6 select-none border-4 border-slate-800 rounded-[2.5rem]">
      
      {/* Background Desktop Interface */}
      <div className="absolute inset-x-0 bottom-0 h-12 bg-slate-900 border-t border-white/10 flex items-center px-6 gap-6 z-0">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg"><Monitor size={16} /></div>
          <div className="h-6 w-px bg-white/10 mx-2" />
          <div className="flex-1" />
          <div className="text-[10px] text-slate-500 font-bold uppercase">14:52:19 | SYSTEM_ACTIVE</div>
      </div>

      {/* EMERGENCY OVERLAY (The actual game part) */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center space-y-8">
          
          {/* THE DOCUMENT WINDOW (Mock App) */}
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-sm bg-[#1c1c1e] rounded-2xl border border-white/15 shadow-[0_30px_80px_rgba(0,0,0,0.6)] overflow-hidden flex flex-col"
          >
              {/* Window Header */}
              <div className="px-4 py-3 bg-[#2a2a2d] border-b border-white/10 flex items-center justify-between">
                  <div className="flex gap-2">
                     <div className="w-3 h-3 rounded-full bg-rose-500/30" />
                     <div className="w-3 h-3 rounded-full bg-amber-500/30" />
                     <div className="w-3 h-3 rounded-full bg-emerald-500/30" />
                  </div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest flex items-center gap-2">
                     <FileText size={10} /> Confidential_v4.pdf
                  </span>
                  <div className="flex gap-1 opacity-20"><Minus size={12} /><Square size={10} /><X size={12} /></div>
              </div>

              {/* Document Content */}
              <div className="p-8 space-y-5 bg-[#141416]">
                  <div className="h-4 w-4/5 bg-white/10 rounded-full" />
                  <div className="h-4 w-full bg-white/5 rounded-full" />
                  <div className="h-4 w-3/4 bg-white/5 rounded-full" />
                  <div className="flex justify-between items-center pt-4 opacity-10">
                     <div className="h-2 w-12 bg-white rounded-full" />
                     <div className="h-2 w-18 bg-white rounded-full" />
                  </div>
              </div>
          </motion.div>

          {/* ALERT & TIMER UI */}
          <div className="flex flex-col items-center space-y-4">
              <div className="flex items-center gap-4 bg-rose-600/10 border border-rose-500/30 px-6 py-3 rounded-2xl shadow-xl">
                  <div className="relative">
                     <ShieldAlert size={28} className="text-rose-500 animate-pulse" />
                     <motion.div 
                        animate={{ scale: [1, 2], opacity: [0.5, 0] }}
                        transition={{ repeat: Infinity, duration: 1 }}
                        className="absolute inset-0 bg-rose-500 rounded-full"
                     />
                  </div>
                  <div className="flex flex-col">
                      <span className="text-[12px] font-black text-rose-500 uppercase tracking-widest leading-none">ОБНАРУЖЕНА УГРОЗА</span>
                      <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-1">Физическое подключение BadUSB</span>
                  </div>
                  <div className="ml-6 px-4 py-2 bg-rose-600 text-white rounded-xl text-xl font-black shadow-lg">00:0{timeLeft}</div>
              </div>

              {/* Progress Bar of Doom */}
              <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden shadow-inner border border-white/5">
                  <motion.div 
                    initial={{ width: "100%" }}
                    animate={{ width: `${(timeLeft / 5) * 100}%` }}
                    transition={{ duration: 1, ease: "linear" }}
                    className={`h-full ${timeLeft <= 2 ? 'bg-rose-600 shadow-[0_0_20px_rgba(225,29,72,0.6)]' : 'bg-amber-500 shadow-[0_0_20px_rgba(245,158,11,0.4)]'}`}
                  />
              </div>
          </div>

          {/* ACTION BUTTON (Premium Style) */}
          <motion.button 
            whileHover={{ scale: 1.05, y: -5 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleLock}
            className="w-full py-8 bg-blue-600 hover:bg-blue-500 rounded-[2.5rem] flex items-center justify-center gap-6 shadow-[0_20px_60px_rgba(37,99,235,0.4)] transition-all group overflow-hidden border-2 border-blue-400/50"
          >
            {/* Glossy overlay */}
            <div className="absolute inset-0 bg-gradient-to-tr from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            
            <Lock size={36} className="text-white group-hover:rotate-12 transition-transform drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]" />
            <div className="flex flex-col items-start leading-none uppercase">
                <span className="text-xl font-black text-white tracking-[0.1em] drop-shadow-md">ЗАБЛОКИРОВАТЬ ЭКРАН</span>
                <span className="text-[10px] font-black text-white/50 tracking-widest mt-1 italic">Win + L Override</span>
            </div>
          </motion.button>
      </div>

      {/* Cyber Decor */}
      <div className="absolute top-10 right-10 flex flex-col items-end opacity-20">
         <Terminal size={40} className="text-blue-500 mb-2" />
         <div className="flex flex-col gap-1 items-end">
            <div className="h-1 w-16 bg-blue-500 rounded-full" />
            <div className="h-1 w-8 bg-blue-500 rounded-full" />
         </div>
      </div>
    </div>
  );
}
