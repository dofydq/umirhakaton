'use client';
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CreditCard, Eye, AlertTriangle, ShieldCheck, HandCoins, Info } from 'lucide-react';

interface Props {
  event: any;
  onChoice: (choiceId: string) => void;
}

export default function PosTerminalClient({ event, onChoice }: Props) {
  const [isSkimmerFound, setIsSkimmerFound] = useState(false);
  const choices = event?.choices || [];

  // Choice 0: Win (QR/Cash)
  // Choice 1: Loss (Card)
  const handleAction = (choiceIdx: number) => {
    if (choices[choiceIdx]) {
      onChoice(choices[choiceIdx].id);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#050505] items-center justify-center p-8 select-none font-sans overflow-hidden">
      
      {/* 3D Physical Terminal Frame */}
      <div className="relative w-[320px] h-[480px] bg-slate-800 rounded-[3rem] border-[14px] border-slate-700 shadow-[0_40px_100px_rgba(0,0,0,0.8)] flex flex-col items-center p-6 transform rotate-x-12 perspective-1000 group">
        
        {/* Shadow Overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent rounded-[2rem] pointer-events-none" />

        {/* LCD Screen Container */}
        <div className="w-full h-32 bg-[#1a1a1c] border-2 border-slate-600 rounded-2xl mb-8 flex flex-col items-center justify-center p-4 relative overflow-hidden shadow-inner">
            <div className="absolute inset-0 bg-emerald-500/10 animate-pulse pointer-events-none" />
            <div className="flex justify-between w-full opacity-30 mb-2">
                <span className="text-[8px] text-emerald-500 font-bold uppercase">Signal: 4G</span>
                <span className="text-[8px] text-emerald-500 font-bold uppercase">Secure: ON</span>
            </div>
            <span className="text-xl text-emerald-400 font-black tracking-tighter drop-shadow-[0_0_10px_rgba(52,211,153,0.3)]">450.00 ₽</span>
            <span className="text-[8px] text-emerald-500 mt-2 uppercase font-black tracking-[0.2em]">Приложите карту</span>
            
            {/* Scanlines Effect */}
            <div className="absolute inset-0 opacity-10 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[size:100%_2px,3px_100%] pointer-events-none" />
        </div>

        {/* THE INTERACTIVE SLOT (Interactive Area) */}
        <div className="relative w-full h-16 mb-8 group/slot">
            {/* Physical Slot Depth */}
            <div className="absolute inset-0 bg-[#0a0a0c] rounded-xl border-x border-slate-600 shadow-inner" />
            
            {/* THE SKIMMER (The malicious overlay) */}
            <motion.div 
                onClick={() => setIsSkimmerFound(true)}
                animate={isSkimmerFound ? { y: -30, rotate: -8, opacity: 0.6, scale: 0.95 } : { y: 0, rotate: 0 }}
                whileHover={!isSkimmerFound ? { scale: 1.05, y: -2, rotate: 0.5 } : {}}
                className={`absolute inset-x-1 top-1 h-14 z-20 cursor-pointer rounded-lg border-2 border-slate-500 bg-slate-800 flex items-center justify-center transition-all shadow-2xl flex-col ${!isSkimmerFound ? 'hover:border-blue-400/50 hover:bg-slate-700' : 'pointer-events-none block'}`}
            >
                <div className="w-[85%] h-2 bg-[#050505] rounded-full shadow-inner border border-white/5" />
                <div className="w-[40%] h-1 bg-white/5 mt-2 rounded-full" />
                
                {!isSkimmerFound && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="absolute -top-10 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-blue-600 text-white text-[9px] font-black uppercase px-3 py-1 rounded-full shadow-[0_10px_20px_rgba(37,99,235,0.4)] whitespace-nowrap"
                    >
                       <Eye size={10} strokeWidth={3} /> Проверить на скиммер
                    </motion.div>
                )}
            </motion.div>
        </div>

        {/* Keypad Buttons (Static Decor) */}
        <div className="grid grid-cols-3 gap-3 w-full opacity-40 mb-6">
            {[1,2,3,4,5,6,7,8,9,'*',0,'#'].map((k, i) => (
                <div key={i} className="h-9 rounded-xl bg-slate-900 border border-slate-700/50 flex items-center justify-center text-[10px] font-black text-slate-500 shadow-md">
                    {k}
                </div>
            ))}
        </div>

        {/* Action Center (Choices) */}
        <div className="w-full space-y-3 mt-auto">
            {/* Secure Method (QR/Cash) - Only highlighted when skimmer is found */}
            <motion.button 
                initial={false}
                animate={isSkimmerFound ? { scale: 1.02, y: 0 } : {}}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleAction(0)}
                className={`w-full py-4 rounded-[2rem] flex items-center justify-center gap-3 transition-all border-2 ${isSkimmerFound ? 'bg-blue-600 border-blue-400 text-white shadow-[0_20px_40px_rgba(37,99,235,0.4)]' : 'bg-white/5 border-white/5 text-slate-600'}`}
            >
                <HandCoins size={18} />
                <span className="text-[11px] font-black uppercase tracking-widest leading-none">
                    {isSkimmerFound ? 'Оплатить наличными' : 'Оплатить терминалом'}
                </span>
            </motion.button>

            {/* Insecure Method (Card) - The trap */}
            <motion.button 
                whileHover={{ scale: 1.02, backgroundColor: 'rgba(225, 29, 72, 0.1)' }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleAction(1)}
                className="w-full py-3 bg-white/5 rounded-2xl flex items-center justify-center gap-3 text-[10px] text-slate-500 font-bold border border-white/5 hover:text-rose-400 hover:border-rose-500/30 transition-all font-mono"
            >
                <CreditCard size={14} />
                <span>ВЫПОЛНИТЬ ТРАНЗАКЦИЮ</span>
            </motion.button>
        </div>

        {/* Skimmer Detection Alert */}
        <AnimatePresence>
            {isSkimmerFound && (
                <motion.div 
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="absolute inset-x-8 top-12 bg-rose-600 p-5 rounded-2xl flex flex-col items-center gap-2 shadow-2xl z-40 border-2 border-rose-400"
                >
                    <AlertTriangle size={32} className="text-white animate-bounce" />
                    <span className="text-[12px] font-black uppercase text-center leading-tight">СКИННЕР ОБНАРУЖЕН!<br/><span className="text-[9px] opacity-80">Используйте наличность.</span></span>
                </motion.div>
            )}
        </AnimatePresence>
      </div>

      {/* Labelling */}
      <div className="absolute bottom-6 left-10 text-[9px] font-mono text-slate-700 uppercase tracking-[0.5em] -rotate-90 origin-left">
        HARDWARE_SECURITY_CHECK_REQUIRED
      </div>
    </div>
  );
}
