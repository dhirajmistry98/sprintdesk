import React, { useMemo } from 'react';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { useTasks } from '@/hooks/useTasks';
import { useBoard } from '@/hooks/useBoard';
import type { Task } from '@/types';
import { SkeletonCard } from '@/components/ui/Skeleton';

export const Analytics: React.FC = () => {
  const { tasksLoading } = useTasks();
  const { tasks } = useBoard();

  // Sprint Velocity - completed tasks per sprint
  const sprintVelocityData = useMemo(() => {
    return [
      { sprint: 'Sprint 1', completed: tasks.filter(t => t.sprintId === 1 && t.status === 'done').length },
      { sprint: 'Sprint 2', completed: tasks.filter(t => t.sprintId === 2 && t.status === 'done').length },
      { sprint: 'Sprint 3', completed: tasks.filter(t => t.sprintId === 3 && t.status === 'done').length },
    ];
  }, [tasks]);

  // Task Status Distribution
  const statusDistributionData = useMemo(() => {
    return [
      { name: 'Backlog', value: tasks.filter(t => t.status === 'backlog').length, fill: '#6B7280' },
      { name: 'In Progress', value: tasks.filter(t => t.status === 'in-progress').length, fill: '#3B82F6' },
      { name: 'Review', value: tasks.filter(t => t.status === 'review').length, fill: '#F59E0B' },
      { name: 'Done', value: tasks.filter(t => t.status === 'done').length, fill: '#10B981' },
    ];
  }, [tasks]);

  // Priority Breakdown
  const priorityData = useMemo(() => {
    return [
      { priority: 'Low', backlog: 0, inProgress: 0, review: 0, done: 0 },
      { priority: 'Medium', backlog: 0, inProgress: 0, review: 0, done: 0 },
      { priority: 'High', backlog: 0, inProgress: 0, review: 0, done: 0 },
    ].map(item => {
      const filtered = tasks.filter(t => t.priority === item.priority.toLowerCase());
      return {
        priority: item.priority,
        backlog: filtered.filter(t => t.status === 'backlog').length,
        inProgress: filtered.filter(t => t.status === 'in-progress').length,
        review: filtered.filter(t => t.status === 'review').length,
        done: filtered.filter(t => t.status === 'done').length,
      };
    });
  }, [tasks]);

  // Completion Trend - daily task completion
  const completionTrendData = useMemo(() => {
    const dates: Record<string, number> = {};

    tasks.forEach(task => {
      if (task.completedAt) {
        const date = new Date(task.completedAt).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        });
        dates[date] = (dates[date] || 0) + 1;
      }
    });

    return Object.entries(dates)
      .sort()
      .slice(-14) // Last 14 days
      .map(([date, count]) => ({ date, completed: count }));
  }, [tasks]);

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
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Analytics
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Sprint insights and performance metrics
        </p>
      </div>

      {/* Sprint Velocity Chart */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl p-8 border border-gray-200 dark:border-white/10 shadow-sm">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
          Sprint Velocity
        </h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={sprintVelocityData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="sprint" stroke="#6B7280" />
            <YAxis stroke="#6B7280" />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1F2937',
                border: '1px solid #374151',
              }}
            />
            <Bar dataKey="completed" fill="#10B981" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Status Distribution and Priority Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Task Status Distribution */}
        <div className="bg-white dark:bg-zinc-900 rounded-xl p-8 border border-gray-200 dark:border-white/10 shadow-sm">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
            Task Status Distribution
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={statusDistributionData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {statusDistributionData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Priority Breakdown */}
        <div className="bg-white dark:bg-zinc-900 rounded-xl p-8 border border-gray-200 dark:border-white/10 shadow-sm">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
            Priority Breakdown by Status
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={priorityData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="priority" stroke="#6B7280" />
              <YAxis stroke="#6B7280" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1F2937',
                  border: '1px solid #374151',
                }}
              />
              <Legend />
              <Bar dataKey="backlog" stackId="a" fill="#6B7280" />
              <Bar dataKey="inProgress" stackId="a" fill="#3B82F6" />
              <Bar dataKey="review" stackId="a" fill="#F59E0B" />
              <Bar dataKey="done" stackId="a" fill="#10B981" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Completion Trend */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl p-8 border border-gray-200 dark:border-white/10 shadow-sm">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
          Completion Trend (Last 14 Days)
        </h2>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={completionTrendData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="date" stroke="#6B7280" />
            <YAxis stroke="#6B7280" />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1F2937',
                border: '1px solid #374151',
              }}
            />
            <Line
              type="monotone"
              dataKey="completed"
              stroke="#10B981"
              strokeWidth={2}
              dot={{ fill: '#10B981', r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 border border-gray-200 dark:border-white/10 shadow-sm">
          <p className="text-gray-600 dark:text-gray-400 text-sm">Total Tasks</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
            {tasks.length}
          </p>
        </div>
        <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 border border-gray-200 dark:border-white/10 shadow-sm">
          <p className="text-gray-600 dark:text-gray-400 text-sm">Completed</p>
          <p className="text-2xl font-bold text-green-600 mt-1">
            {tasks.filter(t => t.status === 'done').length}
          </p>
        </div>
        <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 border border-gray-200 dark:border-white/10 shadow-sm">
          <p className="text-gray-600 dark:text-gray-400 text-sm">In Progress</p>
          <p className="text-2xl font-bold text-blue-600 mt-1">
            {tasks.filter(t => t.status === 'in-progress').length}
          </p>
        </div>
        <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 border border-gray-200 dark:border-white/10 shadow-sm">
          <p className="text-gray-600 dark:text-gray-400 text-sm">Completion Rate</p>
          <p className="text-2xl font-bold text-blue-600 mt-1">
            {tasks.length > 0
              ? Math.round((tasks.filter(t => t.status === 'done').length / tasks.length) * 100)
              : 0}
            %
          </p>
        </div>
      </div>
    </div>
  );
};