import React, { useEffect } from 'react';
import { X, Check, CheckCheck, Trash2 } from 'lucide-react';
import { useNotifications } from '@/hooks/useNotifications';
import { Button } from '@/components/ui/Button';
import { format } from 'date-fns';

interface NotificationPanelProps {
  onClose: () => void;
}

export const NotificationPanel: React.FC<NotificationPanelProps> = ({ onClose }) => {
  const {
    notifications,
    unreadCount,
    currentPage,
    itemsPerPage,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    getPaginatedNotifications,
    setCurrentPage,
  } = useNotifications();

  const paginatedNotifications = getPaginatedNotifications();
  const totalPages = Math.ceil(notifications.length / itemsPerPage);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest('[data-notification-panel]')) {
        onClose();
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [onClose]);

  return (
    <div
      data-notification-panel
      className={`
        absolute top-16 right-0 w-96 max-h-[500px] flex flex-col
        bg-white dark:bg-gray-800 rounded-lg shadow-lg
        border border-gray-200 dark:border-gray-700 z-50
      `}
    >
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white">
            Notifications
          </h3>
          {unreadCount > 0 && (
            <p className="text-sm text-gray-500">
              {unreadCount} unread
            </p>
          )}
        </div>

        <div className="flex gap-2">
          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
              title="Mark all as read"
            >
              <CheckCheck size={18} className="text-blue-500" />
            </button>
          )}
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Notifications List */}
      <div className="flex-1 overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <p className="text-sm">No notifications</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {paginatedNotifications.map((notification) => (
              <div
                key={notification.id}
                className={`
                  p-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors
                  ${!notification.read ? 'bg-blue-50 dark:bg-blue-900/20' : ''}
                `}
              >
                <div className="flex gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 dark:text-white text-sm">
                      {notification.title}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
                      {notification.message}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {format(new Date(notification.createdAt), 'MMM d, HH:mm')}
                    </p>
                  </div>

                  <div className="flex gap-1">
                    {!notification.read && (
                      <button
                        onClick={() => markAsRead(notification.id)}
                        className="p-1 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded"
                        title="Mark as read"
                      >
                        <Check size={16} className="text-blue-500" />
                      </button>
                    )}
                    <button
                      onClick={() => deleteNotification(notification.id)}
                      className="p-1 hover:bg-red-100 dark:hover:bg-red-900/30 rounded"
                      title="Delete"
                    >
                      <Trash2 size={16} className="text-red-500" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="border-t border-gray-200 dark:border-gray-700 p-4 flex gap-2 justify-center">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
          >
            Previous
          </Button>
          <span className="text-sm text-gray-600 dark:text-gray-400 flex items-center">
            {currentPage} / {totalPages}
          </span>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
};