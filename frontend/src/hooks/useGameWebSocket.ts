import { useEffect, useRef } from 'react';
import { useGameStore } from '@/store/gameStore';

export function useGameWebSocket() {
  const ws = useRef<WebSocket | null>(null);
  const pingRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const { setEnemyTyping, triggerEffect } = useGameStore();

  useEffect(() => {
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

    const connect = () => {
      const token = localStorage.getItem('access_token');
      if (!token) return;

      // Формируем базовый URL для сокета. По умолчанию используем текущий origin.
      let apiBase = process.env.NEXT_PUBLIC_API_URL;
      
      if (!apiBase && typeof window !== 'undefined') {
        apiBase = window.location.origin;
      }
      
      // Заменяем протокол на ws/wss в зависимости от текущего (http/https)
      const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsHost = apiBase ? apiBase.replace(/^https?:\/\//, '') : window.location.host;
      
      const wsUrl = `${wsProtocol}//${wsHost}/api/v1/ws/${token}`;
      ws.current = new WebSocket(wsUrl);

      ws.current.onopen = () => {
        // Heartbeat — also triggers HACKER_TYPING event from server for demo
        pingRef.current = setInterval(() => {
          if (ws.current?.readyState === WebSocket.OPEN) {
            ws.current.send(JSON.stringify({ type: 'ping' }));
          }
        }, 30_000);
      };

      ws.current.onmessage = (ev) => {
        try {
          const msg = JSON.parse(ev.data as string);

          if (msg.type === 'HACKER_TYPING' || msg.event === 'enemy_typing') {
            setEnemyTyping(true);
            const duration = Number(msg.duration) || 4000;
            setTimeout(() => setEnemyTyping(false), duration);
          } else if (msg.type === 'hacker_action') {
            triggerEffect(msg.payload?.effect ?? 'glitch');
          }
        } catch {
          // ignore parse errors
        }
      };

      ws.current.onclose = () => {
        if (pingRef.current) clearInterval(pingRef.current);
        reconnectTimer = setTimeout(connect, 6_000);
      };

      ws.current.onerror = () => {
        ws.current?.close();
      };
    };

    // Small delay so auth token is available
    const initTimer = setTimeout(connect, 1_500);

    return () => {
      clearTimeout(initTimer);
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (pingRef.current) clearInterval(pingRef.current);
      ws.current?.close();
    };
  }, [setEnemyTyping, triggerEffect]);
}
