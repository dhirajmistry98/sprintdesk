import { useCallback } from 'react';
import { create } from 'zustand';
import type { Toast, ToastOptions } from '@/types';

interface ToastStoreState {
  toasts: Toast[];
  addToast: (options: ToastOptions) => string;
  removeToast: (id: string) => void;
  clearToasts: () => void;
}

export const useToastStore = create<ToastStoreState>((set) => ({
  toasts: [],

  addToast: (options: ToastOptions) => {
    const id = options.id || `toast-${Date.now()}`;
    const toast: Toast = {
      ...options,
      id,
    };

    set((state) => ({
      toasts: [...state.toasts, toast],
    }));

    // Auto-remove after duration
    const duration = options.duration || 3000;
    setTimeout(() => {
      set((state) => ({
        toasts: state.toasts.filter((t) => t.id !== id),
      }));
    }, duration);

    return id;
  },

  removeToast: (id: string) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }));
  },

  clearToasts: () => {
    set({ toasts: [] });
  },
}));

export const useToast = () => {
  const { toasts, addToast, removeToast, clearToasts } = useToastStore();

  const toast = useCallback(
    (options: ToastOptions) => {
      return addToast(options);
    },
    [addToast]
  );

  const success = useCallback(
    (title: string, message: string) => {
      return addToast({
        title,
        message,
        type: 'success',
        duration: 3000,
      });
    },
    [addToast]
  );

  const error = useCallback(
    (title: string, message: string) => {
      return addToast({
        title,
        message,
        type: 'error',
        duration: 5000,
      });
    },
    [addToast]
  );

  const info = useCallback(
    (title: string, message: string) => {
      return addToast({
        title,
        message,
        type: 'info',
        duration: 3000,
      });
    },
    [addToast]
  );

  const warning = useCallback(
    (title: string, message: string) => {
      return addToast({
        title,
        message,
        type: 'warning',
        duration: 4000,
      });
    },
    [addToast]
  );

  return {
    toasts,
    toast,
    success,
    error,
    info,
    warning,
    removeToast,
    clearToasts,
  };
};