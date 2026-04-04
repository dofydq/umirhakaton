'use client';
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, Scan, Search, Info, Smartphone, AlertCircle } from 'lucide-react';

interface Choice {
  id: string;
  text: string;
}

interface Props {
  event: any;
  onChoice: (choiceId: string) => void;
}

export default function QRInspectorClient({ event, onChoice }: Props) {
  const [peeled, setPeeled] = useState(false);
  const choices = (event?.choices as Choice[]) || [];
  
  return (
    <div className="flex flex-col h-full bg-[#000] text-white font-sans overflow-hidden">
      {/* Smartphone Frame Wrapper */}
      <div className="flex-1 flex flex-col items-center justify-center p-4">
        <div className="relative w-full max-w-[320px] aspect-[9/18.5] bg-[#111] rounded-[45px] border-[6px] border-[#222] shadow-[0_0_80px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col">
          
          {/* Header (Signal/Battery) */}
          <div className="h-10 px-8 flex items-center justify-between z-30 pointer-events-none">
            <span className="text-[10px] font-bold">12:42</span>
            <div className="flex items-center gap-1.5">
               <div className="w-4 h-2 rounded-[2px] border border-white/30 relative">
                  <div className="absolute inset-[1px] bg-emerald-500 w-[80%]" />
               </div>
            </div>
          </div>

          {/* Camera Viewfinder */}
          <div className="flex-1 relative overflow-hidden bg-slate-900">
             {/* Background Image: QR on Table */}
             <img 
               src="/game/qr_on_table.png" 
               alt="QR on table" 
               className="absolute inset-0 w-full h-full object-cover opacity-90"
             />

             {/* Dark overlay for realism */}
             <div className="absolute inset-0 bg-black/10" />

             {/* Camera Guide */}
             <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-48 h-48 border-2 border-white/20 rounded-3xl relative">
                  <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-white/80 rounded-tl-xl" />
                  <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-white/80 rounded-tr-xl" />
                  <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-white/80 rounded-bl-xl" />
                  <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-white/80 rounded-br-xl" />
                  
                  {/* Scan Line */}
                  <motion.div 
                    animate={{ top: ['0%', '100%', '0%'] }}
                    transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
                    className="absolute inset-x-0 h-[2px] bg-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.8)] z-10"
                  />
                </div>
             </div>

             {/* Interactive QR Layer */}
             <div className="absolute inset-0 flex items-center justify-center">
                <motion.div 
                  className="w-48 h-48 relative cursor-pointer group"
                  onHoverStart={() => setPeeled(true)}
                  onHoverEnd={() => setPeeled(false)}
                  onClick={() => setPeeled(!peeled)}
                >
                  {/* Bottom (True/Safe) QR - Visible when peeled */}
                  <div className="absolute inset-4 bg-white p-2 rounded-lg flex items-center justify-center opacity-60">
                    <div className="w-full h-full bg-[url('https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=SafeCode')] bg-cover opacity-20" />
                  </div>

                  {/* Top (Malicious/Fake) Layer */}
                  <motion.div 
                    animate={{ rotateX: peeled ? 140 : 0, y: peeled ? -20 : 0 }}
                    transition={{ type: 'spring', damping: 20, stiffness: 120 }}
                    className="absolute inset-4 bg-white p-2 rounded-lg origin-top flex flex-col items-center justify-center shadow-xl border-2 border-slate-100 z-20"
                  >
                     <div className="w-full h-full bg-[url('https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MaliciousPayload')] bg-cover" />
                     {peeled && (
                        <div className="absolute -top-10 bg-rose-500 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter shadow-xl">
                          ⚠️ Наклейка!
                        </div>
                     )}
                  </motion.div>
                </motion.div>
             </div>

             {/* Instruction Text */}
             <div className="absolute bottom-10 inset-x-0 flex flex-col items-center gap-2 pointer-events-none">
                <div className="bg-black/60 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/10 flex items-center gap-2">
                   <AlertCircle size={14} className="text-blue-400" />
                   <span className="text-[10px] uppercase font-bold tracking-widest text-slate-200">Наведите на код</span>
                </div>
                <p className="text-[9px] text-slate-400 text-center px-8 uppercase font-medium leading-relaxed">
                   Проверьте физическую целостность QR-кода перед сканированием
                </p>
             </div>
          </div>

          {/* OS Navigation (Buttons from choices) */}
          <div className="h-32 bg-[#111] p-6 flex items-center justify-center gap-4 border-t border-white/5 z-40">
             {choices.map((choice, i) => {
               const isScan = choice.text.toLowerCase().includes('сканировать');
               return (
                 <motion.button
                   key={choice.id}
                   whileHover={{ scale: 1.05 }}
                   whileTap={{ scale: 0.95 }}
                   onClick={() => onChoice(choice.id)}
                   className={`flex-1 flex flex-col items-center gap-2.5 py-4 px-2 rounded-3xl transition-all ${
                     isScan 
                      ? 'bg-blue-600 hover:bg-blue-500 shadow-xl shadow-blue-500/20 text-white' 
                      : 'bg-white/5 hover:bg-white/10 border border-white/10 text-slate-400'
                   }`}
                 >
                   {isScan ? <Scan size={20} /> : <Search size={20} />}
                   <span className="text-[8px] font-black uppercase tracking-[0.15em]">{choice.text}</span>
                 </motion.button>
               );
             })}
          </div>
          
          {/* Bottom Pill */}
          <div className="h-10 flex items-center justify-center p-3">
             <div className="w-20 h-1 rounded-full bg-white/20" />
          </div>
        </div>
      </div>
    </div>
  );
}
