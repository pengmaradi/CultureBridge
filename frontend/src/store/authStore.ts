import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { type AuthState } from '@/utils/types';

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      username: null,
      language: null,
      setAuth: (token, username) => set({ token, username }),
      setLanguage: (lang) => set({ language: lang }),
      logout: () => set({ token: null, username: null }),
    }),
    { name: 'auth' },
  ),
);
