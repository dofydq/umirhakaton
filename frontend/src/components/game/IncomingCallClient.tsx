'use client';
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Phone, PhoneOff, Video, Mic, Shield, User, Globe, AlertCircle } from 'lucide-react';

interface IncomingCallClientProps {
  event: any;
  onApply: (choiceId: string) => void;
}

export default function IncomingCallClient({ event, onApply }: IncomingCallClientProps) {
  const choices = Array.isArray(event?.choices) ? event.choices : [];
  const caller = event.payload.caller || 'Служба безопасности Банка';
  const phone = event.payload.phone || '+7 (495) 000-00-00';
  const location = event.payload.location || 'Москва, РФ';
  
  const correctChoice = choices.find((c: any) => String(c.text ?? '').toLowerCase().includes('сброс')) ?? choices[0];
  const wrongChoice = choices.find((c: any) => String(c.text ?? '').toLowerCase().includes('ответ')) ?? choices[1];

  return (
    <div className="flex h-full flex-col bg-[#0b0f15] text-white font-sans overflow-hidden select-none">
      {/* Background/Blur Effect */}
      <div className="flex-1 relative flex flex-col items-center justify-center p-10 overflow-hidden">
         <div className="absolute inset-0 bg-gradient-to-b from-blue-600/10 via-transparent to-rose-600/10" />
         <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
              style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

         {/* Calling Animation Circles */}
         <div className="relative">
            {[1, 2, 3].map((i) => (
               <motion.div
                  key={i}
                  initial={{ scale: 0.8, opacity: 0.5 }}
                  animate={{ scale: 2, opacity: 0 }}
                  transition={{ repeat: Infinity, duration: 3, delay: i * 1 }}
                  className="absolute inset-0 rounded-full border border-blue-500/30"
               />
            ))}
            
            {/* Profile Avatar */}
            <div className="relative z-10 w-32 h-32 rounded-full bg-gradient-to-br from-slate-700 to-slate-900 flex items-center justify-center border-4 border-white/10 shadow-2xl overflow-hidden group">
               <User size={64} className="text-slate-500 group-hover:scale-110 transition-transform" />
               <div className="absolute inset-0 bg-blue-500/10 group-hover:bg-blue-500/20 transition-colors" />
            </div>
         </div>

         {/* Call Info */}
         <div className="mt-8 text-center space-y-2 z-10">
            <h2 className="text-2xl font-black text-white tracking-tight">{caller}</h2>
            <div className="flex flex-col gap-1 items-center">
               <p className="text-blue-400 font-mono text-sm font-bold tracking-widest">{phone}</p>
               <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-black uppercase tracking-[0.2em]">
                  <Globe size={10} />
                  {location}
               </div>
            </div>
         </div>

         {/* Security Warning */}
         <div className="mt-12 max-w-xs w-full bg-rose-500/10 border border-rose-500/30 rounded-3xl p-5 backdrop-blur-xl z-10 flex gap-4 items-start shadow-2xl">
            <AlertCircle size={20} className="text-rose-500 shrink-0" />
            <p className="text-[11px] leading-relaxed text-rose-100 font-medium italic">
               "Сотрудники банка никогда не просят данные карты или коды из СМС по телефону."
            </p>
         </div>
      </div>

      {/* Buttons */}
      <div className="shrink-0 p-10 bg-black/20 border-t border-white/5 flex items-center justify-around">
         <div className="flex flex-col items-center gap-4">
            <motion.button
               whileHover={{ scale: 1.1 }}
               whileTap={{ scale: 0.9 }}
               onClick={() => correctChoice?.id && onApply(correctChoice.id)}
               className="w-20 h-20 rounded-full bg-rose-600 flex items-center justify-center shadow-[0_15px_40px_rgba(225,29,72,0.4)] transition-colors hover:bg-rose-500"
            >
               <PhoneOff size={32} className="text-white" />
            </motion.button>
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Отклонить</span>
         </div>

         <div className="flex flex-col items-center gap-4">
            <motion.button
               whileHover={{ scale: 1.1 }}
               whileTap={{ scale: 0.9 }}
               onClick={() => wrongChoice?.id && onApply(wrongChoice.id)}
               className="w-20 h-20 rounded-full bg-[#34C759] flex items-center justify-center shadow-[0_15px_40px_rgba(52,199,89,0.4)] transition-colors hover:bg-[#30b651]"
            >
               <Phone size={32} className="text-white" />
            </motion.button>
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Ответить</span>
         </div>
      </div>
    </div>
  );
}
