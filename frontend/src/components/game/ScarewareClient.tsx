'use client';
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShieldAlert, AlertTriangle, Monitor, Globe, CreditCard, Lock, Terminal, Activity, FileWarning, ExternalLink } from 'lucide-react';

interface Props {
  event: any;
  onChoice: (choiceId: string) => void;
}

export default function ScarewareClient({ event, onChoice }: Props) {
  const choices = event?.choices || [];

  // Choice 0: Win (Close Tab)
  // Choice 1: Loss (Pay Fine)
  const handleAction = (isWin: boolean) => {
    const choiceId = isWin ? (choices[0]?.id || 'win') : (choices[1]?.id || 'loss');
    onChoice(choiceId);
  };

  return (
    <div className="flex flex-col h-full bg-[#0a0a0c] text-white font-sans overflow-hidden relative select-none border-4 border-rose-950/40 rounded-[2.5rem] shadow-2xl shadow-rose-950/20">
      
      {/* BROWSER CHROME MOCK */}
      <div className="shrink-0 flex items-center gap-3 px-6 py-3 bg-[#1c1c1e] border-b border-rose-900/40">
         <div className="flex gap-1.5 shrink-0">
            <div className="w-3 h-3 rounded-full bg-rose-500" />
            <div className="w-3 h-3 rounded-full bg-slate-700" />
            <div className="w-3 h-3 rounded-full bg-slate-700" />
         </div>
         <div className="flex-1 max-w-sm px-4 py-1.5 bg-black/60 rounded-[10px] text-[10px] font-mono text-rose-500/80 truncate flex items-center gap-2 border border-rose-500/10">
            <Lock size={10} className="text-rose-500" />
            https://mvd-gov.su/block/node_7421/id=84232-RUS
         </div>
         <div className="ml-auto opacity-40"><Activity size={14} /></div>
      </div>

      {/* THE MAIN TRAP OVERLAY */}
      <div className="flex-1 flex items-center justify-center p-6 relative overflow-hidden bg-black">
        
        {/* Dynamic Warning Pulse */}
        <motion.div 
            animate={{ opacity: [0.05, 0.15, 0.05] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="absolute inset-0 bg-rose-600"
        />

        {/* MALICIOUS POPUP (The "LOCKED" Screen) */}
        <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ 
                scale: 1, 
                opacity: 1,
                x: [0, -2, 2, -1, 1, 0],
            }}
            transition={{ 
                scale: { type: 'spring', damping: 20 },
                x: { repeat: Infinity, duration: 0.1, delay: 0.5 }
            }}
            className="relative w-full max-w-md bg-[#0c0c0e] border-4 border-rose-600 rounded-[3rem] p-10 flex flex-col items-center text-center overflow-hidden shadow-[0_0_120px_rgba(225,29,72,0.4)]"
        >
            {/* Top Close Button (HIDDEN WIN CONDITION) */}
            <button 
                onClick={() => handleAction(true)}
                className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-rose-500/20 hover:text-white transition-all group border border-white/5"
            >
                <X size={20} strokeWidth={3} className="group-hover:rotate-90 transition-transform" />
            </button>

            {/* Error Icon */}
            <div className="mb-8 relative">
                <div className="w-24 h-24 bg-rose-600 rounded-full flex items-center justify-center shadow-[0_0_40px_rgba(225,29,72,0.6)]">
                    <ShieldAlert size={48} className="text-white" />
                </div>
                <motion.div 
                    animate={{ scale: [1, 1.4], opacity: [1, 0] }}
                    transition={{ repeat: Infinity, duration: 1 }}
                    className="absolute inset-0 bg-rose-600 rounded-full"
                />
            </div>

            <h2 className="text-3xl font-black italic uppercase tracking-tighter text-white mb-6 leading-none animate-pulse">
                ВНИМАНИЕ! ДОСТУП ОГРАНИЧЕН
            </h2>
            
            <div className="w-full bg-rose-600/5 border border-rose-500/20 rounded-[2.5rem] p-8 mb-10 text-left relative overflow-hidden backdrop-blur-md">
                <div className="absolute top-0 right-0 p-4 opacity-10"><FileWarning size={40} /></div>
                <p className="text-[12px] font-mono text-rose-400 font-black mb-4 uppercase tracking-[0.2em] flex items-center gap-2">
                    <Terminal size={14} /> ОТДЕЛ "К" МВД РФ
                </p>
                <div className="space-y-4">
                   <p className="text-[11px] text-white/80 leading-relaxed font-bold uppercase tracking-tight">
                       Устройство заблокировано в_связи с_обнаружением нелегального контента. Данные зашифрованы согласно протоколу AES-256.
                   </p>
                   <div className="flex justify-between items-center pt-4 border-t border-rose-500/10">
                       <span className="text-[10px] uppercase font-black text-rose-500">Сумма к_оплате:</span>
                       <span className="text-2xl font-black text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.4)] tracking-tighter">15 000.00 ₽</span>
                   </div>
                </div>
            </div>

            {/* BIG TRAP BUTTON */}
            <motion.button 
                whileHover={{ scale: 1.05, y: -5 }}
                whileTap={{ scale: 0.95 }}
                animate={{ 
                    boxShadow: ["0 0 20px rgba(16, 185, 129, 0.2)", "0 0 60px rgba(16, 185, 129, 0.4)", "0 0 20px rgba(16, 185, 129, 0.2)"],
                }}
                transition={{ repeat: Infinity, duration: 1.5 }}
                onClick={() => handleAction(false)}
                className="w-full py-8 bg-emerald-500 hover:bg-emerald-400 rounded-2xl flex items-center justify-center gap-6 group transition-all shadow-[0_20px_50px_rgba(16,185,129,0.3)]"
            >
                <CreditCard size={32} className="group-hover:rotate-12 transition-transform text-white drop-shadow-lg" />
                <div className="flex flex-col items-start leading-none uppercase">
                    <span className="text-xl font-black text-white tracking-widest leading-none">ОПЛАТИТЬ ШТРАФ</span>
                    <span className="text-[10px] font-black text-emerald-950/60 tracking-widest mt-1 italic">Моментальная разблокировка МИР/СБП</span>
                </div>
                <ExternalLink size={20} className="opacity-40" />
            </motion.button>
            
            <p className="mt-8 text-[9px] text-white/30 uppercase font-black tracking-[0.3em] font-mono italic">
                // ТАЙМЕР_ДО_УДАЛЕНИЯ_ДАННЫХ: 00:29:44
            </p>
        </motion.div>

        {/* BORDER GLOW DECOR */}
        <div className="absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-rose-600 to-transparent top-20" />
        <div className="absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-rose-600 to-transparent bottom-20" />
      </div>

      {/* EXTRA SEC DECOR */}
      <div className="absolute bottom-10 left-10 opacity-20 transform -rotate-90 origin-left text-[8px] font-mono text-rose-500 uppercase tracking-widest">
         PROTOCOL_SC_ENFORCED_V3.82_ID_{Math.random().toString(16).slice(2, 8).toUpperCase()}
      </div>
    </div>
  );
}
