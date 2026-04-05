'use client';
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, ShieldCheck, AlertTriangle, Monitor, Lock, Zap, ShieldAlert, Cpu, Activity, Layout, Layers, Box, Terminal, ShieldX, Key, Bell, Wifi } from 'lucide-react';

interface Props {
  event: any;
  onChoice: (choiceId: string) => void;
}

export default function LaptopTimerClient({ event, onChoice }: Props) {
  const choices = (event?.choices as any[]) || [];
  const successChoice = choices.find(c => c.is_correct === true);
  const failChoice = choices.find(c => c.is_correct === false);
  const [timeLeft, setTimeLeft] = useState(15);

  useEffect(() => {
    if (timeLeft > 0) {
      const t = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(t);
    } else {
      // Default to fail if timer runs out
       if (failChoice) onChoice(failChoice.id);
    }
  }, [timeLeft]);

  const handleAction = (isSafe: boolean) => {
    if (isSafe) {
      if (successChoice) onChoice(successChoice.id);
    } else {
      if (failChoice) onChoice(failChoice.id);
    }
  };

  return (
    <div className="w-full h-full flex bg-[#0f1118]/80 text-white font-sans overflow-hidden">
      
      {/* Sidebar - Uptime Analytics */}
      <div className="w-80 border-r border-white/5 flex flex-col bg-black/40 backdrop-blur-xl shrink-0">
        <div className="p-6 border-b border-white/5 bg-white/5">
           <div className="flex items-center gap-3 mb-1">
              <div className="p-2 bg-rose-500/20 rounded-lg">
                 <Clock size={20} className="text-rose-400" />
              </div>
              <h2 className="text-sm font-black uppercase tracking-[0.2em] text-white">Session Monitor</h2>
           </div>
           <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-12">// System_Uptime_v1.4</span>
        </div>

        <div className="flex-1 p-6 space-y-8 overflow-y-auto custom-scrollbar">
           {/* Security Status */}
           <div className="space-y-4">
              <div className="px-2 text-[10px] font-black text-slate-500 uppercase tracking-widest flex justify-between items-center">
                 <span>Статус Безопасности</span>
                 <span className="text-rose-500 animate-pulse">Критично</span>
              </div>
              <div className="p-5 bg-rose-500/5 rounded-3xl border border-white/5 space-y-4 shadow-inner relative overflow-hidden">
                 <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Остаток сессии</span>
                    <span className="text-xs font-mono font-bold text-rose-400">{timeLeft}с</span>
                 </div>
                 <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                    <motion.div initial={{ width: '100%' }} animate={{ width: `${(timeLeft/15)*100}%` }} className="h-full bg-rose-500/60 shadow-[0_0_10px_rgba(244,63,94,0.3)]" />
                 </div>
              </div>
           </div>

           {/* Risk Analysis */}
           <div className="space-y-4">
              <div className="px-2 text-[10px] font-black text-slate-500 uppercase tracking-widest">Анализ рисков</div>
              <div className="p-5 bg-white/5 rounded-3xl border border-white/5 space-y-4">
                 <div className="flex items-center gap-3 text-rose-400">
                    <ShieldAlert size={16} />
                    <span className="text-[10px] font-black uppercase tracking-widest">Unattended_Device</span>
                 </div>
                 <p className="text-[10px] text-slate-400 leading-relaxed font-bold uppercase tracking-tight opacity-80">
                    Устройство оставлено без присмотра в публичном месте. Вероятность несанкционированного доступа: МАКСИМАЛЬНАЯ.
                 </p>
              </div>
           </div>
        </div>

        <div className="p-6 border-t border-white/5 bg-black/40 text-[9px] font-mono text-slate-700 uppercase tracking-widest">
           Emergency_Protocols_Ready: LC.44
        </div>
      </div>

      {/* Main Content - Expanded Countdown View */}
      <div className="flex-1 flex flex-col relative bg-[#0f1118]/40">
        <div className="h-20 px-10 border-b border-white/5 flex items-center justify-between bg-black/20 shrink-0">
           <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/10 flex items-center justify-center text-rose-500">
                 <Lock size={20} />
              </div>
              <div className="flex flex-col">
                 <h3 className="font-bold text-sm text-white">System_Emergency_Lockdown</h3>
                 <span className="text-[9px] text-rose-500/60 font-black uppercase tracking-[0.3em] mt-1.5 flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" /> Active_Threat_Neutralization
                 </span>
              </div>
           </div>
           
           <div className="flex gap-2">
              {[1,2,3].map(i => (
                 <div key={i} className={`w-1.5 h-1.5 rounded-full ${i <= 3 ? 'bg-rose-500 animate-pulse' : 'bg-white/5'}`} />
              ))}
           </div>
        </div>

        <div className="flex-1 p-10 flex items-center justify-center relative bg-[radial-gradient(circle_at_center,rgba(244,63,94,0.03)_0%,transparent_70%)]">
           
           {/* LARGE COUNTDOWN DASHBOARD */}
           <div className="relative w-full max-w-2xl bg-black rounded-[4rem] border-[10px] border-[#1a1a1c] shadow-[0_80px_160px_-40px_rgba(0,0,0,1)] overflow-hidden flex flex-col p-8 ring-2 ring-white/5 z-10 transition-all group">
              
              <div className="flex-1 flex flex-col items-center justify-center p-12 text-center space-y-12">
                 
                 <div className="relative">
                    <motion.div 
                      className={`text-9xl font-black font-mono tracking-widest ${timeLeft < 5 ? 'text-rose-500 scale-110' : 'text-white'}`}
                      animate={timeLeft < 5 ? { scale: [1, 1.1, 1], opacity: [1, 0.8, 1] } : {}}
                      transition={{ repeat: Infinity, duration: 0.5 }}
                    >
                       {timeLeft < 10 ? `0${timeLeft}` : timeLeft}
                    </motion.div>
                    <div className="absolute -inset-10 bg-rose-500/5 blur-3xl -z-10 rounded-full" />
                 </div>

                 <div className="space-y-6 max-w-sm">
                    <div className="flex flex-col gap-2">
                       <h4 className="text-sm font-black text-rose-400 uppercase tracking-[0.4em]">Внимание: Опасность</h4>
                       <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest leading-relaxed">
                          Ваш сеанс открыт и доступен посторонним. Немедленно заблокируйте систему!
                       </p>
                    </div>
                    
                    <button 
                      onClick={() => handleAction(true)}
                      className="w-full py-6 bg-white text-rose-600 rounded-[2rem] font-black text-xs uppercase tracking-[0.4em] hover:scale-105 active:scale-95 transition-all shadow-2xl flex items-center justify-center gap-4 group/lock"
                    >
                       <Lock size={20} className="group-hover/lock:scale-110 transition-transform" />
                       <span>Заблокировать</span>
                    </button>

                    <div className="flex items-center justify-center gap-8 pt-4">
                       <div className="flex flex-col items-center gap-2 opacity-30">
                          <Wifi size={14} />
                          <span className="text-[8px] font-mono">Public_IP Verified</span>
                       </div>
                       <div className="flex flex-col items-center gap-2 opacity-30">
                          <Monitor size={14} />
                          <span className="text-[8px] font-mono">Remote_Access OFF</span>
                       </div>
                    </div>
                 </div>
              </div>

              {/* Status Bar Decor */}
              <div className="h-10 px-12 flex items-center justify-between border-t border-white/5 opacity-20">
                 <span className="text-[9px] font-black uppercase tracking-[0.5em] font-mono italic">SecureLink_Session_Guardian_v1.4</span>
                 <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
              </div>
           </div>

           {/* Pointer Accent Overflow */}
           <motion.div 
             animate={{ x: [0, 60, 0], y: [0, -40, 0] }}
             transition={{ repeat: Infinity, duration: 8, ease: 'easeInOut' }}
             className="absolute opacity-[0.03] pointer-events-none"
           >
              <Zap size={240} className="text-rose-500" />
           </motion.div>
        </div>
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.1);
        }
      `}</style>
    </div>
  );
}
