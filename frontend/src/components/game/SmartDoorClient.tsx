'use client';
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Camera, 
  Battery, 
  Wifi, 
  UserCheck, 
  ShieldAlert, 
  Eye, 
  MessageSquare,
  Shield,
  Smartphone,
  ChevronRight,
  Bell,
  Clock
} from 'lucide-react';

interface SmartDoorClientProps {
  event: any;
  onApply: (choiceId: string) => void;
}

export default function SmartDoorClient({ event, onApply }: SmartDoorClientProps) {
  const [isCameraOn, setIsCameraOn] = useState(false);
  const choices = Array.isArray(event?.choices) ? event.choices : [];
  const payload = event.payload || {};
  const body = payload.body || 'Курьер ожидает у двери.';
  const sender = payload.sender || 'SmartHome | Intercom';
  
  const ignoreChoice = choices.find((c: any) => String(c.text ?? '').toLowerCase().includes('игнор')) ?? choices[0];
  const openChoice = choices.find((c: any) => String(c.text ?? '').toLowerCase().includes('открыть')) ?? choices[1];

  return (
    <div className="flex h-full w-full bg-[#0b0f1a] text-slate-300 font-sans overflow-hidden select-none">
      {/* Left Sidebar: Notification & Context */}
      <div className="w-[320px] bg-[#0d111d] border-r border-white/5 flex flex-col shrink-0">
        <div className="p-6 space-y-8">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400">
                <Bell size={20} />
             </div>
             <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Уведомления</h3>
                <p className="text-[10px] text-slate-500 uppercase tracking-tighter">Система контроля доступа</p>
             </div>
          </div>

          <div className="space-y-4">
             <div className="bg-blue-500/5 border border-blue-500/20 rounded-2xl p-4 relative overflow-hidden">
                {/* Subtle pulse */}
                <div className="absolute top-0 right-0 w-16 h-16 bg-blue-500/10 blur-2xl rounded-full translate-x-1/2 -translate-y-1/2" />
                
                <div className="relative z-10 space-y-3">
                   <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest">{sender}</span>
                      <span className="text-[10px] text-slate-500">10:42</span>
                   </div>
                   <p className="text-xs leading-relaxed text-slate-200 font-medium italic">
                      "{body}"
                   </p>
                   <div className="pt-2 flex items-center gap-2 text-[10px] text-blue-400/80 font-bold uppercase tracking-tighter">
                      <Smartphone size={10} /> Статус: Удаленное подключение...
                   </div>
                </div>
             </div>

             <div className="space-y-2 opacity-40 grayscale pointer-events-none scale-95 origin-top">
                <div className="text-[10px] font-black text-slate-600 uppercase tracking-widest px-2">Прошлые события</div>
                {[1, 2].map(i => (
                  <div key={i} className="p-3 rounded-xl border border-white/5 bg-white/5 flex items-center gap-3">
                     <div className="w-8 h-8 rounded-lg bg-slate-800" />
                     <div className="flex-1 space-y-1">
                        <div className="h-2 w-16 bg-slate-700 rounded" />
                        <div className="h-1.5 w-full bg-slate-800 rounded" />
                     </div>
                  </div>
                ))}
             </div>
          </div>
        </div>

        <div className="mt-auto p-6 border-t border-white/5">
           <div className="bg-[#1a1212] border border-rose-500/20 rounded-2xl p-4 flex items-center gap-4">
              <div className="shrink-0 w-10 h-10 rounded-full bg-rose-500/10 flex items-center justify-center text-rose-500">
                 <ShieldAlert size={20} />
              </div>
              <div>
                 <div className="text-[10px] font-black text-rose-500 uppercase tracking-widest">Аналитика ИИ</div>
                 <p className="text-[10px] text-rose-400/70">Обнаружена аномалия в поведении.</p>
              </div>
           </div>
        </div>
      </div>

      {/* Main Column: Camera Feed */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
        <div className="flex-1 relative overflow-hidden bg-black flex items-center justify-center">
          {!isCameraOn ? (
            <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-zinc-950/90 gap-6">
               <div className="w-24 h-24 rounded-full border-2 border-white/5 bg-white/5 flex items-center justify-center text-slate-700">
                  <Camera size={48} />
               </div>
               <div className="text-center space-y-4">
                  <div className="text-sm font-black text-white uppercase tracking-[0.3em]">Канал связи: Ожидание...</div>
                  <button 
                    onClick={() => setIsCameraOn(true)}
                    className="px-8 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl text-[10px] font-black text-white uppercase tracking-[0.2em] transition-all hover:shadow-[0_0_20px_rgba(37,99,235,0.4)] active:scale-95"
                  >
                    Включить камеру
                  </button>
               </div>
               <div className="absolute top-8 left-8 flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-slate-800" />
                  <span className="text-[10px] font-mono text-slate-700 tracking-widest uppercase">Video_Feed_Disconnected</span>
               </div>
            </div>
          ) : (
            <AnimatePresence>
               <motion.div 
                 initial={{ opacity: 0 }}
                 animate={{ opacity: 1 }}
                 className="absolute inset-0 w-full h-full"
               >
                  {/* Real Generated Video Feed */}
                  <img 
                    src="/images/thief_at_door.png" 
                    alt="CCTV Feed" 
                    className="w-full h-full object-cover opacity-90 transition-opacity duration-1000 group-hover:opacity-100"
                  />

                  {/* CRT / Camera Effect Overlay */}
                  <div className="absolute inset-0 pointer-events-none" 
                       style={{ 
                         backgroundImage: 'linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.1) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.03), rgba(0, 255, 0, 0.01), rgba(0, 0, 255, 0.03))', 
                         backgroundSize: '100% 4px, 3px 100%' 
                       }} />
                  
                  {/* Camera Frames / Corners */}
                  <div className="absolute top-8 left-8 w-12 h-12 border-t-2 border-l-2 border-white/40 rounded-tl-lg" />
                  <div className="absolute top-8 right-8 w-12 h-12 border-t-2 border-r-2 border-white/40 rounded-tr-lg" />
                  <div className="absolute bottom-8 left-8 w-12 h-12 border-b-2 border-l-2 border-white/40 rounded-bl-lg" />
                  <div className="absolute bottom-8 right-8 w-12 h-12 border-b-2 border-r-2 border-white/40 rounded-br-lg" />

                  {/* HUD Info Overlay */}
                  <div className="absolute inset-8 pointer-events-none flex flex-col justify-between">
                     <div className="flex justify-between items-start">
                        <div className="flex gap-4">
                           <div className="bg-rose-600 text-white text-[10px] font-black px-3 py-1 rounded-sm uppercase tracking-[0.2em] flex items-center gap-2 animate-pulse">
                              <div className="w-2 h-2 rounded-full bg-white animate-ping" />
                              REC
                           </div>
                           <div className="bg-black/60 backdrop-blur-md px-3 py-1 rounded-sm text-[10px] font-mono tracking-widest border border-white/10 uppercase">
                              1080P // NIGHT_VISION_ON
                           </div>
                        </div>
                        <div className="flex items-center gap-6 bg-black/60 backdrop-blur-md px-4 py-2 rounded-sm border border-white/10">
                           <div className="flex items-center gap-2 text-emerald-400">
                              <Battery size={14} />
                              <span className="text-[10px] font-black">94%</span>
                           </div>
                           <Wifi size={14} className="text-blue-400" />
                        </div>
                     </div>

                     <div className="flex justify-between items-end">
                        <div>
                           <motion.div 
                              initial={{ scale: 0.95, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              transition={{ repeat: Infinity, duration: 2, repeatType: 'reverse' }}
                              className="bg-emerald-500/20 border-2 border-emerald-500 text-emerald-500 px-4 py-2 rounded-sm text-xs font-black uppercase tracking-[0.3em]"
                           >
                              MOTION DETECTED
                           </motion.div>
                           <div className="mt-4 flex items-center gap-2 text-white/40">
                              <Camera size={14} />
                              <span className="text-[10px] font-mono tracking-widest uppercase">CAM_ENTRY_X4_FLOOR_2</span>
                           </div>
                        </div>
                        <div className="text-right font-mono text-white/80">
                           <div className="text-sm tracking-[0.2em]">05.04.2025</div>
                           <div className="text-3xl font-bold tracking-tighter">
                              {new Date().toLocaleTimeString()}
                           </div>
                        </div>
                     </div>
                  </div>
               </motion.div>
            </AnimatePresence>
          )}
        </div>

        {/* Action Panel: Integrated with Footer */}
        <div className="shrink-0 h-24 bg-[#0d111d] border-t border-white/5 p-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
               <div className="w-10 h-10 rounded-full border border-white/10 bg-slate-900 flex items-center justify-center text-slate-500">
                  <Shield size={20} />
               </div>
               <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest italic">Состояние системы</div>
                  <div className="text-emerald-500 text-xs font-bold uppercase tracking-tighter">Объект под охраной</div>
               </div>
            </div>

            <div className="flex gap-4">
               <button
                 onClick={() => ignoreChoice?.id && onApply(ignoreChoice.id)}
                 className="px-8 py-3 rounded-xl border border-white/10 bg-white/5 text-slate-300 font-black text-xs uppercase tracking-[0.2em] transition-all hover:bg-white/10 hover:text-white active:scale-95"
               >
                 {ignoreChoice?.text || 'Игнорировать'}
               </button>
               <button
                 onClick={() => openChoice?.id && onApply(openChoice.id)}
                 className="px-10 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-black text-xs uppercase tracking-[0.2em] transition-all active:scale-95 shadow-[0_10px_30px_rgba(37,99,235,0.3)] flex items-center justify-center gap-2"
               >
                 <UserCheck size={16} />
                 {openChoice?.text || 'Открыть дверь'}
               </button>
            </div>
        </div>
      </div>
    </div>
  );
}
