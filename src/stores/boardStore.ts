import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Task } from '@/types';
import { taskService } from '@/services/taskService';

interface BoardStoreState {
  tasks: Task[];
  selectedTaskId: number | null;
  isDrawerOpen: boolean;
  filterPriority: Task['priority'] | null;
  filterAssigneeId: number | null;
  
  // Actions
  setTasks: (tasks: Task[]) => void;
  addTask: (task: Task) => void;
  updateTask: (id: number, updates: Partial<Task>) => void;
  deleteTask: (id: number) => void;
  moveTask: (id: number, newStatus: Task['status']) => void;
  reorderTasks: (tasks: Task[]) => void;
  selectTask: (id: number | null) => void;
  setDrawerOpen: (open: boolean) => void;
  setFilterPriority: (priority: Task['priority'] | null) => void;
  setFilterAssigneeId: (assigneeId: number | null) => void;
  getFilteredTasks: () => Task[];
  getTasksByStatus: (status: Task['status']) => Task[];
  getColumnCounts: () => Record<string, number>;
}

export const useBoardStore = create<BoardStoreState>()(
  persist(
    (set, get) => ({
      tasks: [],
      selectedTaskId: null,
      isDrawerOpen: false,
      filterPriority: null,
      filterAssigneeId: null,

      setTasks: (tasks: Task[]) => {
        set({ tasks });
      },

      addTask: (task: Task) => {
        set((state) => ({
          tasks: [...state.tasks, task],
        }));
      },

      updateTask: (id: number, updates: Partial<Task>) => {
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id
              ? {
                  ...task,
                  ...updates,
                  updatedAt: new Date().toISOString(),
                }
              : task
          ),
        }));
      },

      deleteTask: (id: number) => {
        set((state) => ({
          tasks: state.tasks.filter((task) => task.id !== id),
          selectedTaskId: state.selectedTaskId === id ? null : state.selectedTaskId,
        }));
      },

      moveTask: (id: number, newStatus: Task['status']) => {
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id ? { ...task, status: newStatus } : task
          ),
        }));
      },

      reorderTasks: (tasks: Task[]) => {
        set({ tasks });
      },

      selectTask: (id: number | null) => {
        set({ selectedTaskId: id });
      },

      setDrawerOpen: (open: boolean) => {
        set({ isDrawerOpen: open });
      },

      setFilterPriority: (priority: Task['priority'] | null) => {
        set({ filterPriority: priority });
      },

      setFilterAssigneeId: (assigneeId: number | null) => {
        set({ filterAssigneeId: assigneeId });
      },

      getFilteredTasks: () => {
        const state = get();
        return state.tasks.filter((task) => {
          const priorityMatch = !state.filterPriority || task.priority === state.filterPriority;
          const assigneeMatch =
            !state.filterAssigneeId || task.assigneeId === state.filterAssigneeId;
          return priorityMatch && assigneeMatch;
        });
      },

      getTasksByStatus: (status: Task['status']) => {
        const state = get();
        return state
          .getFilteredTasks()
          .filter((task) => task.status === status)
          .sort((a, b) => a.order - b.order);
      },

      getColumnCounts: () => {
        const state = get();
        return {
          backlog: state.getTasksByStatus('backlog').length,
          'in-progress': state.getTasksByStatus('in-progress').length,
          review: state.getTasksByStatus('review').length,
          done: state.getTasksByStatus('done').length,
        };
      },
    }),
    {
      name: 'board-store',
    }
  )
);