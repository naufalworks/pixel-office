import { create } from 'zustand';
import { config } from '../config';
import type { Avatar } from 'pixel-office-shared/types';

interface AvatarState {
  avatars: Avatar[];
  loading: boolean;
  error: string | null;
  fetchAvatars: () => Promise<void>;
  addAvatar: (data: Record<string, unknown>) => Promise<Avatar | null>;
  deleteAvatar: (id: string) => Promise<void>;
}

export const useAvatarStore = create<AvatarState>((set) => ({
  avatars: [],
  loading: false,
  error: null,

  fetchAvatars: async () => {
    set({ loading: true, error: null });
    try {
      const res = await fetch(`${config.apiBase}/avatars`);
      if (!res.ok) throw new Error(`Failed to fetch avatars: ${res.status}`);
      const avatars = await res.json();
      set({ avatars, loading: false });
    } catch (err) {
      console.error('fetchAvatars error:', err);
      set({ loading: false, error: 'Failed to load avatars' });
    }
  },

  addAvatar: async (data) => {
    try {
      const res = await fetch(`${config.apiBase}/avatars`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(error.error || `Failed to add avatar: ${res.status}`);
      }
      const avatar = await res.json();
      set((state) => {
        // Prevent duplicates by checking ID
        if (state.avatars.some(a => a.id === avatar.id)) return state;
        return { avatars: [...state.avatars, avatar] };
      });
      return avatar;
    } catch (err) {
      console.error('addAvatar error:', err);
      set({ error: err instanceof Error ? err.message : 'Failed to add avatar' });
      return null;
    }
  },

  deleteAvatar: async (id: string) => {
    try {
      const res = await fetch(`${config.apiBase}/avatars/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error(`Failed to delete avatar: ${res.status}`);
      set((state) => ({ avatars: state.avatars.filter((a) => a.id !== id) }));
    } catch (err) {
      console.error('deleteAvatar error:', err);
      set({ error: 'Failed to delete avatar' });
    }
  },
}));
