import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { Mail, Clock, Reply, AlertTriangle, ShieldCheck, FileText, Info } from 'lucide-react';
import FileInspectorClient from '@/components/game/FileInspectorClient';
import UrlInspectorClient from '@/components/game/UrlInspectorClient';
import EmailInspectorClient from '@/components/game/EmailInspectorClient';

const EmailListItem = React.memo(({ 
  email, 
  isActive, 
  onClick 
}: { 
  email: any; 
  isActive: boolean; 
  onClick: () => void 
}) => {
  return (
    <div 
      onClick={onClick}
      className={`p-5 border-b border-white/5 cursor-pointer transition-all duration-300 gpu-accelerated ${
        isActive ? 'bg-blue-500/15 border-l-4 border-l-blue-500 shadow-[inset_10px_0_20px_rgba(59,130,246,0.1)]' : 'hover:bg-white/5'
      }`}
    >
      <div className="flex justify-between items-start mb-2">
        <span className={`font-bold text-xs truncate pr-2 ${isActive ? 'text-white' : 'text-slate-200'}`}>
          {email.payload?.sender || "Неизвестный отправитель"}
        </span>
        <span className={`text-[11px] flex items-center shrink-0 ${isActive ? 'text-blue-300' : 'text-slate-400'}`}>
          {email.is_history ? <Clock className="w-3 h-3 mr-1 text-slate-300"/> : <Clock className="w-3 h-3 mr-1 text-blue-400"/>}
          {email.payload?.time || (email.is_history ? "Архив" : "Сейчас")}
        </span>
      </div>
      <div className={`text-xs truncate w-full ${isActive ? 'text-blue-100' : 'text-slate-300'}`}>
        {email.payload?.subject || "Без темы"}
      </div>
      {email.is_history && (
        <div className={`mt-2 text-[9px] font-bold uppercase tracking-widest ${email.is_correct ? 'text-emerald-500' : 'text-rose-500'}`}>
          // ЗАВЕРШЕНО
        </div>
      )}
    </div>
  );
});

const Typewriter = ({ text, speed = 25, onComplete }: { text: string, speed?: number, onComplete?: () => void }) => {
  const [displayedText, setDisplayedText] = useState("");
  const { setHoveredUrl } = useGameStore();

  useEffect(() => {
    setDisplayedText("");
    let i = 0;
    const interval = setInterval(() => {
      setDisplayedText((prev) => prev + text.charAt(i));
      i++;
      if (i >= text.length) {
        clearInterval(interval);
        if (onComplete) onComplete();
      }
    }, speed);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, speed]);

  const renderText = () => {
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const parts = displayedText.split(urlRegex);
    return parts.map((part, idx) => {
      if (part.match(urlRegex)) {
        return (
          <motion.span
            key={idx}
            onMouseEnter={() => setHoveredUrl(part)}
            onMouseLeave={() => setHoveredUrl(null)}
            className="text-blue-400 hover:text-blue-300 underline cursor-pointer transition-colors"
          >
            {part}
          </motion.span>
        );
      }
      return <span key={idx}>{part}</span>;
    });
  };

  return <div className="whitespace-pre-wrap font-mono text-sm leading-relaxed">{renderText()}</div>;
};

