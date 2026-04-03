import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { StickyNote, ChevronLeft, Save } from 'lucide-react';

export default function NotepadClient() {
  const { setActiveApp } = useGameStore();
  const [content, setContent] = useState('');

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('cybersim_notes');
    if (saved) setContent(saved);
  }, []);

  // Save to localStorage on change
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const next = e.target.value;
    setContent(next);
    localStorage.setItem('cybersim_notes', next);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="w-full h-full flex flex-col bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden shadow-2xl"
    >
      {/* Tool Bar */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-white/5 bg-black/40">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setActiveApp('desktop')}
            className="flex items-center gap-1 text-xs font-mono uppercase text-slate-400 hover:text-white transition-colors bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded"
          >
            <ChevronLeft size={14} />
            Рабочий стол
          </button>
          <div className="flex items-center gap-2 text-sm font-bold text-slate-200 uppercase tracking-widest">
            <StickyNote size={16} className="text-amber-400" />
            Блокнот
          </div>
        </div>
        <div className="flex items-center gap-2 text-[11px] font-mono text-slate-300 uppercase tracking-widest">
          <Save size={12} />
          Автосохранение включено
        </div>
      </div>

      {/* Editor Area */}
      <div className="flex-1 p-6 relative">
        <textarea
          value={content}
          onChange={handleChange}
          placeholder="Введите ваши заметки здесь... Данные сохраняются автоматически."
          className="w-full h-full bg-transparent border-none outline-none resize-none text-slate-200 font-mono text-sm leading-relaxed placeholder:text-slate-700 custom-scrollbar"
          spellCheck={false}
        />
        
        {/* Decorative corner */}
        <div className="absolute bottom-4 right-4 text-[11px] font-mono text-slate-800 pointer-events-none uppercase tracking-[0.3em]">
          Notepad_v1.0_Stable
        </div>
      </div>
      
      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
        }
      `}</style>
    </motion.div>
  );
}
