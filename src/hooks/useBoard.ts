import { useBoardStore } from '@/stores/boardStore';
import type { Task } from '@/types';

export const useBoard = () => {
  const {
    tasks,
    selectedTaskId,
    isDrawerOpen,
    filterPriority,
    filterAssigneeId,
    setTasks,
    addTask,
    updateTask,
    deleteTask,
    moveTask,
    reorderTasks,
    selectTask,
    setDrawerOpen,
    setFilterPriority,
    setFilterAssigneeId,
    getFilteredTasks,
    getTasksByStatus,
    getColumnCounts,
  } = useBoardStore();

  return {
    tasks,
    selectedTaskId,
    isDrawerOpen,
    filterPriority,
    filterAssigneeId,
    setTasks,
    addTask,
    updateTask,
    deleteTask,
    moveTask,
    reorderTasks,
    selectTask,
    setDrawerOpen,
    setFilterPriority,
    setFilterAssigneeId,
    getFilteredTasks,
    getTasksByStatus,
    getColumnCounts,
  };
};