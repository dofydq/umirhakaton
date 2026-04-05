'use client';
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Trash2, Play, Info } from 'lucide-react';

interface FileInspectorClientProps {
  event: any;
  onApply: (choiceId: string) => void;
}

export default function FileInspectorClient({ event, onApply }: FileInspectorClientProps) {
  const [nameExpanded, setNameExpanded] = useState(false);
  const choices = event.choices ?? [];

  const fullName: string = event.payload.file_name || 'Постановление_№432.pdf.exe';
  const truncatedName = fullName.length > 22 ? `${fullName.slice(0, 22)}...` : fullName;
  const fileSize = event.payload.file_size || '48 KB';
  const fileDate = event.payload.file_date || '03.04.2025';
  const fileIcon = event.payload.file_icon || '📄';

  const isDoubleExt = fullName.includes('.pdf.exe') || fullName.includes('.docx.exe') || /\.\w+\.\w+$/.test(fullName);
  const normalize = (value: string) => value.toLowerCase().trim();

  const wrongChoice =
    choices.find((c: any) => normalize(c.text || '').includes('запустить')) ??
    choices.find((c: any) => normalize(c.text || '').includes('открыть')) ??
    choices[1] ??
    null;

  const safeChoice =
    choices.find((c: any) => normalize(c.text || '').includes('удалить')) ??
    choices.find((c: any) => normalize(c.text || '').includes('корзин')) ??
    choices[0] ??
    null;

  return (
    <div className="flex h-full max-h-[500px] flex-col overflow-hidden bg-[#1e1e1e]">
      <div className="flex shrink-0 items-center gap-2 border-b border-white/10 bg-[#2d2d2d] px-3 py-1.5">
        <div className="flex gap-1">
          <div className="h-2 w-2 rounded-full bg-red-500/70" />
          <div className="h-2 w-2 rounded-full bg-yellow-500/70" />
          <div className="h-2 w-2 rounded-full bg-green-500/70" />
        </div>
        <span className="mx-auto font-mono text-[9px] uppercase tracking-widest text-slate-500">
          Свойства файла
        </span>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center gap-3 bg-slate-900/30 p-4">
        <div className="flex flex-col items-center gap-1.5">
          <div className="select-none text-4xl">{fileIcon}</div>
          <motion.div
            onClick={() => setNameExpanded(!nameExpanded)}
            className="group flex cursor-pointer items-center gap-1.5 px-2"
          >
            <span
              className={`font-mono text-xs font-medium transition-colors ${
                nameExpanded && isDoubleExt ? 'text-rose-400' : 'text-slate-200'
              }`}
            >
              {nameExpanded ? fullName : truncatedName}
            </span>
            {!nameExpanded && <Info size={10} className="shrink-0 text-slate-600" />}
          </motion.div>
          {nameExpanded && isDoubleExt && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-1 rounded-md border border-rose-500/30 bg-rose-500/20 px-2 py-0.5"
            >
              <span className="font-mono text-[8px] font-bold text-rose-500">EXEC DETECTED: .EXE</span>
            </motion.div>
          )}
        </div>

        <div className="w-full max-w-[280px] overflow-hidden rounded-xl border border-white/5 bg-white/5 shadow-inner">
          {[
            { label: 'Тип', value: nameExpanded && isDoubleExt ? 'Исполняемый (.EXE)' : 'PDF-документ' },
            { label: 'Размер', value: fileSize },
            { label: 'Изменен', value: fileDate },
            { label: 'Автор', value: event.payload.sender?.split(' ')[0] || 'Система' },
          ].map(({ label, value }) => (
            <div key={label} className="flex items-center border-b border-white/5 px-3 py-1.5 last:border-0">
              <span className="w-16 shrink-0 font-mono text-[9px] text-slate-500">{label}:</span>
              <span
                className={`truncate font-mono text-[9px] ${
                  label === 'Тип' && nameExpanded && isDoubleExt ? 'font-bold text-rose-400' : 'text-slate-300'
                }`}
              >
                {value}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex shrink-0 gap-2 border-t border-white/10 bg-black/20 p-3">
        <button
          onClick={() => safeChoice?.id && onApply(safeChoice.id)}
          className="flex-1 rounded-lg border border-white/10 bg-white/5 py-2 text-[10px] font-bold uppercase tracking-widest text-slate-300 transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={!safeChoice?.id}
        >
          <span className="flex items-center justify-center gap-1.5">
            <Trash2 size={12} />
            Удалить
          </span>
        </button>
        <button
          onClick={() => wrongChoice?.id && onApply(wrongChoice.id)}
          className="flex-1 rounded-lg border border-rose-500/30 bg-rose-600/20 py-2 text-[10px] font-bold uppercase tracking-widest text-rose-300 transition-colors hover:bg-rose-600/40 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={!wrongChoice?.id}
        >
          <span className="flex items-center justify-center gap-1.5">
            <Play size={12} />
            Запустить
          </span>
        </button>
      </div>
    </div>
  );
}
