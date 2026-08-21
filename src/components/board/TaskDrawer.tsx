import React, { useState, useEffect } from 'react';
import { X, Plus } from 'lucide-react';
import type { Task, User, Comment } from '@/types';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useToast } from '@/hooks/useToast';
import { useTasks } from '@/hooks/useTasks';
import { useAuth } from '@/hooks/useAuth';
import { format } from 'date-fns';

interface TaskDrawerProps {
  isOpen: boolean;
  task: Task | null;
  users: User[];
  onClose: () => void;
  onUpdate: (id: number, updates: Partial<Task>) => void;
}

export const TaskDrawer: React.FC<TaskDrawerProps> = ({
  isOpen,
  task,
  users,
  onClose,
  onUpdate,
}) => {
  const { success, error } = useToast();
  const { getComments, addComment } = useTasks();
  const { user: currentUser } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isLoadingComments, setIsLoadingComments] = useState(false);
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [localTitle, setLocalTitle] = useState('');
  const [localDescription, setLocalDescription] = useState('');

  useEffect(() => {
    if (task) {
      setLocalTitle(task.title);
      setLocalDescription(task.description || '');
    }
  }, [task]);

  useEffect(() => {
    const loadComments = async () => {
      if (!task) return;
      setIsLoadingComments(true);
      try {
        const result = await getComments(task.id);
        setComments(result);
      } catch (_err) {
        error('Error', 'Failed to load comments');
      } finally {
        setIsLoadingComments(false);
      }
    };

    if (isOpen && task) {
      loadComments();
    }
  }, [isOpen, task, getComments, error]);



  const handleAddComment = async () => {
    if (!task || !currentUser || !newComment.trim()) return;

    setIsSubmittingComment(true);
    try {
      const result = await addComment({
        taskId: task.id,
        authorId: currentUser.id,
        message: newComment,
      });
      setComments([result, ...comments]);
      setNewComment('');
      success('Success', 'Comment added');
    } catch (_err) {
      error('Error', 'Failed to add comment');
    } finally {
      setIsSubmittingComment(false);
    }
  };

  if (!isOpen || !task) return null;

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/50 z-40 lg:hidden"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div className={`
        fixed right-0 top-0 bottom-0 w-full sm:w-96 bg-white dark:bg-gray-800
        shadow-lg transform transition-transform z-50
        ${isOpen ? 'translate-x-0' : 'translate-x-full'}
      `}>
        {/* Header */}
        <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Task Details
          </h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto h-[calc(100%-120px)] p-4 space-y-4">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Title
            </label>
            <Input
              value={localTitle}
              onChange={(e) => setLocalTitle(e.target.value)}
              onBlur={() => {
                if (localTitle.trim() !== '' && localTitle !== task.title) {
                  onUpdate(task.id, { title: localTitle });
                }
              }}
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Description
            </label>
            <textarea
              value={localDescription}
              onChange={(e) => setLocalDescription(e.target.value)}
              onBlur={() => {
                if (localDescription !== (task.description || '')) {
                  onUpdate(task.id, { description: localDescription });
                }
              }}
              className="w-full px-4 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={4}
            />
          </div>

          {/* Status */}
          <Select
            label="Status"
            options={[
              { value: 'backlog', label: 'Backlog' },
              { value: 'in-progress', label: 'In Progress' },
              { value: 'review', label: 'Review' },
              { value: 'done', label: 'Done' },
            ]}
            value={task.status}
            onChange={(value) =>
              onUpdate(task.id, { status: value as Task['status'] })
            }
          />

          {/* Priority */}
          <Select
            label="Priority"
            options={[
              { value: 'low', label: 'Low' },
              { value: 'medium', label: 'Medium' },
              { value: 'high', label: 'High' },
            ]}
            value={task.priority}
            onChange={(value) =>
              onUpdate(task.id, { priority: value as Task['priority'] })
            }
          />

          {/* Assignee */}
          <Select
            label="Assignee"
            options={users.map(u => ({ value: u.id, label: u.name }))}
            value={task.assigneeId}
            onChange={(value) =>
              onUpdate(task.id, { assigneeId: Number(value) })
            }
          />

          {/* Due Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Due Date
            </label>
            <p className="text-gray-900 dark:text-white">
              {format(new Date(task.dueDate), 'MMM d, yyyy')}
            </p>
          </div>

          {/* Comments */}
          <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
            <h3 className="font-medium text-gray-900 dark:text-white mb-3">
              Comments
            </h3>

            {/* Add Comment */}
            {currentUser && (
              <div className="mb-4 flex gap-2">
                <input
                  type="text"
                  placeholder="Add a comment..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="flex-1 px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white"
                />
                <Button
                  size="sm"
                  isLoading={isSubmittingComment}
                  onClick={handleAddComment}
                >
                  <Plus size={16} />
                </Button>
              </div>
            )}

            {/* Comments List */}
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {isLoadingComments ? (
                <p className="text-sm text-gray-500">Loading comments...</p>
              ) : comments.length === 0 ? (
                <p className="text-sm text-gray-500">No comments yet</p>
              ) : (
                comments.map((comment) => {
                  const author = users.find(u => u.id === comment.authorId);
                  return (
                    <div
                      key={comment.id}
                      className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg text-sm"
                    >
                      <p className="font-medium text-gray-900 dark:text-white">
                        {author?.name}
                      </p>
                      <p className="text-gray-600 dark:text-gray-400 mt-1">
                        {comment.message}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        {format(new Date(comment.createdAt), 'MMM d, HH:mm')}
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};