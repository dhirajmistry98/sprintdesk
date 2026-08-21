import { useAuthStore } from '@/stores/authStore';

export const useAuth = () => {
  const {
    accessToken,
    refreshToken,
    user,
    isLoading,
    isAuthenticated,
    login,
    logout,
    validateSession,
    setAccessToken,
    setRefreshToken,
  } = useAuthStore();

  return {
    accessToken,
    refreshToken,
    user,
    isLoading,
    isAuthenticated,
    login,
    logout,
    validateSession,
    setAccessToken,
    setRefreshToken,
  };
};