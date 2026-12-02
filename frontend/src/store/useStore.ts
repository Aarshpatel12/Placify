import { create } from 'zustand';
import type { User, SyncReport, Placify250Progress, Badge } from '../types';
import {
  API_BASE,
  getAuthToken,
  apiFetchMe,
  apiLoginDemo,
  apiLoginEmail,
  apiRegisterEmail,
  apiUpdateProfile,
  apiSyncProfiles,
  apiCompleteArenaBoss,
  apiSavePlacify250
} from '../services/api';

interface AppState {
  user: User | null;
  isLoading: boolean;
  isSyncing: boolean;
  isNewUser: boolean;
  authModalOpen: boolean;
  lastSyncReport: SyncReport | null;
  theme: 'dark' | 'light';
  setAuthModalOpen: (open: boolean) => void;
  setUser: (user: User | null) => void;
  loadUser: () => Promise<void>;
  loginWithGoogle: (credential: string, role?: 'student' | 'recruiter') => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (payload: {
    name: string;
    email: string;
    password: string;
    role: 'student' | 'recruiter';
    college?: string;
    companyName?: string;
  }) => Promise<boolean>;
  loginDemo: (role: 'student' | 'recruiter') => Promise<User | null>;
  logout: () => void;
  updateProfile: (userData: Partial<User>) => Promise<User | null>;
  syncExternalProfiles: (links?: User['links']) => Promise<{ user: User; syncReport: SyncReport } | null>;
  completeOnboarding: (userData: Partial<User>, syncNow?: boolean) => Promise<void>;
  completeArenaBoss: (bossId: string, badge?: Badge) => Promise<void>;
  savePlacify250: (progress: Placify250Progress) => Promise<void>;
}

export const useStore = create<AppState>((set, get) => ({
  user: null,
  isLoading: false,
  isSyncing: false,
  isNewUser: false,
  authModalOpen: false,
  lastSyncReport: null,
  theme: 'dark',

  setAuthModalOpen: (open) => set({ authModalOpen: open }),
  setUser: (user) => set({ user }),

  loadUser: async () => {
    const params = new URLSearchParams(window.location.search);
    const authToken = params.get('authToken');
    if (authToken) {
      localStorage.setItem('placify_token', authToken);
      params.delete('authToken');
      const remaining = params.toString();
      const nextUrl = `${window.location.pathname}${remaining ? `?${remaining}` : ''}${window.location.hash}`;
      window.history.replaceState({}, '', nextUrl);
    }

    const token = getAuthToken();
    if (!token) {
      set({ user: null, isLoading: false });
      return;
    }
    set({ isLoading: true });
    try {
      const { user } = await apiFetchMe();
      set({ user, isLoading: false, isNewUser: false });
    } catch {
      localStorage.removeItem('placify_token');
      set({ user: null, isLoading: false });
    }
  },

  loginWithGoogle: async (credential: string, role: 'student' | 'recruiter' = 'student') => {
    set({ isLoading: true });
    try {
      const res = await fetch(`${API_BASE}/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: credential, role })
      });
      if (res.ok) {
        const data = await res.json();
        localStorage.setItem('placify_token', data.token);
        set({ user: data.user, isNewUser: data.isNewUser, isLoading: false, authModalOpen: false });
      } else {
        set({ isLoading: false });
      }
    } catch {
      set({ isLoading: false });
    }
  },

  loginWithEmail: async (email: string, password: string) => {
    set({ isLoading: true });
    try {
      const data = await apiLoginEmail(email, password);
      localStorage.setItem('placify_token', data.token);
      set({ user: data.user, isNewUser: data.isNewUser, isLoading: false, authModalOpen: false });
    } catch (err) {
      set({ isLoading: false });
      throw err;
    }
  },

  registerWithEmail: async (payload) => {
    set({ isLoading: true });
    try {
      const data = await apiRegisterEmail(payload);
      localStorage.setItem('placify_token', data.token);
      set({ user: data.user, isNewUser: data.isNewUser, isLoading: false, authModalOpen: false });
      return data.isNewUser;
    } catch (err) {
      set({ isLoading: false });
      throw err;
    }
  },

  loginDemo: async (role: 'student' | 'recruiter') => {
    set({ isLoading: true });
    try {
      const data = await apiLoginDemo(role);
      localStorage.setItem('placify_token', data.token);
      set({ user: data.user, isNewUser: false, isLoading: false, authModalOpen: false });
      return data.user;
    } catch {
      set({ isLoading: false });
      return null;
    }
  },

  logout: () => {
    localStorage.removeItem('placify_token');
    set({ user: null, isNewUser: false, lastSyncReport: null });
  },

  updateProfile: async (userData) => {
    const current = get().user;
    if (!current) return null;
    try {
      const updated = await apiUpdateProfile(userData);
      set({ user: updated });
      return updated;
    } catch (err) {
      console.error('Update profile error:', err);
      const fallback = { ...current, ...userData };
      set({ user: fallback });
      return fallback;
    }
  },

  syncExternalProfiles: async (links) => {
    if (!get().user) return null;
    set({ isSyncing: true });
    try {
      const result = await apiSyncProfiles(links);
      set({ user: result.user, lastSyncReport: result.syncReport, isSyncing: false });
      return result;
    } catch (err) {
      console.error('Sync profiles error:', err);
      set({ isSyncing: false });
      return null;
    }
  },

  completeOnboarding: async (userData, syncNow = true) => {
    set({ isLoading: true });
    try {
      const updated = await apiUpdateProfile(userData);
      set({ user: updated, isNewUser: false });
      if (syncNow && (userData.links?.github || userData.links?.leetcode || userData.links?.codeforces)) {
        set({ isSyncing: true });
        try {
          const syncRes = await apiSyncProfiles(userData.links);
          set({ user: syncRes.user, lastSyncReport: syncRes.syncReport });
        } finally {
          set({ isSyncing: false });
        }
      }
    } finally {
      set({ isLoading: false });
    }
  },

  completeArenaBoss: async (bossId, badge) => {
    if (!get().user) return;
    try {
      const updated = await apiCompleteArenaBoss(bossId, badge);
      set({ user: updated });
    } catch (err) {
      console.error('Failed to record arena completion:', err);
    }
  },

  savePlacify250: async (progress) => {
    localStorage.setItem('placify250_progress', JSON.stringify(progress));
    if (!get().user) return;
    try {
      const updated = await apiSavePlacify250(progress);
      set({ user: updated });
    } catch (err) {
      console.error('Failed to sync Placify 250 progress:', err);
    }
  }
}));
