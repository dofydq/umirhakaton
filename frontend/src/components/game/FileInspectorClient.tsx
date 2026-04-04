'use client';
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, Trash2, Play, Info } from 'lucide-react';

interface FileInspectorClientProps {
  event: any;
  onApply: (choiceId: string) => void;
}

export default function FileInspectorClient({ event, onApply }: FileInspectorClientProps) {
  const [nameExpanded, setNameExpanded] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const choices = event.choices ?? [];

  const fullName: string = event.payload.file_name || 'Постановление_№432.pdf.exe';
  const truncatedName = fullName.length > 22 ? fullName.slice(0, 22) + '...' : fullName;
  const fileSize = event.payload.file_size || '48 KB';
  const fileDate = event.payload.file_date || '03.04.2025';
  const fileIcon = event.payload.file_icon || '📄';

  const isDoubleExt = fullName.includes('.pdf.exe') || fullName.includes('.docx.exe') || fullName.match(/\.\w+\.\w+$/);

  const wrongChoice = choices.find((c: any) => c.hp_delta < 0);
  const safeChoice = choices.find((c: any) => c.hp_delta >= 0);

  return (
    <div className="flex flex-col h-full bg-[#1e1e1e] overflow-hidden max-h-[500px]">
      {/* Title bar */}
      <div className="shrink-0 bg-[#2d2d2d] border-b border-white/10 px-3 py-1.5 flex items-center gap-2">
        <div className="flex gap-1">
          <div className="w-2 h-2 rounded-full bg-red-500/70" />
          <div className="w-2 h-2 rounded-full bg-yellow-500/70" />
          <div className="w-2 h-2 rounded-full bg-green-500/70" />
        </div>
        <span className="text-slate-500 text-[9px] font-mono mx-auto uppercase tracking-widest">Свойства файла</span>
      </div>

      {/* File preview */}
      <div className="flex-1 flex flex-col items-center justify-center p-4 gap-3 bg-slate-900/30">
        <div className="flex flex-col items-center gap-1.5">
          <div className="text-4xl select-none">{fileIcon}</div>
          <motion.div
            onClick={() => { setNameExpanded(!nameExpanded); setShowHint(true); }}
            className="flex items-center gap-1.5 cursor-pointer group px-2"
          >
            <span className={`font-mono text-xs font-medium transition-colors ${
              nameExpanded
                ? isDoubleExt ? 'text-rose-400' : 'text-slate-200'
                : 'text-slate-200'
            }`}>
              {nameExpanded ? fullName : truncatedName}
            </span>
            {!nameExpanded && <Info size={10} className="text-slate-600 shrink-0" />}
          </motion.div>
          {nameExpanded && isDoubleExt && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-1 px-2 py-0.5 bg-rose-500/20 border border-rose-500/30 rounded-md"
            >
              <span className="text-rose-500 text-[8px] font-bold font-mono">⚠️ EXEC_DETECTED: .EXE</span>
            </motion.div>
          )}
        </div>

        {/* File metadata table */}
        <div className="w-full max-w-[280px] bg-white/5 border border-white/5 rounded-xl overflow-hidden shadow-inner">
          {[
            { label: 'Тип', value: nameExpanded && isDoubleExt ? 'Исполняемый (.EXE)' : 'PDF-документ' },
            { label: 'Размер', value: fileSize },
            { label: 'Изменён', value: fileDate },
            { label: 'Автор', value: event.payload.sender?.split(' ')[0] || 'Система' },
          ].map(({ label, value }) => (
            <div key={label} className="flex items-center border-b last:border-0 border-white/5 px-3 py-1.5">
              <span className="text-slate-500 text-[9px] font-mono w-16 shrink-0">{label}:</span>
              <span className={`text-[9px] font-mono truncate ${
                label === 'Тип' && nameExpanded && isDoubleExt ? 'text-rose-400 font-bold' : 'text-slate-300'
              }`}>{value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Action buttons */}
      <div className="shrink-0 p-3 flex gap-2 border-t border-white/10 bg-black/20">
        <button
          onClick={() => onApply(safeChoice?.id)}
          className="flex-1 py-2 flex items-center justify-center gap-1.5 bg-white/5 border border-white/10 rounded-lg text-slate-300 text-[10px] font-bold uppercase tracking-widest hover:bg-white/10 transition-colors"
        >
          <Trash2 size={12} />
          Удалить
        </button>
        <button
          onClick={() => onApply(wrongChoice?.id)}
          className="flex-1 py-2 flex items-center justify-center gap-1.5 bg-rose-600/20 border border-rose-500/30 rounded-lg text-rose-300 text-[10px] font-bold uppercase tracking-widest hover:bg-rose-600/40 transition-colors"
        >
          <Play size={12} />
          Запустить
        </button>
      </div>
    </div>
  );
}
