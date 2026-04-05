'use client';
import React from 'react';
import { motion } from 'framer-motion';
import { Smartphone, ShieldCheck, MapPin, Globe, AlertTriangle, X, Check } from 'lucide-react';

interface AuthPushClientProps {
  event: any;
  onApply: (choiceId: string) => void;
}

export default function AuthPushClient({ event, onApply }: AuthPushClientProps) {
  const choices = Array.isArray(event?.choices) ? event.choices : [];
  const appName = event.payload.app_name || 'Корпоративный Портал';
  const location = event.payload.location || 'г. Красноярск, РФ';
  const ip = event.payload.ip || '185.92.110.45';
  const device = event.payload.device || 'Chrome / Windows 11';
  
  const correctChoice = choices.find((c: any) => String(c.text ?? '').toLowerCase().includes('нет')) ?? choices[0];
  const wrongChoice = choices.find((c: any) => String(c.text ?? '').toLowerCase().includes('да')) ?? choices[1];

  return (
    <div className="flex h-full flex-col bg-[#0b0f15] text-white font-sans overflow-hidden select-none">
      {/* Mobile Screen Simulation */}
      <div className="flex-1 flex flex-col items-center justify-center p-8 relative overflow-hidden">
         {/* Subtle Glow */}
         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-blue-500/10 blur-[100px] rounded-full" />

         <div className="max-w-[320px] w-full bg-[#1c1c1e] rounded-[3rem] p-8 space-y-8 shadow-[0_50px_100px_rgba(0,0,0,0.8)] border border-white/10 ring-1 ring-white/5 relative z-10">
            {/* App Icon & Header */}
            <div className="flex flex-col items-center gap-4">
               <div className="w-16 h-16 rounded-[1.5rem] bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shadow-xl shadow-blue-500/20">
                  <ShieldCheck size={32} className="text-white" />
               </div>
               <div className="text-center">
                  <h2 className="text-lg font-black text-white">{appName}</h2>
                  <p className="text-[10px] font-black text-blue-400 uppercase tracking-[0.2em] mt-1">Запрос на вход</p>
               </div>
            </div>

            {/* Info Body */}
            <div className="space-y-4">
               <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 space-y-3">
                  <div className="flex items-center gap-3">
                     <MapPin size={14} className="text-slate-500" />
                     <div className="min-w-0">
                        <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Местоположение</div>
                        <div className="text-[11px] font-bold text-slate-200 truncate">{location}</div>
                     </div>
                  </div>
                  <div className="flex items-center gap-3">
                     <Globe size={14} className="text-slate-500" />
                     <div className="min-w-0">
                        <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest">IP-Адрес</div>
                        <div className="text-[11px] font-mono font-bold text-slate-200">{ip}</div>
                     </div>
                  </div>
                  <div className="flex items-center gap-3">
                     <Smartphone size={14} className="text-slate-500" />
                     <div className="min-w-0">
                        <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Устройство</div>
                        <div className="text-[11px] font-bold text-slate-200 truncate">{device}</div>
                     </div>
                  </div>
               </div>

               <div className="flex items-start gap-3 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20">
                  <AlertTriangle size={14} className="text-rose-500 shrink-0 mt-0.5" />
                  <p className="text-[10px] text-rose-100 font-medium leading-relaxed italic">
                     "Если это не вы — немедленно отклоните запрос и смените пароль."
                  </p>
               </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4">
               <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => correctChoice?.id && onApply(correctChoice.id)}
                  className="flex-1 h-14 rounded-2xl bg-[#2c2c2e] hover:bg-[#3a3a3c] transition-colors flex items-center justify-center border border-white/5 shadow-xl"
               >
                  <X size={24} className="text-rose-500" />
               </motion.button>
               <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => wrongChoice?.id && onApply(wrongChoice.id)}
                  className="flex-1 h-14 rounded-2xl bg-blue-600 hover:bg-blue-500 transition-colors flex items-center justify-center shadow-xl shadow-blue-500/20"
               >
                  <Check size={24} className="text-white" />
               </motion.button>
            </div>
         </div>
      </div>

      {/* Footer Branding */}
      <div className="p-6 bg-black/40 border-t border-white/5 flex items-center justify-center gap-2">
         <span className="text-[9px] font-black text-slate-600 uppercase tracking-[0.3em]">Corporate Secure Push v4.2</span>
      </div>
    </div>
  );
}
