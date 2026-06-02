import { create } from 'zustand';
import { config } from '../config';
import type { ChatMessage } from 'pixel-office-shared/types';

interface ChatState {
  messages: Record<string, ChatMessage[]>;
  sending: boolean;
  loading: boolean;
  error: string | null;
  sendMessage: (avatarId: string, message: string) => Promise<string>;
  loadHistory: (avatarId: string) => Promise<void>;
}

export const useChatStore = create<ChatState>((set, get) => ({
  messages: {},
  sending: false,
  loading: false,
  error: null,

  sendMessage: async (avatarId, message) => {
    const tempId = crypto.randomUUID();
    set((state) => ({
      messages: {
        ...state.messages,
        [avatarId]: [...(state.messages[avatarId] || []), { role: 'user' as const, content: message, id: tempId } as ChatMessage],
      },
      sending: true,
    }));

    try {
      const res = await fetch(`${config.apiBase}/chat/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ avatarId, message }),
      });
      if (!res.ok) {
        const error = await res.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(error.error || `Failed: ${res.status}`);
      }
      const data = await res.json();

      set((state) => ({
        messages: {
          ...state.messages,
          [avatarId]: [...(state.messages[avatarId] || []), { role: 'assistant' as const, content: data.reply }],
        },
        sending: false,
      }));

      return data.reply;
    } catch (err) {
      // Rollback: remove the optimistic user message on failure
      set((state) => {
        const msgs = state.messages[avatarId] || [];
        const filtered = msgs.filter(m => m.role !== 'user' || m.content !== message);
        // If no exact match found (edge case), remove the last user message
        const final = filtered.length === msgs.length ? msgs.slice(0, -1) : filtered;
        return {
          messages: { ...state.messages, [avatarId]: final },
          sending: false,
          error: err instanceof Error ? err.message : 'Failed to send message',
        };
      });
      return 'Connection lost... *static*';
    }
  },

  loadHistory: async (avatarId) => {
    set({ loading: true, error: null });
    try {
      const res = await fetch(`${config.apiBase}/chat/history/${avatarId}`);
      if (!res.ok) throw new Error(`Failed to load history: ${res.status}`);
      const memories = await res.json();
      set((state) => ({
        messages: {
          ...state.messages,
          [avatarId]: memories.map((m: { role: string; content: string }) => ({ role: m.role as 'user' | 'assistant' | 'system', content: m.content })),
        },
        loading: false,
      }));
    } catch (err) {
      console.error('loadHistory error:', err);
      set({ loading: false, error: 'Failed to load chat history' });
    }
  },
}));
