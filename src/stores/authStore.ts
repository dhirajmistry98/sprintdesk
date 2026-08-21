import { create } from 'zustand';
import type { User, AuthState } from '@/types';
import { authService } from '@/services/authService';

interface AuthStoreState extends AuthState {
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  setAccessToken: (token: string) => void;
  setRefreshToken: (token: string) => void;
  setUser: (user: User | null) => void;
  setIsLoading: (loading: boolean) => void;
  validateSession: () => Promise<void>;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthStoreState>((set, get) => ({
  accessToken: null,
  refreshToken: null,
  user: null,
  isLoading: false,
  isAuthenticated: false,

  login: async (username: string, password: string) => {
    set({ isLoading: true });
    try {
      const response = await authService.login(username, password);
      const user = authService.convertAuthResponseToUser(response);

      set({
        accessToken: response.accessToken,
        refreshToken: response.refreshToken,
        user,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  logout: () => {
    authService.logout();
    set({
      accessToken: null,
      refreshToken: null,
      user: null,
      isAuthenticated: false,
    });
  },

  setAccessToken: (token: string) => {
    set({ accessToken: token });
  },

  setRefreshToken: (token: string) => {
    set({ refreshToken: token });
  },

  setUser: (user: User | null) => {
    set({ user });
  },

  setIsLoading: (loading: boolean) => {
    set({ isLoading: loading });
  },

  validateSession: async () => {
    set({ isLoading: true });
    try {
      const { refreshToken } = authService.getStoredTokens();
      let currentAccessToken = get().accessToken;

      if (!refreshToken) {
        set({ isLoading: false });
        return;
      }

      // If we don't have an access token in memory or token is expired, refresh it
      if (!currentAccessToken || authService.isTokenExpired()) {
        const newAccessToken = await authService.refreshAccessToken(refreshToken);
        set({
          accessToken: newAccessToken,
          refreshToken,
          isAuthenticated: true,
        });
      } else {
        set({
          accessToken: currentAccessToken,
          refreshToken,
          isAuthenticated: true,
        });
      }
    } catch (error) {
      authService.logout();
      set({
        accessToken: null,
        refreshToken: null,
        user: null,
        isAuthenticated: false,
      });
    } finally {
      set({ isLoading: false });
    }
  },

  clearAuth: () => {
    authService.logout();
    set({
      accessToken: null,
      refreshToken: null,
      user: null,
      isAuthenticated: false,
    });
  },
}));