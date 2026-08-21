import React from 'react';
import type { Task, User } from '@/types';
import { Trash2, Calendar } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface TaskCardProps {
  task: Task;
  assignee?: User;
  onSelectTask: (taskId: number) => void;
  onDeleteTask: (taskId: number) => void;
  isDragging?: boolean;
}

export const TaskCard: React.FC<TaskCardProps> = React.memo(({
  task,
  assignee,
  onSelectTask,
  onDeleteTask,
  isDragging = false,
}) => {
  const priorityColors = {
    low: 'bg-gray-100 text-gray-700 dark:bg-white/5 dark:text-gray-300',
    medium: 'bg-gray-100 text-gray-700 dark:bg-white/5 dark:text-gray-300',
    high: 'bg-gray-100 text-gray-700 dark:bg-white/5 dark:text-gray-300',
  };

  return (
    <div
      className={`
        bg-white dark:bg-zinc-900 border border-gray-200 dark:border-white/10
        rounded-xl p-4 cursor-grab active:cursor-grabbing
        hover:shadow-md transition-all
        ${isDragging ? 'opacity-50 shadow-lg' : 'shadow-sm'}
      `}
      onClick={() => onSelectTask(task.id)}
    >
      <h4 className="font-medium text-sm text-gray-900 dark:text-white mb-2 line-clamp-2">
        {task.title}
      </h4>

      <p className="text-xs text-gray-600 dark:text-gray-400 mb-3 line-clamp-1">
        {task.description}
      </p>

      <div className="flex items-center justify-between gap-2 mb-2">
        <span className={`text-xs px-2 py-1 rounded ${priorityColors[task.priority]}`}>
          {task.priority}
        </span>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onDeleteTask(task.id);
          }}
          className="p-1 hover:bg-red-100 dark:hover:bg-red-900/30 rounded transition-colors"
          aria-label="Delete task"
        >
          <Trash2 size={16} className="text-red-500" />
        </button>
      </div>

      <div className="flex items-center justify-between gap-2 text-xs">
        {assignee && (
          <img
            src={assignee.avatar}
            alt={assignee.name}
            className="w-5 h-5 rounded-full"
            title={assignee.name}
          />
        )}

        {task.dueDate && (
          <div className="flex items-center gap-1 text-gray-500 dark:text-gray-400">
            <Calendar size={12} />
            <span>{formatDistanceToNow(new Date(task.dueDate), { addSuffix: true })}</span>
          </div>
        )}
      </div>

      {task.id && (
        <span className="text-xs text-gray-400 mt-2 inline-block">#ID{task.id}</span>
      )}
    </div>
  );
});

TaskCard.displayName = 'TaskCard';