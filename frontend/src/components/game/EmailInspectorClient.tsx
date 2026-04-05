'use client';
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Archive, AlertTriangle, ChevronDown, ChevronUp } from 'lucide-react';
import FileInspectorClient from './FileInspectorClient';

interface EmailInspectorClientProps {
  event: any;
  onApply: (choiceId: string) => void;
}

export default function EmailInspectorClient({ event, onApply }: EmailInspectorClientProps) {
  const [showRealEmail, setShowRealEmail] = useState(false);
  
  const payload = event.payload ?? {};
  const sender = payload.sender ?? 'Налоговая Служба';
  const realEmail = payload.real_email ?? 'taxes@gov.ru';
  const recipient = payload.recipient ?? 's.ivanov@corp.net';
  const subject = payload.subject ?? 'Штраф 5000 руб за нарушение ПДД';
  const body = payload.body ?? '';
  
  return (
    <div className="flex h-full bg-[#0b0f15] text-slate-300 font-sans overflow-hidden select-none">
      {/* Sidebar */}
      <div className="w-1/4 min-w-[200px] border-r border-white/5 bg-[#0d121b] flex flex-col pt-4">
         <div className="px-6 mb-6">
            <div className="text-[10px] uppercase tracking-[0.2em] font-black text-slate-500 mb-4">Входящие</div>
            <div className="space-y-1">
               <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  <div className="flex items-center gap-2">
                     <Mail size={14} />
                     <span className="text-[11px] font-bold">Входящие</span>
                  </div>
                  <span className="text-[10px] font-black bg-blue-500 text-white px-1.5 py-0.5 rounded">1</span>
               </div>
               <div className="flex items-center gap-2 px-3 py-2 text-slate-500 hover:text-slate-300 transition-colors cursor-pointer">
                  <Archive size={14} />
                  <span className="text-[11px] font-medium">Архив</span>
               </div>
            </div>
         </div>
         
         <div className="flex-1 overflow-y-auto px-2">
            <div className="p-1">
               <div className="group relative p-3 rounded-xl border border-blue-500/30 bg-blue-500/5 cursor-pointer transition-all hover:bg-blue-500/10 shadow-[0_0_20px_rgba(59,130,246,0.1)]">
                  <div className="flex justify-between items-start mb-1 gap-2">
                     <span className="text-[11px] font-black text-white truncate">{sender}</span>
                     <span className="text-[9px] text-slate-500 shrink-0 font-medium tracking-tight">Сейчас</span>
                  </div>
                  <div className="text-[10px] text-slate-400 line-clamp-1 leading-tight">{subject}</div>
                  <div className="absolute left-0 top-3 bottom-3 w-1 bg-blue-500 rounded-r shadow-[0_0_10px_rgba(59,130,246,0.8)]" />
               </div>
            </div>
         </div>
      </div>

      {/* Main Mail View */}
      <div className="flex-1 flex flex-col bg-[#0b0f15] relative shadow-2xl">
         {/* Top Subject Banner */}
         <div className="px-8 py-6 border-b border-white/5 bg-[#0e141d]/50">
            <h1 className="text-2xl font-black text-white mb-6 tracking-tight leading-tight">
               {subject}
            </h1>
            
            <div className="flex items-center justify-between">
               <div className="flex flex-col gap-2">
                  <div className="flex items-baseline gap-3">
                     <span className="text-[10px] font-black text-blue-500 uppercase tracking-[0.2em] w-10">ОТ:</span>
                     <div className="group relative">
                        <span className="text-[12px] text-white font-bold bg-white/5 px-3 py-1 rounded-md border border-white/10 cursor-help transition-all hover:bg-white/10 hover:border-blue-500/50">
                           {sender.toUpperCase()}
                        </span>
                        {/* Interactive Real Email Hint */}
                        <div className="absolute left-0 top-full mt-3 opacity-0 group-hover:opacity-100 transition-all duration-300 z-50 pointer-events-none transform -translate-y-1 group-hover:translate-y-0">
                           <div className="bg-[#1a2333]/95 border border-white/20 rounded-xl p-4 shadow-[0_20px_50px_rgba(0,0,0,0.5)] backdrop-blur-xl min-w-[240px] ring-1 ring-white/10">
                              <div className="text-[9px] uppercase tracking-widest text-slate-500 mb-2 font-black">Служебные данные</div>
                              <div className="flex items-center gap-2 mb-2">
                                 <span className="text-[11px] font-mono text-amber-400 break-all bg-amber-400/10 px-2 py-1 rounded">{realEmail}</span>
                              </div>
                              <div className="flex flex-col gap-1.5">
                                 <div className="flex items-center justify-between text-[10px]">
                                    <span className="text-slate-500">SPF Check:</span>
                                    <span className={`font-black ${realEmail.includes('gov.ru') || realEmail.includes('taxes') ? 'text-rose-500' : 'text-amber-500'}`}>FAIL</span>
                                 </div>
                                 <div className="flex items-center justify-between text-[10px]">
                                    <span className="text-slate-500">DKIM Check:</span>
                                    <span className="text-rose-500 font-black">MISSING</span>
                                 </div>
                              </div>
                           </div>
                        </div>
                     </div>
                  </div>
                  <div className="flex items-baseline gap-3">
                     <span className="text-[10px] font-black text-blue-500 uppercase tracking-[0.2em] w-10">КОМУ:</span>
                     <span className="text-[12px] text-slate-400 font-medium tracking-tight">{recipient.toUpperCase()}</span>
                  </div>
               </div>

               <div className="shrink-0 w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-500 shadow-[0_0_20px_rgba(244,63,94,0.15)] ring-1 ring-rose-500/10">
                  <AlertTriangle size={24} />
               </div>
            </div>
         </div>

         {/* Body Content */}
         <div className="flex-1 overflow-y-auto p-10 relative custom-scrollbar">
            {/* Dark Grid Overlay */}
            <div className="absolute inset-0 pointer-events-none opacity-[0.04]" 
                 style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
            
            <div className="relative z-10 max-w-2xl mx-auto space-y-10">
               {/* Body Text Area */}
               <div className="p-8 rounded-[2rem] bg-white/[0.02] border border-white/5 shadow-inner backdrop-blur-sm relative group overflow-hidden">
                  <div className="absolute top-0 left-0 w-1 h-full bg-blue-500/20 group-hover:bg-blue-500/40 transition-colors" />
                  <div className="font-mono text-[13px] leading-relaxed text-slate-200 whitespace-pre-wrap selection:bg-blue-500/30">
                     {body}
                  </div>
               </div>

               {/* Attachment Frame - Styled as a nested window */}
               <div className="relative pt-12 pb-6 px-1 lg:px-4">
                  {/* Label Bar */}
                  <div className="absolute top-1 left-8 px-4 py-1.5 bg-[#1a2333] border border-white/10 text-blue-400 text-[10px] font-black uppercase tracking-[0.2em] rounded-t-xl z-20 shadow-xl flex items-center gap-2">
                     <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                     ПРИЛОЖЕНИЕ: FILES_MODULE_V1
                  </div>
                  
                  {/* Nested Properties Window Container */}
                  <div className="rounded-[2.5rem] bg-[#0b0f15] border border-white/10 shadow-[0_40px_80px_rgba(0,0,0,0.8)] overflow-hidden scale-[0.98] transition-transform duration-500 group-hover:scale-100 ring-1 ring-white/5">
                     <FileInspectorClient event={event} onApply={onApply} />
                  </div>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
}
