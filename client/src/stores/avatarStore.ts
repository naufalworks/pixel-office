import { create } from 'zustand';
import { config } from '../config';

interface AvatarState {
  avatars: any[];
  loading: boolean;
  fetchAvatars: () => Promise<void>;
  addAvatar: (data: any) => Promise<any>;
  deleteAvatar: (id: string) => Promise<void>;
}

export const useAvatarStore = create<AvatarState>((set) => ({
  avatars: [],
  loading: false,

  fetchAvatars: async () => {
    set({ loading: true });
    const res = await fetch(`${config.apiBase}/avatars`);
    const avatars = await res.json();
    set({ avatars, loading: false });
  },

  addAvatar: async (data) => {
    const res = await fetch(`${config.apiBase}/avatars`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const avatar = await res.json();
    set((state) => ({ avatars: [...state.avatars, avatar] }));
    return avatar;
  },

  deleteAvatar: async (id: string) => {
    await fetch(`${config.apiBase}/avatars/${id}`, { method: 'DELETE' });
    set((state) => ({ avatars: state.avatars.filter((a) => a.id !== id) }));
  },
}));
