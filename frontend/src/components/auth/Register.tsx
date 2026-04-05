'use client';
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { User, Lock, Mail, ArrowLeft, ShieldCheck, Zap, Terminal } from 'lucide-react';

export default function Register({ onSwitch }: { onSwitch: () => void }) {
  const { register, isLoading } = useGameStore();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await register({ username, email, password });
      setSuccess(true);
      setTimeout(onSwitch, 2500); 
    } catch (err: any) {
      setError('REGISTRATION_FAILED: IDENTITY_CONFLICT_DETECTED.');
    }
  };

  return (
    <div className="w-full h-full flex items-center justify-center bg-[#05070a] relative overflow-hidden font-mono">
      {/* ─── Premium Background ─────────────────────────────────── */}
      <div className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
          perspective: '1000px',
          transform: 'rotateX(-45deg) scale(2)',
          transformOrigin: 'bottom',
        }}
      />
      
      <motion.div 
        animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.4, 0.2] }}
        transition={{ repeat: Infinity, duration: 8 }}
        className="absolute -top-1/4 -right-1/4 w-[600px] h-[600px] bg-emerald-600/10 rounded-full blur-[120px] pointer-events-none" 
      />

      {/* ─── Main Content ───────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-lg bg-[#0d1117]/80 border border-white/10 rounded-[40px] p-10 shadow-[0_0_50px_rgba(0,0,0,0.5)] backdrop-blur-2xl relative z-10 mx-6"
      >
        <button 
          onClick={onSwitch}
          className="absolute left-8 top-8 p-3 rounded-2xl hover:bg-white/5 text-slate-300 hover:text-white transition-all border border-transparent hover:border-white/10"
        >
          <ArrowLeft size={20} />
        </button>

        <div className="text-center mb-10">
           <motion.div 
             animate={{ boxShadow: ['0 0 0px rgba(16,185,129,0)', '0 0 20px rgba(16,185,129,0.2)', '0 0 0px rgba(16,185,129,0)'] }}
             transition={{ repeat: Infinity, duration: 3 }}
             className="w-20 h-20 bg-emerald-600/10 border border-emerald-500/20 rounded-[28px] flex items-center justify-center mx-auto mb-6 text-emerald-400"
           >
              <Zap size={40} strokeWidth={1.5} />
           </motion.div>
           <h1 className="text-3xl font-black text-white tracking-tighter uppercase">Создание личности</h1>
           <p className="text-slate-300 text-xs mt-3 tracking-[0.2em] font-bold uppercase opacity-60">Версия 1.0 // Протокол идентификации</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
           <AnimatePresence mode="wait">
             {success ? (
               <motion.div 
                 initial={{ opacity: 0, scale: 0.9 }} 
                 animate={{ opacity: 1, scale: 1 }}
                 className="p-8 rounded-[32px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-center space-y-4"
               >
                 <ShieldCheck size={48} className="mx-auto mb-2" />
                 <p className="font-black text-lg uppercase tracking-widest">Протокол Инициализирован</p>
                 <p className="text-[11px] opacity-70 font-mono uppercase tracking-[0.2em]">Перенаправление в защищенный терминал...</p>
               </motion.div>
             ) : (
               <div className="space-y-5">
                 {error && (
                   <motion.div 
                     initial={{ opacity: 0, y: -10 }} 
                     animate={{ opacity: 1, y: 0 }}
                     className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[11px] uppercase font-bold tracking-widest flex items-center gap-3"
                   >
                     <Terminal size={14} className="shrink-0" />
                     {error === 'REGISTRATION_FAILED: IDENTITY_CONFLICT_DETECTED.' ? 'ОШИБКА РЕГИСТРАЦИИ: КОНФЛИКТ ИМЕН.' : error}
                   </motion.div>
                 )}

                 <div className="space-y-2">
                   <label className="text-[11px] font-bold text-slate-300 uppercase tracking-[0.3em] ml-2 block">Псевдоним</label>
                   <div className="relative group">
                      <User className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-400 transition-colors" size={20} />
                      <input 
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="w-full bg-black/40 border-2 border-white/5 focus:border-emerald-500/30 rounded-3xl py-4 pr-6 pl-14 text-sm text-white transition-all outline-none placeholder:text-slate-700"
                        placeholder="ИМЯ_В_СЕТИ"
                        required
                      />
                   </div>
                 </div>

                 <div className="space-y-2">
                   <label className="text-[11px] font-bold text-slate-300 uppercase tracking-[0.3em] ml-2 block">Сетевой_Адрес</label>
                   <div className="relative group">
                      <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-400 transition-colors" size={20} />
                      <input 
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-black/40 border-2 border-white/5 focus:border-emerald-500/30 rounded-3xl py-4 pr-6 pl-14 text-sm text-white transition-all outline-none placeholder:text-slate-700"
                        placeholder="USER@SECURE_NET"
                        required
                      />
                   </div>
                 </div>

                 <div className="space-y-2">
                   <label className="text-[11px] font-bold text-slate-300 uppercase tracking-[0.3em] ml-2 block">Мастер_Ключ</label>
                   <div className="relative group">
                      <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-400 transition-colors" size={20} />
                      <input 
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-black/40 border-2 border-white/5 focus:border-emerald-500/30 rounded-3xl py-4 pr-6 pl-14 text-sm text-white transition-all outline-none placeholder:text-slate-700"
                        placeholder="••••••••••••"
                        required
                      />
                   </div>
                 </div>

                 <button 
                   type="submit"
                   disabled={isLoading}
                   className="w-full py-5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 rounded-[28px] text-white font-black transition-all shadow-[0_10px_25px_rgba(16,185,129,0.3)] flex items-center justify-center gap-3 mt-4 text-xs uppercase tracking-widest active:scale-95"
                 >
                   {isLoading ? (
                     <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                   ) : (
                     <>Создать личность <Zap size={18} /></>
                   )}
                 </button>
               </div>
             )}
           </AnimatePresence>
        </form>

        {!success && (
          <div className="text-center mt-10">
             <span className="text-[11px] text-slate-400 uppercase font-black tracking-widest">Уже есть аккаунт? </span>
             <button onClick={onSwitch} className="text-[11px] text-emerald-400 hover:text-emerald-300 font-black uppercase tracking-widest hover:underline transition-all underline-offset-4">Войти здесь</button>
          </div>
        )}
      </motion.div>
    </div>
  );
}
