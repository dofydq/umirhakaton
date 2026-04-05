'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, SmartphoneNfc } from 'lucide-react';
import { useGameStore } from '@/store/gameStore';

interface SystemConfigClientProps {
  event: any;
  onApply: (choiceId: string, extra?: { selected_options: string[] }) => void;
}

const SAFE_OPTIONS = ['WiFi', 'AutoUpdate'] as const;
const RISK_OPTIONS = ['Microphone', 'Contacts'] as const;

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
  Camera: {
    label: 'Доступ к камере',
    desc: 'Нужно только устройствам, которые реально используют камеру.',
    defaultOn: false,
  },
  GPS: {
    label: 'Геолокация',
    desc: 'Чаще всего не нужна домашним устройствам внутри квартиры.',
    defaultOn: false,
  },
  SMS: {
    label: 'Доступ к SMS',
    desc: 'Критически лишнее разрешение для IoT-устройства.',
    defaultOn: false,
  },
};

const IOSSwitch = React.memo(({ isOn, onToggle }: { isOn: boolean; onToggle: () => void }) => {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={isOn}
      className={`flex h-[28px] w-[48px] shrink-0 items-center rounded-full p-[3px] transition-colors duration-300 ${
        isOn ? 'bg-[#34C759]' : 'bg-[#39393D]'
      }`}
    >
      <motion.div
        className="h-[22px] w-[22px] rounded-full bg-white shadow-md gpu-accelerated"
        animate={{ x: isOn ? 20 : 0 }}
        transition={{ type: 'spring', stiffness: 600, damping: 35 }}
      />
    </button>
  );
});

const ConfigRow = React.memo(({ 
  option, 
  meta, 
  isOn, 
  isLast, 
  onToggle 
}: { 
  option: string; 
  meta: any; 
  isOn: boolean; 
  isLast: boolean; 
  onToggle: (opt: string) => void 
}) => {
  return (
    <div
      className={`flex items-center justify-between gap-3 px-3 py-2.5 ${
        !isLast ? 'border-b border-white/5' : ''
      }`}
    >
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-xs font-medium leading-tight text-slate-200">
          {meta?.label ?? option}
        </span>
        <span className="mt-0.5 truncate font-mono text-[9px] text-slate-500">
          {meta?.desc ?? (isOn ? 'ACTIVE' : 'INACTIVE')}
        </span>
      </div>
      <IOSSwitch isOn={isOn} onToggle={() => onToggle(option)} />
    </div>
  );
});

function buildInitialState(options: string[]) {
  const initial: Record<string, boolean> = {};
  options.forEach((option) => {
    initial[option] = OPTION_META[option]?.defaultOn ?? false;
  });
  return initial;
}

function resolveChoiceId(event: any, isSafe: boolean) {
  const choices = Array.isArray(event?.choices) ? event.choices : [];

  const safeChoice =
    choices.find((choice: any) => choice?.hp_delta >= 0) ??
    choices.find((choice: any) => String(choice?.text ?? '').toLowerCase().includes('безопас')) ??
    choices[0];

  const wrongChoice =
    choices.find((choice: any) => choice?.hp_delta < 0) ??
    choices.find((choice: any) => {
      const text = String(choice?.text ?? '').toLowerCase();
      return text.includes('уязв') || text.includes('опас');
    }) ??
    choices[1] ??
    choices[0];

  return isSafe ? safeChoice?.id : wrongChoice?.id;
}

export default function SystemConfigClient({ event, onApply }: SystemConfigClientProps) {
  const { isLoading } = useGameStore();
  const options = Array.isArray(event?.payload?.config_options) ? event.payload.config_options : [];

  const [toggles, setToggles] = useState<Record<string, boolean>>(() => buildInitialState(options));

  useEffect(() => {
    setToggles(buildInitialState(options));
  }, [event?.id, options]);

  const enabledSafeOption = useMemo(
    () => SAFE_OPTIONS.some((option) => options.includes(option) && toggles[option] === true),
    [options, toggles]
  );

  const enabledRiskOption = useMemo(
    () => RISK_OPTIONS.some((option) => options.includes(option) && toggles[option] === true),
    [options, toggles]
  );

  const isSafeConfiguration = enabledSafeOption && !enabledRiskOption;

  const handleToggle = (option: string) => {
    setToggles((prev) => ({ ...prev, [option]: !prev[option] }));
  };

  const handleApply = () => {
    const choiceId = resolveChoiceId(event, isSafeConfiguration);
    if (!choiceId) return;
    const selectedOptions = options.filter((option) => toggles[option] === true);
    onApply(choiceId, { selected_options: selectedOptions });
  };

  const hasActionChoice = Boolean(resolveChoiceId(event, true) || resolveChoiceId(event, false));

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 border-b border-white/5 px-3 py-2">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-500/20 text-teal-400">
          <SmartphoneNfc size={16} />
        </div>
        <div>
          <h2 className="text-xs font-semibold leading-none text-white">Настройка SmartClean</h2>
          <p className="mt-1 font-mono text-[8px] uppercase tracking-wider text-slate-400">
            Настройка нового устройства
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-slate-600">
        <div className="overflow-hidden rounded-xl border border-white/5 bg-[#1c1c1e]/60 gpu-accelerated">
          {options.map((option: string, index: number) => {
            const meta = OPTION_META[option];
            return (
              <ConfigRow
                key={option}
                option={option}
                meta={meta}
                isOn={toggles[option]}
                isLast={index === options.length - 1}
                onToggle={handleToggle}
              />
            );
          })}
        </div>

      </div>

      <div className="px-2 py-1.5">
        <div className="flex gap-2 rounded-lg border border-blue-500/20 bg-blue-500/10 p-2">
          <ShieldCheck size={12} className="mt-0.5 shrink-0 text-blue-400" />
          <p className="text-[9px] leading-tight text-slate-400">
            Бытовым устройствам нужны только минимально необходимые права. Все лишнее увеличивает
            риск утечки и слежки.
          </p>
        </div>
      </div>

      <div className="border-t border-white/5 bg-black/20 p-3">
        <button
          disabled={isLoading || !hasActionChoice}
          onClick={handleApply}
          className="w-full rounded-xl bg-blue-600 py-3 text-xs font-bold uppercase tracking-widest text-white shadow-[0_8px_16px_rgba(37,99,235,0.3)] transition-all hover:bg-blue-500 disabled:opacity-50 active:scale-[0.98]"
        >
          {isLoading ? 'Применение...' : 'Применить настройки'}
        </button>
      </div>
    </div>
  );
}
