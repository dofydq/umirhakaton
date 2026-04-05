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
  Activity,
  Cpu,
  Signal,
  Radio,
  Zap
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

export default function NetworkMapClient({ event, onApply }: { event: any; onApply: (choiceId: string, extra?: any) => void }) {
  const [disconnected, setDisconnected] = useState<string[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);

  const choices = Array.isArray(event?.choices) ? event.choices : [];
  const correctChoice = choices.find((c: any) => String(c.text ?? '').toLowerCase().includes('безопас')) ?? choices[0];
  const wrongChoice = choices.find((c: any) => String(c.text ?? '').toLowerCase().includes('уязв')) ?? choices[1];

  const handleDisconnect = (id: string) => {
    setDisconnected((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setSelectedDevice(null);
  };

  const handleContinue = () => {
    const isSuccess = disconnected.includes('unknown');
    const choiceId = isSuccess ? correctChoice?.id : wrongChoice?.id;
    if (choiceId) onApply(choiceId, { disconnected_devices: disconnected });
  };

  return (
    <div className="flex h-full w-full bg-[#080b12] text-slate-200 font-sans overflow-hidden select-none">
      {/* Sidebar - Control Panel */}
      <div className="w-[300px] bg-[#0a0d16] border-r border-white/5 flex flex-col shrink-0">
         <div className="p-8 space-y-2">
            <div className="flex items-center gap-2">
               <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
               <span className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-400">Network Monitor</span>
            </div>
            <h3 className="text-xl font-black text-white tracking-tight">Аудит узлов</h3>
         </div>

         <div className="flex-1 overflow-y-auto px-6 space-y-8">
            {/* Stats */}
            <div className="grid grid-cols-2 gap-3">
               <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5">
                  <div className="text-[9px] text-slate-500 font-bold uppercase mb-1">Активно</div>
                  <div className="text-2xl font-black text-blue-400">{DEVICES.length - disconnected.length}</div>
               </div>
               <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5">
                  <div className="text-[9px] text-slate-500 font-bold uppercase mb-1">Off</div>
                  <div className="text-2xl font-black text-rose-500">{disconnected.length}</div>
               </div>
            </div>

            {/* Device List */}
            <div className="space-y-3">
               <div className="text-[9px] font-black text-slate-600 uppercase tracking-widest flex items-center justify-between">
                  <span>Устройства</span>
                  <div className="h-[1px] flex-1 mx-4 bg-white/5" />
               </div>
               <div className="space-y-2">
                  {DEVICES.map(d => (
                     <div key={d.id} 
                          className={`flex items-center gap-4 p-4 rounded-xl border transition-all duration-300 ${
                             disconnected.includes(d.id) 
                             ? 'opacity-20 grayscale bg-black/40 border-transparent shadow-none' 
                             : d.isUnknown ? 'bg-rose-500/5 border-rose-500/20 shadow-[0_4px_20px_rgba(244,63,94,0.1)]' : 'bg-white/[0.03] border-white/5'
                          }`}>
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${disconnected.includes(d.id) ? 'bg-slate-800' : d.isUnknown ? 'bg-rose-500/20 text-rose-500' : 'bg-blue-500/10 text-blue-400'}`}>
                           <d.icon size={18} />
                        </div>
                        <div className="flex-1 min-w-0">
                           <div className="text-[11px] font-black text-white truncate">{d.name}</div>
                           <div className="text-[9px] font-mono text-slate-500">{d.ip}</div>
                        </div>
                        {!disconnected.includes(d.id) && d.isUnknown && (
                           <div className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                        )}
                     </div>
                  ))}
               </div>
            </div>
         </div>

         <div className="p-8 mt-auto">
            <button onClick={handleContinue}
                    className="w-full py-4 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-black uppercase tracking-[0.2em] transition-all shadow-[0_15px_30px_rgba(37,99,235,0.25)] active:scale-95 group flex items-center justify-center gap-3">
               <Shield size={16} />
               Подтвердить
            </button>
         </div>
      </div>

      {/* Main Viewport - Network Map */}
      <div className="flex-1 relative bg-[#080b12] overflow-hidden">
         {/* Technical Grid Overlay */}
         <div className="absolute inset-0 z-0 pointer-events-none opacity-20" 
              style={{ 
                backgroundImage: `linear-gradient(#1e293b 1px, transparent 1px), linear-gradient(90deg, #1e293b 1px, transparent 1px)`,
                backgroundSize: '80px 80px',
                backgroundPosition: 'center center'
              }} />
         <div className="absolute inset-0 z-0 pointer-events-none opacity-[0.03]" 
              style={{ 
                backgroundImage: `linear-gradient(#3b82f6 1px, transparent 1px), linear-gradient(90deg, #3b82f6 1px, transparent 1px)`,
                backgroundSize: '20px 20px',
                backgroundPosition: 'center center'
              }} />

         {/* Scanning Pulse Lines */}
         <motion.div className="absolute top-0 bottom-0 w-[2px] bg-blue-500/10 left-0 z-0"
                     animate={{ left: ['0%', '100%'] }} transition={{ repeat: Infinity, duration: 20, ease: 'linear' }} />
         <motion.div className="absolute left-0 right-0 h-[2px] bg-blue-500/10 top-0 z-0"
                     animate={{ top: ['0%', '100%'] }} transition={{ repeat: Infinity, duration: 15, ease: 'linear' }} />

         {/* Connection SVG Layer */}
         <svg className="absolute inset-0 w-full h-full z-10 pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
            <defs>
               <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="1" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
               </filter>
            </defs>
            
            {DEVICES.map((d, i) => {
               const isDisconnected = disconnected.includes(d.id);
               if (isDisconnected) return null;

               // Fixed symmetrical positions (25/75 grid)
               const positions = [
                 { x: 30, y: 30 }, // Top Left
                 { x: 70, y: 30 }, // Top Right
                 { x: 30, y: 70 }, // Bottom Left
                 { x: 70, y: 70 }  // Bottom Right
               ];
               const pos = positions[i];
               const endX = pos.x;
               const endY = pos.y;

               // Simple clean curves from center (50, 50)
               const dPath = `M 50 50 L ${endX} ${endY}`;

               return (
                  <g key={`path-${d.id}`}>
                     <motion.path 
                        d={dPath}
                        fill="none"
                        stroke={d.isUnknown ? '#f43f5e' : '#3b82f6'}
                        strokeWidth="0.5"
                        strokeDasharray="1 2"
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: 0.3 }}
                        transition={{ duration: 1 }}
                     />
                     <motion.circle 
                        r="0.8"
                        fill={d.isUnknown ? '#f43f5e' : '#3b82f6'}
                        filter="url(#glow)"
                     >
                        <animateMotion path={dPath} dur="4s" repeatCount="indefinite" />
                     </motion.circle>
                  </g>
               );
            })}
         </svg>

         {/* Center Router Node */}
         <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-30">
            <motion.div 
               whileHover={{ scale: 1.05 }}
               className="relative"
            >
               <div className="absolute inset-0 bg-blue-600/30 blur-[60px] rounded-full scale-150 animate-pulse" />
               <div className="relative w-40 h-40 rounded-[3rem] bg-[#0f172a] border-[6px] border-blue-600/50 flex flex-col items-center justify-center shadow-[inset_0_4px_30px_rgba(255,255,255,0.05),0_20px_50px_rgba(0,0,0,0.8)] outline outline-1 outline-blue-400/20">
                  <Router size={56} className="text-white drop-shadow-[0_0_15px_rgba(37,99,235,0.8)]" />
                  <div className="mt-4 text-center">
                     <div className="text-[10px] font-black text-blue-400 uppercase tracking-[0.4em]">Node_Alpha</div>
                     <div className="text-[9px] font-bold text-slate-500 tracking-tighter">GATE_MASTER_v2.0</div>
                  </div>
               </div>
            </motion.div>
         </div>

         {/* Device Nodes */}
         <div className="absolute inset-0 z-20">
            {DEVICES.map((d, i) => {
               const isDisconnected = disconnected.includes(d.id);
               const positions = [
                 { x: 30, y: 30 },
                 { x: 70, y: 30 },
                 { x: 30, y: 70 },
                 { x: 70, y: 70 }
               ];
               const pos = positions[i];

               return (
                  <motion.div 
                     key={d.id}
                     initial={{ opacity: 0, scale: 0.5 }}
                     animate={{ opacity: 1, scale: 1, left: `${pos.x}%`, top: `${pos.y}%` }}
                     whileHover={!isDisconnected ? { scale: 1.1, zIndex: 50 } : {}}
                     onClick={() => !isDisconnected && setSelectedDevice(d)}
                     className={`absolute w-36 h-36 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-[2rem] border transition-all duration-500 flex flex-col items-center justify-center backdrop-blur-xl group
                        ${isDisconnected ? 'grayscale bg-black/40 border-white/5 opacity-10 cursor-not-allowed scale-90' : 
                          d.isUnknown ? 'bg-rose-500/10 border-rose-500/50 shadow-[0_0_40px_rgba(244,63,94,0.2)] hover:border-rose-500' : 
                          'bg-white/[0.03] border-white/10 hover:border-blue-500/50 hover:bg-white/[0.08] shadow-[0_10px_40px_rgba(0,0,0,0.3)]'
                        }`}
                  >
                     <div className={`p-4 rounded-2xl transition-colors ${isDisconnected ? 'bg-slate-900/50' : d.isUnknown ? 'bg-rose-500/20 text-rose-500 ring-4 ring-rose-500/10' : 'bg-blue-500/10 text-white/80 group-hover:text-blue-400'}`}>
                        {isDisconnected ? <WifiOff size={28} /> : <d.icon size={28} />}
                     </div>
                     <div className="mt-3 text-center px-4">
                        <div className="text-[10px] font-black text-white/90 truncate w-full tracking-tight">{d.name}</div>
                        <div className="text-[8px] font-mono text-slate-500 tracking-tighter uppercase">{isDisconnected ? 'OFFLINE' : 'ONLINE'}</div>
                     </div>

                     {/* Unknown Alert Pulse */}
                     {!isDisconnected && d.isUnknown && (
                        <div className="absolute -top-3 -right-3 w-10 h-10 flex items-center justify-center">
                           <div className="absolute inset-0 bg-rose-500 rounded-full animate-ping opacity-20" />
                           <div className="relative w-7 h-7 bg-rose-600 rounded-full flex items-center justify-center shadow-lg border-2 border-[#080b12]">
                              <ShieldAlert size={14} className="text-white" />
                           </div>
                        </div>
                     )}
                  </motion.div>
               );
            })}
         </div>

         {/* Device Detail Popup */}
         <AnimatePresence>
            {selectedDevice && (
               <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 10 }}
                           className="absolute bottom-10 left-1/2 -translate-x-1/2 z-50 w-[360px] rounded-[2.5rem] bg-[#111827]/90 border border-white/10 p-8 shadow-[0_40px_80px_rgba(0,0,0,0.8)] backdrop-blur-2xl ring-1 ring-white/10">
                  <div className="flex items-center gap-5 mb-8">
                     <div className={`w-16 h-16 rounded-[1.25rem] flex items-center justify-center ${selectedDevice.isUnknown ? 'bg-rose-500/20 text-rose-500 ring-1 ring-rose-500/30' : 'bg-blue-600/20 text-blue-400 ring-1 ring-blue-500/30'}`}>
                        <selectedDevice.icon size={32} />
                     </div>
                     <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                           <span className={`text-[9px] px-2 py-0.5 rounded-full font-black uppercase tracking-widest ${selectedDevice.isUnknown ? 'bg-rose-500/20 text-rose-500' : 'bg-emerald-500/20 text-emerald-500'}`}>
                              {selectedDevice.isUnknown ? 'УГРОЗА' : 'ПРОВЕРЕНО'}
                           </span>
                        </div>
                        <h4 className="text-lg font-black text-white tracking-tight">{selectedDevice.name}</h4>
                        <p className="text-xs font-mono text-slate-500">{selectedDevice.ip}</p>
                     </div>
                  </div>
                  
                  <div className="bg-black/20 rounded-3xl p-5 mb-8 space-y-4 border border-white/5">
                     <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-500 font-bold uppercase tracking-widest">Сигнал:</span>
                        <div className="flex items-center gap-2">
                           <div className="flex gap-0.5">
                              {[1, 2, 3, 4, 5].map(i => <div key={i} className={`h-3 w-1 rounded-full ${i <= 4 ? 'bg-emerald-500' : 'bg-slate-700'}`} />)}
                           </div>
                           <span className="text-emerald-500 font-black">92%</span>
                        </div>
                     </div>
                     <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-500 font-bold uppercase tracking-widest">Трафик (OUT):</span>
                        <span className={`font-black tracking-widest ${selectedDevice.isUnknown ? 'text-rose-500' : 'text-slate-200'}`}>
                           {selectedDevice.isUnknown ? '24.8 GB' : '1.2 GB'}
                        </span>
                     </div>
                     <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-500 font-bold uppercase tracking-widest">Активность:</span>
                        <span className="text-slate-200 font-bold">Высокая</span>
                     </div>
                  </div>

                  <div className="flex gap-4">
                     <button onClick={() => handleDisconnect(selectedDevice.id)}
                             className="flex-1 py-4 bg-rose-600 hover:bg-rose-500 text-white rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] flex items-center justify-center gap-2 shadow-xl shadow-rose-900/40 transition-all active:scale-95">
                        <UserX size={16} /> Отключить
                     </button>
                     <button onClick={() => setSelectedDevice(null)}
                             className="px-6 py-4 bg-white/5 hover:bg-white/10 text-slate-400 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] transition-all">
                        Назад
                     </button>
                  </div>
               </motion.div>
            )}
         </AnimatePresence>
      </div>
    </div>
  );
}

function Shield(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 .52-.88l7.14-4.11a1 1 0 0 1 .95-.01l7.46 4.11a1 1 0 0 1 .52.88V13Z" />
    </svg>
  )
}
