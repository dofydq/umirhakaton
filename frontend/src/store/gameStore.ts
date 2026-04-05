import { create } from 'zustand';
import { apiClient } from '@/lib/api';
import { playSfx } from '@/lib/sounds';
import { clearAccessToken, setAccessToken } from '@/lib/auth';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
export type AppView = 'desktop' | 'mail' | 'dashboard' | 'levels' | 'game' | 'messenger' | 'system' | 'knowledge' | 'notepad' | 'calculator' | 'browser' | 'recycle';

export interface HackerPayload {
  terminal: string;
}

export interface Choice {
  id: string;
  text: string;
  hp_delta: number;
  rep_delta: number;
  feedback_text: string;
  hacker_view_payload?: HackerPayload | null;
}

export interface HistoryItem {
  event_id: string;
  event_type: string;
  payload: Record<string, any>;
  choice_text: string;
  is_correct: boolean;
  timestamp: string;
}

export interface GameEvent {
  id: string;
  event_type: string;
  order_index: number;
  payload: Record<string, any>;
  choices: Choice[];
  cwe_owasp_tag?: string;
}

// ---------------------------------------------------------------------------
// State shape
// ---------------------------------------------------------------------------
export interface GameState {
  // Core stats
  hp: number;
  reputation: number;

  // Navigation
  activeApp: AppView;
  activeEventId: string | null;
  nextEvent: GameEvent | null;
  history: HistoryItem[];

  // Level
  levelId: string | null;
  backgroundKey: string;
  levelSelected: boolean;

  // Loading states
  isLoading: boolean;
  hasError: boolean;
  hasFetched: boolean;

  // Game phases
  isGameOver: boolean;
  isHackerMode: boolean;           // Terminal "Hacker View" overlay
  hackerPayload: HackerPayload | null;
  lastFeedback: string | null;
  lastAttackLabel: string | null;
  lastAttackTheory: string | null;
  lastPreventionRule: string | null;
  isLastActionCorrect: boolean;
  showFeedback: boolean;
  isAuthRequired: boolean;

  // WebSocket / real-time
  isEnemyTyping: boolean;
  isHackerTyping: boolean;         // alias kept for Monitor.tsx compatibility

  // Visual FX
  isSystemGlitch: boolean;
  currentHackEffect: 'ransomware' | 'data_steal' | 'privacy_leak' | null;
  isShaking: boolean;
  isGlowing: boolean;
  hoveredUrl: string | null;
  levelStatus: 'in_progress' | 'completed' | 'failed' | null;
  showLevelComplete: boolean;
  levels: any[];

  // Actions — UI
  setActiveApp: (app: AppView) => void;
  startLevel: (levelId: string) => Promise<void>;
  setActiveEventId: (id: string | null) => void;
  setHoveredUrl: (url: string | null) => void;
  setEnemyTyping: (v: boolean) => void;
  setHackerTyping: (v: boolean) => void;    // alias for WebSocket hook
  triggerEffect: (type: 'shake' | 'glow' | 'glitch') => void;
  setHackerMode: (v: boolean) => void;
  setHackEffect: (effect: 'ransomware' | 'data_steal' | 'privacy_leak' | null) => void;
  closeFeedback: () => void;
  resolveThreat: () => Promise<void>;

