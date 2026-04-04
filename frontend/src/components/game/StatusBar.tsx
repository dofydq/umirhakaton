import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { Shield, Star, MapPin, Clock, LogOut, Lock, TriangleAlert, Wifi, Home, Monitor } from 'lucide-react';

export default function StatusBar() {
  const { hp, reputation, logout, backgroundKey, setActiveApp } = useGameStore();
  const [localTime, setLocalTime] = useState('');

  useEffect(() => {
    const updateClock = () => {
      setLocalTime(
        new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        })
      );
    };

    updateClock();
    const interval = setInterval(updateClock, 60_000);

    return () => clearInterval(interval);
  }, []);

  const locationMeta: Record<string, { label: string; networkLabel: string; networkIcon: React.ReactNode }> = {
    office: {
      label: 'ЦЕНТРАЛЬНЫЙ_ТЕРМИНАЛ',
      networkLabel: 'ЗАЩИЩЕННАЯ_СЕТЬ',
      networkIcon: <Lock className="w-3 h-3 text-emerald-400" />,
    },
    home: {
      label: 'УДАЛЕННАЯ_СТАНЦИЯ',
      networkLabel: 'ДОМАШНИЙ_WIFI',
      networkIcon: <Wifi className="w-3 h-3 text-sky-400" />,
    },
    cafe: {
      label: 'ПУБЛИЧНАЯ_ЗОНА_WIFI',
      networkLabel: 'НЕЗАЩИЩЕННЫЙ_WIFI',
      networkIcon: <TriangleAlert className="w-3 h-3 text-amber-400" />,
    },
  };

  const currentLocation = locationMeta[backgroundKey] ?? locationMeta.office;

  return (
    <div className="absolute top-0 left-0 right-0 h-12 bg-black/40 backdrop-blur-md border-b border-white/10 z-50 px-6 flex items-center justify-between">
      
      {/* HP Bar */}
      <div className="flex items-center gap-4 w-1/4">
        <Shield className={`w-4 h-4 ${hp < 30 ? 'text-rose-500 animate-pulse' : 'text-blue-400'}`} />
        <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden border border-white/5 relative">
          <motion.div
            className={`h-full ${hp < 30 ? 'bg-rose-500' : 'bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]'}`}
            initial={{ width: '100%' }}
            animate={{ width: `${hp}%` }}
            transition={{ type: 'spring', stiffness: 50 }}
          />
        </div>
        <span className={`font-mono text-[11px] font-bold min-w-[3ch] ${hp < 30 ? 'text-rose-500' : 'text-slate-300'}`}>
          {hp}
        </span>
      </div>

      {/* Location / Meta */}
      <div className="flex items-center gap-6 font-mono text-[11px] tracking-widest text-slate-400">
        <div className="flex items-center gap-2">
            <MapPin className="w-3 h-3 text-blue-500" />
            <span>{currentLocation.label}</span>
        </div>
        <div className="flex items-center gap-2 border-l border-white/10 pl-6">
            {currentLocation.networkIcon}
            <span className={backgroundKey === 'cafe' ? 'text-amber-400' : 'text-slate-300'}>
              {currentLocation.networkLabel}
            </span>
        </div>
        <div className="flex items-center gap-2 border-l border-white/10 pl-6">
            <Clock className="w-3 h-3 text-emerald-500" />
            <span>{localTime}</span>
        </div>
      </div>

      {/* Stats & Actions */}
      <div className="flex items-center gap-6 w-1/3 justify-end">
        {/* Reputation */}
        <div className="flex items-center gap-3">
          <div className="flex flex-col items-end">
            <span className="text-[8px] text-slate-300 uppercase tracking-tighter">Репутация</span>
            <span className="text-xs font-bold font-mono text-slate-200">
              {reputation.toLocaleString()}
            </span>
          </div>
          <div className="p-1.5 bg-emerald-500/10 rounded border border-emerald-500/20">
            <Star className="w-3 h-3 text-emerald-400" />
          </div>
        </div>

        <div className="h-4 w-px bg-white/10 mx-1" />
        
        {/* DESKTOP BUTTON */}
        <button 
          onClick={() => setActiveApp('desktop')}
          className="flex items-center gap-2 px-3 py-1.5 hover:bg-blue-500/10 rounded-lg text-slate-300 hover:text-blue-400 transition-all group border border-transparent hover:border-blue-500/20"
        >
          <Monitor size={14} className="group-hover:scale-110 transition-transform" />
          <span className="text-[11px] font-bold uppercase tracking-widest">Рабочий стол</span>
        </button>

        <div className="h-4 w-px bg-white/10 mx-1" />

        {/* LOGOUT BUTTON */}
        <button 
          onClick={() => {
            if (confirm('Выйти из текущей сессии? Прогресс будет сохранен.')) {
              logout();
            }
          }}
          className="flex items-center gap-2 px-3 py-1.5 hover:bg-rose-500/10 rounded-lg text-slate-300 hover:text-rose-400 transition-all group border border-transparent hover:border-rose-500/20"
        >
          <LogOut size={14} className="group-hover:rotate-12 transition-transform" />
          <span className="text-[11px] font-bold uppercase tracking-widest">Выход</span>
        </button>
      </div>

      <style jsx>{`
        @keyframes shine {
          from { transform: translateX(-100%); }
          to { transform: translateX(500%); }
        }
        .animate-shine {
          animation: shine 2s infinite ease-in-out;
        }
      `}</style>
    </div>
  );
}
