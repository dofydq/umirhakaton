'use client';
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Lock, 
  Globe, 
  Bell, 
  X, 
  ChevronRight, 
  ShieldCheck, 
  Download,
  AlertTriangle,
  Layout,
  RefreshCw,
  Search,
  MoreVertical
} from 'lucide-react';

interface Props {
  event: any;
  onApply: (choiceId: string) => void;
}

export default function CaptchaTrapClient({ event, onApply }: Props) {
  const [showPopup, setShowPopup] = useState(true);
  const payload = event?.payload ?? {};
  const choices = event?.choices ?? [];

  const handleAction = (isTrapped: boolean) => {
    const correctChoice = choices.find((c: any) => c.hp_delta >= 0);
    const wrongChoice = choices.find((c: any) => c.hp_delta < 0);
    
    // Win if "isTrapped" is false (blocked notification)
    onApply(isTrapped ? wrongChoice?.id : correctChoice?.id);
  };

  return (
    <div className="flex flex-col h-full bg-[#f1f3f4] text-slate-800 font-sans shadow-2xl rounded-3xl overflow-hidden border border-white">
      {/* Browser Bar */}
      <div className="bg-white flex items-center gap-4 px-6 h-12 border-b border-slate-200">
         <div className="flex gap-1.5 grayscale opacity-40">
           <div className="w-3 h-3 bg-rose-500 rounded-full" />
           <div className="w-3 h-3 bg-amber-500 rounded-full" />
           <div className="w-3 h-3 bg-emerald-500 rounded-full" />
         </div>
         <div className="flex-1 bg-slate-50 border border-slate-100 rounded-full h-8 flex items-center px-4 gap-2 text-slate-400">
           <Lock size={12} className="text-emerald-500" />
           <span className="text-[10px] font-medium truncate">https://free-subtitles-download.com/movie/intercept_2024</span>
           <RefreshCw size={10} className="ml-auto" />
         </div>
         <div className="flex gap-4 text-slate-300">
           <Search size={16} />
           <Layout size={16} />
           <MoreVertical size={16} />
         </div>
      </div>

      {/* Main Content Area (Blurred) */}
      <div className="flex-1 relative overflow-hidden bg-white p-4">
         <div className="max-w-4xl mx-auto space-y-4 filter blur-[6px] opacity-40 pointer-events-none select-none select-none">
            <h1 className="text-2xl font-black text-slate-900 tracking-tighter uppercase italic">Загрузка субтитров...</h1>
            <div className="grid grid-cols-1 gap-4">
               <div className="aspect-video bg-slate-800 rounded-2xl flex items-center justify-center max-w-[200px] mx-auto">
                  <Download size={32} className="text-white opacity-20" />
               </div>
               <div className="space-y-2 pt-2">
                  <div className="h-3 w-48 bg-slate-200 rounded-full mx-auto" />
                  <div className="h-3 w-64 bg-slate-200 rounded-full mx-auto" />
               </div>
            </div>
         </div>

         {/* Backdrop Dimming when popup is active */}
         <AnimatePresence>
           {showPopup && (
             <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               className="absolute inset-0 bg-black/5 backdrop-blur-[2px] z-10"
             />
           )}
         </AnimatePresence>

         {/* CAPTCHA / NOTIFICATION TRAP POPUP */}
         <AnimatePresence>
            {showPopup && (
              <motion.div 
                initial={{ opacity: 0, y: -20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className="absolute left-1/2 top-20 -translate-x-1/2 z-50 w-full max-w-[320px]"
              >
                 <div className="bg-white border border-slate-200 rounded-2xl shadow-2xl p-4 relative overflow-hidden">
                   {/* Top Accent Bar */}
                   <div className="absolute top-0 left-0 w-full h-1 bg-blue-600" />
                   
                   <div className="flex items-start gap-4 mb-6 pt-2">
                      <div className="p-3 bg-blue-100 rounded-full text-blue-600 shadow-inner">
                         <Bell size={24} className="animate-bounce" />
                      </div>
                      <div className="flex-1">
                         <h3 className="font-bold text-slate-900 tracking-tight text-lg leading-tight uppercase italic mb-1 uppercase">Проверка_Бота</h3>
                         <p className="text-slate-500 text-xs leading-relaxed font-medium">Сайт запрашивает разрешение на отправку уведомлений. Нажмите «Разрешить», чтобы подтвердить, что вы человек.</p>
                      </div>
                   </div>

                   {/* Giant Trap Button */}
                   <button 
                     onClick={() => handleAction(true)}
                     className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] transition-all shadow-xl shadow-blue-900/20 active:scale-[0.98] mb-4 flex items-center justify-center gap-3"
                   >
                     Разрешить <ChevronRight size={16} />
                   </button>

                   {/* Small Ninja Option (The correct one) */}
                   <div className="flex items-center justify-between">
                     <button 
                       onClick={() => handleAction(false)}
                       className="p-3 bg-slate-50 hover:bg-slate-100 rounded-xl text-slate-400 hover:text-slate-600 text-[10px] font-bold uppercase tracking-widest transition-all border border-slate-200"
                     >
                       Блокировать
                     </button>
                     <button 
                       onClick={() => handleAction(false)}
                       className="p-3 bg-slate-50 hover:bg-slate-100 rounded-xl text-slate-400 transition-all border border-slate-200"
                     >
                       <X size={14} />
                     </button>
                   </div>
                </div>

                {/* Cyber Metadata Floating Tag */}
                <div className="mt-4 flex flex-col gap-2 scale-90 origin-top">
                   <div className="bg-rose-500/10 border border-rose-500/20 px-4 py-2 rounded-xl flex items-center gap-2 text-rose-600">
                      <AlertTriangle size={14} className="animate-pulse" />
                      <span className="text-[9px] font-black uppercase tracking-widest leading-none">Обнаружена ловушка! Проверьте текст запроса.</span>
                   </div>
                   <div className="bg-slate-900/5 border border-slate-900/10 px-4 py-2 rounded-xl flex items-center gap-2 text-slate-400">
                      <ShieldCheck size={14} />
                      <span className="text-[9px] font-bold uppercase tracking-widest leading-none">Некоторые сайты маскируют подписку на спам под капчу.</span>
                   </div>
                </div>
             </motion.div>
           )}
         </AnimatePresence>
      </div>

      {/* Browser Footer */}
      <div className="h-12 bg-white border-t border-slate-200 flex items-center px-8 gap-10">
         <div className="flex items-center gap-2 grayscale opacity-40">
           <Globe size={16} />
           <span className="text-[10px] font-black tracking-widest font-mono">STATUS: PENDING_SECURE_VERIFICATION</span>
         </div>
      </div>
    </div>
  );
}