export default function EmailClient() {
  const { 
    nextEvent, 
    history, 
    activeEventId, 
    setActiveEventId, 
    performAction, 
    isLoading, 
    setActiveApp, 
    setHoveredUrl,
    showFeedback,
    lastFeedback
  } = useGameStore();

  const [isTypingDone, setIsTypingDone] = useState(false);
  const [showHeaders, setShowHeaders] = useState(false);
  const [showCloseButton, setShowCloseButton] = useState(false);
  const [showAttachmentName, setShowAttachmentName] = useState(false);
  
  // Combine nextEvent and history for the inbox
  const emails: any[] = [];
  if (nextEvent && nextEvent.event_type === 'email') {
    emails.push({ ...nextEvent, is_history: false });
  }
  
  // Add history items that are emails
  history.filter(h => h.event_type === 'email').forEach(h => {
    emails.push({
      id: h.event_id,
      event_type: h.event_type,
      payload: h.payload,
      is_history: true,
      is_background: (h as any).is_background,
      choice_text: h.choice_text,
      is_correct: h.is_correct
    });
  });

  useEffect(() => {
    // If there is a nextEvent that is an email, always prioritize it if not already selected
    const currentEventEmail = emails.find(e => !e.is_history);
    if (currentEventEmail && activeEventId !== currentEventEmail.id && !showFeedback) {
      setActiveEventId(currentEventEmail.id);
    } else if (emails.length > 0 && !activeEventId) {
      setActiveEventId(emails[0].id);
    }
  }, [emails, activeEventId, setActiveEventId, showFeedback]);

  const activeEmail: any = emails.find(e => e.id === activeEventId) || null;

  // Reset typing state when email changes
  useEffect(() => {
    setIsTypingDone(false);
    setShowHeaders(false);
    setShowAttachmentName(false);
  }, [activeEventId]);

  useEffect(() => {
    return () => setHoveredUrl(null);
  }, [setHoveredUrl]);

  useEffect(() => {
    if (showFeedback) {
      const t = setTimeout(() => setShowCloseButton(true), 2000);
      return () => clearTimeout(t);
    } else {
      setShowCloseButton(false);
    }
  }, [showFeedback]);

  if (emails.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
        className="w-full h-full bg-slate-900/60 border border-white/10 rounded-2xl flex flex-col items-center justify-center text-white relative gpu-accelerated"
      >
        <button 
          onClick={() => setActiveApp('desktop')}
          className="absolute top-6 left-6 flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm text-slate-300 transition-colors border border-white/10 shadow-lg"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          Рабочий стол
        </button>

        <div className="flex flex-col items-center flex-1 justify-center font-mono text-center px-12">
          <Mail className="w-16 h-16 mb-6 text-blue-400/70" />
          <h3 className="text-2xl font-bold tracking-widest uppercase mb-3 text-white">Входящих нет</h3>
          <p className="text-sm text-slate-400 max-w-md leading-7">
            Отличный повод выпить кофе. Защищенная почта сейчас пуста и не требует срочного внимания.
          </p>
        </div>
      </motion.div>
    );
  }

  const primaryLink = activeEmail?.payload?.link ?? null;
  const attachmentDisplayName = activeEmail?.payload?.attachment_display_name ?? null;
  const attachmentFullName = activeEmail?.payload?.file_name ?? activeEmail?.payload?.attachment ?? null;
  const isAttachmentExecutable = typeof attachmentFullName === 'string' && /\.(?:pdf|docx|zip)\.exe$/i.test(attachmentFullName);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className="w-full h-full flex flex-col bg-slate-900/85 backdrop-blur-md border border-white/10 rounded-2xl overflow-hidden text-slate-200 shadow-2xl gpu-accelerated"
    >
      {/* Universal Top Bar */}
      <div className="flex gap-2 p-3 px-6 shadow-md z-10 sticky top-0 items-center justify-between border-b border-white/5 bg-black/60">
        <div className="flex items-center gap-6">
          <button 
            onClick={() => setActiveApp('desktop')}
            className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-xs font-mono uppercase bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded"
          >
            <ShieldCheck size={14} className="text-cyan-400" />
            <span className="flex items-center gap-1">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
              Рабочий стол
            </span>
          </button>
          <div className="text-slate-300 font-bold text-sm tracking-widest uppercase flex items-center gap-2">
            <Mail className="w-4 h-4 text-cyan-500" />
            Защищенная Почта v2.4
          </div>
        </div>
        <div className="flex gap-2">
          <div className="w-3 h-3 rounded-full bg-emerald-500/50" />
          <div className="w-3 h-3 rounded-full bg-amber-500/50" />
          <div className="w-3 h-3 rounded-full bg-rose-500/50" />
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar - Modern Dark Style */}
      <div className="w-1/3 border-r border-white/10 flex flex-col bg-black/40 shadow-inner">
        <div className="p-5 border-b border-white/10 flex items-center justify-between font-mono text-[11px] tracking-[0.2em] text-slate-300 uppercase">
          <span>Входящие</span>
          <span className="bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded border border-blue-500/20">
            {emails.filter(e => !e.is_history).length} НОВЫХ / {emails.filter(e => e.is_history).length} АРХИВ
          </span>
        </div>
        
        <div className="flex-1 overflow-y-auto custom-scrollbar gpu-accelerated">
          {emails.map((email) => (
            <EmailListItem
              key={email.id}
              email={email}
              isActive={activeEventId === email.id}
              onClick={() => setActiveEventId(email.id)}
            />
          ))}
        </div>
      </div>

      {/* Mail View - Glassmorphism body */}
      <div className="w-2/3 flex flex-col relative h-full bg-black/10">
        <AnimatePresence mode="wait">
          {activeEmail ? (
            <motion.div 
              key={activeEmail.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex flex-col h-full"
            >
               <div className="p-8 border-b border-white/10 bg-white/[0.02] shadow-sm shrink-0 flex justify-between items-end">
                 <div className="flex-1">
                   <div className="flex items-start justify-between mb-4">
                     <h2 className="text-2xl font-bold text-white tracking-tight leading-tight max-w-[80%]">
                       {activeEmail.payload?.subject || "Содержимое зашифрованного сообщения"}
                     </h2>
                     <div className="p-2 bg-rose-500/20 rounded-lg border border-rose-500/30">
                       <AlertTriangle className="w-5 h-5 text-rose-500" />
                     </div>
                   </div>
                   <div className="space-y-1 font-mono text-[11px] text-slate-300 uppercase tracking-widest">
                     <div className="flex gap-4"><span className="text-blue-500 w-8">От:</span> {activeEmail.payload?.sender}</div>
                     <div className="flex gap-4"><span className="text-blue-500 w-8">Кому:</span> s.ivanov@corp.net</div>
                   </div>
                 </div>
                 
                 {activeEmail.payload?.headers && (
                   <button 
                     onClick={() => setShowHeaders(!showHeaders)}
                     className={`px-3 py-1.5 rounded border text-[11px] font-mono transition-all flex items-center gap-2 ${
                       showHeaders 
                       ? 'bg-blue-500/20 border-blue-500 text-blue-400' 
                       : 'bg-white/5 border-white/10 text-slate-300 hover:text-white'
                     }`}
                   >
                     <ShieldCheck size={12} />
                     {showHeaders ? 'Скрыть заголовки' : 'Показать заголовки'}
                   </button>
                 )}
               </div>
               
               <AnimatePresence>
                 {showHeaders && activeEmail.payload?.headers && (
                   <motion.div 
                     initial={{ height: 0, opacity: 0 }}
                     animate={{ height: 'auto', opacity: 1 }}
                     exit={{ height: 0, opacity: 0 }}
                     className="bg-black/60 border-b border-white/10 overflow-hidden"
                   >
                     <div className="p-6 grid grid-cols-3 gap-4">
                       {Object.entries(activeEmail.payload.headers).map(([key, val]: [string, any]) => (
                         <div key={key} className="p-3 rounded-lg bg-white/5 border border-white/5">
                           <div className="text-[9px] text-slate-300 font-bold uppercase tracking-widest mb-1">{key}</div>
                           <div className={`text-xs font-mono font-bold ${
                             String(val).includes('FAIL') ? 'text-rose-500' : 
                             String(val).includes('PASS') ? 'text-emerald-500' : 'text-blue-400'
                           }`}>
                             {String(val)}
                           </div>
                         </div>
                       ))}
                     </div>
                   </motion.div>
                 )}
               </AnimatePresence>
              
              <div className="p-8 flex-1 overflow-y-auto text-slate-300 custom-scrollbar relative">
                {showFeedback ? (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4"
                  >
                    <div className="p-6 rounded-2xl bg-white/5 border border-white/10 font-mono text-sm leading-relaxed text-blue-300">
                      <div className="text-[11px] uppercase tracking-widest text-slate-300 mb-2">// ОТЧЕТ_СИСТЕМЫ_БЕЗОПАСНОСТИ</div>
                      {lastFeedback}
                    </div>
                    
                    {showCloseButton && (
                      <motion.button
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        onClick={() => {
                          useGameStore.setState({ showFeedback: false });
                          setActiveApp('desktop');
                        }}
                        className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg transition-all uppercase tracking-widest text-xs"
                      >
                        Завершить задачу и вернуться на рабочий стол
                      </motion.button>
                    )}
                  </motion.div>
                ) : (activeEmail?.payload?.ui_type === 'file_inspector') ? (
                  <div className="h-full min-h-[400px] border border-white/10 rounded-2xl overflow-hidden shadow-2xl bg-black/20">
                    <FileInspectorClient 
                      event={activeEmail} 
                      onApply={(choiceId: string) => performAction(activeEmail.id, choiceId)} 
                    />
                  </div>
                ) : (activeEmail?.payload?.ui_type === 'url_inspector') ? (
                  <div className="h-full min-h-[400px] border border-white/10 rounded-2xl overflow-hidden shadow-2xl bg-black/20">
                    <UrlInspectorClient 
                      event={activeEmail} 
                      onApply={(choiceId: string) => performAction(activeEmail.id, choiceId)} 
                    />
                  </div>
                ) : activeEmail?.payload?.ui_type === 'email_inspector' ? (
                  <div className="h-full min-h-[400px] border border-white/10 rounded-2xl overflow-hidden shadow-2xl bg-white">
                    <EmailInspectorClient 
                      event={activeEmail} 
                      onApply={(choiceId: string) => performAction(activeEmail.id, choiceId)} 
                    />
                  </div>
                ) : (
                  <div className="space-y-6">
                    <Typewriter 
                      text={activeEmail.payload?.payload || activeEmail.payload?.body || ""} 
                      speed={20} 
                      onComplete={() => setIsTypingDone(true)}
                    />

                    {attachmentFullName && (
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.99 }}
                        onClick={() => setShowAttachmentName((prev) => !prev)}
                        className="w-full rounded-2xl border border-white/10 bg-white/5 p-4 text-left transition-all hover:border-blue-500/30 hover:bg-blue-500/5"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-black/20 text-blue-400">
                            <FileText size={18} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-[11px] font-mono uppercase tracking-[0.18em] text-slate-400">
                              Вложение
                            </div>
                            <div className={`truncate font-mono text-sm ${showAttachmentName && isAttachmentExecutable ? 'text-rose-400' : 'text-slate-200'}`}>
                              {showAttachmentName ? attachmentFullName : (attachmentDisplayName ?? attachmentFullName)}
                            </div>
                          </div>
                          <Info size={14} className="shrink-0 text-slate-500" />
                        </div>

                        {showAttachmentName && isAttachmentExecutable && (
                          <motion.div
                            initial={{ opacity: 0, y: 4 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mt-3 inline-flex items-center rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1 text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-rose-400"
                          >
                            Обнаружено скрытое расширение .exe
                          </motion.div>
                        )}
                      </motion.button>
                    )}

                    {primaryLink && (
                      <div className="rounded-2xl border border-blue-500/20 bg-blue-500/5 p-4">
                        <div className="text-[11px] uppercase tracking-widest text-slate-300 mb-2 font-mono">
                          Внешняя ссылка
                        </div>
                        <a
                          href={primaryLink}
                          onMouseEnter={() => setHoveredUrl(primaryLink)}
                          onMouseLeave={() => setHoveredUrl(null)}
                          className="text-sm text-blue-400 hover:text-blue-300 underline break-all transition-colors"
                        >
                          {primaryLink}
                        </a>
                      </div>
                    )}
                  </div>
                )}
              </div>

               {/* Actions - Appear only after text animation */}
               <AnimatePresence>
                 {activeEmail.is_history ? (
                   !activeEmail.is_background && (
                     <motion.div 
                       initial={{ y: 50, opacity: 0 }}
                       animate={{ y: 0, opacity: 1 }}
                       className="p-6 border-t border-white/10 bg-black/40 flex flex-col gap-3 shrink-0"
                     >
                       <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest pl-2">
                          // ВАШ ВЫБОР
                       </div>
                       <div className={`py-4 px-6 rounded-2xl border ${activeEmail.is_correct ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-rose-500/10 border-rose-500/30 text-rose-400'} font-bold text-sm shadow-inner`}>
                          {activeEmail.choice_text}
                       </div>
                       <div className="text-[9px] font-mono text-slate-700 uppercase tracking-[0.2em] pl-2 mt-1">
                          РЕЖИМ ПРОСМОТРА ARCHIVE_MODE_ENACTED
                       </div>
                     </motion.div>
                   )
                ) : (
                    (isTypingDone || activeEmail.payload?.ui_type) && activeEmail.choices && !activeEmail.payload?.ui_type && (
                      <motion.div 
                        initial={{ y: 50, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        className="p-6 border-t border-white/10 bg-black/40 flex gap-4 shrink-0 shadow-[0_-20px_40px_rgba(0,0,0,0.3)]"
                      >
                        {activeEmail.choices.map((choice: any) => (
                          <button
                            key={choice.id}
                            disabled={isLoading}
                            onClick={() => performAction(activeEmail.id, choice.id)}
                            className="flex-1 py-3 px-4 rounded-xl border border-white/10 bg-white/5 hover:bg-blue-500/20 hover:border-blue-500/40 transition-all font-mono text-xs flex items-center justify-center gap-3 group relative overflow-hidden disabled:opacity-50"
                          >
                            <Reply className="w-4 h-4 text-slate-300 group-hover:text-blue-400 group-hover:-translate-x-1 transition-all" />
                            <span className="relative z-10">{choice.text}</span>
                            <div className="absolute inset-0 bg-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                          </button>
                        ))}
                      </motion.div>
                    )
                 )}
               </AnimatePresence>
            </motion.div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-slate-400 font-mono text-[11px] tracking-[0.3em] animate-pulse uppercase">
              // СООБЩЕНИЕ НЕ ВЫБРАНО _ МОДУЛЬ ОЖИДАНИЯ
            </div>
          )}
        </AnimatePresence>
      </div>
      </div>
    </motion.div>
  );
}
