'use client';
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { Shield, ShieldAlert, Activity, Globe, Zap, History, Lock, AlertTriangle, CheckCircle } from 'lucide-react';

export default function SystemSecClient() {
  const { nextEvent, performAction, isLoading, setActiveApp, showFeedback, lastFeedback } = useGameStore();
  const [visible, setVisible] = useState(false);
  const [showCloseButton, setShowCloseButton] = useState(false);
  const [configStates, setConfigStates] = useState<Record<string, boolean>>({});

  const payload = nextEvent?.payload ?? {};
  const sender  = payload.sender  ?? 'Система_Безопасности';
  const subject = payload.subject ?? 'Оповещение_Безопасности';
  const body    = payload.body    ?? payload.payload ?? '';
  const choices = nextEvent?.choices ?? [];

  // Entrance animation and config init
  useEffect(() => {
    setVisible(false);
    if (nextEvent?.payload?.is_configurator && nextEvent?.payload?.config_options) {
      const initial: Record<string, boolean> = {};
      nextEvent.payload.config_options.forEach((opt: string) => {
        initial[opt] = false;
      });
      setConfigStates(initial);
    }
    const t = setTimeout(() => setVisible(true), 150);
    return () => clearTimeout(t);
  }, [nextEvent?.id, nextEvent?.payload?.is_configurator, nextEvent?.payload?.config_options]);

  // Feedback delay
  useEffect(() => {
    if (showFeedback) {
      const t = setTimeout(() => setShowCloseButton(true), 2000);
      return () => clearTimeout(t);
    } else {
      setShowCloseButton(false);
    }
  }, [showFeedback]);

  // Mock logs for ambiance
  const MOCK_LOG_LINES = [
    { time: '14:20:11', msg: 'Политика брандмауэра обновлена.', status: 'info' },
    { time: '14:21:05', msg: 'Обнаружено несанкционированное сканирование портов.', status: 'warn' },
    { time: '14:22:30', msg: 'Зашифрованные туннели: 14 активны.', status: 'info' },
  ];

  if (!nextEvent || nextEvent.event_type !== 'system_alert') {
    return (
      <div className="w-full h-full bg-[#0a0c10] text-blue-100 flex flex-col items-center justify-center font-mono">
         <motion.div 
           initial={{ opacity: 0, scale: 0.9 }} 
           animate={{ opacity: 1, scale: 1 }}
           className="p-12 border border-blue-500/20 bg-blue-500/5 rounded-3xl backdrop-blur-md text-center max-w-lg"
         >
            <Shield className="w-16 h-16 text-emerald-500 mx-auto mb-6 animate-pulse" />
            <h3 className="text-xl font-bold mb-4 tracking-widest text-emerald-400">СИСТЕМА_ЗАЩИЩЕНА</h3>
            <p className="text-slate-300 text-sm leading-relaxed mb-8">
              Все активные протоколы находятся в пределах нормы. Сканирование в реальном времени активно.
              Ожидающих оповещений безопасности нет.
            </p>
            <button 
              onClick={() => setActiveApp('desktop')}
              className="px-8 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs uppercase tracking-[0.3em] font-bold text-slate-400 hover:text-white transition-all shadow-xl"
            >
              ‹ Рабочий стол
            </button>
         </motion.div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className="w-full h-full bg-[#0a0c10] text-blue-100 flex flex-col font-mono overflow-hidden"
    >
      {/* Header Bar */}
      <header className="h-14 border-b border-white/10 bg-[#0f1118]/80 backdrop-blur-xl flex items-center justify-between px-6 z-20">
        <div className="flex items-center gap-4">
           <button 
             onClick={() => setActiveApp('desktop')}
             className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-[11px] font-mono uppercase bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded mr-2"
           >
             <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
             Рабочий стол
           </button>
           <Shield size={16} className="text-blue-500" />
           <div className="h-4 w-px bg-white/10" />
           <h1 className="text-[11px] font-bold tracking-[0.2em] text-white/60">СИС_БЕЗ // ЗАЩИТНИК_V4.0</h1>
        </div>
        <div className="flex gap-4">
           <div className="flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-md">
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
              <span className="text-[9px] text-emerald-400 font-bold uppercase tracking-widest">Сканирование...</span>
           </div>
           <button onClick={() => setActiveApp('desktop')} className="p-1.5 hover:bg-white/5 rounded-lg text-slate-300 hover:text-white transition-all text-xs">✕</button>
        </div>
      </header>

      {/* Main Grid UI */}
      <div className="flex-1 p-4 grid grid-cols-12 gap-4 overflow-hidden bg-[radial-gradient(circle_at_50%_0%,rgba(37,99,235,0.08)_0%,transparent_70%)]">
        
        {/* Left Col: Status & Logs */}
        <div className="col-span-4 flex flex-col gap-6 overflow-hidden">
          {/* Status Box */}
          <div className="p-6 bg-white/5 rounded-3xl border border-white/10 shadow-2xl relative overflow-hidden group">
             <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity"><Globe size={64} /></div>
             <h4 className="text-[11px] text-slate-300 font-bold uppercase tracking-widest mb-4 flex items-center gap-2">
               <Activity size={12} className="text-blue-500" /> Глобальный индекс угроз
             </h4>
             <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold text-white tracking-tighter">0.04</span>
                <span className="text-[11px] text-blue-400 font-bold uppercase tracking-widest">Уровень_Низкий</span>
             </div>
             <div className="mt-4 h-1 w-full bg-white/5 rounded-full overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: '40%' }} className="h-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.8)]" />
             </div>
          </div>

          {/* Logs Box */}
          <div className="flex-1 p-6 bg-white/5 rounded-3xl border border-white/10 shadow-2xl flex flex-col overflow-hidden">
             <h4 className="text-[11px] text-slate-300 font-bold uppercase tracking-widest mb-4 flex items-center gap-2">
               <History size={12} className="text-amber-500" /> Журнал инцидентов
             </h4>
             <div className="flex-1 space-y-3 overflow-y-auto custom-scrollbar pr-2">
                {MOCK_LOG_LINES.map((log, i) => (
                  <div key={i} className="text-[11px] flex gap-3 leading-relaxed border-b border-white/5 pb-2">
                    <span className="text-slate-400 shrink-0">{log.time}</span>
                    <span className={log.status === 'warn' ? 'text-amber-400' : 'text-blue-300'}>
                      {log.msg === 'Firewall policy updated.' ? 'Обновлена политика брандмауэра.' : 
                       log.msg === 'Unauthorized port scan detected.' ? 'Обнаружено сканирование портов.' : 
                       log.msg === 'Encryption tunnels: 14 active.' ? 'Шифрованные туннели: 14 активны.' : log.msg}
                    </span>
                  </div>
                ))}
             </div>
          </div>
        </div>

        {/* Right Col: Active Alert / Action Area */}
        <div className="col-span-8 flex flex-col">
          <AnimatePresence mode="wait">
             {visible && (
               <motion.div 
                 initial={{ opacity: 0, x: 20 }}
                 animate={{ opacity: 1, x: 0 }}
                 className="h-full flex flex-col"
               >
                 <div className="flex-1 p-6 bg-blue-900/10 border border-blue-500/20 rounded-3xl shadow-2xl relative overflow-hidden backdrop-blur-md flex flex-col">
                    {/* Header info */}
                    <div className="flex items-start justify-between mb-5">
                       <div className="flex gap-4 items-center">
                          <div className="w-12 h-12 bg-amber-500/20 border border-amber-500/30 rounded-2xl flex items-center justify-center text-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.1)]">
                             <AlertTriangle size={28} />
                          </div>
                          <div>
                             <h2 className="text-lg font-bold text-white mb-1 uppercase tracking-tight">{subject === 'Security Alert' ? 'Сигнал тревоги' : subject}</h2>
                             <div className="flex items-center gap-2 text-[11px] text-amber-400 font-bold uppercase tracking-widest">
                               <Zap size={10} /> Источник: {sender === 'System Security' ? 'Системная безопасность' : sender}
                             </div>
                          </div>
                       </div>
                       <Lock size={20} className="text-slate-700" />
                    </div>

                    {/* Report Content */}
                    <div className="space-y-4">
                       <div className="bg-black/40 border border-white/10 rounded-2xl p-4 font-mono text-xs leading-relaxed text-blue-100 shadow-inner min-h-[96px]">
                          {showFeedback ? (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                               <div className="text-[11px] font-bold text-blue-400 uppercase tracking-widest border-b border-blue-500/20 pb-2 flex items-center gap-2">
                                 <CheckCircle size={14} /> Отчет по инциденту завершен
                               </div>
                               <p className="italic text-slate-300">"{lastFeedback}"</p>
                            </motion.div>
                          ) : body}
                       </div>

                       <div className="grid grid-cols-2 gap-3">
                          <div className="p-3 bg-white/5 border border-white/10 rounded-2xl">
                             <span className="text-[9px] text-slate-300 uppercase block mb-1 font-bold">Уровень воздействия</span>
                             <span className="text-xs text-rose-400 font-bold">КРИТИЧЕСКИЙ_ДОСТУП</span>
                          </div>
                          <div className="p-3 bg-white/5 border border-white/10 rounded-2xl">
                             <span className="text-[9px] text-slate-300 uppercase block mb-1 font-bold">Рекомендуемое действие</span>
                             <span className="text-xs text-blue-400 font-bold">ИЗОЛЯЦИЯ_СЕССИИ</span>
                          </div>
                       </div>
                    </div>

                    {showFeedback ? (
                      showCloseButton ? (
                        <motion.button 
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          onClick={() => {
                            useGameStore.setState({ showFeedback: false });
                            setActiveApp('desktop');
                          }}
                          className="w-full py-4 bg-blue-600 hover:bg-blue-500 rounded-2xl text-white font-bold transition-all shadow-xl shadow-blue-500/20 uppercase tracking-widest text-xs"
                        >
                          Завершить и закрыть оповещение
                        </motion.button>
                      ) : (
                        <div className="w-full py-4 text-center text-slate-300 font-bold text-xs uppercase tracking-widest animate-pulse">
                          Применение системных изменений...
                        </div>
                      )
                    ) : payload.is_configurator ? (
                      <div className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                          {(payload.config_options || []).map((opt: string) => (
                            <div 
                              key={opt}
                              onClick={() => setConfigStates(prev => ({ ...prev, [opt]: !prev[opt] }))}
                              className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between group ${
                                configStates[opt] 
                                ? 'bg-blue-600/20 border-blue-500/50 text-white' 
                                : 'bg-white/5 border-white/10 text-slate-300 hover:border-white/20'
                              }`}
                            >
                              <span className="text-xs font-bold uppercase tracking-wider">{opt}</span>
                              <div className={`w-8 h-4 rounded-full relative transition-colors ${configStates[opt] ? 'bg-blue-500' : 'bg-slate-700'}`}>
                                <motion.div 
                                  animate={{ x: configStates[opt] ? 16 : 2 }}
                                  className="absolute top-1 w-2 h-2 bg-white rounded-full shadow-sm"
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                        <button
                          disabled={isLoading}
                          onClick={() => performAction(nextEvent!.id, choices[0].id)}
                          className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 rounded-2xl text-white font-bold transition-all shadow-xl shadow-emerald-500/20 uppercase tracking-[0.2em] text-xs flex items-center justify-center gap-2 group disabled:opacity-50"
                        >
                          <CheckCircle size={16} className="group-hover:scale-110 transition-transform" />
                          Применить конфигурацию
                        </button>
                      </div>
                    ) : (
                      <div className="mt-4 grid grid-cols-1 gap-2.5">
                         {choices.map((choice: any, i: number) => (
                           <motion.button
                             key={choice.id}
                             initial={{ opacity: 0, y: 10 }}
                             animate={{ opacity: 1, y: 0 }}
                             transition={{ delay: i * 0.1 }}
                             disabled={isLoading}
                             onClick={() => performAction(nextEvent!.id, choice.id)}
                             className={`w-full py-3 px-5 rounded-2xl text-xs font-bold transition-all border flex items-center justify-between group disabled:opacity-50 ${
                               choice.text.toLowerCase().includes('антивирус')
                               ? 'bg-emerald-600/15 hover:bg-emerald-600/30 border-emerald-500/40 text-emerald-300 hover:text-white'
                               : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-400 hover:text-white'
                             }`}
                           >
                             <span>{choice.text}</span>
                             <Zap size={14} className="opacity-20 group-hover:opacity-100 transition-opacity" />
                           </motion.button>
                         ))}
                      </div>
                    )}
                 </div>
               </motion.div>
             )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
