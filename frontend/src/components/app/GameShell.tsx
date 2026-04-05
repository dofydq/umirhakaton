"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Bell, Mail, MessageSquare, ShieldAlert } from "lucide-react";
import { useGameStore } from "@/store/gameStore";
import { playSfx } from "@/lib/sounds";
import { pushToast } from "@/lib/toast";
import { useGameWebSocket } from "@/hooks/useGameWebSocket";
import EmailClient from "@/components/game/EmailClient";
import MessengerClient from "@/components/game/MessengerClient";
import SystemSecClient from "@/components/game/SystemSecClient";
import SystemAlert from "@/components/game/SystemAlert";
import Desktop from "@/components/game/Desktop";
import Dashboard from "@/components/game/Dashboard";
import LevelSelector from "@/components/game/LevelSelector";
import LevelComplete from "@/components/game/LevelComplete";
import BrowserClient from "@/components/game/BrowserClient";
import NotepadClient from "@/components/game/NotepadClient";
import CalculatorClient from "@/components/game/CalculatorClient";
import RecycleBinClient from "@/components/game/RecycleBinClient";
import { clearAccessToken, getAccessToken } from "@/lib/auth";

function GameEventRouter() {
  const { nextEvent } = useGameStore();

  if (!nextEvent) {
    return <LevelSelector />;
  }

  switch (nextEvent.event_type) {
    case "email":
      return <EmailClient />;
    case "messenger":
      return <MessengerClient />;
    case "system_alert":
      if (nextEvent.payload?.ui_type || nextEvent.payload?.is_configurator || nextEvent.payload?.config_options) {
        return <SystemAlert />;
      }
      return <SystemSecClient />;
    default:
      return <EmailClient />;
  }
}

function useGodMode() {
  const { setEnemyTyping, triggerEffect } = useGameStore();

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (!e.ctrlKey || !e.shiftKey) return;

      if (e.key === "1" || e.code === "Digit1") {
        e.preventDefault();
        useGameStore.setState({
          hp: 100,
          isHackerMode: false,
          isGameOver: false,
          showFeedback: false,
          lastFeedback: null,
        });
        triggerEffect("glow");
      }

      if (e.key === "2" || e.code === "Digit2") {
        e.preventDefault();
        setEnemyTyping(true);
        setTimeout(() => setEnemyTyping(false), 5000);
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [setEnemyTyping, triggerEffect]);
}

export default function GameShell() {
  const lastToastEventId = useRef<string | null>(null);
  const router = useRouter();
  const isLoading = useGameStore((s) => s.isLoading);
  const hasError = useGameStore((s) => s.hasError);
  const fetchCurrentLevel = useGameStore((s) => s.fetchCurrentLevel);
  const activeApp = useGameStore((s) => s.activeApp);
  const levelSelected = useGameStore((s) => s.levelSelected);
  const hasFetched = useGameStore((s) => s.hasFetched);
  const nextEvent = useGameStore((s) => s.nextEvent);
  const isAuthRequired = useGameStore((s) => s.isAuthRequired);
  const levelStatus = useGameStore((s) => s.levelStatus);
  const setActiveApp = useGameStore((s) => s.setActiveApp);

  useGameWebSocket();
  useGodMode();

  useEffect(() => {
    if (!nextEvent?.id || lastToastEventId.current === nextEvent.id) {
      return;
    }

    lastToastEventId.current = nextEvent.id;

    const sender = String(nextEvent.payload?.sender ?? "Security System");

    const notificationMap = {
      email: {
        title: `Новое письмо от: ${sender}`,
        description: "Проверьте почтовый клиент и оцените риск письма.",
        icon: Mail,
      },
      messenger: {
        title: `Новое сообщение от: ${sender}`,
        description: "В мессенджере появился новый запрос или подозрительный контакт.",
        icon: MessageSquare,
      },
      system_alert: {
        title: "Новое системное уведомление",
        description: "Проверьте окно System Sec и убедитесь, что тревога не фальшивая.",
        icon: ShieldAlert,
      },
    } as const;

    const toastData = notificationMap[
      nextEvent.event_type as keyof typeof notificationMap
    ] ?? {
      title: "Новое событие в симуляции",
      description: "Откройте активное приложение и продолжайте сессию.",
      icon: Bell,
    };

    playSfx("notification");
    pushToast({
      title: toastData.title,
      description: toastData.description,
      icon: toastData.icon,
      duration: 4200,
    });
  }, [nextEvent?.id]);

  useEffect(() => {
    const token = getAccessToken();

    if (!token) {
      clearAccessToken();
      router.replace("/login");
      return;
    }

    fetchCurrentLevel(true);
  }, [fetchCurrentLevel, router]);

  useEffect(() => {
    if (!isAuthRequired) {
      return;
    }

    clearAccessToken();
    router.replace("/login");
  }, [isAuthRequired, router]);

  const renderContent = () => {
    if (hasError) {
      return (
        <div className="flex items-center justify-center h-full w-full">
          <span className="text-3xl font-mono text-rose-500 font-bold animate-pulse text-center leading-relaxed">
            CRITICAL_ERROR
            <br />
            <span className="text-sm opacity-50 uppercase tracking-widest mt-2 block">
              Connection to secure server lost
            </span>
          </span>
        </div>
      );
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

    if (activeApp === "desktop") return <Desktop />;
    if (activeApp === "dashboard") return <Dashboard />;
    if (activeApp === "browser" || activeApp === "knowledge") return <BrowserClient />;
    if (activeApp === "notepad") return <NotepadClient />;
    if (activeApp === "calculator") return <CalculatorClient />;
    if (activeApp === "recycle") return <RecycleBinClient />;
    if (activeApp === "levels") return <LevelSelector />;
    if (activeApp === "mail") return <EmailClient />;
    if (activeApp === "messenger") return <MessengerClient />;
    if (activeApp === "system") {
      if (
        nextEvent?.event_type === "system_alert" &&
        (nextEvent.payload?.ui_type ||
          nextEvent.payload?.is_configurator ||
          nextEvent.payload?.config_options)
      ) {
        return <SystemAlert />;
      }

      return <SystemSecClient />;
    }

    if (activeApp === "game") {
      if (!levelSelected) return <Desktop />;
      if (levelStatus === "completed") return <LevelComplete />;
      return <GameEventRouter />;
    }

    return <Desktop />;
  };

  return <>{renderContent()}</>;
}
