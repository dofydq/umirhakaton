'use client';
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { Search, MoreVertical, Paperclip, Send, User, ShieldCheck, Mail, Phone, Clock } from 'lucide-react';
import SmartDoorClient from '@/components/game/SmartDoorClient';
import UrlInspectorClient from '@/components/game/UrlInspectorClient';
import FileInspectorClient from '@/components/game/FileInspectorClient';
import IncomingCallClient from '@/components/game/IncomingCallClient';

// --- Types ---
interface Contact {
  id: string;
  name: string;
  status: 'online' | 'offline';
  lastMsg: string;
  avatarColor: string;
  isIT?: boolean;
}

const MOCK_CONTACTS: Contact[] = [
  { id: '1', name: 'Алексей (Бухгалтерия)', status: 'online', lastMsg: 'Файл не открывается...', avatarColor: 'bg-indigo-500' },
  { id: '2', name: 'Мария (PR)', status: 'online', lastMsg: 'Смотри что нашла!', avatarColor: 'bg-rose-500' },
  { id: '3', name: 'Служба Поддержки', status: 'online', lastMsg: 'Проводим проверку...', avatarColor: 'bg-emerald-500', isIT: true },
  { id: '4', name: 'Устройство поблизости', status: 'offline', lastMsg: 'iPhone 15 хочет отправить...', avatarColor: 'bg-slate-500' },
  { id: '5', name: 'Администратор Кафе', status: 'offline', lastMsg: 'Забытый кабель...', avatarColor: 'bg-orange-500' },
];

// --- Sub-components ---

const TypingIndicator = React.memo(() => (
  <div className="flex items-end gap-2 px-4 py-2 gpu-accelerated">
    <div className="w-8 h-8 rounded-full bg-slate-700 shrink-0 flex items-center justify-center text-slate-400">
      <User size={14} />
    </div>
    <div className="bg-slate-800/80 rounded-2xl rounded-bl-sm px-4 py-3 flex gap-1 items-center">
      {[0, 0.2, 0.4].map((d, i) => (
        <motion.span
          key={i}
          className="w-1.5 h-1.5 bg-blue-400 rounded-full"
          animate={{ y: [0, -4, 0] }}
          transition={{ repeat: Infinity, duration: 0.8, delay: d }}
        />
      ))}
    </div>
  </div>
));
TypingIndicator.displayName = 'TypingIndicator';

const MessageHeader = React.memo(({ sender, avatarColor }: { sender: string; avatarColor: string }) => (
  <div className="flex items-center gap-2 mb-1 px-4 mt-4 opacity-70">
    <div className={`w-6 h-6 rounded-full ${avatarColor} flex items-center justify-center text-[10px] font-bold text-white`}>
      {sender?.charAt(0)}
    </div>
    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">{sender}</span>
  </div>
));
MessageHeader.displayName = 'MessageHeader';

