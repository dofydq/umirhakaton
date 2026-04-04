'use client';
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, Lock, User, AlertCircle, ShieldAlert, Laptop, Key } from 'lucide-react';

interface Props {
  event: any;
  onChoice: (choiceId: string) => void;
}

export default function ShoulderSurfingClient({ event, onChoice }: Props) {
  const [isLookingRight, setIsLookingRight] = useState(false);
  const choices = event?.choices || [];

  // Choice 0: Win (Close Laptop)
  // Choice 1: Loss (Enter Password)
  const handleAction = (isWin: boolean) => {
    const choiceId = isWin ? (choices[0]?.id || 'win') : (choices[1]?.id || 'loss');
    onChoice(choiceId);
  };

  return (
    <div className="flex flex-col h-full bg-[#050505] text-white font-mono overflow-hidden relative select-none">
      
      {/* Panable Awareness Container */}
      <motion.div 
        animate={{ x: isLookingRight ? -200 : 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 120 }}
        className="flex w-[180%] h-full"
      >
        {/* Main Interface (Laptop Screen) */}
        <div className="w-[100vw] h-full flex flex-col items-center justify-center p-12 bg-gradient-to-br from-[#12141a] to-black">
           
           <div className="w-full max-w-sm flex flex-col items-center space-y-10">
              
              {/* Security Shield */}
              <div className="relative">
                 <div className="w-24 h-24 rounded-full bg-blue-600/10 border border-blue-500/20 flex items-center justify-center shadow-[0_0_80px_rgba(37,99,235,0.15)] animate-pulse">
                    <Lock size={40} className="text-blue-500" strokeWidth={1.5} />
                 </div>
                 <div className="absolute -top-2 -right-2 p-2 bg-rose-600 rounded-full border-2 border-white/10 text-white animate-bounce">
                    <AlertCircle size={16} />
                 </div>
              </div>

              <div className="text-center space-y-2">
                 <h2 className="text-lg font-black uppercase tracking-[0.3em] text-white/90">СИСТЕМА_БЛОКИРОВКИ</h2>
                 <p className="text-[9px] text-blue-400 font-bold uppercase tracking-widest opacity-60">Аутентификация второго фактора</p>
              </div>

              {/* Password Visualizer */}
              <div className="w-full h-14 bg-white/5 border border-white/10 rounded-3xl flex items-center px-6 gap-4 group hover:border-blue-500/30 transition-colors">
                 <Key size={18} className="text-slate-600 group-hover:text-blue-400 transition-colors" />
                 <div className="flex gap-2.5">
                    {[1,2,3,4,5,6].map(i => (
                        <div key={i} className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
                    ))}
                 </div>
              </div>

              {/* ACTION: Enter Password (Trap) */}
              <button 
                 onClick={() => handleAction(false)}
                 className="w-full py-5 bg-white/5 hover:bg-rose-600/10 border border-white/10 hover:border-rose-500/30 rounded-[2rem] text-[11px] font-black uppercase tracking-widest transition-all text-slate-400 hover:text-rose-500 group"
              >
                 <span className="group-hover:scale-105 inline-block transition-transform">Продолжить ввод данных</span>
              </button>

              {/* Look Around Toggle */}
              <button 
                onClick={() => setIsLookingRight(!isLookingRight)}
                className={`py-4 px-8 rounded-full flex items-center gap-4 text-[11px] font-black uppercase tracking-widest transition-all border-2 ${isLookingRight ? 'bg-amber-500 border-amber-400 text-black shadow-2xl' : 'bg-transparent border-blue-500/20 text-blue-400'}`}
              >
                {isLookingRight ? <EyeOff size={18} /> : <Eye size={18} />}
                {isLookingRight ? 'Вернуться к экрану' : 'Оглядеться по сторонам'}
              </button>
           </div>
        </div>

        {/* The Outside Environment (Behind the Player) */}
        <div className="w-[80vw] h-full flex items-center justify-start p-16 bg-[#0a0a0c] relative overflow-hidden">
            
            {/* Environment Details */}
            <div className="absolute inset-y-0 left-0 w-px bg-white/5" />
            <div className="absolute top-20 left-20 text-[150px] font-black text-white/5 pointer-events-none select-none italic tracking-tighter uppercase transform rotate-12">CAFE_NODE</div>

            <motion.div 
               animate={isLookingRight ? { opacity: 1, scale: 1, x: 0 } : { opacity: 0, scale: 0.9, x: 100 }}
               className="relative z-10 flex items-center gap-12"
            >
                {/* The Silhouette */}
                <div className="relative group">
                   <div className="absolute -inset-8 bg-rose-600/10 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
                   <div className="w-48 h-100 relative">
                        <User size={180} className="text-white/10 blur-[1px] transform -translate-x-4" />
                        <motion.div 
                           animate={{ 
                             opacity: [0.2, 0.6, 0.2],
                             scale: [1, 1.1, 1] 
                           }}
                           transition={{ repeat: Infinity, duration: 1.5 }}
                           className="absolute top-1/4 left-1/2 -translate-x-1/2 w-3 h-3 bg-rose-600 rounded-full shadow-[0_0_30px_rgba(225,29,72,0.8)]" 
                        />
                   </div>
                </div>

                {/* Threat Response (Win Condition) */}
                <div className="flex flex-col gap-6 max-w-xs">
                   <div className="p-6 bg-rose-600 text-white rounded-[2rem] shadow-2xl border-2 border-rose-400">
                      <h4 className="text-[12px] font-black uppercase tracking-widest mb-2 flex items-center gap-2">
                         <ShieldAlert size={16} /> УГРОЗА ОБНАРУЖЕНА
                      </h4>
                      <p className="text-[10px] uppercase font-bold leading-relaxed opacity-90">
                         Кто-то внимательно следит за вашими действиями и подглядывает пароль.
                      </p>
                   </div>

                   <motion.button 
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleAction(true)}
                      className="w-full py-6 bg-emerald-600 hover:bg-emerald-500 rounded-[2.5rem] flex items-center justify-center gap-4 text-white shadow-[0_20px_50px_rgba(16,185,129,0.3)] transition-all"
                   >
                      <Laptop size={24} />
                      <div className="flex flex-col items-start leading-none uppercase">
                         <span className="text-sm font-black tracking-widest">ЗАКРЫТЬ НОУТБУК</span>
                         <span className="text-[9px] font-bold opacity-60 tracking-widest mt-1 italic">Безопасное завершение сессии</span>
                      </div>
                   </motion.button>
                </div>
            </motion.div>

            {/* Visual Grain/Noise only on side view */}
            <div className="absolute inset-0 noise-overlay opacity-5 pointer-events-none" />
        </div>
      </motion.div>

      {/* Cyber Decor */}
      <div className="absolute bottom-8 right-8 text-[8px] font-mono text-slate-800 uppercase tracking-widest text-right leading-relaxed flex flex-col">
         <span>SECTOR: COFFEE_HOUSE_3</span>
         <span>PROTOCOL: VISUAL_SCAN_v4</span>
         <span>OBJECTIVE: SECURE_AUTH</span>
      </div>
    </div>
  );
}
