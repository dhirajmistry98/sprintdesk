import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import type { Task, User } from '@/types';
import { TaskCard } from './TaskCard';

interface TaskColumnProps {
  title: string;
  status: Task['status'];
  tasks: Task[];
  users: Map<number, User>;
  count: number;
  onSelectTask: (taskId: number) => void;
  onDeleteTask: (taskId: number) => void;
}

export const TaskColumn: React.FC<TaskColumnProps> = React.memo(({
  title,
  status,
  tasks,
  users,
  count,
  onSelectTask,
  onDeleteTask,
}) => {
  const { setNodeRef } = useDroppable({ id: status });

  const columnColors = {
    backlog: 'bg-gray-100/50 dark:bg-zinc-900/50',
    'in-progress': 'bg-gray-100/50 dark:bg-zinc-900/50',
    review: 'bg-gray-100/50 dark:bg-zinc-900/50',
    done: 'bg-gray-100/50 dark:bg-zinc-900/50',
  };

  const headerColors = {
    backlog: 'text-gray-700 dark:text-gray-300',
    'in-progress': 'text-gray-700 dark:text-gray-300',
    review: 'text-gray-700 dark:text-gray-300',
    done: 'text-gray-700 dark:text-gray-300',
  };

  return (
    <div className={`rounded-lg flex flex-col min-h-[500px] ${columnColors[status]}`}>
      {/* Header */}
      <div className="p-4 border-b border-gray-200/50 dark:border-white/5">
        <h3 className={`font-semibold ${headerColors[status]}`}>
          {title}
          <span className="ml-2 text-sm text-gray-500 dark:text-gray-500 font-normal">
            ({count})
          </span>
        </h3>
      </div>

      {/* Tasks */}
      <div ref={setNodeRef} className="flex-1 p-4 space-y-3 overflow-y-auto">
        <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.length === 0 ? (
            <div className="text-center py-8 text-gray-400 dark:text-gray-500">
              <p className="text-sm">No tasks</p>
            </div>
          ) : (
            tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                assignee={users.get(task.assigneeId)}
                onSelectTask={onSelectTask}
                onDeleteTask={onDeleteTask}
              />
            ))
          )}
        </SortableContext>
      </div>
    </div>
  );
});

TaskColumn.displayName = 'TaskColumn';