  // Actions — game
  fetchCurrentLevel: (force?: boolean) => Promise<void>;
  fetchLevels: () => Promise<void>;
  performAction: (eventId: string, choiceId: string, extra?: Record<string, any>) => Promise<void>;
  restartLevel: () => Promise<void>;
  login: (credentials: FormData) => Promise<void>;
  register: (details: any) => Promise<void>;
  logout: () => void;
  setAuthRequired: (v: boolean) => void;
  exitLevel: () => void;
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------
const L1_ID = '11111111-1111-1111-1111-111111111111';

export const useGameStore = create<GameState>((set, get) => ({
  hp: 100,
  reputation: 0,
  levelId: null,
  backgroundKey: 'office',
  levelSelected: false,
  activeApp: 'desktop',
  activeEventId: null,
  nextEvent: null,
  isLoading: false,
  hasError: false,
  hasFetched: false,
  isGameOver: false,
  isHackerMode: false,
  hackerPayload: null,
  lastFeedback: null,
  lastAttackLabel: null,
  isLastActionCorrect: true,
  showFeedback: false,
  isAuthRequired: false,
  isEnemyTyping: false,
  isHackerTyping: false,
  isSystemGlitch: false,
  currentHackEffect: null,
  isShaking: false,
  isGlowing: false,
  hoveredUrl: null,
  lastAttackTheory: null,
  lastPreventionRule: null,
  levelStatus: null,
  showLevelComplete: false,
  levels: [],
  history: [],

  // ---- UI setters ----
  setActiveApp: (activeApp: AppView) => set({ activeApp }),
  startLevel: async (levelId: string) => {
    set({ isLoading: true });
    try {
      await apiClient(`/api/v1/game/${levelId}/start`, { method: 'POST' });
      set({ levelId, levelSelected: true, hasFetched: false, showLevelComplete: false });
      await get().fetchCurrentLevel(true);
    } catch (e) {
      console.error('[gameStore] startLevel error', e);
      set({ isLoading: false });
    }
  },
  setActiveEventId: (activeEventId: string | null) => set({ activeEventId }),
  setHoveredUrl: (hoveredUrl: string | null) => set({ hoveredUrl }),
  setEnemyTyping: (isEnemyTyping) => {
    set({ isEnemyTyping, isHackerTyping: isEnemyTyping });
  },
  setHackerTyping: (v: boolean) => set({ isHackerTyping: v, isEnemyTyping: v }),
  setHackerMode: (isHackerMode: boolean) => set({ isHackerMode }),
  setHackEffect: (currentHackEffect) => set({ currentHackEffect }),
  closeFeedback: () => {
    const isLevel1Fail = get().levelId === L1_ID && !get().isLastActionCorrect;
    const wasAlreadyInHackerMode = get().isHackerMode;

    set({ 
      showFeedback: false, 
      lastFeedback: null, 
      lastAttackLabel: null, 
      lastAttackTheory: null, 
      lastPreventionRule: null 
    });

    if (isLevel1Fail && !wasAlreadyInHackerMode) {
      set({ isHackerMode: true });
    }
  },

  resolveThreat: async () => {
    set({ 
      isHackerMode: false, 
      hackerPayload: null,
      isLastActionCorrect: true, // Reset so loop doesn't re-trigger
      isLoading: true 
    });
    try {
      await get().fetchCurrentLevel(true);
    } catch (e) {
      console.error('[gameStore] resolveThreat error', e);
    } finally {
      set({ isLoading: false });
    }
  },

  fetchLevels: async () => {
    try {
      const data = await apiClient('/api/v1/game/levels');
      set({ levels: data });
    } catch (e) {
      console.error('[gameStore] fetchLevels error', e);
    }
  },

  triggerEffect: (type: 'shake' | 'glow' | 'glitch') => {
    if (type === 'shake' || type === 'glitch') {
      set({ isShaking: true });
      setTimeout(() => set({ isShaking: false }), 600);
    }
    if (type === 'glow') {
      set({ isGlowing: true });
      setTimeout(() => set({ isGlowing: false }), 1200);
    }
  },

  // ---- Fetch state ----
  fetchCurrentLevel: async (force = false) => {
    if (get().hasFetched && !force) return;

    set({ isLoading: true, hasError: false, hasFetched: true });
    try {
      let data: any;
      try {
        data = await apiClient('/api/v1/game/state');
      } catch (err: any) {
        // Handle unauthorized access
        if (err?.message?.includes('401')) {
          set({
            isAuthRequired: true,
            isLoading: false,
            hasFetched: false,
            hasError: false,
            nextEvent: null,
            levelSelected: false,
          });
          return;
        } else {
          throw err;
        }
      }

      const hasLevel = !!data.level_id;
      const nextEvent = data.next_event;
      let nextApp: AppView = get().activeApp;
      
      if (data.status === 'completed') {
        nextApp = 'desktop';
      } else if (!hasLevel) {
        nextApp = get().activeApp === 'desktop' ? 'desktop' : 'levels';
      } else if (get().activeApp === 'levels') {
        // Auto-route to the matching app for the current event
        if (nextEvent?.event_type === 'email') nextApp = 'mail';
        else if (nextEvent?.event_type === 'messenger') nextApp = 'messenger';
        else if (nextEvent?.event_type === 'system_alert') nextApp = 'system';
        else nextApp = 'mail';
      }

      // Merge background_history with actual session history
      const serverHistory = data.history || [];
      const status = data.status || 'in_progress';

      set({
        hp: data.current_hp ?? 100,
        reputation: data.current_rep ?? 0,
        levelId: data.level_id ?? null,
        backgroundKey: data.background_key ?? 'office',
        levelSelected: hasLevel,
        nextEvent: data.next_event ?? null,
        levelStatus: status,
        history: data.history ?? [],
        backgroundHistory: data.background_history ?? [],
        hasFetched: true,
        isLoading: false,
        activeApp: nextApp, // ПРИМЕНЯЕМ РАССЧИТАННОЕ ПРИЛОЖЕНИЕ (НАПР. DESKTOP ПРИ ЗАВЕРШЕНИИ)
      });

    } catch (e) {
      console.error('[gameStore] fetchCurrentLevel error', e);
      set({ hasError: true, isLoading: false });
    }
  },

  // ---- Perform action ----
  performAction: async (eventId: string, choiceId: string, extra?: Record<string, any>) => {
    set({ isLoading: true });
    try {
      const result = await apiClient('/api/v1/game/action', {
        method: 'POST',
        body: JSON.stringify({ event_id: eventId, choice_id: choiceId, ...(extra || {}) }),
      });

      const newHp = Math.max(0, (get().hp) + (result.hp_delta ?? 0));
      const newRep = get().reputation + (result.rep_delta ?? 0);

      // --- Damage taken: show Hacker Glitch or Terminal View ---
      if ((result.hp_delta ?? 0) < 0 || !result.is_correct) {
        playSfx('error');
        const currentLevelId = get().levelId;

        // --- LEVEL 1 SPECIAL LOGIC: 1s Shock + Feedback Modal ---
        if (currentLevelId === L1_ID) {
          set({ 
            isSystemGlitch: true,
            isShaking: true,
            hp: newHp,
            reputation: newRep,
            isLastActionCorrect: result.is_correct ?? false,
            isLoading: false,
          });

          setTimeout(() => {
            set({
              isSystemGlitch: false,
              isShaking: false,
              lastFeedback: result.feedback_text ?? null,
              lastAttackLabel: result.attack_label ?? null,
              lastAttackTheory: result.attack_theory ?? null,
              lastPreventionRule: result.prevention_rule ?? null,
              showFeedback: true,
              hackerPayload: result.hacker_view_payload || { terminal: result.feedback_text || "SYSTEM COMPROMISED." },
            });
          }, 350);
          return; // Skip standard flow
        }

        // --- Standard Logic for Other Levels: 3.5s Glitch + Modal ---
        const effects: ('ransomware' | 'data_steal' | 'privacy_leak')[] = ['ransomware', 'data_steal', 'privacy_leak'];
        const randomEffect = effects[Math.floor(Math.random() * effects.length)];
        
        set({ 
          currentHackEffect: randomEffect,
          isShaking: true,
          hp: newHp,
          reputation: newRep,
          isLastActionCorrect: result.is_correct ?? false,
          isLoading: false,
        });

        get().triggerEffect('glow');

        setTimeout(async () => {
          set({
            currentHackEffect: null,
            isShaking: false,
            lastFeedback: result.feedback_text ?? null,
            lastAttackLabel: result.attack_label ?? null,
            lastAttackTheory: result.attack_theory ?? null,
            lastPreventionRule: result.prevention_rule ?? null,
            showFeedback: true,
            isHackerMode: false,
            isGameOver: newHp <= 0,
            isLoading: false,
          });
          if (newHp > 0) await get().fetchCurrentLevel(true);
        }, 1800);
      } else {
        // --- No damage: show positive feedback and advance ---
        playSfx('success');
        set({
          hp: newHp,
          reputation: newRep,
          lastFeedback: result.feedback_text ?? null,
          lastAttackLabel: result.attack_label ?? null,
          lastAttackTheory: result.attack_theory ?? null,
          lastPreventionRule: result.prevention_rule ?? null,
          isLastActionCorrect: true,
          showFeedback: true,
          isLoading: false,
        });
        await get().fetchCurrentLevel(true);
        if (get().levelStatus === 'completed') {
          set({
            activeApp: 'desktop',
            nextEvent: null,
            showFeedback: false,
            showLevelComplete: true, // ПОКАЗЫВАЕМ ЭКРАН ТРИУМФА ОДИН РАЗ
          });
        }
        // Refresh levels list so unlocked levels appear immediately
        if (get().levelStatus === 'completed') {
          await get().fetchLevels();
        }
      }
    } catch (e) {
      console.error('[gameStore] performAction error', e);
      set({ isLoading: false });
    }
  },

  // ---- Restart level ----
  restartLevel: async () => {
    set({ isLoading: true });
    const { levelId } = get();
    
    try {
      if (levelId) {
        // Backend reset for specific level
        await apiClient(`/api/v1/game/${levelId}/restart`, { method: 'POST' });
      }
      
      // Reset local state
      set({
        hp: 100,
        reputation: 0,
        levelId: null,
        backgroundKey: 'office',
        levelSelected: false,
        nextEvent: null,
        isGameOver: false,
        isHackerMode: false,
        hackerPayload: null,
        lastFeedback: null,
        lastAttackLabel: null,
        lastAttackTheory: null,
        lastPreventionRule: null,
        showFeedback: false,
        hasFetched: false,
        activeApp: 'desktop',
        activeEventId: null,
        history: [],
        isLoading: false,
      });

      // Refresh to get fresh state from server
      await get().fetchCurrentLevel(true);
    } catch (e) {
      console.error('[gameStore] restartLevel error', e);
      set({ isLoading: false });
    }
  },

  setAuthRequired: (isAuthRequired) => set({ isAuthRequired }),

  login: async (formData) => {
    set({ isLoading: true, hasError: false });
    try {
      const res = await apiClient('/api/v1/auth/login', {
        method: 'POST',
        body: formData, 
      });
      if (res.access_token) {
        setAccessToken(res.access_token);
        set({ isAuthRequired: false, hasFetched: false, hasError: false, activeApp: 'desktop' });
        await get().fetchCurrentLevel(true);
        await get().fetchLevels();
      }
    } catch (e) {
      console.error('[gameStore] login error', e);
      set({ isLoading: false });
      throw e;
    }
  },

  register: async (details) => {
    set({ isLoading: true, hasError: false });
    try {
      await apiClient('/api/v1/auth/register', {
        method: 'POST',
        body: JSON.stringify(details),
      });
      set({ isLoading: false });
    } catch (e) {
      console.error('[gameStore] register error', e);
      set({ isLoading: false });
      throw e;
    }
  },

  exitLevel: () => {
    set({
      levelStatus: null,
      levelSelected: false,
      nextEvent: null,
      activeApp: 'levels',
      isHackerMode: false,
      showFeedback: false,
      showLevelComplete: false,
      hackerPayload: null,
    });
    get().fetchLevels();
  },

  logout: () => {
    clearAccessToken();
    set({ 
      hp: 100,
      reputation: 0,
      levelId: null,
      backgroundKey: 'office',
      isAuthRequired: true, 
      hasError: false,
      hasFetched: false,
      isLoading: false,
      levelSelected: false, 
      nextEvent: null,
      activeEventId: null,
      levelStatus: null,
      isGameOver: false,
      isHackerMode: false,
      hackerPayload: null,
      lastFeedback: null,
      lastAttackLabel: null,
      lastAttackTheory: null,
      lastPreventionRule: null,
      showFeedback: false,
      isEnemyTyping: false,
      isHackerTyping: false,
      hoveredUrl: null,
      activeApp: 'desktop'
    });
  },
}));
