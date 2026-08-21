import axios from 'axios';
import { localStorageSimulator } from '@/utils/localStorageSimulator';
import type { AuthResponse, User } from '@/types';

const API_BASE_URL = 'https://dummyjson.com';

export const authService = {
  login: async (username: string, password: string): Promise<AuthResponse> => {
    try {
      const response = await axios.post(`${API_BASE_URL}/auth/login`, {
        username,
        password,
        expiresInMins: 60,
      });

      const data: AuthResponse = response.data;

      // Store refresh token and expiry only
      localStorageSimulator.setItem('refreshToken', data.refreshToken);
      localStorageSimulator.setItem(
        'tokenExpiry',
        (Date.now() + data.expiresIn * 1000).toString()
      );

      return data;
    } catch (error) {
      throw error;
    }
  },

  logout: (): void => {
    localStorageSimulator.removeItem('refreshToken');
    localStorageSimulator.removeItem('tokenExpiry');
  },

  getStoredTokens: (): { refreshToken: string | null } => {
    return {
      refreshToken: localStorageSimulator.getItem('refreshToken'),
    };
  },

  isTokenExpired: (): boolean => {
    const expiry = localStorageSimulator.getItem('tokenExpiry');
    if (!expiry) return true;
    return Date.now() > parseInt(expiry);
  },

  refreshAccessToken: async (refreshToken: string): Promise<string> => {
    try {
      const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
        refreshToken,
        expiresInMins: 60,
      });

      const { accessToken, expiresIn } = response.data;

      localStorageSimulator.setItem(
        'tokenExpiry',
        (Date.now() + expiresIn * 1000).toString()
      );

      return accessToken;
    } catch (error) {
      localStorageSimulator.removeItem('refreshToken');
      throw error;
    }
  },

  convertAuthResponseToUser: (authResponse: AuthResponse): User => {
    return {
      id: authResponse.id,
      name: `${authResponse.firstName} ${authResponse.lastName}`,
      email: authResponse.email,
      avatar: authResponse.image,
    };
  },
};