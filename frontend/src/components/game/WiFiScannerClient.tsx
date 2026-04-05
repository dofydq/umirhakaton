'use client';
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Wifi, Lock, ShieldCheck, AlertTriangle, Radio, Activity, Globe, Zap, Settings, Info, ChevronRight, Signal, Cpu, Target, Network } from 'lucide-react';

interface Props {
  event: any;
  onChoice: (choiceId: string) => void;
}

export default function WiFiScannerClient({ event, onChoice }: Props) {
  const choices = (event?.choices as any[]) || [];
  const [isScanning, setIsScanning] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setIsScanning(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="w-full h-full flex bg-[#0f1118]/80 text-white font-sans overflow-hidden">
      
      {/* Sidebar - App Navigation & Status */}
      <div className="w-80 border-r border-white/5 flex flex-col bg-black/40 backdrop-blur-xl shrink-0">
        <div className="p-6 border-b border-white/5 bg-white/5">
           <div className="flex items-center gap-3 mb-1">
              <div className="p-2 bg-cyan-500/20 rounded-lg">
                 <Radio size={20} className="text-cyan-400" />
              </div>
              <h2 className="text-sm font-black uppercase tracking-[0.2em] text-white">NetScan Pro</h2>
           </div>
           <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-12">// System_Analyzer_v4.2</span>
        </div>

        <div className="flex-1 p-6 space-y-8 overflow-y-auto custom-scrollbar">
           {/* Scan Status */}
           <div className="space-y-4">
              <div className="px-2 text-[10px] font-black text-slate-500 uppercase tracking-widest flex justify-between items-center">
                 <span>Статус Сканирования</span>
                 {isScanning ? (
                    <motion.span animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1 }} className="text-cyan-400">В процессе</motion.span>
                 ) : (
                    <span className="text-emerald-500">Завершено</span>
                 )}
              </div>
              <div className="p-5 bg-white/5 rounded-3xl border border-white/5 space-y-5">
                 <div className="space-y-1.5 text-[10px] uppercase font-bold text-slate-500 tracking-widest">
                    <div className="flex justify-between">
                       <span>Качество анализа</span>
                       <span className="text-cyan-400">92%</span>
                    </div>
                    <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                       <motion.div initial={{ width: 0 }} animate={{ width: '92%' }} className="h-full bg-cyan-500/40" />
                    </div>
                 </div>
                 <div className="flex gap-2">
                    {[1,2,3,4,5,6,7].map(i => (
                       <motion.div 
                         key={i}
                         animate={{ height: [4, 12, 4] }}
                         transition={{ repeat: Infinity, duration: 2, delay: i * 0.1 }}
                         className="flex-1 bg-cyan-500/20 rounded-full"
                       />
                    ))}
                 </div>
              </div>
           </div>

           {/* Security Risks */}
           <div className="space-y-4">
              <div className="px-2 text-[10px] font-black text-slate-500 uppercase tracking-widest">Анализ безопасности</div>
              <div className="p-5 bg-rose-500/5 rounded-3xl border border-white/5 space-y-4 overflow-hidden relative">
                 <div className="flex items-center gap-3 text-rose-400">
                    <AlertTriangle size={16} />
                    <span className="text-[10px] font-black uppercase tracking-widest text-rose-300">Внимание</span>
                 </div>
                 <p className="text-[10px] text-slate-400 leading-relaxed font-medium uppercase tracking-tight opacity-75">
                    Обнаружены некорректные сертификаты SSL. Риск компрометации данных критический.
                 </p>
              </div>
           </div>
        </div>

        <div className="p-6 border-t border-white/5 bg-black/40 text-[9px] font-mono text-slate-700 uppercase tracking-[0.2em] italic">
           Network_Audit_Active: PORTAL.77
        </div>
      </div>

      {/* Main Content - Expanded Network List */}
      <div className="flex-1 flex flex-col relative bg-[#0f1118]/40">
        <div className="h-20 px-10 border-b border-white/5 flex items-center justify-between bg-black/20 shrink-0">
           <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 shadow-inner">
                 <Signal size={20} />
              </div>
              <div>
                 <h3 className="font-bold text-sm text-white">Доступные сети</h3>
                 <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest mt-1 block tracking-[0.2em]">Обнаружено объектов: {isScanning ? "..." : choices.length}</span>
              </div>
           </div>
           
           <div className="flex gap-4">
              <button 
                onClick={() => setIsScanning(true)}
                className="px-6 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-xl shadow-cyan-900/20 active:scale-95 flex items-center gap-2"
              >
                 <Network size={14} />
                 Повторить Скан
              </button>
           </div>
        </div>

        <div className="flex-1 p-10 overflow-y-auto custom-scrollbar">
           <AnimatePresence mode="wait">
              {isScanning ? (
                 <motion.div 
                   key="scanning"
                   initial={{ opacity: 0 }}
                   animate={{ opacity: 1 }}
                   exit={{ opacity: 0 }}
                   className="h-full flex flex-col items-center justify-center gap-10"
                 >
                    <div className="relative w-40 h-40">
                       <motion.div 
                         animate={{ rotate: 360 }}
                         transition={{ repeat: Infinity, duration: 4, ease: 'linear' }}
                         className="absolute inset-0 border-t-2 border-cyan-500/40 rounded-full"
                       />
                       <motion.div 
                         animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.3, 0.1] }}
                         transition={{ repeat: Infinity, duration: 2 }}
                         className="absolute inset-0 bg-cyan-500/10 rounded-full blur-xl"
                       />
                       <div className="absolute inset-0 flex items-center justify-center">
                          <Target className="text-cyan-400/40 animate-pulse" size={48} />
                       </div>
                    </div>
                    <div className="space-y-3 text-center">
                       <h4 className="text-xs font-black uppercase tracking-[0.8em] text-white">Scanning_Environment</h4>
                       <div className="flex gap-1 justify-center">
                          {[1,2,3].map(i => <motion.div key={i} animate={{ opacity: [0.2, 1, 0.2] }} transition={{ repeat: Infinity, duration: 1, delay: i*0.2 }} className="w-1.5 h-1.5 rounded-full bg-cyan-500" />)}
                       </div>
                    </div>
                 </motion.div>
              ) : (
                 <motion.div 
                   key="list"
                   initial={{ opacity: 0, y: 20 }}
                   animate={{ opacity: 1, y: 0 }}
                   className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-6"
                 >
                    {choices.map((choice, idx) => {
                       const isUnsafe = choice.text.toLowerCase().includes('open') || choice.text.toLowerCase().includes('free');
                       const isSelected = selectedId === choice.id;

                       return (
                          <motion.button
                            key={choice.id}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: idx * 0.05 }}
                            onClick={() => setSelectedId(choice.id)}
                            onDoubleClick={() => onChoice(choice.id)}
                            className={`group relative p-8 rounded-[2.5rem] border transition-all duration-300 text-left flex flex-col gap-6 ${
                               isSelected 
                               ? 'bg-cyan-500/10 border-cyan-500/30 shadow-2xl' 
                               : 'bg-white/[0.02] border-white/5 hover:bg-white/[0.05] hover:border-white/10'
                            }`}
                          >
                             <div className="flex justify-between items-start w-full">
                                <div className={`p-4 rounded-2xl transition-all ${isUnsafe ? 'bg-rose-500/10 text-rose-500' : 'bg-cyan-500/10 text-cyan-400'}`}>
                                   <Wifi size={28} className={isSelected ? "animate-pulse" : ""}   />
                                </div>
                                <div className="text-right space-y-1.5">
                                   <div className="flex gap-1 justify-end">
                                      {[1,2,3,4].map(bar => (
                                         <div key={bar} className={`w-1.5 rounded-full transition-all ${bar <= (isUnsafe ? 4 : 3) ? (isUnsafe ? 'h-4 bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.4)]' : 'h-4 bg-cyan-500 shadow-[0_0_8px_rgba(34,211,238,0.4)]') : 'h-2 bg-white/10'}`} />
                                      ))}
                                   </div>
                                   <p className="text-[10px] font-black uppercase text-slate-600 tracking-widest">{isUnsafe ? "Strong" : "Secure"}</p>
                                </div>
                             </div>

                             <div className="space-y-4 flex-1 w-full">
                                <div>
                                   <h4 className="font-bold text-base text-white tracking-tight uppercase">{choice.text}</h4>
                                   <div className="mt-2 flex items-center gap-2">
                                      {isUnsafe ? (
                                         <span className="text-[9px] font-black text-rose-400 uppercase tracking-widest flex items-center gap-2">
                                            <div className="w-1.5 h-1.5 rounded-full bg-rose-500" /> Открытый канал
                                         </span>
                                      ) : (
                                         <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest flex items-center gap-2">
                                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Протокол WPA3
                                         </span>
                                      )}
                                   </div>
                                </div>

                                <AnimatePresence>
                                   {isSelected && (
                                      <motion.div 
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        className="pt-4 border-t border-white/5"
                                      >
                                         <button 
                                           onClick={(e) => { e.stopPropagation(); onChoice(choice.id); }}
                                           className={`w-full py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${isUnsafe ? 'bg-rose-600 hover:bg-rose-500' : 'bg-cyan-600 hover:bg-cyan-500'} text-white shadow-xl`}
                                         >
                                            Установить Соединение
                                         </button>
                                      </motion.div>
                                   )}
                                </AnimatePresence>
                             </div>
                          </motion.button>
                       );
                    })}
                 </motion.div>
              )}
           </AnimatePresence>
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
