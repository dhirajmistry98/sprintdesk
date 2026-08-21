import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { taskService } from '@/services/taskService';
import type { Task, Comment, User } from '@/types';

export const useTasks = () => {
  const queryClient = useQueryClient();

  const {
    data: tasks = [],
    isLoading: tasksLoading,
    isError: tasksError,
    refetch: refetchTasks,
  } = useQuery({
    queryKey: ['tasks'],
    queryFn: () => taskService.getTasks(),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  const {
    data: users = [],
    isLoading: usersLoading,
  } = useQuery({
    queryKey: ['users'],
    queryFn: () => taskService.getUsers(),
    staleTime: 1000 * 60 * 10, // 10 minutes
  });

  const createTaskMutation = useMutation({
    mutationFn: (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'completedAt'>) =>
      taskService.createTask(taskData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  const updateTaskMutation = useMutation({
    mutationFn: ({ id, updates }: { id: number; updates: Partial<Task> }) =>
      taskService.updateTask(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  const deleteTaskMutation = useMutation({
    mutationFn: (id: number) => taskService.deleteTask(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  const getTaskMutation = useMutation({
    mutationFn: (id: number) => taskService.getTask(id),
  });

  const getCommentsMutation = useMutation({
    mutationFn: (taskId: number) => taskService.getComments(taskId),
  });

  const addCommentMutation = useMutation({
    mutationFn: ({
      taskId,
      authorId,
      message,
    }: {
      taskId: number;
      authorId: number;
      message: string;
    }) => taskService.addComment(taskId, authorId, message),
  });

  const reorderTasksMutation = useMutation({
    mutationFn: (tasks: Task[]) => taskService.reorderTasks(tasks),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  return {
    // Queries
    tasks,
    tasksLoading,
    tasksError,
    refetchTasks,
    users,
    usersLoading,

    // Mutations
    createTask: createTaskMutation.mutateAsync,
    updateTask: updateTaskMutation.mutateAsync,
    deleteTask: deleteTaskMutation.mutateAsync,
    getTask: getTaskMutation.mutateAsync,
    getComments: getCommentsMutation.mutateAsync,
    addComment: addCommentMutation.mutateAsync,
    reorderTasks: reorderTasksMutation.mutateAsync,

    // Mutation states
    isCreating: createTaskMutation.isPending,
    isUpdating: updateTaskMutation.isPending,
    isDeleting: deleteTaskMutation.isPending,
    isFetchingTask: getTaskMutation.isPending,
    isFetchingComments: getCommentsMutation.isPending,
    isAddingComment: addCommentMutation.isPending,
    isReordering: reorderTasksMutation.isPending,
  };
};