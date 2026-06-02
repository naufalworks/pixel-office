import { create } from 'zustand';
import { config } from '../config';

interface MailState {
  mails: any[];
  unreadCount: number;
  fetchMails: () => Promise<void>;
  fetchUnreadCount: () => Promise<void>;
  markRead: (id: string) => Promise<void>;
  deleteMail: (id: string) => Promise<void>;
}

export const useMailStore = create<MailState>((set) => ({
  mails: [],
  unreadCount: 0,

  fetchMails: async () => {
    const res = await fetch(`${config.apiBase}/mail`);
    const mails = await res.json();
    set({ mails });
  },

  fetchUnreadCount: async () => {
    const res = await fetch(`${config.apiBase}/mail/unread-count`);
    const data = await res.json();
    set({ unreadCount: data.count });
  },

  markRead: async (id) => {
    await fetch(`${config.apiBase}/mail/${id}/read`, { method: 'PATCH' });
    set((state) => ({
      mails: state.mails.map((m) => (m.id === id ? { ...m, read: 1 } : m)),
      unreadCount: Math.max(0, state.unreadCount - 1),
    }));
  },

  deleteMail: async (id) => {
    await fetch(`${config.apiBase}/mail/${id}`, { method: 'DELETE' });
    set((state) => ({
      mails: state.mails.filter((m) => m.id !== id),
    }));
  },
}));
