'use client';
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useGameStore } from '@/store/gameStore';
import { User, Lock, ArrowRight, ShieldCheck, HelpCircle, Terminal } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { setAccessToken } from '@/lib/auth';

export default function Login({ onSwitch }: { onSwitch: () => void }) {
  const router = useRouter();
  const { login, isLoading, setAuthRequired } = useGameStore();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const formData = new FormData();
      formData.append('username', username);
      formData.append('password', password);
      await login(formData);
      router.replace('/app/desktop');
    } catch (err: any) {
      setError('AUTHENTICATION_FAILED: ACCESS_DENIED.');
    }
  };

  const handleGuest = async () => {
    try {
      const guest = await apiClient('/api/v1/auth/guest', { method: 'POST' });
      if (guest?.access_token) {
        setAccessToken(guest.access_token);
        setAuthRequired(false);
        router.replace('/app/desktop');
      }
    } catch (err: any) {
      setError('CONNECTION_ERROR: GUEST_SERVICE_TIMEOUT.');
    }
  };

  return (
    <div className="w-full h-full flex items-center justify-center bg-[#05070a] relative overflow-hidden font-mono">
      {/* ─── Premium Background ─────────────────────────────────── */}
      {/* Cyber Grid */}
      <div className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
          perspective: '1000px',
          transform: 'rotateX(45deg) scale(2)',
          transformOrigin: 'top',
        }}
      />
      
      {/* Animated Glows */}
      <motion.div 
        animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
        transition={{ repeat: Infinity, duration: 8 }}
        className="absolute top-1/4 -left-1/4 w-[600px] h-[600px] bg-blue-600/20 rounded-full blur-[120px] pointer-events-none" 
      />
      <motion.div 
        animate={{ scale: [1.2, 1, 1.2], opacity: [0.2, 0.4, 0.2] }}
        transition={{ repeat: Infinity, duration: 10 }}
        className="absolute bottom-1/4 -right-1/4 w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-[120px] pointer-events-none" 
      />

      {/* ─── Main Content ───────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-lg bg-[#0d1117]/80 border border-white/10 rounded-[40px] p-10 shadow-[0_0_50px_rgba(0,0,0,0.5)] backdrop-blur-2xl relative z-10 mx-6 overflow-hidden"
      >
        {/* Subtle Inner Glow */}
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-500/50 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-purple-500/50 to-transparent" />

        <div className="text-center mb-10">
           <motion.div 
             animate={{ boxShadow: ['0 0 0px rgba(59,130,246,0)', '0 0 20px rgba(59,130,246,0.2)', '0 0 0px rgba(59,130,246,0)'] }}
             transition={{ repeat: Infinity, duration: 3 }}
             className="w-20 h-20 bg-blue-600/10 border border-blue-500/20 rounded-[28px] flex items-center justify-center mx-auto mb-6 text-blue-400"
           >
              <ShieldCheck size={40} strokeWidth={1.5} />
           </motion.div>
           <h1 className="text-3xl font-black text-white tracking-tighter uppercase">Инициализация сессии</h1>
           <p className="text-slate-300 text-xs mt-3 tracking-[0.2em] font-bold uppercase opacity-60">Версия системы 4.8.2 // Безопасный вход</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
           <AnimatePresence>
             {error && (
               <motion.div 
                 initial={{ opacity: 0, height: 0 }} 
                 animate={{ opacity: 1, height: 'auto' }}
                 exit={{ opacity: 0, height: 0 }}
                 className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[11px] uppercase font-bold tracking-widest flex items-center gap-3 overflow-hidden"
               >
                 <Terminal size={14} className="shrink-0" />
                 {error === 'AUTHENTICATION_FAILED: ACCESS_DENIED.' ? 'ОШИБКА АУТЕНТИФИКАЦИИ: ДОСТУП ЗАПРЕЩЕН.' : error}
               </motion.div>
             )}
           </AnimatePresence>

           <div className="space-y-2">
             <label className="text-[11px] font-bold text-slate-300 uppercase tracking-[0.3em] ml-2 block">Идентификатор_Пользователя</label>
             <div className="relative group">
                <User className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
                <input 
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-black/40 border-2 border-white/5 focus:border-blue-500/30 rounded-3xl py-4.5 pl-14 pr-6 text-sm text-white transition-all outline-none placeholder:text-slate-700 font-mono tracking-tight"
                  placeholder="ИМЯ_ПОЛЬЗОВАТЕЛЯ_ИЛИ_EMAIL"
                  required
                />
             </div>
           </div>

           <div className="space-y-2">
             <label className="text-[11px] font-bold text-slate-300 uppercase tracking-[0.3em] ml-2 block">Ключ_Доступа</label>
             <div className="relative group">
                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
                <input 
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-black/40 border-2 border-white/5 focus:border-blue-500/30 rounded-3xl py-4.5 pl-14 pr-6 text-sm text-white transition-all outline-none placeholder:text-slate-700 font-mono tracking-tight"
                  placeholder="••••••••••••"
                  required
                />
             </div>
           </div>

           <button 
             type="submit"
             disabled={isLoading}
             className="w-full py-5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-[28px] text-white font-black transition-all shadow-[0_10px_25px_rgba(37,99,235,0.3)] flex items-center justify-center gap-3 mt-4 active:scale-95 uppercase text-xs tracking-[0.2em]"
           >
             {isLoading ? (
               <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }} className="w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
             ) : (
               <>Авторизовать Сессию <ArrowRight size={18} /></>
             )}
           </button>
        </form>

        <div className="mt-10 flex flex-col gap-5">
           <div className="flex items-center gap-4">
              <div className="h-px flex-1 bg-white/5"></div>
              <span className="text-[9px] uppercase tracking-[0.4em] text-slate-400 font-black">Защищенный Туннель</span>
              <div className="h-px flex-1 bg-white/5"></div>
           </div>

           <div className="grid grid-cols-2 gap-4">
              <button 
                onClick={handleGuest}
                className="py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-[24px] text-slate-400 hover:text-white font-bold transition-all text-[11px] uppercase tracking-widest flex items-center justify-center gap-2"
              >
                <HelpCircle size={14} className="opacity-40" />
                Гостевой Вход
              </button>
              <button 
                onClick={onSwitch}
                className="py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-[24px] text-blue-400 hover:text-blue-300 font-bold transition-all text-[11px] uppercase tracking-widest flex items-center justify-center gap-2"
              >
                Новый Аккаунт
              </button>
           </div>
        </div>
      </motion.div>

      {/* Decorative Corner Stats */}
      <div className="absolute bottom-10 left-10 text-slate-800 text-[9px] uppercase tracking-[0.5em] hidden lg:block opacity-40">
        Local_Host: 127.0.0.1<br />
        Шифрование: AES-256<br />
        Статус: Защищенное_Соединение
      </div>
    </div>
  );
}
