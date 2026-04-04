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
  Info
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
  { id: 'unknown', name: 'Unknown_Android', icon: ShieldAlert, ip: '192.168.1.45', isUnknown: true },
];

interface Props {
  event: any;
  onApply: (choiceId: string) => void;
}

export default function NetworkMapClient({ event, onApply }: Props) {
  const [disconnected, setDisconnected] = useState<string[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);

  const choices = event?.choices ?? [];
  const correctChoice = choices.find((c: any) => c.hp_delta >= 0);
  const wrongChoice = choices.find((c: any) => c.hp_delta < 0);

  const handleDisconnect = (id: string) => {
    setDisconnected(prev => [...prev, id]);
    setSelectedDevice(null);
  };

  const handleContinue = () => {
    // Win if unknown is disconnected
    const isSafe = disconnected.includes('unknown');
    onApply(isSafe ? correctChoice?.id : wrongChoice?.id);
  };

  return (
    <div className="flex flex-col h-full bg-[#0a0b10] text-slate-200 font-sans overflow-hidden">
      {/* Header */}
      <div className="bg-[#11131a] p-3 border-b border-white/5 flex items-center justify-between">
         <div className="flex items-center gap-2">
            <div className="p-1.5 bg-blue-500/10 rounded-lg text-blue-400">
               <Wifi size={16} />
            </div>
            <div>
               <h3 className="font-bold text-xs tracking-tight leading-none">Панель управления роутером</h3>
               <p className="text-[8px] text-slate-500 font-mono uppercase tracking-widest mt-0.5">Network_Map / v2.4.0</p>
            </div>
         </div>
         <div className="flex items-center gap-4 text-[9px] font-mono text-emerald-500 bg-emerald-500/5 px-2 py-1 rounded-full border border-emerald-500/10">
            <span className="w-1 h-1 bg-emerald-500 rounded-full animate-pulse" />
            СЕТЬ_АКТИВНА
         </div>
      </div>

      {/* Map Content */}
      <div className="flex-1 relative p-4 flex items-center justify-center overflow-hidden min-h-[280px]">
        {/* Background Grid */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
             style={{ backgroundImage: 'radial-gradient(circle, #3b82f6 1px, transparent 1px)', backgroundSize: '30px 30px' }} />

        {/* Connections Layer (Lines) */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20">
           {DEVICES.map(device => {
             const angle = (DEVICES.indexOf(device) * (360 / DEVICES.length)) * (Math.PI / 180);
             const isDisconnected = disconnected.includes(device.id);
             if (isDisconnected) return null;
             
             return (
               <motion.line
                 key={device.id}
                 x1="50%" y1="50%"
                 x2={`${50 + 35 * Math.cos(angle)}%`}
                 y2={`${50 + 35 * Math.sin(angle)}%`}
                 stroke={device.isUnknown ? "#ef4444" : "#3b82f6"}
                 strokeWidth="1.5"
                 strokeDasharray="4 4"
                 animate={{ strokeDashoffset: [0, -20] }}
                 transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
               />
             );
           })}
        </svg>

        {/* Central Router */}
        <motion.div 
          animate={{ scale: [1, 1.05, 1] }} 
          transition={{ repeat: Infinity, duration: 4 }}
          className="relative z-10 w-24 h-24 bg-blue-600 rounded-3xl flex items-center justify-center shadow-[0_0_50px_rgba(37,99,235,0.4)] border border-blue-400 group cursor-default"
        >
          <Router size={40} className="text-white" />
          <div className="absolute -bottom-8 text-[10px] font-black text-blue-400 uppercase tracking-widest whitespace-nowrap">Gate_Master_X</div>
        </motion.div>

        {/* Connected Devices */}
        {DEVICES.map((device, idx) => {
          const angle = (idx * (360 / DEVICES.length)) * (Math.PI / 180);
          const isDisconnected = disconnected.includes(device.id);
          
          return (
            <motion.div
              key={device.id}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ 
                opacity: isDisconnected ? 0.3 : 1, 
                scale: 1,
                left: `${50 + 35 * Math.cos(angle)}%`,
                top: `${50 + 35 * Math.sin(angle)}%`,
              }}
              onClick={() => !isDisconnected && setSelectedDevice(device)}
              className={`absolute -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-2xl flex flex-col items-center justify-center transition-all duration-300 border cursor-pointer
                ${isDisconnected 
                  ? 'bg-slate-900 border-white/5 grayscale' 
                  : device.isUnknown 
                    ? 'bg-rose-600/10 border-rose-500/40 hover:bg-rose-600/20 hover:scale-110 shadow-lg shadow-rose-900/10' 
                    : 'bg-white/5 border-white/10 hover:bg-white/10 hover:scale-110 hover:border-blue-500/30'
                }
              `}
            >
              {isDisconnected ? <WifiOff size={24} className="text-slate-600" /> : <device.icon size={24} className={device.isUnknown ? 'text-rose-500' : 'text-slate-300'} />}
              <span className="text-[8px] font-bold uppercase tracking-tight mt-2 text-center px-2 truncate w-full">{device.name}</span>
              {!isDisconnected && device.isUnknown && (
                <div className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-rose-600 rounded-full flex items-center justify-center animate-bounce">
                  <ShieldAlert size={10} className="text-white" />
                </div>
              )}
            </motion.div>
          );
        })}

        {/* Device Details Popup */}
        <AnimatePresence>
          {selectedDevice && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="absolute z-50 w-72 bg-[#1a1c26] border border-white/10 rounded-2xl p-6 shadow-2xl backdrop-blur-xl"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className={`p-2 rounded-xl ${selectedDevice.isUnknown ? 'bg-rose-600/20 text-rose-500' : 'bg-blue-600/20 text-blue-400'}`}>
                   <selectedDevice.icon size={20} />
                </div>
                <div className="min-w-0">
                   <h4 className="font-bold text-sm truncate">{selectedDevice.name}</h4>
                   <p className="text-[10px] text-slate-500 font-mono italic">{selectedDevice.ip}</p>
                </div>
              </div>
              
              <div className="space-y-3 mb-6">
                 <div className="flex justify-between items-center text-[10px]">
                    <span className="text-slate-500">Тип сигнала</span>
                    <span className="font-bold text-slate-300">Wi-Fi 6 (5GHz)</span>
                 </div>
                 <div className="flex justify-between items-center text-[10px]">
                    <span className="text-slate-500">Трафик (Download)</span>
                    <span className={`font-bold ${selectedDevice.isUnknown ? 'text-rose-500' : 'text-emerald-500'}`}>
                       {selectedDevice.isUnknown ? '24.5 GB' : '1.2 GB'}
                    </span>
                 </div>
                 {selectedDevice.isUnknown && (
                    <div className="p-2 bg-rose-500/10 border border-rose-500/20 rounded-lg flex items-start gap-2">
                       <Info size={12} className="text-rose-500 shrink-0 mt-0.5" />
                       <p className="text-[9px] text-rose-500 leading-tight font-medium">Это устройство потребляет аномально много трафика и не имеет имени в DHCP.</p>
                    </div>
                 )}
              </div>

              <div className="flex gap-2">
                <button 
                  onClick={() => handleDisconnect(selectedDevice.id)}
                  className="flex-1 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-colors flex items-center justify-center gap-2"
                >
                  <UserX size={14} /> Отключить
                </button>
                <button 
                  onClick={() => setSelectedDevice(null)}
                  className="flex-1 py-2 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-colors"
                >
                  Отмена
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer Info & Action */}
      <div className="bg-[#11131a] p-4 border-t border-white/5 flex items-center justify-between mt-auto">
         <div className="flex flex-col">
            <span className="text-[9px] text-slate-500 uppercase font-bold tracking-widest leading-none mb-1">Статус контроля</span>
            <div className="flex gap-1.5">
               {disconnected.length > 0 ? (
                 <div className="px-1.5 py-0.5 bg-rose-500/10 text-rose-500 text-[8px] font-bold rounded border border-rose-500/20">
                   {disconnected.length} УЗЕЛ ОТКЛЮЧЕН
                 </div>
               ) : (
                 <div className="px-1.5 py-0.5 bg-emerald-500/10 text-emerald-500 text-[8px] font-bold rounded border border-emerald-500/20">
                   ВСЕ УЗЛЫ В НОРМЕ
                 </div>
               )}
            </div>
         </div>
         <button 
           onClick={handleContinue}
           className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-blue-900/30 active:scale-95 flex items-center gap-2"
         >
           Завершить аудит <ChevronRight size={12} />
         </button>
      </div>
    </div>
  );
}
