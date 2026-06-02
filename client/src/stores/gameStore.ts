import { create } from 'zustand';

export type TimeOfDay = 'morning' | 'afternoon' | 'evening' | 'night';

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'mail' | 'levelup';
  title: string;
  message: string;
}

interface GameState {
  xp: number;
  level: number;
  coins: number;
  timeOfDay: TimeOfDay;
  toasts: Toast[];
  activeBubbles: Record<string, string>;

  tickTime: () => void;
  addXp: (amount: number) => void;
  addCoins: (amount: number) => void;
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
  showBubble: (avatarId: string, text: string) => void;
  clearBubble: (avatarId: string) => void;
}

function getTimeOfDay(): TimeOfDay {
  const h = new Date().getHours();
  if (h >= 6 && h < 12) return 'morning';
  if (h >= 12 && h < 18) return 'afternoon';
  if (h >= 18 && h < 22) return 'evening';
  return 'night';
}

function loadNumber(key: string, fallback: number): number {
  try {
    const v = localStorage.getItem(`pixeloffice_${key}`);
    return v ? Number(v) : fallback;
  } catch {
    return fallback;
  }
}

function saveNumber(key: string, value: number) {
  try { localStorage.setItem(`pixeloffice_${key}`, String(value)); } catch {}
}

export const useGameStore = create<GameState>((set, get) => ({
  xp: loadNumber('xp', 0),
  level: loadNumber('level', 1),
  coins: loadNumber('coins', 0),
  timeOfDay: getTimeOfDay(),
  toasts: [],
  activeBubbles: {},

  tickTime: () => {
    set({ timeOfDay: getTimeOfDay() });
  },

  addXp: (amount) => {
    const state = get();
    let newXP = state.xp + amount;
    let newLevel = state.level;
    const xpNeeded = newLevel * 100;

    if (newXP >= xpNeeded) {
      newXP -= xpNeeded;
      newLevel += 1;
      saveNumber('level', newLevel);
      get().addToast({ type: 'levelup', title: 'Level Up!', message: `You reached level ${newLevel}!` });
    }

    saveNumber('xp', newXP);
    set({ xp: newXP, level: newLevel });
  },

  addCoins: (amount) => {
    const newCoins = get().coins + amount;
    saveNumber('coins', newCoins);
    set({ coins: newCoins });
  },

  addToast: (toast) => {
    const id = crypto.randomUUID();
    const newToast: Toast = { ...toast, id };

    set((state) => ({
      toasts: [...state.toasts.slice(-2), newToast],
    }));

    setTimeout(() => {
      get().removeToast(id);
    }, 5000);
  },

  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }));
  },

  showBubble: (avatarId, text) => {
    set((state) => ({
      activeBubbles: { ...state.activeBubbles, [avatarId]: text },
    }));

    setTimeout(() => {
      get().clearBubble(avatarId);
    }, 3500);
  },

  clearBubble: (avatarId) => {
    set((state) => {
      const { [avatarId]: _, ...rest } = state.activeBubbles;
      return { activeBubbles: rest };
    });
  },
}));
