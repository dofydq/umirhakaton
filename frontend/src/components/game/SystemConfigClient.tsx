'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { ShieldCheck, SmartphoneNfc } from 'lucide-react';

interface SystemConfigClientProps {
  event: any;
  onApply: (choiceId: string) => void;
}

const IOSSwitch = ({ isOn, onToggle }: { isOn: boolean; onToggle: () => void }) => {
  return (
    <div
      onClick={onToggle}
      className={`w-[48px] h-[28px] flex items-center rounded-full p-[3px] cursor-pointer transition-colors duration-300 shrink-0 ${
        isOn ? 'bg-[#34C759]' : 'bg-[#39393D]'
      }`}
    >
      <motion.div
        className="w-[22px] h-[22px] bg-white rounded-full shadow-md"
        animate={{ x: isOn ? 20 : 0 }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      />
    </div>
  );
};

// Friendly labels and default states for the smart vacuum scenario
const OPTION_META: Record<string, { label: string; desc: string; defaultOn: boolean; correctOn: boolean }> = {
  'WiFi': {
    label: 'Подключение к домашнему Wi-Fi',
    desc: 'Требуется для работы пылесоса',
    defaultOn: false,
    correctOn: true,
  },
  'Microphone': {
    label: 'Доступ к микрофону',
    desc: 'Нужен для голосовых команд',
    defaultOn: false,
    correctOn: false,
  },
  'Contacts': {
    label: 'Доступ к списку контактов',
    desc: 'Для "персонализации" уведомлений',
    defaultOn: false,
    correctOn: false,
  },
  'AutoUpdate': {
    label: 'Автообновление прошивки',
    desc: 'Установка патчей безопасности',
    defaultOn: false,
    correctOn: true,
  },
  'Camera': {
    label: 'Доступ к камере/вспышке',
    desc: 'Требуется фонарику для работы вспышки',
    defaultOn: false,
    correctOn: true,
  },
  'GPS': {
    label: 'Геолокация (GPS)',
    desc: 'Якобы для автонастройки часового пояса',
    defaultOn: false,
    correctOn: false,
  },
  'SMS': {
    label: 'Доступ к СМС-сообщениям',
    desc: 'Для получения "персональных скидок"',
    defaultOn: false,
    correctOn: false,
  },
};

export default function SystemConfigClient({ event, onApply }: SystemConfigClientProps) {
  const { isLoading } = useGameStore();
  const options: string[] = event.payload.config_options || [];

  const [toggles, setToggles] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    options.forEach((opt: string) => {
      init[opt] = OPTION_META[opt]?.defaultOn ?? false;
    });
    return init;
  });

  const handleToggle = (opt: string) => {
    setToggles(prev => ({ ...prev, [opt]: !prev[opt] }));
  };

  const handleApply = () => {
    // Correct: WiFi ON, AutoUpdate ON, Microphone OFF, Contacts OFF
    const isSafe = options.every((opt: string) => {
      const meta = OPTION_META[opt];
      if (!meta) return true;
      return toggles[opt] === meta.correctOn;
    });

    const correctChoice = event.choices.find((c: any) => c.hp_delta >= 0);
    const wrongChoice = event.choices.find((c: any) => c.hp_delta < 0);
    onApply(isSafe ? correctChoice?.id : wrongChoice?.id);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-3 py-2 flex items-center gap-2 border-b border-white/5">
         <div className="w-8 h-8 rounded-lg bg-teal-500/20 flex items-center justify-center text-teal-400 shrink-0">
           <SmartphoneNfc size={16} />
         </div>
         <div>
           <h2 className="text-white font-semibold text-xs leading-none">Настройка SmartClean</h2>
           <p className="text-slate-400 text-[8px] uppercase tracking-wider font-mono mt-1">Настройка нового устройства</p>
         </div>
      </div>

      {/* Description */}
      <div className="px-3 py-1.5 bg-amber-500/10 border-b border-amber-500/20">
        <p className="text-[10px] text-amber-300 leading-tight">
          Приложение запрашивает права. Выберите безопасную конфигурацию.
        </p>
      </div>

      {/* Scrollable toggles */}
      <div className="flex-1 overflow-y-auto max-h-[40vh] scrollbar-thin scrollbar-thumb-slate-600 scrollbar-track-transparent p-2 space-y-1">
        <div className="bg-[#1c1c1e]/60 border border-white/5 rounded-xl overflow-hidden">
          {options.map((opt: string, index: number) => {
            const meta = OPTION_META[opt];
            return (
              <div
                key={opt}
                className={`flex items-center justify-between px-3 py-2.5 gap-3 ${
                  index !== options.length - 1 ? 'border-b border-white/5' : ''
                }`}
              >
                <div className="flex flex-col flex-1 min-w-0">
                  <span className="text-slate-200 text-xs font-medium leading-tight truncate">
                    {meta?.label ?? opt}
                  </span>
                  <span className="text-[9px] text-slate-500 font-mono mt-0.5 truncate">
                    {meta?.desc ?? (toggles[opt] ? 'ACTIVE' : 'INACTIVE')}
                  </span>
                </div>
                <IOSSwitch isOn={toggles[opt]} onToggle={() => handleToggle(opt)} />
              </div>
            );
          })}
        </div>
      </div>

      {/* Hint */}
      <div className="px-2 py-1.5">
        <div className="flex gap-2 p-2 bg-blue-500/10 border border-blue-500/20 rounded-lg">
          <ShieldCheck size={12} className="text-blue-400 shrink-0 mt-0.5" />
          <p className="text-[9px] text-slate-400 leading-tight">
            Устройства часто запрашивают лишнее. Будьте внимательны.
          </p>
        </div>
      </div>

      {/* Apply button */}
      <div className="p-3 border-t border-white/5 bg-black/20">
        <button
          disabled={isLoading}
          onClick={handleApply}
          className="w-full py-3 bg-blue-600 hover:bg-blue-500 active:scale-[0.98] disabled:opacity-50 rounded-xl text-white font-bold text-xs uppercase tracking-widest shadow-[0_8px_16px_rgba(37,99,235,0.3)] transition-all"
        >
          {isLoading ? 'Применение...' : 'Применить настройки'}
        </button>
      </div>
    </div>
  );
}
