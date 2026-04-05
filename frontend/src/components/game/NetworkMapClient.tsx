'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Router,
  Smartphone,
  Monitor,
  Tv,
  ShieldAlert,
  Wifi,
  WifiOff,
  UserX,
  ChevronRight,
} from 'lucide-react';

interface Device {
  id: string;
  name: string;
  icon: any;
  ip: string;
  isUnknown?: boolean;
}

const DEVICES: Device[] = [
  { id: 'pc', name: 'Work_PC', icon: Monitor, ip: '192.168.1.12' },
  { id: 'phone', name: 'My_iPhone', icon: Smartphone, ip: '192.168.1.15' },
  { id: 'tv', name: 'Smart_TV_4K', icon: Tv, ip: '192.168.1.20' },
  {
    id: 'unknown',
    name: 'Unknown_Android',
    icon: ShieldAlert,
    ip: '192.168.1.45',
    isUnknown: true,
  },
];
const NetworkLine = React.memo(({ 
  angle, 
  isUnknown, 
  isDisconnected 
}: { 
  angle: number; 
  isUnknown?: boolean; 
  isDisconnected: boolean 
}) => {
  if (isDisconnected) return null;

  return (
    <motion.line
      x1="50%"
      y1="50%"
      x2={`${50 + 35 * Math.cos(angle)}%`}
      y2={`${50 + 35 * Math.sin(angle)}%`}
      stroke={isUnknown ? '#ef4444' : '#3b82f6'}
      strokeWidth="1.5"
      strokeDasharray="4 4"
      animate={{ strokeDashoffset: [0, -20] }}
      transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}
      className="gpu-accelerated"
    />
  );
});

const NetworkNode = React.memo(({ 
  device, 
  angle, 
  isDisconnected, 
  onClick 
}: { 
  device: Device; 
  angle: number; 
  isDisconnected: boolean; 
  onClick: () => void 
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0 }}
      animate={{
        opacity: isDisconnected ? 0.3 : 1,
        scale: 1,
        left: `${50 + 35 * Math.cos(angle)}%`,
        top: `${50 + 35 * Math.sin(angle)}%`,
      }}
      onClick={onClick}
      className={`absolute flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 cursor-pointer flex-col items-center justify-center rounded-2xl border transition-all duration-300 gpu-accelerated ${
        isDisconnected
          ? 'grayscale border-white/5 bg-slate-900'
          : device.isUnknown
            ? 'border-rose-500/40 bg-rose-600/10 shadow-lg shadow-rose-900/10 hover:scale-110 hover:bg-rose-600/20'
            : 'border-white/10 bg-white/5 hover:scale-110 hover:border-blue-500/30 hover:bg-white/10'
      }`}
      style={{ willChange: 'transform, opacity' }}
    >
      {isDisconnected ? (
        <WifiOff size={24} className="text-slate-600" />
      ) : (
        <device.icon
          size={24}
          className={device.isUnknown ? 'text-rose-500' : 'text-slate-300'}
        />
      )}
      <span className="mt-2 w-full truncate px-2 text-center text-[8px] font-bold uppercase tracking-tight">
        {device.name}
      </span>
      {!isDisconnected && device.isUnknown && (
        <div className="absolute -right-1.5 -top-1.5 flex h-4 w-4 animate-bounce items-center justify-center rounded-full bg-rose-600">
          <ShieldAlert size={10} className="text-white" />
        </div>
      )}
    </motion.div>
  );
});

interface Props {
  event: any;
  onApply: (choiceId: string, extra?: { disconnected_devices: string[] }) => void;
}

