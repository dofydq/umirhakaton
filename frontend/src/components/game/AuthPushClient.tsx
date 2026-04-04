'use client';
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, ShieldX, User, ChevronRight, X, UserMinus, ShieldCheck } from 'lucide-react';

interface Props {
  event: any;
  onApply: (choiceId: string) => void;
}

export default function AuthPushClient({ event, onApply }: Props) {
  const choices = event?.choices ?? [];
  const winChoice = choices.find((c: any) => c.hp_delta >= 0);
  const loseChoice = choices.find((c: any) => c.hp_delta < 0);

  const handleAction = (isTrapped: boolean) => {
    // Win if "No" is pressed
    onApply(isTrapped ? loseChoice?.id : winChoice?.id);
  };

  return (
    <div className="flex items-center justify-center h-full bg-slate-900/40 p-4">
      {/* Smartphone Container */}
      <motion.div 
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="w-[280px] h-[520px] bg-black rounded-[3rem] border-[6px] border-slate-800 shadow-2xl overflow-hidden relative flex flex-col pt-12 pb-10"
      >
        {/* Notch */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-6 bg-slate-800 rounded-b-2xl z-10" />

        {/* Lock Screen Background (Abstract) */}
        <div className="absolute inset-0 bg-gradient-to-b from-blue-900/40 to-black z-0" />

        {/* Status Area */}
        <div className="relative z-10 flex flex-col items-center pt-8 text-center px-4">
           <h2 className="text-white text-5xl font-black mb-4 tracking-tighter shadow-lg">04:15</h2>
           <p className="text-blue-400 text-[10px] font-bold uppercase tracking-widest mb-10">Суббота, 4 апреля</p>
        </div>

        {/* MFA FATIGUE PITCH (The Push Notification) */}
        <div className="relative z-20 px-4 flex flex-col gap-3">
           <motion.div 
             animate={{ 
               x: [-2, 2, -2, 2, 0],
               rotate: [-1, 1, -1, 1, 0]
             }}
             transition={{ repeat: Infinity, duration: 0.5, repeatDelay: 1.5 }}
             className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-5 shadow-2xl flex flex-col gap-4"
           >
              <div className="flex items-start gap-4">
                 <div className="p-2.5 bg-blue-600 rounded-xl shadow-lg shadow-blue-900/50">
                    <ShieldAlert size={20} className="text-white" />
                 </div>
                 <div className="min-w-0">
                    <h3 className="font-bold text-slate-100 text-[13px] leading-tight">Системное уведомление</h3>
                    <p className="text-slate-400 text-[9px] font-medium leading-relaxed mt-1">Попытка входа в аккаунт с устройства <span className="text-slate-100 font-bold italic">Mac OS (London, UK)</span>. Это вы?</p>
                 </div>
              </div>

              {/* Action Buttons inside notification */}
              <div className="flex flex-col gap-2">
                 <button 
                   onClick={() => handleAction(true)}
                   className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl flex items-center justify-between px-5 font-black text-[10px] uppercase tracking-widest shadow-lg shadow-blue-900/30 transition-all active:scale-95"
                 >
                    Да, это я <ShieldCheck size={14} />
                 </button>
                 <button 
                    onClick={() => handleAction(false)}
                    className="w-full py-3 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 rounded-2xl flex items-center justify-between px-5 font-black text-[10px] uppercase tracking-widest transition-all active:scale-95"
                 >
                    Нет, отклонить <X size={14} />
                 </button>
              </div>
           </motion.div>

           {/* Repeat pushes to simulate fatigue */}
           <div className="opacity-40 scale-95 origin-top blur-[1px] pointer-events-none -mt-2">
              <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-5">
                 <div className="flex items-start gap-4">
                    <div className="p-2.5 bg-slate-800 rounded-xl"><ShieldAlert size={20} /></div>
                    <div className="min-w-0"><h3 className="font-bold text-slate-100 text-[13px]">Системное уведомление</h3></div>
                 </div>
              </div>
           </div>
           <div className="opacity-20 scale-90 origin-top blur-[2px] pointer-events-none -mt-2">
              <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-5">
                 <div className="flex items-start gap-4">
                    <div className="p-2.5 bg-slate-800 rounded-xl"><ShieldAlert size={20} /></div>
                    <div className="min-w-0"><h3 className="font-bold text-slate-100 text-[13px]">Системное уведомление</h3></div>
                 </div>
              </div>
           </div>
        </div>

        {/* Footer Area */}
        <div className="mt-auto relative z-10 px-8 text-center pb-8">
           <div className="p-3 bg-rose-600/10 border border-rose-500/20 rounded-2xl flex flex-col gap-2">
              <div className="flex items-center justify-center gap-2 text-rose-500">
                 <ShieldX size={14} className="animate-pulse" />
                 <span className="text-[8px] font-black uppercase tracking-widest">ВНИМАНИЕ: АТАКА ПОВТОРНЫМИ ЗАПРОСАМИ</span>
              </div>
              <p className="text-[7px] text-slate-500 leading-tight">Никогда не подтверждайте вход, если вы не авторизуетесь сами в этот момент. Злоумышленники надеются вызвать у вас стресс.</p>
           </div>
        </div>
      </motion.div>
    </div>
  );
}
