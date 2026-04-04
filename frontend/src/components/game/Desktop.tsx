'use client';
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Mail, 
  MessageSquare, 
  ShieldAlert, 
  LayoutDashboard, 
  Map, 
  StickyNote, 
  Calculator, 
  Globe,
  Settings,
  Terminal,
  Clock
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
  { id: 'dashboard', name: 'Аналитика', icon: LayoutDashboard, color: 'text-slate-400', bg: 'bg-slate-400/10' },
  { id: 'levels', name: 'Карта миссий', icon: Map, color: 'text-purple-400', bg: 'bg-purple-400/10' },
];

export default function Desktop() {
  const { setActiveApp, nextEvent } = useGameStore();
  const [time, setTime] = useState<string>('');

  useEffect(() => {
    // Set time only on client mount to avoid hydration mismatch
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
    <div className="w-full h-full p-12 flex flex-col items-center justify-center relative overflow-hidden bg-transparent">
      
      {/* Background decoration */}
      <div className="absolute inset-0 flex items-center justify-center opacity-[0.02] pointer-events-none">
        <ShieldAlert size={600} />
      </div>

      {/* Centered App Grid */}
      <div className="w-full max-w-4xl relative z-10">
        <div className="grid grid-cols-4 gap-x-12 gap-y-16">
          {MAIN_APPS.map((app, idx) => {
            const hasNotification = nextEvent && (
              (app.id === 'mail' && nextEvent.event_type === 'email') ||
              (app.id === 'messenger' && nextEvent.event_type === 'messenger') ||
              (app.id === 'system' && nextEvent.event_type === 'system_alert')
            );

            return (
              <motion.button
                key={app.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.05, type: 'spring', damping: 20 }}
                onClick={() => handleLaunch(app.id)}
                className="group flex flex-col items-center gap-4 relative"
              >
                {/* App Icon Container */}
                <div className={`w-20 h-20 rounded-[2rem] ${app.bg} border border-white/5 backdrop-blur-md flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:bg-white/10 group-hover:border-white/20 group-active:scale-95 shadow-lg group-hover:shadow-blue-500/10`}>
                  <app.icon className={`w-10 h-10 ${app.color} transition-all group-hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.4)]`} />
                  
                  {/* Subtle Glow Overlay */}
                  <div className="absolute inset-0 rounded-[2rem] bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>

                {/* App Label */}
                <span className="text-[11px] font-bold text-slate-200 group-hover:text-blue-400 uppercase tracking-[0.2em] transition-colors text-center w-32 drop-shadow-sm">
                  {app.name}
                </span>

                {/* Selection Dot */}
                <div className="w-1 h-1 rounded-full bg-blue-500/40 opacity-0 group-hover:opacity-100 transition-opacity mt-1" />
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Modern Dock / Taskbar */}
      <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex items-center gap-8 bg-black/60 backdrop-blur-2xl border border-white/20 px-8 py-4 rounded-[2.5rem] shadow-2xl">
        <div className="flex items-center gap-5 text-slate-300">
           <Settings size={18} className="hover:text-white cursor-not-allowed transition-colors" />
           <Terminal size={18} className="hover:text-white cursor-not-allowed transition-colors" />
        </div>
        
        <div className="w-px h-6 bg-white/10" />
        
        <div className="flex items-center gap-6">
          <div className="flex flex-col text-right">
            <span className="text-[10px] font-black text-white/50 tracking-widest uppercase">Система</span>
            <span className="text-[9px] font-mono text-emerald-400 animate-pulse uppercase tracking-tighter">Защищенное соединение активно</span>
          </div>
          
          <div className="flex items-center gap-3 pl-4 border-l border-white/20">
             <Clock size={16} className="text-slate-400" />
             <span className="text-sm font-mono font-bold text-slate-200">
               {time || '--:--'}
             </span>
          </div>
        </div>
      </div>

      {/* Corner Metadata */}
      <div className="absolute bottom-6 left-12 text-[9px] font-mono text-slate-800 uppercase tracking-widest opacity-40 select-none">
        Corporate_Shield_OS_v11.4 // Node_{Math.random().toString(16).slice(2, 6).toUpperCase()}
      </div>
    </div>
  );
}
