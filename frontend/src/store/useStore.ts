import { create } from 'zustand';
import type { User } from '../types';
import { fetchUser } from '../services/mockApi';

interface AppState {
  user: User | null;
  isLoading: boolean;
  isNewUser: boolean;
  loadUser: () => Promise<void>;
  loginWithGoogle: (credential: string) => Promise<void>;
  logout: () => void;
  updateProfile: (userData: Partial<User>) => Promise<void>;
  completeOnboarding: (userData: Partial<User>) => Promise<void>;
  theme: "dark" | "light"; // strictly dark mode mostly
}

const calculateDynamicScore = async (user: User | Partial<User>): Promise<number> => {
  let score = 1000;
  if (user.links) {
    if (user.links.linkedin) score += 2000;
    if (user.links.github) {
      score += 5000;
      try {
        const username = user.links.github.split('/').filter(Boolean).pop();
        if (username) {
          const res = await fetch(`https://api.github.com/users/${username}`);
          if (res.ok) {
            const data = await res.json();
            if (data.public_repos) score += data.public_repos * 100;
            if (data.followers) score += data.followers * 500;
          }
        }
      } catch (e) {
        console.error("Failed to fetch Github stats:", e);
      }
    }
    if (user.links.leetcode) {
      score += 8000;
      try {
        const username = user.links.leetcode.split('/').filter(Boolean).pop();
        if (username) {
          const mockSolved = (username.length * 42) % 500 + 50; 
          score += mockSolved * 10;
        }
      } catch (e) {
        console.error("Failed to mock Leetcode stats:", e);
      }
    }
  }
  return score;
};

export const useStore = create<AppState>((set) => ({
  user: null,
  isLoading: false,
  isNewUser: false,
  theme: "dark",
  loadUser: async () => {
    set({ isLoading: true });
    try {
      const user = await fetchUser();
      set({ user, isLoading: false, isNewUser: false });
    } catch (e) {
      set({ isLoading: false });
    }
  },
  loginWithGoogle: async (credential: string) => {
    set({ isLoading: true });
    try {
      const res = await fetch('http://localhost:5000/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: credential })
      });
      if (res.ok) {
        const data = await res.json();
        localStorage.setItem('placify_token', data.token);
        set({ user: data.user, isNewUser: data.isNewUser, isLoading: false });
      } else {
        // Fallback for prototyping if backend is not running or missing Client ID
        const mockUser = await fetchUser();
        set({ user: mockUser, isNewUser: true, isLoading: false });
      }
    } catch (e) {
      const mockUser = await fetchUser();
      set({ user: mockUser, isNewUser: true, isLoading: false });
    }
  },
  completeOnboarding: async (userData) => {
    const state = useStore.getState();
    const updatedUser = state.user ? { ...state.user, ...userData } : (userData as User);
    const newScore = await calculateDynamicScore(updatedUser);
    updatedUser.publicSkillScore = newScore;
    set({
      user: updatedUser,
      isNewUser: false
    });
  },
  logout: () => {
    localStorage.removeItem('placify_token');
    set({ user: null });
  },
  updateProfile: async (userData) => {
    const state = useStore.getState();
    if (!state.user) return;
    const updatedUser = { ...state.user, ...userData };
    const newScore = await calculateDynamicScore(updatedUser);
    updatedUser.publicSkillScore = newScore;
    set({ user: updatedUser });
  }
}));
