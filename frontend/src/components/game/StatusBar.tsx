import React, { useMemo, memo } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { Shield, Star, MapPin, LogOut, Lock, TriangleAlert, Wifi, Monitor } from 'lucide-react';

const HPBar = memo(function HPBar({ hp }: { hp: number }) {
  return (
    <div className="flex w-1/4 items-center gap-4">
      <Shield className={`h-4 w-4 ${hp < 30 ? 'animate-pulse text-rose-500' : 'text-blue-400'}`} />
      <div className="relative h-2 flex-1 overflow-hidden rounded-full border border-white/5 bg-white/5">
        <motion.div
          className={`h-full ${hp < 30 ? 'bg-rose-500' : 'bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]'}`}
          initial={{ width: '100%' }}
          animate={{ width: `${hp}%` }}
          transition={{ type: 'spring', stiffness: 50, damping: 15 }}
        />
      </div>
      <span className={`min-w-[3ch] font-mono text-[11px] font-bold ${hp < 30 ? 'text-rose-500' : 'text-slate-300'}`}>
        {hp}
      </span>
    </div>
  );
});

const ReputationDisplay = memo(function ReputationDisplay({ reputation }: { reputation: number }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex flex-col items-end">
        <span className="text-[8px] uppercase tracking-tighter text-slate-300">Репутация</span>
        <span className="font-mono text-xs font-bold text-slate-200">
          {reputation.toLocaleString()}
        </span>
      </div>
      <div className="rounded border border-emerald-500/20 bg-emerald-500/10 p-1.5">
        <Star className="h-3 w-3 text-emerald-400" />
      </div>
    </div>
  );
});

export default function StatusBar() {
  const hp = useGameStore((s) => s.hp);
  const reputation = useGameStore((s) => s.reputation);
  const logout = useGameStore((s) => s.logout);
  const backgroundKey = useGameStore((s) => s.backgroundKey);
  const setActiveApp = useGameStore((s) => s.setActiveApp);

  const locationMeta = useMemo(() => ({
    office: {
      label: 'ЦЕНТРАЛЬНЫЙ_ТЕРМИНАЛ',
      networkLabel: 'ЗАЩИЩЕННАЯ_СЕТЬ',
      networkIcon: <Lock className="h-3 w-3 text-emerald-400" />,
    },
    home: {
      label: 'УДАЛЕННАЯ_СТАНЦИЯ',
      networkLabel: 'ДОМАШНИЙ_WIFI',
      networkIcon: <Wifi className="h-3 w-3 text-sky-400" />,
    },
    cafe: {
      label: 'ПУБЛИЧНАЯ_ЗОНА_WIFI',
      networkLabel: 'НЕЗАЩИЩЕННЫЙ_WIFI',
      networkIcon: <TriangleAlert className="h-3 w-3 text-amber-400" />,
    },
  }), []);

  const currentLocation = locationMeta[backgroundKey as keyof typeof locationMeta] ?? locationMeta.office;

  return (
    <div className="absolute left-0 right-0 top-0 z-50 flex h-12 items-center justify-between border-b border-white/10 bg-black/40 px-6 backdrop-blur-md">
      <HPBar hp={hp} />

      <div className="flex items-center gap-6 font-mono text-[11px] tracking-widest text-slate-400">
        <div className="flex items-center gap-2">
          <MapPin className="h-3 w-3 text-blue-500" />
          <span>{currentLocation.label}</span>
        </div>
        <div className="flex items-center gap-2 border-l border-white/10 pl-6">
          {currentLocation.networkIcon}
          <span className={backgroundKey === 'cafe' ? 'text-amber-400' : 'text-slate-300'}>
            {currentLocation.networkLabel}
          </span>
        </div>
      </div>

      <div className="flex w-1/3 items-center justify-end gap-6">
        <ReputationDisplay reputation={reputation} />

        <div className="mx-1 h-4 w-px bg-white/10" />

        <button
          onClick={() => setActiveApp('desktop')}
          className="group flex items-center gap-2 rounded-lg border border-transparent px-3 py-1.5 text-slate-300 transition-all hover:border-blue-500/20 hover:bg-blue-500/10 hover:text-blue-400"
        >
          <Monitor size={14} className="transition-transform group-hover:scale-110" />
          <span className="text-[11px] font-bold uppercase tracking-widest">Рабочий стол</span>
        </button>

        <div className="mx-1 h-4 w-px bg-white/10" />

        <button
          onClick={() => {
            if (confirm('Выйти из текущей сессии? Прогресс будет сохранен.')) {
              logout();
            }
          }}
          className="group flex items-center gap-2 rounded-lg border border-transparent px-3 py-1.5 text-slate-300 transition-all hover:border-rose-500/20 hover:bg-rose-500/10 hover:text-rose-400"
        >
          <LogOut size={14} className="transition-transform group-hover:rotate-12" />
          <span className="text-[11px] font-bold uppercase tracking-widest">Выход</span>
        </button>
      </div>
    </div>
  );
}
