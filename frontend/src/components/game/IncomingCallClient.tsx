'use client';
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Phone, PhoneOff, ShieldAlert, User, Clock } from 'lucide-react';

interface Props {
  event: any;
  onApply: (choiceId: string) => void;
}

export default function IncomingCallClient({ event, onApply }: Props) {
  const [status, setStatus] = useState<'ringing' | 'connected' | 'ended'>('ringing');
  const [seconds, setSeconds] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const choices = event?.choices ?? [];
  const winChoice = choices.find((c: any) => c.hp_delta >= 0);
  const loseChoice = choices.find((c: any) => c.hp_delta < 0);

  // Auto-lose if connected for more than 5 seconds
  useEffect(() => {
    if (status === 'connected') {
      timerRef.current = setInterval(() => {
        setSeconds(prev => {
          if (prev >= 5) {
            handleResult(false);
            return prev;
          }
          return prev + 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [status]);

  const handleResult = (isWin: boolean) => {
    if (timerRef.current) clearInterval(timerRef.current);
    onApply(isWin ? winChoice?.id : loseChoice?.id);
  };

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex items-center justify-center h-full bg-slate-900/40 p-4">
      {/* Smartphone Container */}
      <motion.div 
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="w-[280px] h-[520px] bg-black rounded-[3rem] border-[6px] border-slate-800 shadow-2xl overflow-hidden relative flex flex-col pt-12 pb-10"
      >
        {/* Notch */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-6 bg-slate-800 rounded-b-2xl z-10" />

        {/* Call Info */}
        <div className="flex-1 flex flex-col items-center pt-10 px-6 text-center">
          <motion.div 
            animate={status === 'ringing' ? { scale: [1, 1.1, 1] } : {}}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="w-24 h-24 bg-slate-800 rounded-full flex items-center justify-center mb-6 border-2 border-white/10 shadow-lg"
          >
            <User size={48} className="text-slate-400" />
          </motion.div>
          
          <h2 className="text-white text-3xl font-black mb-1">900</h2>
          <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-4">Служба безопасности Банка</p>
          
          <div className="flex flex-col items-center gap-2">
            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter ${status === 'connected' ? 'bg-emerald-500 text-white' : 'bg-white/10 text-slate-400 animate-pulse'}`}>
              {status === 'ringing' ? 'Входящий вызов...' : 'Вызов принят'}
            </span>
            {status === 'connected' && (
              <div className="flex items-center gap-2 text-white font-mono text-xl font-bold">
                 <Clock size={16} className="text-emerald-500" />
                 {formatTime(seconds)}
              </div>
            )}
          </div>
        </div>

        {/* Status Bar for stress */}
        {status === 'connected' && (
          <div className="px-8 mb-6">
            <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
               <motion.div 
                 initial={{ width: "0%" }}
                 animate={{ width: "100%" }}
                 transition={{ duration: 5, ease: "linear" }}
                 className="h-full bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.5)]"
               />
            </div>
            <p className="text-[9px] text-rose-500 font-bold uppercase mt-2 text-center tracking-widest animate-pulse">Линия прослушивается...</p>
          </div>
        )}

        {/* Buttons */}
        <div className="px-8 flex justify-between items-center mb-4">
          {status === 'ringing' ? (
            <>
              <button 
                onClick={() => handleResult(true)}
                className="w-16 h-16 bg-rose-600 rounded-full flex items-center justify-center text-white shadow-lg hover:bg-rose-500 transition-colors"
              >
                <PhoneOff size={28} />
              </button>
              <button 
                onClick={() => setStatus('connected')}
                className="w-16 h-16 bg-emerald-600 rounded-full flex items-center justify-center text-white shadow-lg hover:bg-emerald-500 transition-colors"
              >
                <Phone size={28} />
              </button>
            </>
          ) : (
            <button 
              onClick={() => handleResult(true)}
              className="w-full py-4 bg-rose-600 rounded-2xl flex items-center justify-center gap-3 text-white font-black text-xs uppercase tracking-widest shadow-lg hover:bg-rose-500 transition-all active:scale-95"
            >
              <PhoneOff size={20} /> Положить трубку
            </button>
          )}
        </div>

        {/* Hints */}
        <div className="px-6 text-center">
           <p className="text-[8px] text-slate-500 font-medium leading-tight">Никогда не диктуйте коды из СМС и не переводите деньги по просьбе "службы безопасности".</p>
        </div>
      </motion.div>
    </div>
  );
}
