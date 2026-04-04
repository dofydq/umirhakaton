'use client';
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, AlertTriangle, Scale, Gavel, FileText, Landmark, ShieldCheck, Zap, Lock, CreditCard, User, MoreVertical, Search, Smartphone, Monitor, ChevronRight } from 'lucide-react';

interface Props {
  event: any;
  onChoice: (choiceId: string) => void;
}

export default function ScarewareClient({ event, onChoice }: Props) {
  const choices = (event?.choices as any[]) || [];
  const successChoice = choices.find(c => c.is_correct === true);
  const failChoice = choices.find(c => c.is_correct === false);

  const handleAction = (isSafe: boolean) => {
    if (isSafe) {
       if (successChoice) onChoice(successChoice.id);
    } else {
       if (failChoice) onChoice(failChoice.id);
    }
  };

  return (
    <div className="w-full h-full flex bg-[#0f1118]/80 text-white font-sans overflow-hidden">
      
      {/* Sidebar - Case Analytics */}
      <div className="w-80 border-r border-white/5 flex flex-col bg-black/40 backdrop-blur-xl shrink-0">
        <div className="p-6 border-b border-white/5 bg-white/5">
           <div className="flex items-center gap-3 mb-1">
              <div className="p-2 bg-rose-500/20 rounded-lg">
                 <Scale size={20} className="text-rose-400" />
              </div>
              <h2 className="text-sm font-black uppercase tracking-[0.2em] text-white">Legal Enforcement</h2>
           </div>
           <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-12">// Cyber_Justice_v4.2</span>
        </div>

        <div className="flex-1 p-6 space-y-8 overflow-y-auto custom-scrollbar">
           {/* Case Status */}
           <div className="space-y-4">
              <div className="px-2 text-[10px] font-black text-slate-500 uppercase tracking-widest flex justify-between items-center">
                 <span>Статус Дела</span>
                 <span className="text-rose-500 animate-pulse">СРОЧНО</span>
              </div>
              <div className="p-5 bg-white/5 rounded-3xl border border-white/5 space-y-4 shadow-inner relative overflow-hidden">
                 <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Сумма штрафа</span>
                    <span className="text-xs font-mono font-bold text-rose-400">12 400 ₽</span>
                 </div>
                 <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Приоритет</span>
                    <span className="text-xs font-mono font-bold text-indigo-400">ВЫСОКИЙ</span>
                 </div>
                 <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 15 }} className="h-full bg-rose-500/40" />
                 </div>
              </div>
           </div>

           {/* Legal Context */}
           <div className="space-y-4">
              <div className="px-2 text-[10px] font-black text-slate-500 uppercase tracking-widest">Анализ легитимности</div>
              <div className="p-5 bg-blue-500/5 rounded-3xl border border-white/5 space-y-4 relative overflow-hidden">
                 <div className="flex items-center gap-3 text-blue-400">
                    <ShieldAlert size={16} />
                    <span className="text-[10px] font-black uppercase tracking-widest">Formal_Review</span>
                 </div>
                 <p className="text-[10px] text-slate-400 leading-relaxed font-bold uppercase tracking-tight opacity-80">
                    Обнаружены грамматические ошибки в официальном уведомлении. Платежный шлюз не соответствует реестру ЦБ РФ.
                 </p>
              </div>
           </div>
        </div>

        <div className="p-6 border-t border-white/5 bg-black/40 text-[9px] font-mono text-slate-700 uppercase tracking-widest italic">
           Legal_Audit_Active: RF.77
        </div>
      </div>

      {/* Main Content - Government Block Interface */}
      <div className="flex-1 flex flex-col relative bg-[#0f1118]/40">
        <div className="h-20 px-10 border-b border-white/5 flex items-center justify-between bg-black/20 shrink-0">
           <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/10 flex items-center justify-center text-rose-500 shadow-inner">
                 <Landmark size={20} />
              </div>
              <div>
                 <h3 className="font-bold text-sm text-white">Digital_Penalty_Portal (Live)</h3>
                 <span className="text-[9px] text-rose-500/60 font-black uppercase tracking-[0.2em] mt-1.5 block">Session_Locked_By_Enforcement</span>
              </div>
           </div>
           
           <div className="flex gap-2">
              {[1,2,3,4,5].map(i => (
                 <div key={i} className={`w-1.5 h-1.5 rounded-full ${i <= 3 ? 'bg-rose-500 animate-pulse' : 'bg-white/5'}`} />
              ))}
           </div>
        </div>

        <div className="flex-1 p-10 flex items-center justify-center relative bg-[radial-gradient(circle_at_center,rgba(244,63,94,0.03)_0%,transparent_70%)] overflow-hidden">
           
           {/* PREMIUM BLOCK NOTICE */}
           <motion.div 
             initial={{ scale: 0.95, opacity: 0 }}
             animate={{ scale: 1, opacity: 1 }}
             className="relative w-full max-w-4xl bg-white/5 backdrop-blur-3xl rounded-[3rem] border border-white/10 shadow-[0_80px_160px_-40px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col p-12 ring-2 ring-white/5 z-10 transition-all group"
           >
              <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-600 via-white to-rose-600 opacity-80" />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
                 <div className="space-y-8 flex flex-col items-center md:items-start text-center md:text-left">
                    <div className="w-28 h-28 bg-white/5 rounded-[2rem] border border-white/10 flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform duration-700">
                       <Landmark size={64} className="text-white opacity-40" />
                    </div>
                    <div className="space-y-4">
                       <h4 className="text-2xl font-black text-white uppercase tracking-tight leading-tight">Ваше устройство заблокировано официально</h4>
                       <p className="text-xs font-bold text-slate-500 uppercase tracking-widest leading-relaxed">
                          МВД РФ: Обнаружено нарушение ст. 273 УК РФ. Для разблокировки необходимо оплатить административный штраф.
                       </p>
                    </div>
                    <div className="flex gap-1 justify-center md:justify-start">
                       {[1,2,3,4].map(i => <div key={i} className="w-8 h-1 bg-white/10 rounded-full" />)}
                    </div>
                 </div>

                 <div className="bg-white/5 rounded-[2.5rem] border border-white/10 p-8 space-y-8 shadow-2xl relative overflow-hidden group/pay transition-all hover:bg-white/[0.08]">
                    <div className="absolute -top-10 -right-10 w-40 h-40 bg-rose-500/10 blur-3xl rounded-full" />
                    
                    <div className="space-y-2">
                       <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 italic">Сумма к оплате</p>
                       <h5 className="text-5xl font-black text-rose-500 font-mono tracking-tighter italic">12,400.00 ₽</h5>
                    </div>

                    <div className="space-y-4">
                       <div className="p-5 bg-black/40 rounded-2xl border border-white/5 flex items-center justify-between group/input">
                          <div className="flex items-center gap-4">
                             <CreditCard size={18} className="text-slate-500 group-hover/input:text-white transition-colors" />
                             <span className="text-sm font-mono text-slate-400 font-bold uppercase tracking-widest">Оплата картой</span>
                          </div>
                          <ChevronRight size={18} className="text-slate-700" />
                       </div>
                       
                       <button 
                         onClick={() => handleAction(false)}
                         className="w-full py-5 bg-rose-600 hover:bg-rose-500 text-white rounded-2xl font-black text-xs uppercase tracking-[0.3em] transition-all shadow-[0_20px_40px_rgba(225,29,72,0.3)] active:scale-[0.98]"
                       >
                          Оплатить штраф
                       </button>

                       <button 
                         onClick={() => handleAction(true)}
                         className="w-full py-4 bg-white/5 hover:bg-white/10 text-slate-500 hover:text-white rounded-2xl font-bold text-[10px] uppercase tracking-widest transition-all border border-white/5"
                       >
                          Игнорировать (Вернуться)
                       </button>
                    </div>

                    <div className="pt-4 flex items-center justify-center gap-3 opacity-20">
                       <ShieldCheck size={14} />
                       <span className="text-[9px] font-black uppercase tracking-widest font-mono">Secure_Payment_Gateway_v2.0</span>
                    </div>
                 </div>
              </div>

              {/* HUD Status Text */}
              <div className="mt-12 pt-8 border-t border-white/5 flex items-center justify-between opacity-40">
                 <div className="flex gap-3 items-center">
                    <User size={12} />
                    <span className="text-[9px] font-mono uppercase tracking-widest italic">USER_ID: 0x99_ROOT_ADM</span>
                 </div>
                 <span className="text-[9px] font-mono uppercase tracking-[0.5em] italic">GOV.DPI_FIREWALL_ACTIVE</span>
              </div>
           </motion.div>

           {/* Pointer Accent Decor */}
           <motion.div 
             animate={{ x: [-60, -20, -60], y: [0, 40, 0] }}
             transition={{ repeat: Infinity, duration: 10, ease: 'easeInOut' }}
             className="absolute opacity-[0.03] pointer-events-none"
           >
              <Landmark size={240} className="text-white" />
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
