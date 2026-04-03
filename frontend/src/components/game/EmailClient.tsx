import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { Mail, Clock, Reply, AlertTriangle, ShieldCheck } from 'lucide-react';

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
  const { nextEvent, activeEventId, setActiveEventId, performAction, isLoading, setActiveApp, setHoveredUrl } = useGameStore();
  const [isTypingDone, setIsTypingDone] = useState(false);
  const [showHeaders, setShowHeaders] = useState(false);
  
  const emails = nextEvent && nextEvent.event_type === 'email' ? [nextEvent] : [];

  useEffect(() => {
    if (emails.length > 0 && !activeEventId) {
      setActiveEventId(emails[0].id);
    }
  }, [emails, activeEventId, setActiveEventId]);

  const activeEmail = emails.find(e => e.id === activeEventId) || null;

  // Reset typing state when email changes
  useEffect(() => {
    setIsTypingDone(false);
    setShowHeaders(false);
  }, [activeEventId]);

  useEffect(() => {
    return () => setHoveredUrl(null);
  }, [setHoveredUrl]);

  const { showFeedback, lastFeedback } = useGameStore();
  const [showCloseButton, setShowCloseButton] = useState(false);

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
        className="w-full h-full bg-slate-900/40 backdrop-blur-md border border-white/10 rounded-2xl flex flex-col items-center justify-center text-white relative"
      >
        <button 
          onClick={() => setActiveApp('desktop')}
          className="absolute top-6 left-6 flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm text-slate-300 transition-colors border border-white/10 shadow-lg"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          Back to Desktop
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

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className="w-full h-full flex flex-col bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden text-slate-200 shadow-2xl"
    >
      {/* Universal Top Bar */}
      <div className="flex gap-2 p-3 px-6 shadow-md z-10 sticky top-0 items-center justify-between border-b border-white/5 bg-black/60">
        <div className="flex items-center gap-6">
          <button 
            onClick={() => setActiveApp('desktop')}
            className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-xs font-mono uppercase bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
            Desktop
          </button>
          <div className="text-slate-300 font-bold text-sm tracking-widest uppercase flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            Secure_Mail_v2.4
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
        <div className="p-5 border-b border-white/10 flex items-center justify-between font-mono text-[10px] tracking-[0.2em] text-slate-500 uppercase">
          <span>Secure_Mail_v2.4</span>
          <span className="bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded border border-blue-500/20">{emails.length} NEW</span>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          {emails.map((email) => (
            <div 
              key={email.id}
              onClick={() => setActiveEventId(email.id)}
              className={`p-5 border-b border-white/5 cursor-pointer transition-all duration-300 ${
                activeEventId === email.id ? 'bg-blue-500/10 border-l-4 border-l-blue-500 shadow-[inset_10px_0_20px_rgba(59,130,246,0.05)]' : 'hover:bg-white/5'
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <span className={`font-bold text-xs truncate pr-2 ${activeEventId === email.id ? 'text-white' : 'text-slate-400'}`}>
                  {email.payload?.sender || "Unknown Sender"}
                </span>
                <span className="text-[10px] text-slate-600 flex items-center shrink-0"><Clock className="w-3 h-3 mr-1"/> {email.payload?.time || "Now"}</span>
              </div>
              <div className={`text-xs truncate w-full ${activeEventId === email.id ? 'text-slate-200' : 'text-slate-500'}`}>
                {email.payload?.subject || "No Subject"}
              </div>
            </div>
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
                       {activeEmail.payload?.subject || "Encrypted Message Contents"}
                     </h2>
                     <div className="p-2 bg-rose-500/20 rounded-lg border border-rose-500/30">
                       <AlertTriangle className="w-5 h-5 text-rose-500" />
                     </div>
                   </div>
                   <div className="space-y-1 font-mono text-[10px] text-slate-500 uppercase tracking-widest">
                     <div className="flex gap-4"><span className="text-blue-500 w-8">From:</span> {activeEmail.payload?.sender}</div>
                     <div className="flex gap-4"><span className="text-blue-500 w-8">To:</span> security_op_04@corp.net</div>
                   </div>
                 </div>
                 
                 {activeEmail.payload?.headers && (
                   <button 
                     onClick={() => setShowHeaders(!showHeaders)}
                     className={`px-3 py-1.5 rounded border text-[10px] font-mono transition-all flex items-center gap-2 ${
                       showHeaders 
                       ? 'bg-blue-500/20 border-blue-500 text-blue-400' 
                       : 'bg-white/5 border-white/10 text-slate-500 hover:text-white'
                     }`}
                   >
                     <ShieldCheck size={12} />
                     {showHeaders ? 'Hide Technical Data' : 'Show Technical Data'}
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
                           <div className="text-[9px] text-slate-500 font-bold uppercase tracking-widest mb-1">{key}</div>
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
                      <div className="text-[10px] uppercase tracking-widest text-slate-500 mb-2">// FEEDBACK_REPORT</div>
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
                        Complete Task & Return to Desktop
                      </motion.button>
                    )}
                  </motion.div>
                ) : (
                  <div className="space-y-6">
                    <Typewriter 
                      text={activeEmail.payload?.payload || activeEmail.payload?.body || ""} 
                      speed={20} 
                      onComplete={() => setIsTypingDone(true)}
                    />

                    {primaryLink && (
                      <div className="rounded-2xl border border-blue-500/20 bg-blue-500/5 p-4">
                        <div className="text-[10px] uppercase tracking-widest text-slate-500 mb-2 font-mono">
                          External Link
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
                {isTypingDone && activeEmail.choices && (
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
                        <Reply className="w-4 h-4 text-slate-500 group-hover:text-blue-400 group-hover:-translate-x-1 transition-all" />
                        <span className="relative z-10">{choice.text}</span>
                        <div className="absolute inset-0 bg-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-slate-600 font-mono text-xs tracking-widest animate-pulse uppercase">
              // NO_MESSAGE_SELECTED_SYSTEM_IDLE
            </div>
          )}
        </AnimatePresence>
      </div>
      </div>
    </motion.div>
  );
}
