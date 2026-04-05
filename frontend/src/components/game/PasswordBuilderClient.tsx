'use client';
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Server, Eye, EyeOff, Check, X, Database, Zap, ChevronRight, ShieldAlert, Key, Lock, Unlock } from 'lucide-react';

interface PasswordBuilderClientProps {
  event: any;
  onApply: (choiceId: string) => void;
}

export default function PasswordBuilderClient({ event, onApply }: PasswordBuilderClientProps) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [strength, setStrength] = useState(0);

  const payload = event?.payload ?? {};
  const choices = Array.isArray(event?.choices) ? event.choices : [];

  const hasMinLength = password.length >= 10;
  const hasNumber = /[0-9]/.test(password);
  const hasSymbol = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const isWeak = password.toLowerCase().includes('123') || password.toLowerCase().includes('qwerty') || password.toLowerCase().includes('password');
  
  const fulfilledRules = [hasMinLength, hasNumber, hasSymbol, hasUpper, !isWeak && password.length > 0].filter(Boolean).length;

  useEffect(() => {
    let score = 0;
    if (password.length > 0) score += 10;
    if (hasMinLength) score += 20;
    if (hasNumber) score += 20;
    if (hasSymbol) score += 25;
    if (hasUpper) score += 25;
    if (isWeak && score > 20) score -= 50;
    setStrength(Math.max(5, Math.min(100, score)));
  }, [password, hasMinLength, hasNumber, hasSymbol, hasUpper, isWeak]);

  const handleSave = () => {
    const correctChoice = choices.find((c: any) => String(c.text ?? '').toLowerCase().includes('надеж')) ?? choices[0];
    const wrongChoice = choices.find((c: any) => String(c.text ?? '').toLowerCase().includes('слаб')) ?? choices[1];
    const isSuccess = fulfilledRules >= 4;
    const choiceId = isSuccess ? correctChoice?.id : wrongChoice?.id;
    if (choiceId) onApply(choiceId);
  };

  return (
    <div className="flex h-full flex-col bg-[#0b0f15] text-white font-sans overflow-hidden select-none">
      {/* Header */}
      <div className="flex items-center justify-between px-8 py-6 border-b border-white/5 bg-[#111827]">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.1)]">
            <Server size={24} />
          </div>
          <div>
            <h3 className="text-lg font-black text-white tracking-tight">{payload.title || 'Защита NAS Хранилища'}</h3>
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-slate-500 font-bold">Security_Module / v5.2.0</p>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-lg border border-white/5">
           <Database size={14} className="text-slate-500" />
           <span className="text-[10px] font-black tracking-widest text-slate-400">AES_XTS_256</span>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto flex flex-col items-center p-10 custom-scrollbar relative">
         <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
              style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '32px 32px' }} />

         <div className="max-w-lg w-full space-y-10 relative z-10">
            {/* Input Group */}
            <div className="space-y-4">
               <div className="flex justify-between items-end px-1">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Мастер-Пароль</label>
                  <div className="flex items-center gap-1.5 text-[9px] font-black text-blue-500 bg-blue-500/10 px-2 py-0.5 rounded">
                     <Lock size={10} />
                     ENCRYPTED_MODE
                  </div>
               </div>
               
               <div className="relative group">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Введите надежную комбинацию..."
                    className="w-full h-16 bg-[#161b22] border border-white/10 rounded-2xl px-6 font-mono text-lg text-white shadow-inner focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/5 transition-all outline-none placeholder:text-slate-700"
                  />
                  <button onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-5 top-1/2 -translate-y-1/2 p-2 text-slate-500 hover:text-white transition-colors">
                     {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
               </div>
            </div>

            {/* Strength Meter */}
            <div className="space-y-4">
               <div className="flex justify-between items-center px-1">
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Сложность</span>
                  <span className={`text-[11px] font-black uppercase tracking-widest ${strength < 40 ? 'text-rose-500' : strength < 80 ? 'text-amber-500' : 'text-teal-500'}`}>
                     {strength < 40 ? 'КРИТИЧЕСКИ СЛАБЫЙ' : strength < 80 ? 'СРЕДНИЙ УРОВЕНЬ' : 'ВЫСОКАЯ ЗАЩИТА'}
                  </span>
               </div>
               <div className="h-3 w-full bg-white/5 rounded-full overflow-hidden border border-white/5 relative">
                  <motion.div className={`h-full shadow-[0_0_15px_rgba(0,0,0,0.5)] ${strength < 40 ? 'bg-rose-500' : strength < 80 ? 'bg-amber-500' : 'bg-teal-500'}`}
                              initial={{ width: 0 }} animate={{ width: `${strength}%` }} />
               </div>
            </div>

            {/* Rules Grid */}
            <div className="grid grid-cols-2 gap-3">
               {[
                  { label: '10+ Символов', valid: hasMinLength },
                  { label: 'Цифры (0-9)', valid: hasNumber },
                  { label: 'Специальные (!@#)', valid: hasSymbol },
                  { label: 'Заглавные (A-Z)', valid: hasUpper },
               ].map((rule, i) => (
                  <div key={i} className={`flex items-center gap-3 p-4 rounded-2xl border transition-all ${rule.valid ? 'bg-teal-500/10 border-teal-500/20 text-teal-400' : 'bg-white/[0.02] border-white/5 text-slate-600'}`}>
                     <div className={`w-5 h-5 rounded-full flex items-center justify-center ${rule.valid ? 'bg-teal-500 text-black' : 'bg-white/5 text-slate-600'}`}>
                        {rule.valid ? <Check size={12} strokeWidth={4} /> : <X size={12} />}
                     </div>
                     <span className="text-[10px] font-black uppercase tracking-widest">{rule.label}</span>
                  </div>
               ))}
            </div>

            {/* Warning Message */}
            <AnimatePresence>
               {isWeak && password.length > 0 && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                              className="p-5 rounded-3xl bg-rose-500/10 border border-rose-500/20 flex gap-4 items-start shadow-2xl">
                     <ShieldAlert size={20} className="text-rose-500 shrink-0 mt-0.5 animate-pulse" />
                     <p className="text-[11px] leading-relaxed text-rose-100 font-medium italic">
                        Пароль уязвим для атак по словарю. Используйте случайные комбинации слов и символов.
                     </p>
                  </motion.div>
               )}
            </AnimatePresence>
         </div>
      </div>

      {/* Footer */}
      <div className="p-8 bg-black/20 border-t border-white/5 flex items-center justify-between">
         <div className="flex items-center gap-4 text-slate-500">
            <div className={`p-2 rounded-xl border ${strength >= 80 ? 'border-teal-500/30 text-teal-500 bg-teal-500/10' : 'border-white/5 bg-white/5'}`}>
               {strength >= 80 ? <Unlock size={20} /> : <Lock size={20} />}
            </div>
            <p className="text-[11px] font-medium leading-tight max-w-[200px]">
               {strength >= 80 ? 'Ключ безопасности готов к применению.' : 'Слабый пароль может быть взломан за считанные секунды.'}
            </p>
         </div>
         <button onClick={handleSave}
                 className="px-10 py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl text-[12px] font-black uppercase tracking-[0.2em] shadow-[0_15px_30px_rgba(59,130,246,0.3)] transition-all active:scale-[0.98] flex items-center gap-2">
            Сохранить <ChevronRight size={16} />
         </button>
      </div>
    </div>
  );
}
