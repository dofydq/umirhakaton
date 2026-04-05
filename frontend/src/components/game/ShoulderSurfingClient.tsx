'use client';
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Lock, Eye, XCircle, ShieldCheck, ChevronRight } from 'lucide-react';

interface Props {
  event: any;
  onChoice: (choiceId: string) => void;
}

export default function ShoulderSurfingClient({ event, onChoice }: Props) {
  // Стейт: оглянулся ли игрок
  const [hasLookedAround, setHasLookedAround] = useState(false);

  // Находим нужные ID ответов
  const successChoice = event?.choices?.find((c: any) => c.is_correct);
  const failChoice = event?.choices?.find((c: any) => !c.is_correct);

  return (
    <div className="absolute inset-0 w-full h-full bg-slate-900 overflow-hidden flex items-center justify-center font-sans select-none">
      
      {/* 1. ФОН: Размытое кафе */}
      <div 
        className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1554118811-1e0d58224f24?q=80&w=2047&auto=format&fit=crop')] bg-cover bg-center transition-all duration-1000"
        style={{ 
          filter: hasLookedAround ? 'blur(2px) brightness(0.4)' : 'blur(8px) brightness(0.3)',
          transform: 'scale(1.1)' 
        }}
      />

      {/* 2. ШПИОН НА ФОНЕ (Появляется справа) */}
      <div 
        className={`absolute right-[12%] top-1/3 flex flex-col items-center transition-all duration-1000 ease-in-out z-0 ${
          hasLookedAround ? 'opacity-100 translate-x-0 scale-100 blur-0' : 'opacity-0 translate-x-32 scale-90 blur-md'
        }`}
      >
        <div className="relative">
           <div className="text-[120px] filter drop-shadow-[0_0_30px_rgba(244,63,94,0.3)]">🕵️‍♂️</div>
           <motion.div 
             animate={{ opacity: [0.4, 0.8, 0.4] }}
             transition={{ repeat: Infinity, duration: 2 }}
             className="absolute -top-4 -right-4 w-12 h-12 rounded-full bg-rose-500/20 border border-rose-500/40 flex items-center justify-center"
           >
              <Eye size={24} className="text-rose-500" />
           </motion.div>
        </div>
        <div className="mt-8 bg-rose-600/90 backdrop-blur-md text-white px-8 py-2 rounded-full text-xs font-black animate-pulse uppercase tracking-[0.3em] border border-rose-400/40 shadow-xl shadow-rose-950/50">
          Privacy Breach Detected
        </div>
      </div>

      {/* 3. ГЛАВНЫЙ ЭКРАН (Ноутбук / Логин) */}
      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ 
          y: 0, 
          opacity: 1,
          x: hasLookedAround ? '-22%' : '0%'
        }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-sm bg-[#1a1c25]/95 backdrop-blur-3xl border border-white/10 p-10 rounded-[3rem] shadow-[0_100px_200px_rgba(0,0,0,0.9)] ring-1 ring-white/5"
      >
        <div className="flex flex-col items-center text-center mb-10">
          <div className="w-20 h-20 bg-indigo-600/20 rounded-[2rem] border border-indigo-400/20 flex items-center justify-center text-indigo-400 mb-6 shadow-inner">
            <User size={40} />
          </div>
          <h2 className="text-xl font-black text-white uppercase tracking-widest">Corp_Portal_Access</h2>
          <p className="text-slate-500 text-[10px] font-mono mt-2 uppercase tracking-tighter">Введите пароль администратора</p>
        </div>

        <div className="space-y-6">
          <div className="space-y-2">
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Secure_Password</label>
            <div className="relative group">
              <input 
                type="password" 
                value="••••••••••••" 
                readOnly
                className="w-full bg-black/40 border border-white/5 text-indigo-400/60 px-5 py-4 rounded-2xl focus:outline-none font-mono text-lg tracking-[0.6em]"
              />
              <Lock size={16} className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-700" />
            </div>
          </div>

          {/* Кнопки действий */}
          <div className="pt-4 flex flex-col gap-3">
            {/* Кнопка ПРОВАЛА - Ввести пароль */}
            <button 
              onClick={() => onChoice(failChoice?.id)}
              className="group w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black py-4 rounded-2xl transition-all shadow-xl shadow-indigo-900/40 text-[11px] uppercase tracking-widest flex items-center justify-center gap-2 active:scale-95"
            >
              <span>Авторизоваться</span>
              <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </button>

            {/* ДИНАМИЧЕСКАЯ КНОПКА ПОБЕДЫ ИЛИ ОСМОТРА */}
            <AnimatePresence mode="wait">
              {!hasLookedAround ? (
                <motion.button 
                  key="look"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setHasLookedAround(true)}
                  className="w-full bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 font-black py-4 rounded-2xl transition-all text-[11px] uppercase tracking-widest flex items-center justify-center gap-3 active:scale-95"
                >
                  <Eye size={16} className="text-indigo-400" />
                  <span>Оглянуться назад</span>
                </motion.button>
              ) : (
                <motion.button 
                  key="close"
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  onClick={() => onChoice(successChoice?.id)}
                  className="w-full bg-rose-600 hover:bg-rose-500 border border-rose-400/40 text-white font-black py-4 rounded-2xl transition-all shadow-xl shadow-rose-900/40 text-[11px] uppercase tracking-widest flex items-center justify-center gap-3 active:scale-95"
                >
                  <ShieldCheck size={16} />
                  <span>Закрыть ноутбук</span>
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </div>
        
        <div className="mt-8 pt-6 border-t border-white/5 text-center">
            <span className="text-[8px] font-mono text-slate-700 uppercase tracking-[0.4em] italic leading-none">
              Encryption_AES_256_Active
            </span>
        </div>
      </motion.div>

    </div>
  );
}