export default function NetworkMapClient({ event, onApply }: Props) {
  const [disconnected, setDisconnected] = useState<string[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);

  const choices = Array.isArray(event?.choices) ? event.choices : [];
  const correctChoice =
    choices.find((choice: any) =>
      String(choice?.text ?? '').toLowerCase().includes('безопас')
    ) ?? choices[0];
  const wrongChoice =
    choices.find((choice: any) =>
      String(choice?.text ?? '').toLowerCase().includes('уязв')
    ) ?? choices[1];

  const unknownDisconnected = disconnected.includes('unknown');

  const handleDisconnect = (id: string) => {
    setDisconnected((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setSelectedDevice(null);
  };

  const handleContinue = () => {
    const choiceId = unknownDisconnected ? correctChoice?.id : wrongChoice?.id;
    if (!choiceId) {
      return;
    }

    onApply(choiceId, { disconnected_devices: disconnected });
  };

  return (
    <div className="flex h-full flex-col overflow-hidden bg-[#0a0b10] font-sans text-slate-200">
      <div className="flex items-center justify-between border-b border-white/5 bg-[#11131a] p-3">
        <div className="flex items-center gap-2">
          <div className="rounded-lg bg-blue-500/10 p-1.5 text-blue-400">
            <Wifi size={16} />
          </div>
          <div>
            <h3 className="text-xs font-bold leading-none tracking-tight">
              Панель управления роутером
            </h3>
            <p className="mt-0.5 font-mono text-[8px] uppercase tracking-widest text-slate-500">
              Network_Map / v2.4.0
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4 rounded-full border border-emerald-500/10 bg-emerald-500/5 px-2 py-1 font-mono text-[9px] text-emerald-500">
          <span className="h-1 w-1 animate-pulse rounded-full bg-emerald-500" />
          СЕТЬ_АКТИВНА
        </div>
      </div>

      <div className="relative flex min-h-[280px] flex-1 items-center justify-center overflow-hidden p-4">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.03] gpu-accelerated"
          style={{
            backgroundImage:
              'radial-gradient(circle, #3b82f6 1px, transparent 1px)',
            backgroundSize: '30px 30px',
            willChange: 'opacity'
          }}
        />

        <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-20">
          {DEVICES.map((device) => {
            const angle =
              (DEVICES.indexOf(device) * (360 / DEVICES.length)) * (Math.PI / 180);
            const isDisconnected = disconnected.includes(device.id);
            if (isDisconnected) return null;

            return (
              <motion.line
                key={device.id}
                x1="50%"
                y1="50%"
                x2={`${50 + 35 * Math.cos(angle)}%`}
                y2={`${50 + 35 * Math.sin(angle)}%`}
                stroke={device.isUnknown ? '#ef4444' : '#3b82f6'}
                strokeWidth="1.5"
                strokeDasharray="4 4"
                animate={{ strokeDashoffset: [0, -20] }}
                transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}
              />
            );
          })}
        </svg>

        <motion.div
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ repeat: Infinity, duration: 4 }}
          className="group relative z-10 flex h-24 w-24 cursor-default items-center justify-center rounded-3xl border border-blue-400 bg-blue-600 shadow-[0_0_50px_rgba(37,99,235,0.4)] gpu-accelerated"
          style={{ willChange: 'transform' }}
        >
          <Router size={40} className="text-white" />
          <div className="absolute -bottom-8 whitespace-nowrap text-[10px] font-black uppercase tracking-widest text-blue-400">
            Gate_Master_X
          </div>
        </motion.div>
 
        {DEVICES.map((device, index) => {
          const angle = (index * (360 / DEVICES.length)) * (Math.PI / 180);
          return (
            <NetworkNode
              key={device.id}
              device={device}
              angle={angle}
              isDisconnected={disconnected.includes(device.id)}
              onClick={() => !disconnected.includes(device.id) && setSelectedDevice(device)}
            />
          );
        })}

        <AnimatePresence>
          {selectedDevice && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="absolute z-50 w-72 rounded-2xl border border-white/10 bg-[#1a1c26] p-6 shadow-2xl backdrop-blur-xl"
            >
              <div className="mb-4 flex items-center gap-3">
                <div
                  className={`rounded-xl p-2 ${
                    selectedDevice.isUnknown
                      ? 'bg-rose-600/20 text-rose-500'
                      : 'bg-blue-600/20 text-blue-400'
                  }`}
                >
                  <selectedDevice.icon size={20} />
                </div>
                <div className="min-w-0">
                  <h4 className="truncate text-sm font-bold">
                    {selectedDevice.name}
                  </h4>
                  <p className="font-mono text-[10px] italic text-slate-500">
                    {selectedDevice.ip}
                  </p>
                </div>
              </div>

              <div className="mb-6 space-y-3">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-slate-500">Тип сигнала</span>
                  <span className="font-bold text-slate-300">Wi‑Fi 6 (5GHz)</span>
                </div>
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-slate-500">Трафик (Download)</span>
                  <span
                    className={`font-bold ${
                      selectedDevice.isUnknown ? 'text-rose-500' : 'text-emerald-500'
                    }`}
                  >
                    {selectedDevice.isUnknown ? '24.5 GB' : '1.2 GB'}
                  </span>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => handleDisconnect(selectedDevice.id)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-rose-600 py-2 text-[10px] font-black uppercase tracking-widest text-white transition-colors hover:bg-rose-500"
                >
                  <UserX size={14} /> Отключить
                </button>
                <button
                  onClick={() => setSelectedDevice(null)}
                  className="flex-1 rounded-xl bg-white/5 py-2 text-[10px] font-black uppercase tracking-widest text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
                >
                  Отмена
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-auto flex items-center justify-between border-t border-white/5 bg-[#11131a] p-4">
        <div className="flex flex-col">
          <span className="mb-1 text-[9px] font-bold uppercase leading-none tracking-widest text-slate-500">
            Статус контроля
          </span>
          <div className="flex gap-1.5">
            {disconnected.length > 0 ? (
              <div className="rounded border border-rose-500/20 bg-rose-500/10 px-1.5 py-0.5 text-[8px] font-bold text-rose-500">
                {disconnected.length} УЗЕЛ ОТКЛЮЧЕН
              </div>
            ) : (
              <div className="rounded border border-emerald-500/20 bg-emerald-500/10 px-1.5 py-0.5 text-[8px] font-bold text-emerald-500">
                ВСЕ УЗЛЫ В НОРМЕ
              </div>
            )}
          </div>
        </div>
        <button
          onClick={handleContinue}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-[10px] font-black uppercase tracking-widest text-white shadow-lg shadow-blue-900/30 transition-all hover:bg-blue-500 active:scale-95"
        >
          Завершить аудит <ChevronRight size={12} />
        </button>
      </div>
    </div>
  );
}
