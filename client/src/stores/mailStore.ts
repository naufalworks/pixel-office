import { create } from 'zustand';
import { config } from '../config';

interface Mail {
  id: string;
  avatar_id: string;
  subject: string;
  body: string;
  type: 'info' | 'success' | 'error' | 'urgent';
  read: number;
  created_at: string;
}

interface MailState {
  mails: Mail[];
  unreadCount: number;
  loading: boolean;
  error: string | null;
  fetchMails: () => Promise<void>;
  fetchUnreadCount: () => Promise<void>;
  markRead: (id: string) => Promise<void>;
  deleteMail: (id: string) => Promise<void>;
}

export const useMailStore = create<MailState>((set) => ({
  mails: [],
  unreadCount: 0,
  loading: false,
  error: null,

  fetchMails: async () => {
    set({ loading: true, error: null });
    try {
      const res = await fetch(`${config.apiBase}/mail`);
      if (!res.ok) throw new Error(`Failed to fetch mail: ${res.status}`);
      const mails = await res.json();
      set({ mails, loading: false });
    } catch (err) {
      console.error('fetchMails error:', err);
      set({ loading: false, error: 'Failed to load mail' });
    }
  },

  fetchUnreadCount: async () => {
    try {
      const res = await fetch(`${config.apiBase}/mail/unread-count`);
      if (!res.ok) throw new Error(`Failed to fetch unread count: ${res.status}`);
      const data = await res.json();
      set({ unreadCount: data.count });
    } catch (err) {
      console.error('fetchUnreadCount error:', err);
      // Silently fail — not critical
    }
  },

  markRead: async (id) => {
    try {
      const res = await fetch(`${config.apiBase}/mail/${id}/read`, { method: 'PATCH' });
      if (!res.ok) throw new Error(`Failed to mark read: ${res.status}`);
      set((state) => ({
        mails: state.mails.map((m) => (m.id === id ? { ...m, read: 1 } : m)),
        unreadCount: Math.max(0, state.unreadCount - 1),
      }));
    } catch (err) {
      console.error('markRead error:', err);
      set({ error: 'Failed to mark mail as read' });
    }
  },

  deleteMail: async (id) => {
    try {
      const res = await fetch(`${config.apiBase}/mail/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error(`Failed to delete mail: ${res.status}`);
      set((state) => {
        const deleted = state.mails.find(m => m.id === id);
        const wasUnread = deleted && !deleted.read;
        return {
          mails: state.mails.filter((m) => m.id !== id),
          unreadCount: wasUnread ? Math.max(0, state.unreadCount - 1) : state.unreadCount,
        };
      });
    } catch (err) {
      console.error('deleteMail error:', err);
      set({ error: 'Failed to delete mail' });
    }
  },
}));
