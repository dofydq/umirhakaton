'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Mail,
  MessageSquare,
  ShieldAlert,
  Map,
  StickyNote,
  Calculator,
  Globe,
  Terminal,
  Clock,
  UserRound,
  Trash2,
} from 'lucide-react';
import { useGameStore } from '@/store/gameStore';
import { playSfx } from '@/lib/sounds';

const MAIN_APPS = [
  { id: 'mail', name: 'Почта', icon: Mail, color: 'text-blue-400', bg: 'bg-blue-400/10' },
  { id: 'messenger', name: 'Мессенджер', icon: MessageSquare, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
  { id: 'system', name: 'Защита системы', icon: ShieldAlert, color: 'text-amber-400', bg: 'bg-amber-400/10' },
  { id: 'browser', name: 'Браузер', icon: Globe, color: 'text-cyan-400', bg: 'bg-cyan-400/10' },
  { id: 'notepad', name: 'Блокнот', icon: StickyNote, color: 'text-indigo-400', bg: 'bg-indigo-400/10' },
  { id: 'calculator', name: 'Калькулятор', icon: Calculator, color: 'text-rose-400', bg: 'bg-rose-400/10' },
  { id: 'levels', name: 'Варианты сценариев', icon: Map, color: 'text-purple-400', bg: 'bg-purple-400/10' },
  { id: 'recycle', name: 'Корзина', icon: Trash2, color: 'text-slate-300', bg: 'bg-slate-300/10' },
];

export default function Desktop() {
  const router = useRouter();
  const { setActiveApp, nextEvent } = useGameStore();
  const [time, setTime] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      setTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleLaunch = (appId: string) => {
    playSfx('notification');
    setActiveApp(appId as any);
  };

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-transparent p-12">
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.02]">
        <ShieldAlert size={600} />
      </div>

      <div className="relative z-10 w-full max-w-4xl">
        <div className="grid grid-cols-4 gap-x-12 gap-y-16">
          {MAIN_APPS.map((app, idx) => {
            const hasNotification =
              nextEvent &&
              ((app.id === 'mail' && nextEvent.event_type === 'email') ||
                (app.id === 'messenger' && nextEvent.event_type === 'messenger') ||
                (app.id === 'system' && nextEvent.event_type === 'system_alert'));

            return (
              <motion.button
                key={app.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.05, type: 'spring', damping: 20 }}
                onClick={() => handleLaunch(app.id)}
                className="group relative flex flex-col items-center gap-4"
              >
                <div
                  className={`flex h-20 w-20 items-center justify-center rounded-[2rem] ${app.bg} border border-white/5 backdrop-blur-md shadow-lg transition-all duration-300 group-hover:scale-110 group-hover:border-white/20 group-hover:bg-white/10 group-hover:shadow-blue-500/10 group-active:scale-95`}
                >
                  <app.icon
                    className={`h-10 w-10 ${app.color} transition-all group-hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.4)]`}
                  />
                  <div className="absolute inset-0 rounded-[2rem] bg-gradient-to-br from-white/5 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                  {hasNotification ? (
                    <span className="absolute right-1 top-1 h-3 w-3 rounded-full border border-white/10 bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.8)]" />
                  ) : null}
                </div>

                <span className="w-32 text-center text-[11px] font-bold uppercase tracking-[0.2em] text-slate-200 drop-shadow-sm transition-colors group-hover:text-blue-400">
                  {app.name}
                </span>

                <div className="mt-1 h-1 w-1 rounded-full bg-blue-500/40 opacity-0 transition-opacity group-hover:opacity-100" />
              </motion.button>
            );
          })}
        </div>
      </div>

      <div className="absolute bottom-12 left-1/2 flex -translate-x-1/2 items-center gap-8 rounded-[2.5rem] border border-white/20 bg-black/60 px-8 py-4 shadow-2xl backdrop-blur-2xl">
        <div className="flex items-center gap-5 text-slate-300">
          <button
            onClick={() => router.push('/app/profile')}
            className="flex items-center justify-center rounded-full border border-white/10 bg-white/5 p-2 text-slate-300 transition-colors hover:border-cyan-500/30 hover:bg-cyan-500/10 hover:text-cyan-300"
            aria-label="Профиль"
          >
            <UserRound size={18} />
          </button>
          <Terminal size={18} className="cursor-not-allowed transition-colors hover:text-white" />
        </div>

        <div className="h-6 w-px bg-white/10" />

        <div className="flex items-center gap-6">
          <div className="flex flex-col text-right">
            <span className="text-[10px] font-black uppercase tracking-widest text-white/50">Система</span>
            <span className="animate-pulse font-mono text-[9px] uppercase tracking-tighter text-emerald-400">
              Защищенное соединение активно
            </span>
          </div>

          <div className="flex items-center gap-3 border-l border-white/20 pl-4">
            <Clock size={16} className="text-slate-400" />
            <span className="font-mono text-sm font-bold text-slate-200">{time || '--:--'}</span>
          </div>
        </div>
      </div>

      <div className="absolute bottom-6 left-12 select-none font-mono text-[9px] uppercase tracking-widest text-slate-800 opacity-40">
        Corporate_Shield_OS_v11.4 // Node_{Math.random().toString(16).slice(2, 6).toUpperCase()}
      </div>
    </div>
  );
}
