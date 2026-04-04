'use client';
import React from 'react';
import { motion } from 'framer-motion';
import { Lock, ShieldCheck, Globe, Wifi, X, ExternalLink, Mail, MessageCircle, MoreHorizontal } from 'lucide-react';

interface Choice {
  id: string;
  text: string;
}

interface Props {
  event: any;
  onChoice: (choiceId: string) => void;
}

export default function CaptivePortalClient({ event, onChoice }: Props) {
  const choices = (event?.choices as Choice[]) || [];
  const fakeUrl = "http://tg-auth-freewifi-portal.com/login?token=xyz123";

  return (
    <div className="flex flex-col h-full bg-[#f4f4f7] text-slate-800 font-sans overflow-hidden">
      {/* Fake Browser Top Bar */}
      <div className="bg-[#e0e0e6] p-3 flex flex-col gap-2 shadow-sm shrink-0">
        <div className="flex items-center justify-between px-2">
            <div className="flex gap-1.5">
               <div className="w-3 h-3 rounded-full bg-[#ff5f56]" />
               <div className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
               <div className="w-3 h-3 rounded-full bg-[#27c93f]" />
            </div>
            <div className="flex items-center gap-4 text-slate-400">
               <Globe size={14} />
               <MoreHorizontal size={14} />
            </div>
        </div>
        
        {/* Address Bar (The Trap) */}
        <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-lg border border-slate-300/50 shadow-inner group">
           <div className="flex items-center gap-2 text-rose-500">
              <ShieldCheck size={14} className="opacity-40" />
              <span className="text-[10px] font-bold tracking-tight uppercase">Not Secure</span>
           </div>
           <div className="flex-1 text-[11px] font-medium text-slate-500 select-all truncate">
              {fakeUrl}
           </div>
           <X size={14} className="text-slate-300" />
        </div>
      </div>

      {/* Captive Portal Content */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col items-center">
         <motion.div 
           initial={{ opacity: 0, y: 15 }}
           animate={{ opacity: 1, y: 0 }}
           className="w-full max-w-[340px] bg-white rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.05)] border border-slate-200/50 overflow-hidden mt-6"
         >
            {/* Cafe Logo Header */}
            <div className="bg-[#0f172a] h-32 flex items-center justify-center p-6 relative overflow-hidden">
               <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0f172a] to-transparent opacity-60" />
               <img src="/game/cafe_logo.png" alt="Cafe Logo" className="h-16 relative z-10" />
            </div>

            {/* Portal Body */}
            <div className="p-8 space-y-6 text-center">
               <div className="space-y-2">
                  <h3 className="text-xl font-bold text-slate-900">Добро пожаловать!</h3>
                  <p className="text-xs text-slate-500 leading-relaxed font-medium">Для доступа к бесплатному высокоскоростному Wi-Fi кафе, пожалуйста, авторизуйтесь через социальные сети.</p>
               </div>

               {/* Fake Social Login Buttons (Buttons of the Trap) */}
               <div className="space-y-3">
                  <motion.button 
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full py-4 px-6 bg-[#229ED9] text-white rounded-2xl flex items-center justify-center gap-3 shadow-lg shadow-[#229ED9]/20 transition-all"
                  >
                     <Mail size={18} />
                     <span className="text-[11px] font-black uppercase tracking-widest leading-none">Войти через Telegram</span>
                  </motion.button>

                  <motion.button 
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full py-4 px-6 bg-[#0077FF] text-white rounded-2xl flex items-center justify-center gap-3 shadow-lg shadow-[#0077FF]/20 transition-all"
                  >
                     <MessageCircle size={18} />
                     <span className="text-[11px] font-black uppercase tracking-widest leading-none">Войти через VK ID</span>
                  </motion.button>
               </div>

               <div className="pt-2 flex items-center justify-center gap-2 text-slate-400">
                  <Lock size={12} />
                  <span className="text-[9px] font-bold uppercase tracking-widest">Безопасное соединение TLS 1.3</span>
               </div>
            </div>
         </motion.div>

         {/* Actual Choices (Bottom Controls) */}
         <div className="w-full max-w-[340px] mt-8 mb-6 grid grid-cols-2 gap-4">
            {choices.map((choice, i) => {
              const isDanger = choice.text.toLowerCase().includes('авториз') || choice.text.toLowerCase().includes('войти');
              return (
                <motion.button
                  key={choice.id}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => onChoice(choice.id)}
                  className={`py-5 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl transition-all border ${
                    isDanger 
                      ? 'bg-rose-500 border-rose-400 text-white shadow-rose-500/20' 
                      : 'bg-white border-slate-200 text-slate-500'
                  }`}
                >
                  {choice.text}
                </motion.button>
              );
            })}
         </div>
      </div>

      {/* OS Bar info */}
      <div className="bg-white/80 backdrop-blur-md px-6 py-4 border-t border-slate-200/60 flex items-center justify-between text-[9px] text-slate-400 font-bold uppercase tracking-widest">
         <div className="flex items-center gap-2">
            <Wifi size={12} className="text-slate-300" />
            <span>CyberRoast_Guest_5G</span>
         </div>
         <span className="opacity-40 italic">System_Portal_Auth_v.1.1</span>
      </div>
    </div>
  );
}
