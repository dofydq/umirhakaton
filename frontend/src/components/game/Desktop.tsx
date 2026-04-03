import React, { useState } from 'react';
import { useGameStore } from '@/store/gameStore';
import { Mail, LayoutDashboard, MessageSquare, Shield, Map, Trash2, StickyNote, Calculator, Globe, BookOpen } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Toast from './Toast';

type DesktopApp = {
  id: string;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  bg: string;
  type?: string;
  toast?: string;
};

export default function Desktop() {
  const { setActiveApp, nextEvent, levelSelected } = useGameStore();
  const [toast, setToast] = useState<string | null>(null);

  const primaryApps: DesktopApp[] = [
    { id: 'mail', name: 'Secure Mail', icon: Mail, color: 'text-blue-400', bg: 'bg-blue-500/10', type: 'email' },
    { id: 'messenger', name: 'Messenger', icon: MessageSquare, color: 'text-emerald-400', bg: 'bg-emerald-500/10', type: 'messenger' },
    { id: 'system', name: 'System Sec', icon: Shield, color: 'text-amber-400', bg: 'bg-amber-500/10', type: 'system_alert' },
    { id: 'levels', name: 'Locations', icon: Map, color: 'text-rose-400', bg: 'bg-rose-500/10', type: 'levels' },
    { id: 'dashboard', name: 'Analytics', icon: LayoutDashboard, color: 'text-slate-400', bg: 'bg-slate-500/10', type: 'dashboard' },
    { id: 'knowledge', name: 'WikiSec', icon: BookOpen, color: 'text-cyan-300', bg: 'bg-cyan-500/10' },
  ];

  const utilityApps: DesktopApp[] = [
    { id: 'notes', name: 'Notes', icon: StickyNote, color: 'text-yellow-300', bg: 'bg-yellow-500/10', toast: 'Доступ запрещен политикой безопасности компании.' },
    { id: 'calc', name: 'Calculator', icon: Calculator, color: 'text-cyan-300', bg: 'bg-cyan-500/10', toast: 'Калькулятор временно недоступен в защищенной сессии.' },
    { id: 'portal', name: 'Corp Portal', icon: Globe, color: 'text-fuchsia-300', bg: 'bg-fuchsia-500/10', toast: 'Корпоративный портал проходит плановое обновление.' },
  ];

  const systemApps: DesktopApp[] = [
    { id: 'trash', name: 'Recycle Bin', icon: Trash2, color: 'text-slate-300', bg: 'bg-white/5', toast: 'Приложение на обновлении.' },
  ];

  const showToast = (message: string) => {
    setToast(message);
    setTimeout(() => setToast(null), 2800);
  };

  const handleAppClick = (app: DesktopApp) => {
    if (app.toast) {
      showToast(app.toast);
      return;
    }

    setActiveApp(app.id as any);
  };

  const renderAppIcon = (app: DesktopApp, index: number, compact = false) => {
    const hasNotification = nextEvent && nextEvent.event_type === app.type;

    return (
      <motion.div
        key={app.id}
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: index * 0.05 }}
        onClick={() => handleAppClick(app)}
        className={`flex flex-col items-center gap-3 cursor-pointer group relative ${compact ? 'w-20' : 'w-24'}`}
      >
        <AnimatePresence>
          {hasNotification && ['mail', 'messenger', 'system'].includes(app.id) && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              className="absolute -top-1 -right-1 z-20 w-6 h-6 bg-rose-600 rounded-full flex items-center justify-center border-2 border-[#1a1d27] shadow-[0_0_10px_rgba(225,29,72,0.4)]"
            >
              <span className="text-[10px] font-bold text-white leading-none">1</span>
              <motion.div
                animate={{ scale: [1, 1.4, 1], opacity: [0.6, 0, 0.6] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
                className="absolute inset-0 bg-rose-600 rounded-full -z-10"
              />
            </motion.div>
          )}
        </AnimatePresence>

        <div className={`p-4 rounded-2xl ${app.bg} border border-white/5 backdrop-blur-md group-hover:scale-105 group-hover:bg-white/10 transition-all shadow-lg relative overflow-hidden`}>
          <app.icon className={`${compact ? 'w-7 h-7' : 'w-8 h-8'} ${app.color} group-hover:text-white transition-colors`} />

          {hasNotification && ['mail', 'messenger', 'system'].includes(app.id) && (
            <motion.div
              initial={{ y: -40 }}
              animate={{ y: 40 }}
              transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}
              className="absolute inset-0 bg-gradient-to-b from-transparent via-white/5 to-transparent h-4"
            />
          )}
        </div>

        <span className={`text-[10px] font-mono text-center uppercase tracking-widest transition-colors ${hasNotification ? 'text-blue-400 font-bold' : 'text-slate-500 group-hover:text-slate-300'}`}>
          {app.name}
        </span>
      </motion.div>
    );
  };

  return (
    <div className="w-full h-full p-8 relative">
      <AnimatePresence>
        {toast && (
          <Toast
            message={toast}
            onClose={() => setToast(null)}
          />
        )}
      </AnimatePresence>

      <div className="absolute left-8 top-8 grid grid-cols-2 gap-x-8 gap-y-7">
        {primaryApps.map((app, index) => renderAppIcon(app, index))}
      </div>

      <div className="absolute right-10 top-10 flex flex-col gap-6 rounded-[28px] border border-white/5 bg-black/20 px-5 py-6 backdrop-blur-md">
        <div className="text-[9px] font-mono uppercase tracking-[0.28em] text-slate-600 text-center">
          Utilities
        </div>
        {utilityApps.map((app, index) => renderAppIcon(app, primaryApps.length + index, true))}
      </div>

      <div className="absolute left-10 bottom-12">
        {systemApps.map((app, index) => renderAppIcon(app, primaryApps.length + utilityApps.length + index, true))}
      </div>

      <div className="absolute bottom-12 right-12 text-slate-500 font-mono text-[10px] text-right opacity-30 select-none">
        <div>OS_VERSION: 11.4.2</div>
        <div>SEC_PROTOCOL: {levelSelected ? 'ACTIVE' : 'INITIALIZING'}</div>
        <div>CORP_NET: {nextEvent ? 'DATA_READY' : 'LISTENING'}</div>
      </div>
    </div>
  );
}
