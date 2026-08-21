import React, { useEffect } from 'react';
import { useTasks } from '@/hooks/useTasks';
import { useBoard } from '@/hooks/useBoard';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { ArrowUpRight } from 'lucide-react';

const StatCard: React.FC<{
  title: string;
  value: number;
  subtitle?: string;
  isPrimary?: boolean;
}> = ({ title, value, subtitle, isPrimary }) => {
  const cardClass = isPrimary
    ? 'bg-gradient-to-br from-emerald-800 to-emerald-700 text-white border-transparent'
    : 'bg-white dark:bg-zinc-900 text-gray-900 dark:text-white border-gray-200 dark:border-white/10';

  const iconClass = isPrimary
    ? 'bg-white text-emerald-800'
    : 'bg-white dark:bg-zinc-800 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-700';

  const subtitleClass = isPrimary
    ? 'text-emerald-300'
    : 'text-emerald-600 dark:text-emerald-400';

  return (
    <div className={`rounded-3xl p-6 border shadow-sm flex flex-col justify-between min-h-[180px] ${cardClass}`}>
      <div className="flex justify-between items-center gap-2">
        <p className={`font-medium whitespace-nowrap text-sm md:text-base ${isPrimary ? 'text-white' : 'text-gray-900 dark:text-white'}`}>
          {title}
        </p>
        <div className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center ${iconClass}`}>
          <ArrowUpRight size={16} />
        </div>
      </div>
      <div>
        <h3 className="text-6xl font-bold mt-2 mb-4 tracking-tight">
          {value}
        </h3>
        <p className={`text-xs flex items-center gap-2 ${subtitleClass}`}>
          {subtitle && (
            <>
              <span className={`inline-flex items-center justify-center px-1.5 py-0.5 rounded border ${isPrimary ? 'border-emerald-500/50 bg-emerald-800/50' : 'border-emerald-200 bg-emerald-50 dark:bg-emerald-900/20 dark:border-emerald-800'} text-[10px] font-medium`}>
                5↑
              </span>
              {subtitle}
            </>
          )}
        </p>
      </div>
    </div>
  );
};

export const Dashboard: React.FC = () => {
  const { tasksLoading } = useTasks();
  const { tasks } = useBoard();
  const columnCounts = React.useMemo(() => {
    if (tasks.length === 0) {
      return { backlog: 0, 'in-progress': 0, review: 0, done: 0 };
    }
    return {
      backlog: tasks.filter(t => t.status === 'backlog').length,
      'in-progress': tasks.filter(t => t.status === 'in-progress').length,
      review: tasks.filter(t => t.status === 'review').length,
      done: tasks.filter(t => t.status === 'done').length,
    };
  }, [tasks]);

  const completionRate = tasks.length > 0
    ? Math.round((columnCounts.done / tasks.length) * 100)
    : 0;

  if (tasksLoading) {
    return (
      <div className="space-y-4">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white font-heading tracking-tight">
            Dashboard
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2">
            Plan, prioritize, and accomplish your tasks with ease.
          </p>
        </div>
        <div className="flex items-center gap-3">
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Tasks"
          value={tasks.length}
          isPrimary={true}
        />
        <StatCard
          title="In Progress"
          value={columnCounts['in-progress']}
        />
        <StatCard
          title="Review"
          value={columnCounts.review}
        />
        <StatCard
          title="Backlog"
          value={columnCounts.backlog}
        />
      </div>

      {/* Completion Rate */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl p-8 border border-gray-200 dark:border-white/10 shadow-sm">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
          Sprint Completion
        </h2>

        <div className="space-y-3">
          <div>
            <div className="flex justify-between mb-2">
              <span className="text-gray-600 dark:text-gray-400">Progress</span>
              <span className="font-semibold text-gray-900 dark:text-white">
                {completionRate}%
              </span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
              <div
                className="bg-green-500 h-3 rounded-full transition-all duration-300"
                style={{ width: `${completionRate}%` }}
              />
            </div>
          </div>

          <p className="text-sm text-gray-600 dark:text-gray-400 mt-4">
            {columnCounts.done} of {tasks.length} tasks completed
          </p>
        </div>
      </div>

      {/* Task Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-zinc-900 rounded-xl p-8 border border-gray-200 dark:border-white/10 shadow-sm">
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
            Tasks by Priority
          </h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">High</span>
              <span className="font-semibold text-red-600">
                {tasks.filter(t => t.priority === 'high').length}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Medium</span>
              <span className="font-semibold text-yellow-600">
                {tasks.filter(t => t.priority === 'medium').length}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Low</span>
              <span className="font-semibold text-blue-600">
                {tasks.filter(t => t.priority === 'low').length}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 rounded-xl p-8 border border-gray-200 dark:border-white/10 shadow-sm">
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
            Backlog Status
          </h3>
          <div className="text-center py-4">
            <p className="text-4xl font-bold text-blue-600 mb-2">
              {columnCounts.backlog}
            </p>
            <p className="text-gray-600 dark:text-gray-400">
              Tasks waiting to start
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};