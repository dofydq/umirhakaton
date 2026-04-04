'use client';
import React from 'react';
import { motion } from 'framer-motion';
import { Wifi, WifiOff, Lock, Unlock, ArrowRight, Smartphone } from 'lucide-react';

interface Choice {
  id: string;
  text: string;
}

interface Props {
  event: any;
  onChoice: (choiceId: string) => void;
}

export default function WiFiScannerClient({ event, onChoice }: Props) {
  const choices = (event?.choices as Choice[]) || [];
  
  // Separate "Hotspot" choices from regular wifi networks
  const regularChoices = choices.filter(c => 
    !c.text.toLowerCase().includes('раздать') && 
    !c.text.toLowerCase().includes('хот-спот')
  );
  
  const hotspotChoices = choices.filter(c => 
    c.text.toLowerCase().includes('раздать') || 
    c.text.toLowerCase().includes('хот-спот')
  );

  return (
    <div className="flex flex-col h-full bg-[#1c1c1e] text-white font-sans overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-white/5 bg-[#252528]/80 backdrop-blur-md sticky top-0 z-20">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold tracking-tight text-white/90">Wi-Fi Сети</h2>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
            <span className="text-[10px] uppercase font-bold text-blue-400 tracking-wider">Поиск...</span>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-4">
        {/* Regular Wi-Fi List */}
        <div className="space-y-1">
          <p className="px-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Обнаруженные сети</p>
          {regularChoices.map((choice, i) => {
            const isFree = choice.text.toLowerCase().includes('free') || 
                          choice.text.toLowerCase().includes('открытая');
            
            return (
              <motion.button
                key={choice.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => onChoice(choice.id)}
                className="w-full flex items-center gap-4 px-4 py-3 rounded-xl hover:bg-white/10 active:bg-white/5 transition-all text-left group"
              >
                <div className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                  isFree ? 'bg-amber-500/10 text-amber-500' : 'bg-blue-500/10 text-blue-500'
                }`}>
                  {isFree ? <Unlock size={18} /> : <Lock size={18} />}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold truncate group-hover:text-blue-400 transition-colors">
                      {choice.text}
                    </span>
                    {isFree && (
                      <span className="px-1.5 py-0.5 rounded-md bg-amber-500/20 text-amber-400 text-[8px] font-black uppercase">
                        Open
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <Wifi size={10} className={isFree ? 'text-amber-500/60' : 'text-blue-500/60'} />
                    <span className="text-[10px] text-slate-500">Сигнал: Отличный</span>
                  </div>
                </div>

                <ArrowRight size={14} className="text-slate-600 group-hover:text-blue-500 transition-colors opacity-0 group-hover:opacity-100" />
              </motion.button>
            );
          })}
        </div>

        {/* Hotspot Section */}
        {hotspotChoices.length > 0 && (
          <div className="mt-4 pt-4 border-t border-white/5 space-y-1">
            <p className="px-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Персональные точки</p>
            {hotspotChoices.map((choice) => (
              <motion.button
                key={choice.id}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => onChoice(choice.id)}
                className="w-full flex items-center gap-4 px-4 py-4 rounded-xl bg-gradient-to-r from-blue-600/20 to-indigo-600/10 border border-blue-500/30 hover:border-blue-400/50 hover:bg-blue-600/25 transition-all text-left shadow-lg"
              >
                <div className="shrink-0 w-10 h-10 rounded-xl bg-blue-500 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
                  <Smartphone size={20} />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-xs font-bold text-white block truncate uppercase tracking-tight">
                    {choice.text}
                  </span>
                  <span className="text-[9px] text-blue-300/70 font-medium uppercase mt-0.5">Точка доступа смартфона</span>
                </div>
                <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center">
                  <ArrowRight size={12} className="text-white" />
                </div>
              </motion.button>
            ))}
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="px-6 py-4 bg-black/20 text-[9px] text-slate-500 flex items-center gap-3">
        <div className="w-1 h-1 rounded-full bg-slate-700" />
        <p className="uppercase tracking-[0.2em] font-black opacity-40 italic">System_Network_v4.5.1</p>
      </div>
    </div>
  );
}
