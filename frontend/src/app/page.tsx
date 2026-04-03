"use client";

import { useEffect } from "react";
import DeskLayout from "@/components/layout/DeskLayout";
import { useGameStore } from "@/store/gameStore";
import { playSfx } from "@/lib/sounds";
import { useGameWebSocket } from "@/hooks/useGameWebSocket";
import EmailClient from "@/components/game/EmailClient";
import MessengerClient from "@/components/game/MessengerClient";
import SystemSecClient from "@/components/game/SystemSecClient";
import Desktop from "@/components/game/Desktop";
import Dashboard from "@/components/game/Dashboard";
import LevelSelector from "@/components/game/LevelSelector";
import LevelComplete from "@/components/game/LevelComplete";
import Login from "@/components/auth/Login";
import Register from "@/components/auth/Register";
import { useState } from "react";

// ─────────────────────────────────────────────────────────────
// Route to the correct event component based on event_type
// ─────────────────────────────────────────────────────────────
function GameEventRouter() {
  const { nextEvent } = useGameStore();

  if (!nextEvent) {
    // All events in this level are done — show selector for next level
    return <LevelSelector />;
  }

  switch (nextEvent.event_type) {
    case 'email':
      return <EmailClient />;
    case 'messenger':
      return <MessengerClient />;
    case 'system_alert':
      return <SystemSecClient />;
    default:
      // Fallback to email client for unknown types
      return <EmailClient />;
  }
}

// ─────────────────────────────────────────────────────────────
// 🔒 GOD MODE — Hidden shortcuts for live demo
//   Ctrl+Shift+1 → restore HP to 100 & exit hacker mode
//   Ctrl+Shift+2 → trigger "enemy typing" notification
// ─────────────────────────────────────────────────────────────
function useGodMode() {
  const { setEnemyTyping, triggerEffect } = useGameStore();

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (!e.ctrlKey || !e.shiftKey) return;

      if (e.key === '1' || e.code === 'Digit1') {
        e.preventDefault();
        useGameStore.setState({
          hp: 100,
          isHackerMode: false,
          isGameOver: false,
          showFeedback: false,
          lastFeedback: null,
        });
        triggerEffect('glow');
        console.debug('[GOD MODE] HP restored.');
      }

      if (e.key === '2' || e.code === 'Digit2') {
        e.preventDefault();
        setEnemyTyping(true);
        setTimeout(() => setEnemyTyping(false), 5000);
        console.debug('[GOD MODE] Enemy typing triggered.');
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [setEnemyTyping, triggerEffect]);
}

// ─────────────────────────────────────────────────────────────
// Main App
// ─────────────────────────────────────────────────────────────
export default function Home() {
  const { 
    isLoading, 
    hasError, 
    fetchCurrentLevel, 
    activeApp, 
    levelSelected,
    hasFetched,
    nextEvent,
    isAuthRequired,
    setAuthRequired,
    levelStatus
  } = useGameStore();

  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  useGameWebSocket();
  useGodMode();

  // Play notification SFX when a new event arrives
  useEffect(() => {
    if (nextEvent?.id) {
      console.log("[SFX] New event arrived:", nextEvent.id);
      playSfx('notification');
    }
  }, [nextEvent?.id]);

  useEffect(() => {
    console.log("[Home] Component mounted, checking session...");
    const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
    if (!token) {
      console.log("[Home] No token found, showing auth terminal.");
      setAuthRequired(true);
    } else {
      fetchCurrentLevel();
    }
  }, [fetchCurrentLevel, setAuthRequired]); 

  const renderContent = () => {
    if (hasError) {
      return (
        <div className="flex items-center justify-center h-full w-full">
          <span className="text-3xl font-mono text-rose-500 font-bold animate-pulse text-center leading-relaxed">
            CRITICAL_ERROR<br />
            <span className="text-sm opacity-50 uppercase tracking-widest mt-2 block">
              Connection to secure server lost
            </span>
          </span>
        </div>
      );
    }

    if (isAuthRequired) {
      return authMode === 'login' 
        ? <Login onSwitch={() => setAuthMode('register')} /> 
        : <Register onSwitch={() => setAuthMode('login')} />;
    }

    if (isLoading || !hasFetched) {
      return (
        <div className="flex items-center justify-center h-full w-full">
          <div className="flex flex-col items-center gap-4">
            <span className="text-3xl font-mono text-blue-500 font-bold animate-pulse tracking-tighter">
              [SYS_LOADING...]
            </span>
            <span className="text-[10px] font-mono text-blue-500/40 uppercase tracking-[0.2em] animate-pulse">
              Initializing secure session
            </span>
          </div>
        </div>
      );
    }

    if (activeApp === 'dashboard') return <Dashboard />;
    
    // Level selection takes precedence if no level is active or manually selected
    if (!levelSelected || activeApp === 'levels') return <LevelSelector />;

    if (activeApp === 'desktop') return <Desktop />;
    if (activeApp === 'mail') return <EmailClient />;
    if (activeApp === 'messenger') return <MessengerClient />;
    if (activeApp === 'system') return <SystemSecClient />;

    // If we are in "game" mode (auto-routing), use the router
    if (activeApp === 'game') {
      if (levelStatus === 'completed') return <LevelComplete />;
      return <GameEventRouter />;
    }

    // Default fallback within a level: Desktop
    return <Desktop />;
  };

  return (
    <DeskLayout>
      {renderContent()}
    </DeskLayout>
  );
}
