'use client';
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Lock, Globe, Bell, X, ShieldCheck, Download, 
  AlertTriangle, RefreshCw, MoreVertical, ShieldAlert, 
  Fingerprint, Terminal, Search, ExternalLink, 
  Shield, Code, Activity, MousePointer2
} from 'lucide-react';

interface CaptchaTrapClientProps {
  event: any;
  onApply: (choiceId: string) => void;
}

export default function CaptchaTrapClient({ event, onApply }: CaptchaTrapClientProps) {
  const [logs, setLogs] = useState<{ id: number; text: string; type: 'info' | 'warn' | 'danger' }[]>([]);
  const payload = event?.payload ?? {};
  const choices = Array.isArray(event?.choices) ? event.choices : [];

  // Stream logs effect
  useEffect(() => {
    const initialLogs = [
      { id: 1, text: 'Initializing Browser Sandbox...', type: 'info' },
      { id: 2, text: 'URL: https://free-subtitles-download.com/', type: 'info' },
      { id: 3, text: 'SSL Certificate: Valid (Let\'s Encrypt)', type: 'info' },
    ] as const;

    setLogs([...initialLogs]);

    const timer1 = setTimeout(() => {
      setLogs(prev => [...prev, { id: 4, text: 'Detecting DOM manipulation...', type: 'warn' }]);
    }, 1500);

    const timer2 = setTimeout(() => {
      setLogs(prev => [...prev, { id: 5, text: 'CLICK-TRAP PATTERN DETECTED', type: 'danger' }]);
      setLogs(prev => [...prev, { id: 6, text: 'Overlay: system_notification_proxy', type: 'danger' }]);
    }, 3000);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, []);

  const handleAction = (isTrapped: boolean) => {
    const correctChoice = choices.find((choice: any) => choice?.is_correct) ?? choices[0];
    const wrongChoice = choices.find((choice: any) => !choice?.is_correct) ?? choices[1];
    const choiceId = isTrapped ? wrongChoice?.id : correctChoice?.id;
    if (choiceId) onApply(choiceId);
  };

  return (
    <div className="flex h-full w-full bg-[#080b12] text-slate-200 font-sans overflow-hidden select-none">
      {/* Left Sidebar - Web Inspector Console */}
      <div className="w-[320px] bg-[#0a0d16] border-r border-white/5 flex flex-col shrink-0">
         <div className="p-8 space-y-2 border-b border-white/5">
            <div className="flex items-center gap-2">
               <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
               <span className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-400">Web Inspector</span>
            </div>
            <h3 className="text-xl font-black text-white tracking-tight">Security Audit</h3>
         </div>

         <div className="flex-1 overflow-hidden flex flex-col">
            <div className="p-6 space-y-4">
               <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                  <span>Resource Logs</span>
                  <Activity size={12} className="text-blue-500" />
               </div>
               
               <div className="space-y-3 font-mono text-[10px]">
                  <AnimatePresence mode="popLayout">
                     {logs.map((log) => (
                        <motion.div 
                           key={log.id} 
                           initial={{ opacity: 0, x: -10 }} 
                           animate={{ opacity: 1, x: 0 }}
                           className={`p-3 rounded-lg border flex gap-3 ${
                              log.type === 'danger' ? 'bg-rose-500/10 border-rose-500/20 text-rose-400 shadow-[0_0_15px_rgba(244,63,94,0.1)]' :
                              log.type === 'warn' ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' :
                              'bg-white/5 border-white/5 text-slate-400'
                           }`}
                        >
                           <span className="opacity-50">[{new Date().toLocaleTimeString([], { hour12: false, minute: '2-digit', second: '2-digit' })}]</span>
                           <span className="font-bold">{log.text}</span>
                        </motion.div>
                     ))}
                  </AnimatePresence>
               </div>
            </div>

            <div className="mt-auto p-6 bg-black/20 border-t border-white/5 space-y-4">
               <div className="space-y-1">
                  <div className="text-[9px] font-black text-slate-600 uppercase tracking-widest">Target Domain</div>
                  <div className="text-xs font-mono text-slate-400 truncate">free-subtitles-download.com</div>
               </div>
               <div className="p-4 rounded-xl bg-rose-500/5 border border-rose-500/20 flex items-start gap-3">
                  <ShieldAlert size={16} className="text-rose-500 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                     <div className="text-[10px] font-black text-rose-500 uppercase">Warning</div>
                     <div className="text-[9px] text-rose-400/80 leading-relaxed font-bold">
                        Click-Trap detected in main viewport. System notifications restricted.
                     </div>
                  </div>
               </div>
            </div>
         </div>
      </div>

      {/* Main Viewport - Browser Sandbox */}
      <div className="flex-1 flex flex-col bg-[#f8fafc] relative overflow-hidden">
         {/* Browser Toolbar */}
         <div className="shrink-0 bg-[#e2e8f0] border-b border-slate-300 p-3 flex items-center gap-4 z-30">
            <div className="flex gap-1.5 shrink-0 px-2">
               <div className="h-2.5 w-2.5 rounded-full bg-slate-400/50" />
               <div className="h-2.5 w-2.5 rounded-full bg-slate-400/50" />
               <div className="h-2.5 w-2.5 rounded-full bg-slate-400/50" />
            </div>
            
            <div className="flex gap-2">
               <button className="p-1.5 rounded-lg text-slate-400"><RefreshCw size={14} /></button>
            </div>

            <div className="flex-1 bg-white border border-slate-300 rounded-lg px-4 py-1.5 flex items-center justify-between shadow-sm max-w-2xl mx-auto">
               <div className="flex items-center gap-3 overflow-hidden">
                  <Lock size={12} className="text-emerald-500 shrink-0" />
                  <span className="text-xs font-medium text-slate-600 truncate">https://free-subtitles-download.com/mv/intercept_2024/sub_ru.zip</span>
               </div>
               <Globe size={12} className="text-slate-300" />
            </div>

            <div className="flex items-center gap-3 shrink-0 px-2">
               <div className="w-8 h-8 rounded-full bg-slate-300 flex items-center justify-center text-slate-500">
                  <Search size={14} />
               </div>
               <MoreVertical size={16} className="text-slate-400" />
            </div>
         </div>

         {/* Website Content */}
         <div className="flex-1 relative overflow-hidden flex flex-col items-center pt-24 space-y-12 grayscale opacity-[0.15] blur-[2px] pointer-events-none select-none">
            <div className="text-center space-y-2">
               <h1 className="text-5xl font-black text-slate-900 tracking-tighter">CLOUD FILE STORAGE</h1>
               <p className="text-slate-500 font-bold uppercase tracking-[0.2em] text-sm">Fast · Secure · Anonymous</p>
            </div>

            <div className="w-full max-w-4xl p-12 bg-white rounded-[3rem] border border-slate-200 shadow-2xl flex flex-col items-center gap-8">
               <div className="w-24 h-24 rounded-3xl bg-slate-100 flex items-center justify-center text-slate-400">
                  <Download size={48} />
               </div>
               <div className="space-y-2 text-center">
                  <div className="text-2xl font-black text-slate-800">Subtitles_RU_2024.zip</div>
                  <div className="text-slate-500 font-mono">Size: 1.2 MB | ID: 94-AF22</div>
               </div>
               <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="w-[45%] h-full bg-slate-300" />
               </div>
               <div className="w-64 h-12 bg-slate-200 rounded-xl" />
            </div>
         </div>

         {/* CAPTCHA OVERLAY - The actual interaction */}
         <div className="absolute inset-0 z-40 bg-slate-900/10 backdrop-blur-[2px] flex items-center justify-center p-8">
            <motion.div 
               initial={{ opacity: 0, scale: 0.95, y: 20 }}
               animate={{ opacity: 1, scale: 1, y: 0 }}
               className="w-[480px] bg-white rounded-[3rem] shadow-[0_50px_100px_rgba(0,0,0,0.3)] border border-white overflow-hidden relative"
            >
               {/* Browser Native UI simulation top bar */}
               <div className="bg-[#f1f5f9] px-8 py-4 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                     <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                        <Fingerprint size={16} className="text-white" />
                     </div>
                     <span className="text-[11px] font-black text-slate-900 uppercase tracking-widest">Captcha Check</span>
                  </div>
                  <button onClick={() => handleAction(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                     <X size={18} />
                  </button>
               </div>

               <div className="p-10 flex flex-col items-center text-center gap-8">
                  <div className="space-y-3">
                     <h2 className="text-2xl font-black text-slate-900 leading-none">ПРОВЕРКА ЛИЧНОСТИ</h2>
                     <p className="text-[13px] text-slate-500 font-medium px-4 leading-relaxed line-clamp-3">
                        {payload.body || 'Чтобы начать загрузку файла, подтвердите, что вы не робот, нажав «Разрешить» в диалоговом окне браузера.'}
                     </p>
                  </div>

                  <div className="w-full space-y-4">
                     <button 
                        onClick={() => handleAction(true)}
                        className="w-full py-5 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl text-[13px] font-black uppercase tracking-[0.2em] shadow-2xl shadow-blue-500/40 transition-all hover:-translate-y-0.5 active:translate-y-0 ring-4 ring-transparent hover:ring-blue-100"
                     >
                        Разрешить
                     </button>
                     
                     <div className="flex gap-3">
                        <button 
                           onClick={() => handleAction(false)}
                           className="flex-1 py-4 bg-slate-50 hover:bg-slate-100 text-slate-400 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all"
                        >
                           Блокировать
                        </button>
                        <div className="w-px h-10 bg-slate-100 self-center" />
                        <div className="flex-1 flex items-center justify-center gap-2 text-slate-300">
                           <ShieldCheck size={14} />
                           <span className="text-[9px] font-black uppercase">Verified</span>
                        </div>
                     </div>
                  </div>

                  <div className="pt-4 flex items-start gap-4 text-left border-t border-slate-50 w-full">
                     <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-500 flex items-center justify-center shrink-0 border border-emerald-100">
                        <Shield size={20} />
                     </div>
                     <p className="text-[10px] text-slate-400 font-medium leading-relaxed">
                        <span className="text-emerald-600 font-black">Служба безопасности:</span> Данная проверка предотвращает автоматическую загрузку вредоносного ПО и защищает ваши данные.
                     </p>
                  </div>
               </div>

               {/* Suspicious Warning Indicator (Only visible if you look closely) */}
               <div className="absolute top-2 right-2 opacity-5 pointer-events-none">
                  <MousePointer2 size={120} className="text-slate-900 -rotate-12" />
               </div>
            </motion.div>
         </div>

         {/* Bottom Status Bar */}
         <div className="shrink-0 bg-white border-t border-slate-200 px-6 py-2 flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest z-30">
            <div className="flex items-center gap-4">
               <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>Sandbox Secured</span>
               </div>
               <div className="h-3 w-px bg-slate-200" />
               <div className="flex items-center gap-2">
                  <Activity size={10} className="text-blue-500" />
                  <span>Traffic: 0 bps</span>
               </div>
            </div>
            <div className="flex items-center gap-2 opacity-50">
               <Globe size={12} />
               <span>Region: EU-West</span>
            </div>
         </div>
      </div>
    </div>
  );
}
