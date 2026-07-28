import { create } from 'zustand';
import { logoutFromFirebase } from '@/features/auth/services/authService';
import type { User, UserRole } from '@/shared/types';

interface AuthStore {
  user: User | null;
  emailVerified: boolean;
  loading: boolean;
  error: string | null;
  setUser: (user: User | null) => void;
  setEmailVerified: (verified: boolean) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  logout: () => Promise<void> | void;
  hasRole: (role: UserRole) => boolean;
  isAuthenticated: () => boolean;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  emailVerified: false,
  loading: true,
  error: null,
  setUser: (user) => set({ user, error: null }),
  setEmailVerified: (emailVerified) => set({ emailVerified }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  logout: async () => {
    await logoutFromFirebase();
    set({ user: null, emailVerified: false });
  },
  hasRole: (role) => get().user?.role === role,
  isAuthenticated: () => get().user !== null,
}));
