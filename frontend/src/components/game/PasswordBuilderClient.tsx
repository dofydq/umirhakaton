'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Server,
  Eye,
  EyeOff,
  Check,
  X,
  Database,
  Zap,
  ChevronRight,
  ShieldAlert,
} from 'lucide-react';

interface Props {
  event: any;
  onApply: (choiceId: string) => void;
}

export default function PasswordBuilderClient({ event, onApply }: Props) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [strength, setStrength] = useState(0);
  const [isAttempted, setIsAttempted] = useState(false);

  const payload = event?.payload ?? {};
  const choices = Array.isArray(event?.choices) ? event.choices : [];

  const hasMinLength = password.length >= 8;
  const hasNumber = /[0-9]/.test(password);
  const hasSymbol = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  const isWeak =
    password.toLowerCase().includes('123') ||
    password.toLowerCase().includes('qwerty') ||
    password.toLowerCase().includes('password');
  const hasNonDictionaryPattern = !isWeak && password.length > 0;
  const fulfilledRules = [
    hasMinLength,
    hasNumber,
    hasSymbol,
    hasNonDictionaryPattern,
  ].filter(Boolean).length;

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

    const correctChoice =
      choices.find((choice: any) =>
        String(choice?.text ?? '').toLowerCase().includes('надеж')
      ) ?? choices[0];

    const wrongChoice =
      choices.find((choice: any) =>
        String(choice?.text ?? '').toLowerCase().includes('слаб')
      ) ?? choices[1];

    const isSuccess = fulfilledRules === 4;
    const choiceId = isSuccess ? correctChoice?.id : wrongChoice?.id;
    if (!choiceId) {
      return;
    }

    onApply(choiceId);
  };

  const getStrengthColor = () => {
    if (strength < 40) return 'bg-rose-500';
    if (strength < 80) return 'bg-amber-500';
    return 'bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.4)]';
  };

  const strengthWidth = `${strength}%`;

  const rules = [
    { label: '8+ символов', valid: hasMinLength },
    { label: 'Цифры (0-9)', valid: hasNumber },
    { label: 'Спецсимволы', valid: hasSymbol },
    { label: 'Не словарный', valid: hasNonDictionaryPattern },
  ];

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-white/5 bg-[#0a0c10] font-sans text-slate-200 shadow-2xl">
      <div className="flex items-center justify-between border-b border-white/5 bg-[#11131a] p-3">
        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-blue-500/20 bg-blue-600/10 p-2 text-blue-500 shadow-xl">
            <Server size={18} />
          </div>
          <div>
            <h3 className="text-sm font-bold uppercase italic leading-none tracking-tight">
              {payload.title ?? 'Защита сетевого диска (NAS)'}
            </h3>
            <p className="mt-1 font-mono text-[8px] uppercase tracking-widest text-slate-500">
              Security_Protocol / v5.1.0
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-white/5 bg-white/5 px-2 py-1">
          <Database size={12} className="text-slate-500" />
          <span className="text-[8px] font-black tracking-widest text-slate-400">
            AES_256
          </span>
        </div>
      </div>

      <div className="custom-scrollbar flex flex-1 flex-col items-center overflow-y-auto p-4">
        <div className="w-full max-w-md space-y-4 pt-2">
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <label className="text-[11px] font-black uppercase tracking-widest text-slate-400">
                Новый пароль админа
              </label>
              <span className="font-mono text-[10px] uppercase tracking-widest text-blue-500/80">
                Master_Key_Input
              </span>
            </div>

            <div className="group relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Придумайте сложный пароль..."
                className="h-11 w-full rounded-xl border border-white/10 bg-[#161821] px-4 font-mono text-sm text-white shadow-inner outline-none transition-all placeholder:text-slate-700 focus:border-blue-600/50 focus:bg-blue-600/5"
              />
              <button
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-4 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 transition-all hover:bg-white/5"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between px-1">
              <span className="text-[11px] font-black uppercase tracking-widest text-slate-500">
                Надежность
              </span>
              <span
                className={`text-[10px] font-black uppercase tracking-widest ${
                  strength < 40
                    ? 'text-rose-500'
                    : strength < 80
                      ? 'text-amber-500'
                      : 'text-emerald-500'
                }`}
              >
                {strength < 40
                  ? 'Уязвимо'
                  : strength < 80
                    ? 'Средне'
                    : 'Защищено'}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full border border-white/5 bg-white/5">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: strengthWidth }}
                className={`h-full transition-all duration-500 ${getStrengthColor()}`}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {rules.map((rule, index) => (
              <div
                key={index}
                className={`flex items-center gap-2 rounded-xl border p-3 transition-all ${
                  rule.valid
                    ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400'
                    : 'border-white/10 bg-white/5 text-slate-500'
                }`}
              >
                <div
                  className={`rounded-full p-1 ${
                    rule.valid ? 'bg-emerald-500' : 'bg-white/10'
                  }`}
                >
                  {rule.valid ? <Check size={8} className="text-white" /> : <X size={8} />}
                </div>
                <span className="text-[9px] font-black uppercase tracking-widest">
                  {rule.label}
                </span>
              </div>
            ))}
          </div>

          <AnimatePresence>
            {isWeak && password.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-4 rounded-2xl border border-rose-500/20 bg-rose-500/10 p-4"
              >
                <ShieldAlert size={20} className="shrink-0 animate-pulse text-rose-500" />
                <p className="text-[10px] font-bold uppercase italic leading-relaxed tracking-widest text-rose-500">
                  Пароль слишком прост. Избегайте комбинаций вроде `123456`,
                  `qwerty` и очевидных слов.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="mt-auto flex items-center justify-between border-t border-white/5 bg-[#11131a] p-4">
        <div className="flex gap-4">
          <Zap
            size={16}
            className={fulfilledRules === 4 ? 'text-blue-500' : 'text-slate-700'}
          />
          <div className="max-w-[150px] text-[9px] font-medium italic leading-tight text-slate-500">
            Хороший пароль — это стена между данными и интернетом.
          </div>
        </div>
        <button
          onClick={handleSave}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-[10px] font-black uppercase tracking-widest text-white shadow-lg shadow-blue-900/20 transition-all active:scale-95"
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
