import { useBoardStore } from './boardStore';
import type { Task } from '@/types';

describe('boardStore', () => {
  const mockTask: Task = {
    id: 1,
    title: 'Test Task',
    description: 'Test Description',
    status: 'backlog',
    priority: 'medium',
    assigneeId: 1,
    dueDate: '2026-08-21',
    sprintId: 1,
    order: 1,
    createdAt: '2026-08-20',
    completedAt: null,
    updatedAt: '2026-08-20',
  };

  beforeEach(() => {
    useBoardStore.setState({
      tasks: [],
      selectedTaskId: null,
      isDrawerOpen: false,
    });
  });

  it('should set tasks', () => {
    useBoardStore.getState().setTasks([mockTask]);
    expect(useBoardStore.getState().tasks).toHaveLength(1);
    expect(useBoardStore.getState().tasks[0].id).toBe(1);
  });

  it('should select a task', () => {
    useBoardStore.getState().setTasks([mockTask]);
    useBoardStore.getState().selectTask(1);
    expect(useBoardStore.getState().selectedTaskId).toBe(1);
  });

  it('should calculate column counts correctly', () => {
    useBoardStore.getState().setTasks([
      { ...mockTask, id: 1, status: 'backlog' },
      { ...mockTask, id: 2, status: 'in-progress' },
      { ...mockTask, id: 3, status: 'done' },
      { ...mockTask, id: 4, status: 'done' },
    ]);

    const counts = useBoardStore.getState().getColumnCounts();
    expect(counts).toEqual({
      backlog: 1,
      'in-progress': 1,
      review: 0,
      done: 2,
    });
  });

  it('should get tasks by status', () => {
    useBoardStore.getState().setTasks([
      { ...mockTask, id: 1, status: 'backlog' },
      { ...mockTask, id: 2, status: 'in-progress' },
    ]);

    const backlogTasks = useBoardStore.getState().getTasksByStatus('backlog');
    expect(backlogTasks).toHaveLength(1);
    expect(backlogTasks[0].id).toBe(1);
  });
});
