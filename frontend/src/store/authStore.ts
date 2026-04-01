import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AuthState {
  token:    string | null
  username: string | null
  language: string | null
  setAuth:  (token: string, username: string) => void
  setLanguage: (lang: string) => void
  logout:   () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token:    null,
      username: null,
      language:    null,
      setAuth:     (token, username) => set({ token, username }),
      setLanguage: (lang) => set({ language: lang }),
      logout:   () => set({ token: null, username: null }),
    }),
    { name: 'auth' },
  ),
);