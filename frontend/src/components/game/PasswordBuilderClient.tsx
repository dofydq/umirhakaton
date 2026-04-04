'use client';
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Lock, 
  ShieldCheck, 
  ShieldAlert, 
  ChevronRight, 
  Eye, 
  EyeOff,
  Check,
  X,
  Database,
  Server,
  Zap
} from 'lucide-react';

interface Props {
  event: any;
  onApply: (choiceId: string) => void;
}

export default function PasswordBuilderClient({ event, onApply }: Props) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [strength, setStrength] = useState(0); // 0-100
  const [isAttempted, setIsAttempted] = useState(false);

  const payload = event?.payload ?? {};
  const choices = event?.choices ?? [];

  // Rules
  const hasMinLength = password.length >= 8;
  const hasNumber = /[0-9]/.test(password);
  const hasSymbol = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  const isWeak = password.toLowerCase().includes('123') || password.toLowerCase().includes('qwerty') || password.toLowerCase().includes('password');

  useEffect(() => {
    let score = 0;
    if (password.length > 0) score += 20;
    if (hasMinLength) score += 30;
    if (hasNumber) score += 25;
    if (hasSymbol) score += 25;
    if (isWeak && score > 20) score -= 40;
    setStrength(Math.max(10, score));
  }, [password, hasMinLength, hasNumber, hasSymbol, isWeak]);

  const handleSave = () => {
    setIsAttempted(true);
    const correctChoice = choices.find((c: any) => c.hp_delta >= 0);
    const wrongChoice = choices.find((c: any) => c.hp_delta < 0);
    
    // Win if strength is 100 AND not weak
    const isSuccess = strength === 100 && !isWeak;
    onApply(isSuccess ? correctChoice?.id : wrongChoice?.id);
  };

  const getStrengthColor = () => {
    if (strength < 40) return 'bg-rose-500';
    if (strength < 80) return 'bg-amber-500';
    return 'bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.4)]';
  };

  const strengthWidth = `${strength}%`;

  return (
    <div className="flex flex-col h-full bg-[#0a0c10] text-slate-200 font-sans shadow-2xl rounded-3xl overflow-hidden border border-white/5">
      {/* Header */}
      <div className="bg-[#11131a] p-3 border-b border-white/5 flex items-center justify-between">
         <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600/10 rounded-xl text-blue-500 shadow-xl border border-blue-500/20">
               <Server size={18} />
            </div>
            <div>
               <h3 className="font-bold text-sm tracking-tight uppercase italic leading-none">{payload.title ?? "Защита сетевого диска (NAS)"}</h3>
               <p className="text-[8px] text-slate-500 font-mono tracking-widest mt-1 uppercase">Security_Protocol / v5.1.0</p>
            </div>
         </div>
         <div className="flex items-center gap-2 bg-white/5 px-2 py-1 rounded-lg border border-white/5">
            <Database size={12} className="text-slate-500" />
            <span className="text-[8px] font-black tracking-widest text-slate-400">AES_256</span>
         </div>
      </div>

      <div className="flex-1 p-4 flex flex-col items-center overflow-y-auto custom-scrollbar">
         <div className="max-w-md w-full space-y-4 pt-2">
            <div className="space-y-2">
               <div className="flex justify-between items-center px-1">
                 <label className="text-[11px] font-black uppercase tracking-widest text-slate-400">Новый пароль админа</label>
                 <span className="text-[10px] font-mono text-blue-500/80 uppercase tracking-widest">Master_Key_Input</span>
               </div>
               
               <div className="relative group">
                  <input 
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Придумайте сложный пароль..."
                    className="w-full h-11 bg-[#161821] border border-white/10 rounded-xl px-4 font-mono text-sm text-white placeholder:text-slate-700 outline-none focus:border-blue-600/50 focus:bg-blue-600/5 transition-all shadow-inner"
                  />
                  <button 
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-1.5 hover:bg-white/5 rounded-lg text-slate-500 transition-all"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
               </div>
            </div>

            {/* Strength Meter */}
            <div className="space-y-4">
               <div className="flex justify-between items-center px-1">
                 <span className="text-[11px] font-black uppercase tracking-widest text-slate-500">Надежность</span>
                 <span className={`text-[10px] font-black uppercase tracking-widest ${strength < 40 ? 'text-rose-500' : strength < 80 ? 'text-amber-500' : 'text-emerald-500'}`}>
                   {strength < 40 ? 'УЯЗВИМО' : strength < 80 ? 'СРЕДНЕ' : 'ЗАЩИЩЕНО'}
                 </span>
               </div>
               <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
                 <motion.div 
                   initial={{ width: 0 }}
                   animate={{ width: strengthWidth }}
                   className={`h-full transition-all duration-500 ${getStrengthColor()}`}
                 />
               </div>
            </div>

            {/* Rules Checkboxes */}
            <div className="grid grid-cols-2 gap-2">
               {[
                 { label: '8+ СИМВОЛОВ', valid: hasMinLength },
                 { label: 'ЦИФРЫ (0-9)', valid: hasNumber },
                 { label: 'СПЕЦСИМВОЛЫ', valid: hasSymbol },
                 { label: 'НЕ СЛОВАРНЫЙ', valid: !isWeak && password.length > 0 }
               ].map((rule, i) => (
                 <div key={i} className={`flex items-center gap-2 p-3 rounded-xl border transition-all ${rule.valid ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-white/5 border-white/10 text-slate-500'}`}>
                    <div className={`p-1 rounded-full ${rule.valid ? 'bg-emerald-500' : 'bg-white/10'}`}>
                       {rule.valid ? <Check size={8} className="text-white" /> : <X size={8} />}
                    </div>
                    <span className="text-[9px] font-black tracking-widest uppercase">{rule.label}</span>
                 </div>
               ))}
            </div>

            {/* Warning for Weak Passwords */}
            <AnimatePresence>
               {isWeak && password.length > 0 && (
                 <motion.div 
                   initial={{ opacity: 0, y: 10 }}
                   animate={{ opacity: 1, y: 0 }}
                   className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex gap-4 items-center"
                 >
                    <ShieldAlert size={20} className="text-rose-500 animate-pulse shrink-0" />
                    <p className="text-[10px] font-bold text-rose-500 uppercase tracking-widest italic leading-relaxed">
                      Пароль слишком прост! Избегайте "123456", "qwerty" и очевидных слов.
                    </p>
                 </motion.div>
               )}
            </AnimatePresence>
         </div>
      </div>

      {/* Action Footer */}
      <div className="bg-[#11131a] p-4 border-t border-white/5 flex items-center justify-between mt-auto">
         <div className="flex gap-4">
            <Zap size={16} className={strength < 100 ? 'text-slate-700' : 'text-blue-500'} />
            <div className="text-[9px] text-slate-500 max-w-[150px] font-medium leading-tight italic">
              Хороший пароль — это стена между данными и интернетом.
            </div>
         </div>
         <button 
           onClick={handleSave}
           className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 disabled:grayscale disabled:opacity-50 flex items-center gap-2 shadow-lg shadow-blue-900/20"
         >
           Сохранить <ChevronRight size={14} />
         </button>
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
        }
      `}</style>
    </div>
  );
}
