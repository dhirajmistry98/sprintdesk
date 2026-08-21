import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Notification } from '@/types';

interface NotificationStoreState {
  notifications: Notification[];
  unreadCount: number;
  currentPage: number;
  itemsPerPage: number;

  // Actions
  addNotifications: (notifications: Notification[]) => void;
  setNotifications: (notifications: Notification[]) => void;
  markAsRead: (id: number) => void;
  markAllAsRead: () => void;
  deleteNotification: (id: number) => void;
  clearAllNotifications: () => void;
  setCurrentPage: (page: number) => void;
  getUnreadNotifications: () => Notification[];
  getPaginatedNotifications: () => Notification[];
}

export const useNotificationStore = create<NotificationStoreState>()(
  persist(
    (set, get) => ({
      notifications: [],
      unreadCount: 0,
      currentPage: 1,
      itemsPerPage: 20,

      addNotifications: (newNotifications: Notification[]) => {
        set((state) => {
          const combined = [...newNotifications, ...state.notifications];
          // Keep only unique notifications based on ID
          const unique = Array.from(
            new Map(combined.map((n) => [n.id, n])).values()
          );
          const unreadCount = unique.filter((n) => !n.read).length;
          return {
            notifications: unique,
            unreadCount,
          };
        });
      },

      setNotifications: (notifications: Notification[]) => {
        const unreadCount = notifications.filter((n) => !n.read).length;
        set({
          notifications,
          unreadCount,
        });
      },

      markAsRead: (id: number) => {
        set((state) => {
          const updated = state.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n
          );
          const unreadCount = updated.filter((n) => !n.read).length;
          return {
            notifications: updated,
            unreadCount,
          };
        });
      },

      markAllAsRead: () => {
        set((state) => ({
          notifications: state.notifications.map((n) => ({
            ...n,
            read: true,
          })),
          unreadCount: 0,
        }));
      },

      deleteNotification: (id: number) => {
        set((state) => {
          const updated = state.notifications.filter((n) => n.id !== id);
          const unreadCount = updated.filter((n) => !n.read).length;
          return {
            notifications: updated,
            unreadCount,
          };
        });
      },

      clearAllNotifications: () => {
        set({
          notifications: [],
          unreadCount: 0,
          currentPage: 1,
        });
      },

      setCurrentPage: (page: number) => {
        set({ currentPage: page });
      },

      getUnreadNotifications: () => {
        return get().notifications.filter((n) => !n.read);
      },

      getPaginatedNotifications: () => {
        const state = get();
        const start = (state.currentPage - 1) * state.itemsPerPage;
        const end = start + state.itemsPerPage;
        return state.notifications.slice(start, end);
      },
    }),
    {
      name: 'notification-store',
    }
  )
);