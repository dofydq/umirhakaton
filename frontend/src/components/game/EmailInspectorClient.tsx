'use client';
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Mail, 
  Trash2, 
  ShieldAlert, 
  ExternalLink,
  ChevronDown,
  ChevronUp,
  AlertOctagon,
  Clock,
  ArrowLeft,
  XCircle,
  CheckCircle2
} from 'lucide-react';

interface Props {
  event: any;
  onApply: (choiceId: string) => void;
}

export default function EmailInspectorClient({ event, onApply }: Props) {
  const [showRealEmail, setShowRealEmail] = useState(false);
  const payload = event?.payload ?? {};
  const choices = event?.choices ?? [];

  const displaySender = payload.sender ?? "Служба поддержки Стриминга";
  const realEmail = payload.real_email ?? "no-reply@billing-kino-update.xyz";
  const subject = payload.subject ?? "Важное уведомление об оплате";
  const body = payload.body ?? "Ваша подписка истекает сегодня. Пожалуйста, обновите ваши платежные данные, чтобы не потерять доступ к сервису.";

  const handleAction = (isSpam: boolean) => {
    const correctChoice = choices.find((c: any) => c.hp_delta >= 0);
    const wrongChoice = choices.find((c: any) => c.hp_delta < 0);
    
    // Win if "Spam" is pressed (assuming spam is the safe choice here)
    onApply(isSpam ? correctChoice?.id : wrongChoice?.id);
  };

  return (
    <div className="flex flex-col h-full bg-[#f8fafc] text-slate-800 font-sans shadow-2xl rounded-3xl overflow-hidden border border-white">
      {/* Gmail-style Header */}
      <div className="bg-white px-1 py-1.5 border-b border-slate-100 flex items-center justify-between sticky top-0 z-20">
         <div className="flex items-center gap-1">
            <button className="p-2 hover:bg-slate-50 rounded-full text-slate-500 transition-all"><ArrowLeft size={18} /></button>
            <div className="flex gap-0.5">
               <button className="p-2 hover:bg-slate-50 rounded-full text-slate-500 transition-all hover:text-rose-500"><Trash2 size={18} /></button>
               <button className="p-2 hover:bg-slate-50 rounded-full text-slate-500 transition-all hover:text-amber-600"><AlertOctagon size={18} /></button>
               <button className="p-2 hover:bg-slate-50 rounded-full text-slate-500 transition-all"><Mail size={18} /></button>
            </div>
         </div>
         <div className="text-[9px] text-slate-400 font-bold uppercase tracking-widest bg-slate-50 px-3 py-1 rounded-full border border-slate-100 mr-2">
            Inbox / <span className="text-slate-800">Netflix_Billing</span>
         </div>
      </div>

      {/* Email Subject Line */}
      <div className="px-4 pt-4 pb-2 bg-white">
        <div className="flex items-start justify-between mb-2">
          <h1 className="text-lg font-semibold text-slate-900 leading-tight">{subject}</h1>
          <div className="flex gap-1 shrink-0">
            <span className="px-2 py-0.5 bg-blue-50 text-blue-600 text-[8px] font-bold rounded uppercase tracking-wider">Inbox</span>
          </div>
        </div>

        {/* Sender Info - INTERACTIVE PART */}
        <div className="flex items-center gap-3 py-2 group">
          <div className="w-9 h-9 bg-rose-100 rounded-full flex items-center justify-center text-rose-600 font-black text-lg shrink-0">
             {displaySender.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-900">{displaySender}</span>
              <span className="text-slate-400 text-xs tracking-tight">&lt;...click to reveal email...&gt;</span>
            </div>
            
            {/* Clickable Header expansion */}
            <motion.button 
              onClick={() => setShowRealEmail(!showRealEmail)}
              className="flex items-center gap-1.5 text-blue-600 font-bold text-[11px] hover:text-blue-700 transition-all mt-1"
            >
              Кому: мне {showRealEmail ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </motion.button>
            
            <AnimatePresence>
              {showRealEmail && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                   <div className="mt-4 p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="text-slate-400 font-medium w-16">От:</span>
                        <span className="font-bold text-slate-800 break-all">{displaySender}</span>
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${realEmail.includes('netflix.com') ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700 animate-pulse'}`}>
                          {realEmail}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-slate-400 font-medium w-16">Дата:</span>
                        <span className="text-slate-600 font-medium">4 апреля 2024 г., 04:02</span>
                      </div>
                   </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="hidden sm:flex flex-col items-end gap-1">
             <span className="text-[11px] font-bold text-slate-400">10:45 AM (3h ago)</span>
             <Clock size={16} className="text-slate-300" />
          </div>
        </div>
      </div>

      {/* Email Body */}
      <div className="flex-1 px-4 py-4 bg-white overflow-y-auto custom-scrollbar">
         <div className="max-w-2xl mx-auto space-y-4">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-center space-y-4">
                <div className="w-10 h-10 bg-white rounded-xl shadow-sm border border-slate-100 mx-auto flex items-center justify-center">
                   <Mail size={20} className="text-rose-600" />
                </div>
                <h2 className="text-base font-bold text-slate-900 tracking-tight">Срок действия подписки истекает</h2>
                <div className="h-px bg-slate-200 w-full" />
                <p className="text-slate-600 leading-relaxed text-[12px]">
                  {body}
                </p>
                <div className="py-4 bg-white rounded-xl border border-slate-100 shadow-sm flex items-center justify-center gap-6">
                   <div className="text-left">
                      <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1">Провайдер</p>
                      <p className="font-black text-slate-800 tracking-tight text-sm uppercase">StreamX_Pro</p>
                   </div>
                   <div className="w-px h-8 bg-slate-100" />
                   <div className="text-left">
                      <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1">К оплате</p>
                      <p className="font-black text-slate-800 tracking-tight text-sm uppercase">1,200 ₽</p>
                   </div>
                </div>
            </div>

            <div className="flex flex-col gap-2 p-2 pt-0">
               <button 
                  onClick={() => handleAction(false)}
                  className="w-full py-3 bg-rose-600 hover:bg-rose-500 text-white rounded-xl font-black text-[11px] uppercase tracking-widest transition-all shadow-lg active:scale-[0.98] flex items-center justify-center gap-2"
               >
                 Обновить платежную информацию <ExternalLink size={14} />
               </button>
               <button 
                 onClick={() => handleAction(true)}
                 className="w-full py-3 bg-slate-100 hover:bg-rose-50 text-slate-500 hover:text-rose-600 rounded-xl font-black text-[11px] uppercase tracking-widest transition-all border border-slate-200 hover:border-rose-200 flex items-center justify-center gap-2"
               >
                 <XCircle size={14} /> Отметить как спам
               </button>
            </div>

            <div className="pt-8 text-center">
               <p className="text-[10px] font-medium text-slate-400 leading-relaxed px-10">
                 Если вы не совершали данную операцию, обратитесь в нашу службу поддержки или перейдите по этой абсолютно безопасной ссылке.
               </p>
            </div>
         </div>
      </div>

      {/* Scancard overlay hint */}
      <AnimatePresence>
        {!showRealEmail && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="absolute bottom-8 right-8 z-30 pointer-events-none"
          >
             <div className="flex items-center gap-4 bg-amber-500 px-6 py-3 rounded-2xl shadow-xl shadow-amber-500/20 text-white animate-bounce-horizontal">
                <ShieldAlert size={20} />
                <span className="text-xs font-black uppercase tracking-wider">Проверьте реальный адрес отправителя!</span>
             </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style jsx>{`
        @keyframes bounce-horizontal {
          0%, 100% { transform: translateX(0); }
          50% { transform: translateX(10px); }
        }
        .animate-bounce-horizontal {
          animation: bounce-horizontal 2s infinite ease-in-out;
        }
      `}</style>
    </div>
  );
}
