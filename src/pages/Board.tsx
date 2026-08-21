import React, { useEffect, useState, useCallback } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { Plus } from 'lucide-react';
import { useTasks } from '@/hooks/useTasks';
import { useBoard } from '@/hooks/useBoard';
import { useToast } from '@/hooks/useToast';
import { Button } from '@/components/ui/Button';
import { TaskColumn } from '@/components/board/TaskColumn';
import { TaskDrawer } from '@/components/board/TaskDrawer';
import { TaskCard } from '@/components/board/TaskCard';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { SkeletonCard } from '@/components/ui/Skeleton';
import type { Task, User } from '@/types';

export const Board: React.FC = () => {
  const {
    tasks: serverTasks,
    users,
    tasksLoading,
    isCreating,
    createTask,
    deleteTask: serverDeleteTask,
    updateTask: serverUpdateTask,
  } = useTasks();
  const {
    tasks: boardTasks,
    setTasks,
    addTask,
    deleteTask: localDeleteTask,
    updateTask: localUpdateTask,
    selectedTaskId,
    selectTask,
    isDrawerOpen,
    setDrawerOpen,
    getTasksByStatus,
    getColumnCounts,
  } = useBoard();

  const { success, error } = useToast();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [draggedTask, setDraggedTask] = useState<Task | null>(null);
  const [usersMap, setUsersMap] = useState<Map<number, User>>(new Map());

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium' as Task['priority'],
    assigneeId: 0,
    dueDate: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    if (boardTasks.length === 0 && serverTasks.length > 0) {
      setTasks(serverTasks);
    }
  }, [serverTasks, boardTasks.length, setTasks]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    const map = new Map(users.map(u => [u.id, u]));
    setUsersMap(map);
  }, [users]);

  const selectedTask = boardTasks.find(t => t.id === selectedTaskId);
  const columnCounts = getColumnCounts();

  const handleDragEnd = useCallback(async (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over) return;

    const taskId = active.id as number;
    const newStatus = over.id as Task['status'];

    const task = boardTasks.find(t => t.id === taskId);
    if (!task) return;

    if (task.status === newStatus) return;

    // Optimistic UI update
    localUpdateTask(taskId, { status: newStatus });
    setDraggedTask(null);

    try {
      await serverUpdateTask({
        id: taskId,
        updates: { status: newStatus },
      });
      success('Success', `Task moved to ${newStatus}`);
    } catch (_err) {
      localUpdateTask(taskId, { status: task.status });
      error('Error', 'Failed to move task');
    }
  }, [boardTasks, serverUpdateTask, localUpdateTask, success, error]);

  const handleCreateTask = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      error('Error', 'Task title is required');
      return;
    }

    try {
      const newTask: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'completedAt'> = {
        title: formData.title,
        description: formData.description,
        priority: formData.priority,
        assigneeId: formData.assigneeId || 1,
        status: 'backlog',
        dueDate: formData.dueDate,
        sprintId: 3,
        order: 1,
      };

      const createdTask = await createTask(newTask);
      addTask(createdTask);

      success('Success', 'Task created successfully');
      setIsCreateModalOpen(false);
      setFormData({
        title: '',
        description: '',
        priority: 'medium',
        assigneeId: 0,
        dueDate: new Date().toISOString().split('T')[0],
      });
    } catch (_err) {
      error('Error', 'Failed to create task');
    }
  }, [formData, createTask, addTask, success, error]);

  const handleDeleteTask = useCallback(async (taskId: number) => {
    if (confirm('Are you sure you want to delete this task?')) {
      localDeleteTask(taskId);
      if (selectedTaskId === taskId) {
        selectTask(null);
        setDrawerOpen(false);
      }
      try {
        await serverDeleteTask(taskId);
        success('Success', 'Task deleted');
      } catch (_err) {
        error('Error', 'Failed to delete task');
      }
    }
  }, [serverDeleteTask, localDeleteTask, success, error, selectedTaskId, selectTask, setDrawerOpen]);

  const handleUpdateTask = useCallback(async (id: number, updates: Partial<Task>) => {
    localUpdateTask(id, updates);
    try {
      await serverUpdateTask({ id, updates });
      success('Success', 'Task updated');
    } catch (_err) {
      error('Error', 'Failed to update task');
    }
  }, [serverUpdateTask, localUpdateTask, success, error]);

  if (tasksLoading) {
    return (
      <div className="space-y-4">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  const columns: Array<{title: string; status: Task['status']}> = [
    { title: 'Backlog', status: 'backlog' },
    { title: 'In Progress', status: 'in-progress' },
    { title: 'Review', status: 'review' },
    { title: 'Done', status: 'done' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Sprint Board
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage and organize your sprint tasks
          </p>
        </div>

        <Button
          onClick={() => setIsCreateModalOpen(true)}
          leftIcon={<Plus size={20} />}
        >
          New Task
        </Button>
      </div>

      {/* Kanban Board */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragEnd={handleDragEnd}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {columns.map((column) => (
            <TaskColumn
              key={column.status}
              title={column.title}
              status={column.status}
              tasks={getTasksByStatus(column.status)}
              users={usersMap}
              count={columnCounts[column.status] || 0}
              onSelectTask={(id) => {
                selectTask(id);
                setDrawerOpen(true);
              }}
              onDeleteTask={handleDeleteTask}
            />
          ))}
        </div>

        <DragOverlay>
          {draggedTask ? (
            <TaskCard
              task={draggedTask}
              assignee={usersMap.get(draggedTask.assigneeId)}
              onSelectTask={() => {}}
              onDeleteTask={() => {}}
              isDragging={true}
            />
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Create Task Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create New Task"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setIsCreateModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreateTask}
              isLoading={isCreating}
            >
              Create Task
            </Button>
          </>
        }
      >
        <form onSubmit={handleCreateTask} className="space-y-4">
          <Input
            label="Title"
            placeholder="Enter task title"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            required
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Description
            </label>
            <textarea
              placeholder="Enter task description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
            />
          </div>

          <Select
            label="Priority"
            options={[
              { value: 'low', label: 'Low' },
              { value: 'medium', label: 'Medium' },
              { value: 'high', label: 'High' },
            ]}
            value={formData.priority}
            onChange={(value) => setFormData({ ...formData, priority: value as Task['priority'] })}
          />

          <Select
            label="Assignee"
            options={users.map(u => ({ value: u.id, label: u.name }))}
            value={formData.assigneeId || ''}
            onChange={(value) => setFormData({ ...formData, assigneeId: Number(value) })}
          />

          <Input
            label="Due Date"
            type="date"
            value={formData.dueDate}
            onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
          />
        </form>
      </Modal>

      {/* Task Drawer */}
      <TaskDrawer
        isOpen={isDrawerOpen}
        task={selectedTask || null}
        users={users}
        onClose={() => setDrawerOpen(false)}
        onUpdate={handleUpdateTask}
      />
    </div>
  );
};