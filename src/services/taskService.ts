import mockData from '@/data/mock-data.json';
import type { Task, Comment, User } from '@/types';

// In-memory store for tasks (simulates backend)
let tasksStore: Task[] = mockData.tasks as Task[];
let commentsStore: Comment[] = [...mockData.comments];

export const taskService = {
  getTasks: async (): Promise<Task[]> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));
    return tasksStore.slice(0, 30);
  },

  getTask: async (id: number): Promise<Task> => {
    await new Promise(resolve => setTimeout(resolve, 100));
    const task = tasksStore.find(t => t.id === id);
    if (!task) throw new Error('Task not found');
    return task;
  },

  createTask: async (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'completedAt'>): Promise<Task> => {
    await new Promise(resolve => setTimeout(resolve, 200));
    
    const newId = Math.max(...tasksStore.map(t => t.id), 0) + 1;
    const newTask: Task = {
      ...taskData,
      id: newId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      completedAt: null,
    };

    tasksStore.push(newTask);
    return newTask;
  },

  updateTask: async (id: number, updates: Partial<Task>): Promise<Task> => {
    await new Promise(resolve => setTimeout(resolve, 200));

    const index = tasksStore.findIndex(t => t.id === id);
    if (index === -1) throw new Error('Task not found');

    const updatedTask: Task = {
      ...tasksStore[index],
      ...updates,
      updatedAt: new Date().toISOString(),
      completedAt: updates.status === 'done' ? new Date().toISOString() : tasksStore[index].completedAt,
    };

    tasksStore[index] = updatedTask;
    return updatedTask;
  },

  deleteTask: async (id: number): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 200));
    tasksStore = tasksStore.filter(t => t.id !== id);
    commentsStore = commentsStore.filter(c => c.taskId !== id);
  },

  reorderTasks: async (tasks: Task[]): Promise<Task[]> => {
    await new Promise(resolve => setTimeout(resolve, 150));
    tasksStore = tasks;
    return tasksStore;
  },

  getTasksByStatus: async (status: Task['status']): Promise<Task[]> => {
    await new Promise(resolve => setTimeout(resolve, 100));
    return tasksStore.filter(t => t.status === status);
  },

  getComments: async (taskId: number): Promise<Comment[]> => {
    await new Promise(resolve => setTimeout(resolve, 100));
    return commentsStore.filter(c => c.taskId === taskId);
  },

  addComment: async (taskId: number, authorId: number, message: string): Promise<Comment> => {
    await new Promise(resolve => setTimeout(resolve, 150));

    const newId = Math.max(...commentsStore.map(c => c.id), 0) + 1;
    const newComment: Comment = {
      id: newId,
      taskId,
      authorId,
      message,
      createdAt: new Date().toISOString(),
    };

    commentsStore.push(newComment);
    return newComment;
  },

  getUsers: async (): Promise<User[]> => {
    await new Promise(resolve => setTimeout(resolve, 100));
    return mockData.users;
  },

  getUserById: async (id: number): Promise<User> => {
    await new Promise(resolve => setTimeout(resolve, 50));
    const user = mockData.users.find(u => u.id === id);
    if (!user) throw new Error('User not found');
    return user;
  },

  getMultipleUsers: async (ids: number[]): Promise<User[]> => {
    await new Promise(resolve => setTimeout(resolve, 100));
    return mockData.users.filter(u => ids.includes(u.id));
  },

  getAllTasks: (): Task[] => {
    return tasksStore;
  },

  resetTasks: (): void => {
    tasksStore = mockData.tasks as Task[];
    commentsStore = [...mockData.comments];
  },
};