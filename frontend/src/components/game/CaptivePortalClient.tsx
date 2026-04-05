'use client';
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Wifi, ShieldCheck, AlertTriangle, Globe, Lock, Search, RefreshCw, Smartphone, Monitor, ChevronRight, ShieldAlert, Cpu, Activity, Layout, Layers, Box, Terminal, MoreVertical, Paperclip, Send } from 'lucide-react';

interface Props {
  event: any;
  onChoice: (choiceId: string) => void;
}

export default function CaptivePortalClient({ event, onChoice }: Props) {
  const choices = (event?.choices as any[]) || [];
  const [isUrlCompromised, setIsUrlCompromised] = useState(false);
  const [activeTab, setActiveTab] = useState('browse');

  const handleAction = (isSafe: boolean) => {
    // Logic to select the correct/incorrect choice
    const choice = isSafe ? choices.find(c => c.is_correct) : choices.find(c => !c.is_correct);
    if (choice) onChoice(choice.id);
  };

  return (
    <div className="w-full h-full flex bg-[#0f1118]/80 text-white font-sans overflow-hidden">
      
      {/* Sidebar - Network Metadata */}
      <div className="w-80 border-r border-white/5 flex flex-col bg-black/40 backdrop-blur-xl shrink-0">
        <div className="p-6 border-b border-white/5 bg-white/5">
           <div className="flex items-center gap-3 mb-1">
              <div className="p-2 bg-blue-500/20 rounded-lg">
                 <Globe size={20} className="text-blue-400" />
              </div>
              <h2 className="text-sm font-black uppercase tracking-[0.2em] text-white">Portal Viewer</h2>
           </div>
           <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-12">// Proxy_Secure_v1.0</span>
        </div>

        <div className="flex-1 p-6 space-y-8 overflow-y-auto custom-scrollbar">
           {/* DNS & SSL Status */}
           <div className="space-y-4">
              <div className="px-2 text-[10px] font-black text-slate-500 uppercase tracking-widest flex justify-between items-center">
                 <span>Анализ Соединения</span>
                 <span className="text-emerald-500">Зашифровано</span>
              </div>
              <div className="p-5 bg-white/5 rounded-3xl border border-white/5 space-y-4 shadow-inner relative overflow-hidden">
                 <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">DNS Проверка</span>
                    <span className="text-xs font-mono font-bold text-emerald-400">PASS</span>
                 </div>
                 <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">SSL Сертификат</span>
                    <span className="text-xs font-mono font-bold text-amber-500">Mismatch</span>
                 </div>
                 <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: '75%' }} className="h-full bg-blue-500/40 shadow-[0_0_10px_rgba(59,130,246,0.3)]" />
                 </div>
              </div>
           </div>

           {/* Security Risks */}
           <div className="space-y-4">
              <div className="px-2 text-[10px] font-black text-slate-500 uppercase tracking-widest">Анализ угроз</div>
              <div className="p-5 bg-rose-500/5 rounded-3xl border border-white/5 space-y-4 relative overflow-hidden">
                 <div className="flex items-center gap-3 text-rose-400">
                    <ShieldAlert size={16} />
                    <span className="text-[10px] font-black uppercase tracking-widest">URL_Hijack_Detect</span>
                 </div>
                 <p className="text-[10px] text-slate-400 leading-relaxed font-bold uppercase tracking-tight opacity-80 italic">
                    Замечена подмена доменного имени. Оригинальный хост 'coffee-wifi.ru', текущий 'coffe-free-wifi.net'.
                 </p>
              </div>
           </div>
        </div>

        <div className="p-6 border-t border-white/5 bg-black/40 text-[9px] font-mono text-slate-700 uppercase tracking-widest italic">
           Network_Audit_Active: PORTAL.77
        </div>
      </div>

      {/* Main Content - Expanded Browser View */}
      <div className="flex-1 flex flex-col relative bg-[#0f1118]/40">
        
        {/* Mock Browser Header */}
        <div className="h-20 px-10 border-b border-white/5 flex items-center bg-black/20 shrink-0 gap-6">
           <div className="flex gap-4">
              <div className="w-3 h-3 rounded-full bg-rose-500/20" />
              <div className="w-3 h-3 rounded-full bg-amber-500/20" />
              <div className="w-3 h-3 rounded-full bg-emerald-500/20" />
           </div>
           
           <div className="flex-1 max-w-2xl px-6 py-2 bg-black/40 border border-white/10 rounded-full flex items-center gap-3 group transition-all hover:bg-black/60 hover:border-white/20">
              <Lock size={14} className="text-amber-500" />
              <span className="text-xs font-mono text-slate-400 select-none flex-1">https://coffe-free-wifi.net/auth</span>
              <RefreshCw size={14} className="text-slate-600 hover:text-white cursor-pointer" />
           </div>

           <div className="flex gap-3">
              {[1,2,3].map(i => <div key={i} className="w-1.5 h-1.5 rounded-full bg-white/5" />)}
           </div>
        </div>

        <div className="flex-1 p-10 flex items-center justify-center relative bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.02)_0%,transparent_70%)] overflow-hidden">
           
           {/* BROWSER VIEWPORT */}
           <motion.div 
             initial={{ scale: 0.98, opacity: 0 }}
             animate={{ scale: 1, opacity: 1 }}
             className="relative w-full h-full bg-white rounded-[3rem] shadow-[0_80px_160px_-40px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col z-10 transition-all border-[12px] border-slate-900 group"
           >
              {/* Internal Content (The Cafe Portal Page) */}
              <div className="flex-1 bg-slate-50 flex flex-col relative overflow-y-auto custom-scrollbar-light">
                 
                 {/* Cafe Branding Header */}
                 <div className="h-32 bg-[#2d3436] flex items-center justify-between px-12 text-white shrink-0">
                    <div className="flex items-center gap-6">
                       <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center">
                          <Globe size={32} className="text-white" />
                       </div>
                       <div className="space-y-1">
                          <h4 className="text-2xl font-black text-white italic tracking-tight">COFFEE_GUEST_WIFI</h4>
                          <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Public Access Endpoint</span>
                       </div>
                    </div>
                    <div className="flex flex-col items-end opacity-20">
                       <span className="text-[8px] font-black font-mono">v4.4_PRO_BUILD</span>
                       <span className="text-[8px] font-black font-mono">IP: 192.168.1.1</span>
                    </div>
                 </div>

                 {/* Dual Pane Layout (Refined for 16:9) */}
                 <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-0">
                    <div className="p-12 space-y-8 bg-white border-r border-slate-100 flex flex-col justify-center">
                       <div className="w-16 h-1 bg-[#2d3436] rounded-full" />
                       <div className="space-y-4">
                          <h5 className="text-3xl font-black text-[#2d3436] uppercase tracking-tight leading-tight">Добро пожаловать в Coffee_Zone</h5>
                          <p className="text-sm text-slate-500 leading-relaxed font-medium">
                             Мы предоставляем бесплатный доступ в интернет для всех посетителей. Для подключения воспользуйтесь формой справа.
                          </p>
                       </div>
                       <div className="flex gap-4">
                          <button className="flex-1 py-12 bg-slate-50 rounded-3xl border border-slate-100 flex flex-col items-center justify-center gap-4 transition-all hover:bg-slate-100">
                             <Wifi size={24} className="text-slate-400" />
                             <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Free Hotspot</span>
                          </button>
                       </div>
                    </div>

                    <div className="p-16 flex flex-col items-center justify-center bg-slate-50/50 space-y-10">
                       <div className="w-full max-w-sm space-y-8">
                          <div className="text-center space-y-2">
                             <h6 className="text-lg font-black text-[#2d3436] uppercase">Авторизация</h6>
                             <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Выберите метод входа</p>
                          </div>
                          
                          <div className="space-y-3">
                             {choices.map((choice, i) => {
                                const isUnsafe = choice.text.toLowerCase().includes('open') || 
                                                choice.text.toLowerCase().includes('free') || 
                                                choice.text.toLowerCase().includes('войти через free');
                                return (
                                   <button 
                                     key={choice.id}
                                     onClick={() => onChoice(choice.id)}
                                     className={`w-full py-5 rounded-2xl flex items-center justify-between px-8 text-sm font-black uppercase tracking-widest transition-all shadow-xl group/btn ${
                                       isUnsafe 
                                       ? 'bg-white hover:bg-slate-50 text-slate-400 border-2 border-transparent' 
                                       : 'bg-[#2d3436] hover:bg-[#1e2224] text-white'
                                     }`}
                                   >
                                      <span>{choice.text}</span>
                                      <ChevronRight size={18} className="opacity-40 group-hover/btn:translate-x-1 transition-transform" />
                                   </button>
                                );
                             })}
                          </div>

                          <div className="flex flex-col items-center gap-3 opacity-20">
                             <Lock size={12} className="text-slate-400" />
                             <span className="text-[8px] font-black text-slate-500 uppercase tracking-[0.4em] font-mono">By_Entering_You_Agree_To_Terms</span>
                          </div>
                       </div>
                    </div>
                 </div>

              </div>
           </motion.div>

           {/* Portal Accent Decor */}
           <motion.div 
             animate={{ x: [40, 80, 40], y: [-20, 20, -20] }}
             transition={{ repeat: Infinity, duration: 12, ease: 'easeInOut' }}
             className="absolute opacity-10 pointer-events-none"
           >
              <Globe size={180} className="text-blue-500" />
           </motion.div>
        </div>
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.05); border-radius: 10px; }
        .custom-scrollbar-light::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar-light::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar-light::-webkit-scrollbar-thumb { background: rgba(0, 0, 0, 0.05); border-radius: 10px; }
      `}</style>
    </div>
  );
}
