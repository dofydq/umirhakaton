'use client';
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShieldAlert, 
  Trash2, 
  ExternalLink, 
  FileSearch, 
  Lock, 
  AlertOctagon, 
  Fingerprint,
  Info,
  ShieldCheck,
  ChevronRight,
  Database
} from 'lucide-react';

interface FileInspectorClientProps {
  event: any;
  onApply: (choiceId: string) => void;
}

export default function FileInspectorClient({ event, onApply }: FileInspectorClientProps) {
  const [scanProgress, setScanProgress] = useState(0);
  const [isScanning, setIsScanning] = useState(true);
  
  const payload = event.payload || {};
  const choices = event.choices || [];
  
  const fileName = payload.file_name || 'attachment.pdf.exe';
  const fileSize = payload.file_size || '248 KB';
  const fileDate = payload.file_date || '05.04.2025';
  const sender = payload.sender || 'Неизвестно';
  const subject = payload.subject || 'Без темы';
  const body = payload.body || 'Содержимое отсутствует.';

  // Find choices by common keywords
  const normalize = (val: string) => val.toLowerCase().trim();
  const safeChoice = choices.find((c: any) => 
    normalize(c.text).includes('корзин') || normalize(c.text).includes('удалить') || normalize(c.text).includes('заблокировать')
  ) || choices[0];
  
  const dangerChoice = choices.find((c: any) => 
    normalize(c.text).includes('открыть') || normalize(c.text).includes('запустить') || normalize(c.text).includes('выполнить')
  ) || choices[1];

  useEffect(() => {
    if (isScanning) {
      const interval = setInterval(() => {
        setScanProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            setIsScanning(false);
            return 100;
          }
          return prev + 4;
        });
      }, 30);
      return () => clearInterval(interval);
    }
  }, [isScanning]);

  return (
    <div className="w-full h-full bg-[#0a0f18] text-slate-300 font-sans flex flex-col overflow-hidden select-none border border-white/10 rounded-2xl shadow-2xl">
      {/* Header Dashboard Style */}
      <div className="h-14 shrink-0 bg-black/40 border-b border-white/5 flex items-center justify-between px-6 bg-gradient-to-r from-blue-900/10 to-transparent">
        <div className="flex items-center gap-3">
          <div className="p-1.5 bg-blue-500/10 rounded-lg border border-blue-500/20 shadow-[0_0_15px_rgba(59,130,246,0.1)]">
            <FileSearch className="w-4 h-4 text-blue-400" />
          </div>
          <div className="flex flex-col">
            <span className="text-[9px] font-black uppercase tracking-[0.3em] text-blue-500/70 leading-none">Security Audit // Модули</span>
            <span className="text-white font-bold text-xs tracking-widest uppercase">ИНСПЕКТОР_ФАЙЛОВ_V3.1</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex flex-col items-end">
            <span className="text-[8px] font-mono text-slate-500 uppercase tracking-widest">Статус системы</span>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[9px] font-mono text-emerald-400 font-bold uppercase">Активен</span>
            </div>
          </div>
          <div className="h-6 w-[1px] bg-white/5" />
          <div className="flex gap-1">
            <div className="w-2 h-2 rounded-full bg-white/5 border border-white/10" />
            <div className="w-2 h-2 rounded-full bg-white/5 border border-white/10" />
            <div className="w-2 h-2 rounded-full bg-white/5 border border-white/10" />
          </div>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden min-h-0">
        {/* Left Side: Context */}
        <div className="w-[300px] border-r border-white/5 flex flex-col bg-black/20 shrink-0">
          <div className="p-4 border-b border-white/5 bg-white/[0.01]">
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-3 flex items-center gap-2">
              <ShieldCheck className="w-3 h-3" /> Контекст источника
            </h3>
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/5 space-y-2">
                <div className="flex flex-col">
                  <span className="text-[8px] uppercase font-bold text-blue-500/50 tracking-tighter">Отправитель</span>
                  <span className="text-[11px] text-white font-medium truncate">{sender}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[8px] uppercase font-bold text-blue-500/50 tracking-tighter">Тема</span>
                  <span className="text-[11px] text-slate-300 font-medium leading-tight">{subject}</span>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-white/[0.01] border border-white/5 h-[240px] overflow-y-auto custom-scrollbar">
                 <span className="text-[8px] uppercase font-bold text-slate-600 tracking-tighter block mb-1.5">Текст сообщения</span>
                 <p className="text-[10px] font-mono leading-relaxed text-slate-400 italic">
                    "{body.length > 250 ? body.slice(0, 250) + '...' : body}"
                 </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Analysis Area */}
        <div className="flex-1 flex flex-col p-6 bg-gradient-to-br from-transparent to-blue-900/[0.03] relative min-w-0 overflow-y-auto custom-scrollbar">
          
          <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
            <Lock className="w-48 h-48 text-blue-500" />
          </div>

          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
                 <Database className="w-4 h-4 text-blue-400" />
                 Структурный анализ
              </h2>
              <span className="text-[9px] font-mono font-bold text-blue-400 bg-blue-400/10 px-2 py-0.5 rounded border border-blue-400/20 tracking-widest uppercase">
                {isScanning ? 'Загрузка...' : 'Завершено'}
              </span>
            </div>
            <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/5 p-px">
              <motion.div 
                className="h-full bg-gradient-to-r from-blue-600 to-cyan-400 rounded-full shadow-[0_0_10px_rgba(59,130,246,0.5)]"
                initial={{ width: '0%' }}
                animate={{ width: `${scanProgress}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 items-start">
            {/* File Presentation */}
            <div className="flex flex-col items-center justify-center p-6 rounded-[2rem] bg-black/40 border border-white/5 shadow-xl relative group h-[220px]">
              <div className="absolute inset-0 bg-blue-500/5 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
              <motion.div 
                animate={isScanning ? { scale: [1, 1.05, 1], opacity: [0.5, 1, 0.5] } : {}}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="text-6xl mb-4 relative z-10 drop-shadow-[0_0_30px_rgba(255,255,255,0.15)]"
              >
                📄
              </motion.div>
              <h1 className="text-xs font-bold text-white mb-2 relative z-10 text-center px-2">
                {fileName}
              </h1>
              <div className="flex gap-2 relative z-10">
                <span className="text-[9px] font-mono text-slate-500 uppercase">{fileSize}</span>
                <span className="text-[9px] font-mono text-slate-500 uppercase">//</span>
                <span className="text-[9px] font-mono text-slate-500 uppercase">{fileDate}</span>
              </div>
            </div>

            {/* Detailed Properties */}
            <div className="space-y-4">
              <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 space-y-3">
                <div className="flex items-center gap-2 text-slate-400">
                  <Fingerprint className="w-3.5 h-3.5 text-blue-500" />
                  <span className="text-[10px] font-bold uppercase tracking-widest font-mono">Результаты проверки</span>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between items-center p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                    <span className="font-mono text-[9px] text-slate-500 uppercase">Определенный тип</span>
                    <span className="font-mono text-[10px] font-bold text-slate-300 uppercase">
                      {isScanning ? '...' : (fileName.endsWith('.exe') ? 'Исполняемый файл' : 'Документ')}
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                    <span className="font-mono text-[9px] text-slate-500 uppercase">Формат</span>
                    <span className="font-mono text-[10px] font-bold text-slate-300">
                      {isScanning ? '...' : 'Portable Executable'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                    <span className="font-mono text-[9px] text-slate-500 uppercase">Подпись</span>
                    <span className="font-mono text-[10px] font-bold text-slate-400">
                      {isScanning ? '...' : 'Отсутствует'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Footer - Fixed at bottom */}
      <div className="h-20 shrink-0 bg-black/40 border-t border-white/5 flex gap-6 items-center px-8 bg-gradient-to-t from-blue-900/10 to-transparent">
         <div className="flex-1 flex flex-col">
           <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest mb-0.5 italic">Ожидание решения</span>
           <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.05em]">Выберите действие на основе полученных данных</h3>
         </div>
         <div className="flex gap-4">
            <button 
              onClick={() => dangerChoice?.id && onApply(dangerChoice.id)}
              className="px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 transition-all flex items-center gap-2 hover:text-white"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              {dangerChoice?.text || 'Открыть'}
            </button>
            <button 
              onClick={() => safeChoice?.id && onApply(safeChoice.id)}
              className="px-8 py-3 bg-blue-600 hover:bg-blue-500 border border-blue-400/30 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] text-white transition-all shadow-[0_0_20px_rgba(59,130,246,0.3)] flex items-center gap-2 active:scale-95"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {safeChoice?.text || 'В корзину'}
            </button>
         </div>
      </div>
    </div>
  );
}
