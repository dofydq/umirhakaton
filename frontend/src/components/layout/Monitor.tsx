'use client';
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import StatusBar from '@/components/game/StatusBar';
import HackerConsole from '@/components/game/HackerConsole';
import GameOverScreen from '@/components/game/GameOverScreen';
import FeedbackModal from '@/components/game/FeedbackModal';
import HackerGlitchOverlay from '@/components/game/HackerGlitchOverlay';

const LinkStatusBar = () => {
  const { hoveredUrl } = useGameStore();
  if (!hoveredUrl) return null;
  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 10, opacity: 0 }}
      className="absolute bottom-4 left-4 z-50 bg-black/85 backdrop-blur-md border border-white/10 px-3 py-1 rounded text-[10px] font-mono text-blue-400 max-w-[300px] truncate"
    >
      <span className="text-white/40 mr-2">Link:</span>
      {hoveredUrl}
    </motion.div>
  );
};

export default function Monitor({ children }: { children: React.ReactNode }) {
  const { 
    isShaking, 
    isGlowing, 
    isHackerMode, 
    isGameOver, 
    isHackerTyping, 
    isEnemyTyping,
    currentHackEffect,
    isSystemGlitch
  } = useGameStore();

  return (
    <motion.div
      className={`relative w-full h-full p-[12px] bg-slate-800 rounded-[40px] shadow-[0_0_100px_rgba(0,0,0,0.8)] border-[2px] border-slate-700/50 transition-all ${
        (currentHackEffect || isSystemGlitch) ? 'animate-shake ring-4 ring-red-500/50' : ''
      }`}
      animate={isShaking && !currentHackEffect && !isSystemGlitch ? { x: [0, -10, 10, -8, 8, -4, 4, 0] } : {}}
      transition={{ duration: 0.5 }}
    >
      {/* Outer Case Red Glow on damage */}
      <AnimatePresence>
        {isGlowing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 rounded-[40px] shadow-[0_0_80px_rgba(244,63,94,0.7)] border-[4px] border-rose-500/60 z-20 pointer-events-none"
          />
        )}
      </AnimatePresence>

      {/* Internal screen */}
      <div 
        className="relative w-full h-full bg-[#0f172a] rounded-[30px] overflow-hidden border-4 border-black/40 shadow-inner transition-all duration-75"
        style={{
          filter: isSystemGlitch ? 'invert(1) hue-rotate(90deg)' : 'none'
        }}
      >

        {/* Scanlines & Noise */}
        <div className="absolute inset-0 pointer-events-none z-10 opacity-[0.04] mix-blend-overlay bg-[url('data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PScwIDAgMjAwIDIwMCcgeG1sbnM9J2h0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnJz4KICA8ZmlsdGVyIGlkPSdub2lzZSc+CiAgICA8ZmVUdXJidWxlbmNlIHR5cGU9J2ZyYWN0YWxOb2lzZScgYmFzZUZyZXF1ZW5jeT0nMC42NScgbnVtT2N0YXZlcz0nMycgc3RpdGNoVGlsZXM9J3N0aXRjaCcvPgogIDwvZmlsdGVyPgogIDxyZWN0IHdpZHRoPScxMDAlJyBoZWlnaHQ9JzEwMCUnIGZpbHRlcj0ndXJsKCNub2lzZSkvPgo8L3N2Zz4=')]" />
        <div className="absolute inset-0 pointer-events-none z-10 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%),linear-gradient(90deg,rgba(255,0,0,0.03),rgba(0,255,0,0.01),rgba(0,0,255,0.03))] bg-[length:100%_4px,3px_100%]" />

        {/* Status Bar (hidden when hacker/game-over) */}
        {!isHackerMode && !isGameOver && <StatusBar />}

        {/* Main content */}
        <div className="w-full h-full pt-12">
          <AnimatePresence mode="wait">
            {isGameOver ? (
              <GameOverScreen key="gameover" />
            ) : isHackerMode ? (
              <HackerConsole key="hacker" />
            ) : (
              <motion.div
                key="desktop"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="w-full h-full p-4"
              >
                {children}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Feedback Modal — rendered on top of everything */}
        <FeedbackModal />

        {/* Hacker Glitch Overlay for Consequence Engine */}
        <HackerGlitchOverlay 
          isActive={!!currentHackEffect} 
          hackType={currentHackEffect} 
        />

        {/* Enemy Typing notification */}
        <AnimatePresence>
          {(isEnemyTyping || isHackerTyping) && !isHackerMode && !isGameOver && (
            <motion.div
              initial={{ opacity: 0, y: 20, x: -20 }}
              animate={{ opacity: 1, y: 0, x: 0 }}
              exit={{ opacity: 0, scale: 0.85 }}
              className="absolute bottom-12 right-5 flex items-center gap-3 bg-black/85 border border-emerald-500/30 px-4 py-2.5 rounded-2xl shadow-[0_0_20px_rgba(16,185,129,0.15)] z-50 backdrop-blur-md"
            >
              <div className="w-7 h-7 rounded-full bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center">
                <span className="text-emerald-500 font-bold text-[9px] uppercase">UNK</span>
              </div>
              <div>
                <p className="text-[10px] text-slate-400 font-mono">Алексей (Бухгалтерия)</p>
                <div className="flex gap-1 items-center h-4 mt-0.5">
                  {[0, 0.2, 0.4].map((delay, i) => (
                    <motion.span
                      key={i}
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{ repeat: Infinity, duration: 1, delay }}
                      className="w-1.5 h-1.5 bg-emerald-400 rounded-full"
                    />
                  ))}
                  <span className="text-[9px] text-emerald-500/60 font-mono ml-1">печатает...</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Link Status Bar */}
        <LinkStatusBar />
      </div>

      {/* Monitor stand shadow */}
      <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-3/4 h-8 bg-black/40 blur-xl rounded-full -z-10" />
    </motion.div>
  );
}
