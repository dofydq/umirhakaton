'use client';

import React, { memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import StatusBar from '@/components/game/StatusBar';
import HackerConsole from '@/components/game/HackerConsole';
import GameOverScreen from '@/components/game/GameOverScreen';
import FeedbackModal from '@/components/game/FeedbackModal';
import HackerGlitchOverlay from '@/components/game/HackerGlitchOverlay';
import LevelComplete from '@/components/game/LevelComplete';

const LinkStatusBar = memo(function LinkStatusBar() {
  const hoveredUrl = useGameStore((s) => s.hoveredUrl);
  if (!hoveredUrl) return null;

  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 10, opacity: 0 }}
      className="absolute bottom-4 left-4 z-50 max-w-[300px] truncate rounded border border-white/10 bg-black/85 px-3 py-1 font-mono text-[10px] text-blue-400 backdrop-blur-md"
    >
      <span className="mr-2 text-white/40">Link:</span>
      {hoveredUrl}
    </motion.div>
  );
});

// Компонент обертки для контента, чтобы избежать лишних рендеров при изменении эффектов монитора
const MonitorContent = memo(function MonitorContent({ children }: { children: React.ReactNode }) {
  const isHackerMode = useGameStore((s) => s.isHackerMode);
  const isGameOver = useGameStore((s) => s.isGameOver);
  const activeApp = useGameStore((s) => s.activeApp);
  const isLevelCompleted = useGameStore((s) => s.showLevelComplete && (activeApp === 'game' || activeApp === 'desktop'));

  return (
    <>
      {!isHackerMode && !isGameOver && !isLevelCompleted && <StatusBar />}
      <div className="h-full w-full pt-12">
        <AnimatePresence mode="wait">
          {isLevelCompleted ? (
            <LevelComplete key="complete" />
          ) : isGameOver ? (
            <GameOverScreen key="gameover" />
          ) : isHackerMode ? (
            <HackerConsole key="hacker" />
          ) : (
            <motion.div
              key="desktop"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="h-full w-full"
            >
              {children}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
});

export default function Monitor({ children }: { children: React.ReactNode }) {
  // Точечные селекторы для минимизации рендеров
  const isShaking = useGameStore((s) => s.isShaking);
  const isGlowing = useGameStore((s) => s.isGlowing);
  const currentHackEffect = useGameStore((s) => s.currentHackEffect);
  const isSystemGlitch = useGameStore((s) => s.isSystemGlitch);
  const showLevelComplete = useGameStore((s) => s.showLevelComplete);

  return (
    <motion.div
      className={`relative h-full w-full rounded-[40px] border-[2px] border-slate-700/50 bg-slate-800 p-[12px] shadow-[0_0_100px_rgba(0,0,0,0.8)] transition-all ${
        currentHackEffect || isSystemGlitch ? 'animate-shake ring-4 ring-red-500/50' : ''
      } will-change-transform`}
      animate={isShaking && !currentHackEffect && !isSystemGlitch ? { x: [0, -10, 10, -8, 8, -4, 4, 0] } : {}}
      transition={{ duration: 0.5 }}
    >
      <AnimatePresence>
        {isGlowing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none absolute inset-0 z-20 rounded-[40px] border-[4px] border-rose-500/60 shadow-[0_0_80px_rgba(244,63,94,0.7)]"
          />
        )}
      </AnimatePresence>

      <div
        className="relative h-full w-full overflow-hidden rounded-[30px] border-4 border-black/40 bg-[#0f172a] shadow-inner transition-all duration-75"
        style={{ filter: isSystemGlitch ? 'invert(1) hue-rotate(90deg)' : 'none' }}
      >
        {/* Фоновые слои - вынесены из основного цикла анимаций */}
        <div className="absolute inset-0 z-10 bg-[url('data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PScwIDAgMjAwIDIwMCcgeG1sbnM9J2h0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnJz4KICA8ZmlsdGVyIGlkPSdub2lzZSc+CiAgICA8ZmVUdXJidWxlbmNlIHR5cGU9J2ZyYWN0YWxOb2lzZScgYmFzZUZyZXF1ZW5jeT0nMC42NScgbnVtT2N0YXZlcz0nMycgc3RpdGNoVGlsZXM9J3N0aXRjaCcvPgogIDwvZmlsdGVyPgogIDxyZWN0IHdpZHRoPScxMDAlJyBoZWlnaHQ9JzEwMCUnIGZpbHRlcj0ndXJsKCNub2lzZSkvPgo8L3N2Zz4=')] opacity-[0.03] mix-blend-overlay pointer-events-none" />
        <div className="absolute inset-0 z-10 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%),linear-gradient(90deg,rgba(255,0,0,0.02),rgba(0,255,0,0.01),rgba(0,0,255,0.02))] bg-[length:100%_4px,3px_100%] pointer-events-none" />

        <MonitorContent children={children} />

        {/* Только если экран триумфа НЕ активен, показываем обычный фидбек */}
        {!showLevelComplete && <FeedbackModal />}
        <HackerGlitchOverlay isActive={!!currentHackEffect} hackType={currentHackEffect} />
        <LinkStatusBar />
      </div>

      <div className="absolute -bottom-8 left-1/2 -z-10 h-8 w-3/4 -translate-x-1/2 rounded-full bg-black/40 blur-xl" />
    </motion.div>
  );
}
