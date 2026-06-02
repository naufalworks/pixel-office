import { create } from 'zustand';
import { config } from '../config';

interface ChatState {
  messages: Record<string, { role: string; content: string }[]>;
  sending: boolean;
  sendMessage: (avatarId: string, message: string) => Promise<string>;
  loadHistory: (avatarId: string) => Promise<void>;
}

export const useChatStore = create<ChatState>((set, get) => ({
  messages: {},
  sending: false,

  sendMessage: async (avatarId, message) => {
    set((state) => ({
      messages: {
        ...state.messages,
        [avatarId]: [...(state.messages[avatarId] || []), { role: 'user', content: message }],
      },
      sending: true,
    }));

    try {
      const res = await fetch(`${config.apiBase}/chat/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ avatarId, message }),
      });
      const data = await res.json();

      set((state) => ({
        messages: {
          ...state.messages,
          [avatarId]: [...(state.messages[avatarId] || []), { role: 'assistant', content: data.reply }],
        },
        sending: false,
      }));

      return data.reply;
    } catch {
      set({ sending: false });
      return 'Connection lost... *static*';
    }
  },

  loadHistory: async (avatarId) => {
    const res = await fetch(`${config.apiBase}/chat/history/${avatarId}`);
    const memories = await res.json();
    set((state) => ({
      messages: {
        ...state.messages,
        [avatarId]: memories.map((m: any) => ({ role: m.role, content: m.content })),
      },
    }));
  },
}));
