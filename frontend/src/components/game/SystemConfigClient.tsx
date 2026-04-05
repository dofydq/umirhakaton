'use client';
import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, SmartphoneNfc, X } from 'lucide-react';
import { useGameStore } from '@/store/gameStore';

interface SystemConfigClientProps {
  event: any;
  onApply: (choiceId: string, extra?: { selected_options: string[] }) => void;
}

const OPTION_META: Record<string, { label: string; desc: string; defaultOn: boolean }> = {
  WiFi: {
    label: 'Подключение к домашнему Wi‑Fi',
    desc: 'Нужно устройству для работы в домашней сети.',
    defaultOn: false,
  },
  Microphone: {
    label: 'Доступ к микрофону',
    desc: 'Лишнее разрешение для робота-пылесоса и риск прослушки.',
    defaultOn: false,
  },
  Contacts: {
    label: 'Доступ к списку контактов',
    desc: 'Избыточный доступ, не нужный для бытового устройства.',
    defaultOn: false,
  },
  AutoUpdate: {
    label: 'Автообновление прошивки',
    desc: 'Позволяет автоматически получать патчи безопасности.',
    defaultOn: false,
  },
};

const IOSSwitch = ({ isOn, onToggle }: { isOn: boolean; onToggle: () => void }) => {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`flex h-[24px] w-[44px] shrink-0 items-center rounded-full p-[2px] transition-colors duration-300 ${
        isOn ? 'bg-[#34C759]' : 'bg-[#39393D]'
      }`}
    >
      <motion.div
        className="h-[20px] w-[20px] rounded-full bg-white shadow-md"
        animate={{ x: isOn ? 20 : 0 }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      />
    </button>
  );
};

export default function SystemConfigClient({ event, onApply }: SystemConfigClientProps) {
  const { isLoading } = useGameStore();
  const options = Array.isArray(event?.payload?.config_options) ? event.payload.config_options : [];
  const [toggles, setToggles] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const initial: Record<string, boolean> = {};
    options.forEach(opt => initial[opt] = false);
    setToggles(initial);
  }, [event?.id, options]);

  const handleApply = () => {
    // Logic to determine safe vs unsafe choice (same as before)
    const isSafe = toggles['WiFi'] && toggles['AutoUpdate'] && !toggles['Microphone'] && !toggles['Contacts'];
    const choices = event.choices ?? [];
    const choice = isSafe 
      ? choices.find((c: any) => c.hp_delta >= 0) 
      : choices.find((c: any) => c.hp_delta < 0);
    
    if (choice) {
      onApply(choice.id, { selected_options: Object.keys(toggles).filter(k => toggles[k]) });
    }
  };

  return (
    <div className="flex h-full flex-col bg-[#0b0f15] text-white font-sans select-none overflow-hidden">
      {/* App Header */}
      <div className="flex items-center gap-4 px-6 py-6 border-b border-white/5">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-400 shadow-[0_0_20px_rgba(59,130,246,0.1)]">
          <SmartphoneNfc size={24} />
        </div>
        <div className="flex-1">
          <h2 className="text-lg font-black leading-tight tracking-tight">Настройка SmartClean</h2>
          <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.2em] text-slate-500 font-bold">
            НАСТРОЙКА НОВОГО УСТРОЙСТВА
          </p>
        </div>
      </div>

      {/* Options List */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 custom-scrollbar">
         <div className="rounded-[2rem] border border-white/5 bg-[#1c1c1e]/40 overflow-hidden divide-y divide-white/5">
            {options.map((option) => {
               const meta = OPTION_META[option];
               if (!meta) return null;
               return (
                  <div key={option} className="flex items-center justify-between gap-4 p-5 transition-colors hover:bg-white/[0.02]">
                     <div className="flex-1 min-w-0">
                        <div className="text-[13px] font-bold text-slate-100">{meta.label}</div>
                        <div className="text-[10px] text-slate-500 mt-1 leading-normal font-medium">{meta.desc}</div>
                     </div>
                     <IOSSwitch isOn={toggles[option]} onToggle={() => setToggles(p => ({ ...p, [option]: !p[option] }))} />
                  </div>
               );
            })}
         </div>

         {/* Info Box */}
         <div className="flex gap-4 rounded-3xl border border-blue-500/20 bg-blue-500/5 p-5 backdrop-blur-sm">
            <ShieldCheck size={18} className="shrink-0 text-blue-500" />
            <p className="text-[11px] leading-relaxed text-slate-400 font-medium">
               Бытовым устройствам нужны только минимально необходимые права. Все лишнее увеличивает риск утечки и слежки.
            </p>
         </div>
      </div>

      {/* Footer */}
      <div className="p-6 border-t border-white/5 bg-black/20">
        <button
          disabled={isLoading}
          onClick={handleApply}
          className="w-full py-4 rounded-2xl bg-blue-500 hover:bg-blue-400 text-white font-black text-xs uppercase tracking-[0.2em] shadow-[0_15px_30px_rgba(59,130,246,0.3)] transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {isLoading ? 'ОБРАБОТКА...' : 'ПРИМЕНИТЬ НАСТРОЙКИ'}
        </button>
      </div>
    </div>
  );
}
