import axios from 'axios';
import mockData from '@/data/mock-data.json';
import type { Notification } from '@/types';

let notificationsStore: Notification[] = mockData.notifications as Notification[];
let nextNotificationId = Math.max(...notificationsStore.map(n => n.id), 100);
let lastPolledIndex = 0;

export const notificationService = {
  // Simulate polling new notifications from JSONPlaceholder
  pollNotifications: async (): Promise<Notification[]> => {
    try {
      const response = await axios.get('https://jsonplaceholder.typicode.com/posts?_limit=5');
      
      // Treat each post as a notification trigger
      const newNotifications: Notification[] = [];
      
      if (Array.isArray(response.data) && lastPolledIndex < response.data.length) {
        const post = response.data[lastPolledIndex];
        
        const existingNotif = notificationsStore.find(
          n => n.message.includes(`Post ${post.id}`)
        );
        
        if (!existingNotif) {
          nextNotificationId++;
          const notification: Notification = {
            id: nextNotificationId,
            title: 'New Post',
            message: `New post added: "${post.title.substring(0, 50)}..."`,
            type: 'task',
            read: false,
            createdAt: new Date().toISOString(),
          };
          
          newNotifications.push(notification);
          notificationsStore.unshift(notification);
        }
        
        lastPolledIndex++;
      }

      return newNotifications;
    } catch (error) {
      console.error('Error polling notifications:', error);
      return [];
    }
  },

  getNotifications: async (limit?: number): Promise<Notification[]> => {
    await new Promise(resolve => setTimeout(resolve, 100));
    
    if (limit) {
      return notificationsStore.slice(0, limit);
    }
    
    return notificationsStore;
  },

  markAsRead: async (id: number): Promise<Notification> => {
    await new Promise(resolve => setTimeout(resolve, 50));

    const notification = notificationsStore.find(n => n.id === id);
    if (!notification) throw new Error('Notification not found');

    notification.read = true;
    return notification;
  },

  markAllAsRead: async (): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 100));
    notificationsStore.forEach(n => {
      n.read = true;
    });
  },

  deleteNotification: async (id: number): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 50));
    notificationsStore = notificationsStore.filter(n => n.id !== id);
  },

  clearAllNotifications: async (): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 100));
    notificationsStore = [];
  },

  getUnreadCount: async (): Promise<number> => {
    await new Promise(resolve => setTimeout(resolve, 50));
    return notificationsStore.filter(n => !n.read).length;
  },

  resetNotifications: (): void => {
    notificationsStore = mockData.notifications as Notification[];
  },
};