const MessageBubble = React.memo(({ text, isSystem, delay }: { text: string; isSystem?: boolean; delay: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 10, scale: 0.95 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    transition={{ delay, type: 'spring', damping: 20, stiffness: 260 }}
    className={`flex items-end gap-2 px-4 mb-4 gpu-accelerated ${isSystem ? 'justify-end' : ''}`}
    style={{ willChange: 'transform, opacity' }}
  >
    {!isSystem && (
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-600 to-slate-800 shrink-0 flex items-center justify-center text-white border border-white/5">
        <User size={14} />
      </div>
    )}
    <div className={`max-w-[80%] px-4 py-3 rounded-2xl shadow-xl text-sm leading-relaxed ${
      isSystem
        ? 'bg-blue-600 text-white rounded-br-sm font-medium'
        : 'bg-white/5 border border-white/10 text-slate-200 rounded-bl-sm'
    }`}>
      {text}
    </div>
  </motion.div>
));
MessageBubble.displayName = 'MessageBubble';

export default function MessengerClient() {
  const { nextEvent, history, performAction, isLoading, setActiveApp, showFeedback, lastFeedback } = useGameStore();
  const [showChoices, setShowChoices] = useState(false);
  const [isTyping, setIsTyping] = useState(true);
  const [showCloseButton, setShowCloseButton] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Combine history and current event for a single message stream
  const messengerHistory = history.filter(h => h.event_type === 'messenger');

  const payload = nextEvent?.payload ?? {};
  const sender = payload.sender ?? 'Неизвестный контакт';
  const body = payload.body ?? payload.payload ?? '';
  const choices = nextEvent?.choices ?? [];

  // Effect for messaging flow and timer
  useEffect(() => {
    if (nextEvent?.event_type === 'messenger') {
      setIsTyping(true);
      setShowChoices(false);
      
      const timerVal = nextEvent.payload?.timer;
      if (timerVal) {
        setTimeLeft(timerVal);
      } else {
        setTimeLeft(null);
      }

      const t1 = setTimeout(() => setIsTyping(false), 2000);
      const t2 = setTimeout(() => setShowChoices(true), 2800);
      return () => { clearTimeout(t1); clearTimeout(t2); };
    }
  }, [nextEvent?.id, nextEvent?.payload?.timer, nextEvent?.event_type]);

  // Unified interval for countdown
  useEffect(() => {
    if (timeLeft !== null && timeLeft > 0 && !showFeedback && !isLoading) {
      const interval = setInterval(() => {
        setTimeLeft(prev => (prev !== null ? prev - 1 : null));
      }, 1000);
      return () => clearInterval(interval);
    } else if (timeLeft === 0 && !showFeedback && !isLoading) {
      if (choices.length > 0) {
        performAction(nextEvent!.id, choices[0].id);
      }
      setTimeLeft(null);
    }
  }, [timeLeft, showFeedback, isLoading, choices, nextEvent, performAction]);

  // Effect for feedback delay
  useEffect(() => {
    if (showFeedback) {
      const t = setTimeout(() => setShowCloseButton(true), 2000);
      return () => clearTimeout(t);
    } else {
      setShowCloseButton(false);
    }
  }, [showFeedback]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [isTyping, showChoices, showFeedback]);

  // Find current contact in mock list or create one
  const currentContact = MOCK_CONTACTS.find(c => c.name === sender) || { 
    id: 'current', name: sender, status: 'online', avatarColor: 'bg-blue-500' 
  };

  if (!nextEvent && messengerHistory.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
        className="w-full h-full flex bg-[#0f1118] text-white"
      >
        <div className="w-80 border-r border-white/5 flex flex-col">
          <div className="p-4 border-b border-white/5 flex items-center justify-between">
            <h2 className="font-bold text-lg">Мессенджер</h2>
            <MoreVertical size={18} className="text-slate-300" />
          </div>
          <div className="p-3">
             <div className="bg-white/5 rounded-xl px-3 py-2 flex items-center gap-2 text-slate-400">
               <Search size={14} />
               <span className="text-xs">Поиск...</span>
             </div>
          </div>
          <div className="flex-1 overflow-y-auto">
            {MOCK_CONTACTS.map(c => (
              <div key={c.id} className="px-4 py-3 flex items-center gap-3 hover:bg-white/5 transition-colors cursor-default opacity-50 grayscale">
                <div className={`w-10 h-10 rounded-full ${c.avatarColor} shrink-0`} />
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center mb-0.5">
                    <span className="font-medium text-sm truncate">{c.name}</span>
                  </div>
                  <p className="text-[11px] text-slate-300 truncate">{c.lastMsg}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center text-center p-12">
           <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6 border border-white/10">
             <Mail size={32} className="text-slate-400" />
           </div>
           <h3 className="text-2xl font-bold mb-3 uppercase tracking-wider">Все контакты оффлайн</h3>
           <p className="text-slate-400 text-sm max-w-sm leading-7">
             Сегодня редкая тишина. Ни одного активного диалога, ни одного срочного пинга.
           </p>
           <button 
             onClick={() => setActiveApp('desktop')} 
             className="mt-8 px-6 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-xs font-mono tracking-widest text-slate-400 hover:text-white transition-all uppercase"
           >
             <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2 inline-block"><path d="m15 18-6-6 6-6"/></svg>
             Вернуться на рабочий стол
           </button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className="w-full h-full flex bg-[#0f1118] text-white overflow-hidden"
    >
      {/* Sidebar - Contacts */}
      <div className="hidden lg:flex w-80 border-r border-white/5 flex-col">
        <div className="p-4 border-b border-white/5 flex items-center justify-between bg-[#14161f]">
          <h2 className="font-bold text-lg">Чаты</h2>
          <div className="flex gap-3">
             <button className="p-1.5 hover:bg-white/5 rounded-lg text-slate-400 transition-colors"><Search size={18} /></button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {MOCK_CONTACTS.map(c => {
            const isActive = c.name === sender;
            return (
              <div key={c.id} className={`px-4 py-4 flex items-center gap-3 transition-colors cursor-default relative ${isActive ? 'bg-blue-600/10 border-r-2 border-blue-500' : 'hover:bg-white/5'}`}>
                <div className={`w-11 h-11 rounded-full ${c.avatarColor} shrink-0 flex items-center justify-center font-bold text-white shadow-lg`}>
                  {c.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-sm truncate">{c.name}</span>
                    <span className="text-[11px] text-slate-400">14:02</span>
                  </div>
                  <p className={`text-xs truncate ${isActive ? 'text-blue-400' : 'text-slate-300'}`}>
                    {isActive ? (isTyping ? 'Печатает...' : 'Новое сообщение!') : c.lastMsg}
                  </p>
                </div>
                {isActive && !isTyping && <div className="absolute right-4 bottom-4 w-2 h-2 bg-blue-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(59,130,246,0.8)]" />}
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-[#14161f]/50 relative">
        
        {/* Header */}
        <div className="h-16 px-6 border-b border-white/5 flex items-center justify-between bg-[#14161f] z-10">
           <div className="flex items-center gap-4">
              <button 
                onClick={() => setActiveApp('desktop')} 
                className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-all mr-2"
                title="Вернуться на рабочий стол"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
              </button>
              <div className="relative">
                 <div className={`w-10 h-10 rounded-full ${currentContact.avatarColor} flex items-center justify-center font-bold text-white shadow-md`}>
                   {sender.charAt(0)}
                 </div>
                 <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-[#14161f]" />
              </div>
              <div>
                 <h3 className="font-bold text-sm leading-none flex items-center gap-2 text-white">
                   {sender}
                   {(currentContact as any).isIT && <ShieldCheck size={14} className="text-emerald-500" />}
                 </h3>
                 <span className="text-[10px] text-emerald-500/80 font-mono tracking-tighter uppercase mt-1 block">Шифрование активно</span>
              </div>
           </div>
          <div className="flex items-center gap-3 text-slate-300">
             <button
               onClick={() => setActiveApp('desktop')}
               className="hidden sm:inline-flex items-center rounded-full border border-white/10 bg-white/5 px-4 py-2 text-[11px] font-mono uppercase tracking-[0.2em] text-slate-300 transition-colors hover:border-white/20 hover:bg-white/10 hover:text-white"
             >
               <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><path d="m15 18-6-6 6-6"/></svg>
               Рабочий стол
             </button>
             {timeLeft !== null && (
               <div className={`flex items-center gap-2 px-3 py-1 rounded-full border transition-colors ${timeLeft < 10 ? 'bg-rose-500/20 border-rose-500 text-rose-500 animate-pulse' : 'bg-white/5 border-white/10 text-slate-400'}`}>
                 <Clock size={14} />
                 <span className="text-xs font-mono font-bold">{timeLeft}с</span>
               </div>
             )}
             <Phone size={18} className="hover:text-white cursor-pointer transition-colors" />
             <MoreVertical size={18} className="hover:text-white cursor-pointer transition-colors" />
          </div>
        </div>

        {/* Chat Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-2 custom-scrollbar bg-[#0f1118]/30 gpu-accelerated">
          <div className="flex justify-center mb-6">
            <span className="px-3 py-1 bg-white/5 rounded-full text-[11px] text-slate-300 font-medium uppercase tracking-widest border border-white/5">Сегодня</span>
          </div>

          <AnimatePresence mode="wait">
            {showFeedback ? (
              <motion.div 
                 key="feedback"
                 initial={{ opacity: 0, scale: 0.98 }}
                 animate={{ opacity: 1, scale: 1 }}
                 className="max-w-2xl mx-auto mt-12 p-8 rounded-3xl bg-blue-900/10 border border-blue-500/20 backdrop-blur-xl shadow-2xl relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-1 h-full bg-blue-500" />
                <div className="text-[11px] text-blue-400 font-bold uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                  <ShieldCheck size={14} />
                  // ОТЧЕТ СИСТЕМЫ БЕЗОПАСНОСТИ
                </div>
                <p className="text-slate-300 text-sm leading-relaxed mb-8 italic">"{lastFeedback}"</p>
                
                <AnimatePresence>
                  {showCloseButton && (
                    <motion.button 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      onClick={() => {
                        useGameStore.setState({ showFeedback: false });
                        setActiveApp('desktop');
                      }}
                      className="w-full py-4 bg-blue-600 hover:bg-blue-500 rounded-2xl text-white font-bold transition-all shadow-xl shadow-blue-900/20 uppercase tracking-widest text-xs"
                    >
                      Принять и вернуться на рабочий стол
                    </motion.button>
                  )}
                </AnimatePresence>
              </motion.div>
            ) : (
              <>
                {payload?.ui_type === 'smart_door' ? (
                  <div className="h-full min-h-[450px] border border-white/10 rounded-3xl overflow-hidden shadow-2xl bg-black/40">
                    <SmartDoorClient 
                      event={nextEvent} 
                      onApply={(choiceId: string) => performAction(nextEvent!.id, choiceId)} 
                    />
                  </div>
                ) : payload?.ui_type === 'url_inspector' ? (
                  <div className="h-full min-h-[450px] border border-white/10 rounded-3xl overflow-hidden shadow-2xl bg-black/40">
                    <UrlInspectorClient 
                      event={nextEvent} 
                      onApply={(choiceId: string) => performAction(nextEvent!.id, choiceId)} 
                    />
                  </div>
                ) : payload?.ui_type === 'incoming_call' ? (
                  <div className="h-full min-h-[450px] border border-white/10 rounded-3xl overflow-hidden shadow-2xl bg-black/80">
                    <IncomingCallClient 
                      event={nextEvent} 
                      onApply={(choiceId: string) => performAction(nextEvent!.id, choiceId)} 
                    />
                  </div>
                ) : (
                  <>
                    {messengerHistory.map((h, i) => (
                      <React.Fragment key={h.event_id}>
                        <MessageHeader sender={h.payload.sender} avatarColor={MOCK_CONTACTS.find(c => c.name === h.payload.sender)?.avatarColor || 'bg-slate-700'} />
                        <MessageBubble text={h.payload.body || h.payload.payload || ""} delay={0} />
                        {!(h as any).is_background && h.choice_text && (
                          <MessageBubble text={h.choice_text} isSystem delay={0.2} />
                        )}
                      </React.Fragment>
                    ))}

                    {nextEvent && nextEvent.event_type === 'messenger' && (
                      <>
                        {isTyping ? (
                          <TypingIndicator key="typing" />
                        ) : (
                          <MessageBubble key="msg" text={body} delay={0} />
                        )}
                      </>
                    )}
                  </>
                )}
              </>
            )}
          </AnimatePresence>

          <div ref={bottomRef} />
        </div>

        {/* Action / Input Area */}
        <div className="p-6 bg-[#14161f]">
           <AnimatePresence>
             {showChoices && !showFeedback && !payload?.ui_type && (
               <motion.div
                 initial={{ opacity: 0, y: 20 }}
                 animate={{ opacity: 1, y: 0 }}
                 exit={{ opacity: 0, scale: 0.95 }}
                 className="flex flex-col gap-2 mb-4"
               >
                 <div className="flex items-center gap-2 text-[11px] text-slate-400 font-bold uppercase tracking-widest mb-1 ml-2">
                   <Send size={10} /> Варианты ответа
                 </div>
                 <div className="flex flex-wrap gap-2 justify-end">
                   {choices.map((choice: any, i: number) => (
                     <motion.button
                       key={choice.id}
                       initial={{ opacity: 0, x: 20 }}
                       animate={{ opacity: 1, x: 0 }}
                       transition={{ delay: i * 0.1 }}
                       disabled={isLoading}
                       onClick={() => performAction(nextEvent!.id, choice.id)}
                       className="px-5 py-2.5 rounded-full bg-blue-600/10 hover:bg-blue-600/30 border border-blue-500/30 text-blue-300 hover:text-white text-sm transition-all font-medium disabled:opacity-50"
                     >
                       {choice.text}
                     </motion.button>
                   ))}
                 </div>
               </motion.div>
             )}
           </AnimatePresence>

           <div className="flex items-center gap-4 bg-[#0f1118] border border-white/5 rounded-2xl p-2 pl-4 pr-3 shadow-inner">
              <Paperclip size={20} className="text-slate-400 cursor-not-allowed" />
              <div className="flex-1 py-2 text-slate-400 text-sm font-mono italic">
                {showFeedback ? "Сессия завершена." : "Безопасный ввод..."}
              </div>
              <div className={`p-2 rounded-xl transition-colors ${showFeedback ? 'bg-slate-800 text-slate-400' : 'bg-blue-600 text-white cursor-pointer hover:bg-blue-500'}`}>
                <Send size={18} />
              </div>
           </div>
        </div>
      </div>
      
      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.1);
        }
      `}</style>
    </motion.div>
  );
}
