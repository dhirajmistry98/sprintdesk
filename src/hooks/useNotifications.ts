import { useNotificationStore } from '@/stores/notificationStore';

export const useNotifications = () => {
  const {
    notifications,
    unreadCount,
    currentPage,
    itemsPerPage,
    addNotifications,
    setNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAllNotifications,
    setCurrentPage,
    getUnreadNotifications,
    getPaginatedNotifications,
  } = useNotificationStore();

  return {
    notifications,
    unreadCount,
    currentPage,
    itemsPerPage,
    addNotifications,
    setNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAllNotifications,
    setCurrentPage,
    getUnreadNotifications,
    getPaginatedNotifications,
  };
};