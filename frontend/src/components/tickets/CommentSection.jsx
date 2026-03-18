import { useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useComments, useAddComment, useDeleteComment } from '@/hooks/useQueries';
import { Avatar, LoadingScreen } from '@/components/common';
import { timeAgo } from '@/utils/helpers';
import { Send, Trash2, Lock } from 'lucide-react';

export default function CommentSection({ ticketId }) {
  const { user } = useAuthStore();
  const [message, setMessage] = useState('');
  const [isInternal, setIsInternal] = useState(false);

  const { data, isLoading } = useComments(ticketId);
  const addComment = useAddComment(ticketId);
  const deleteComment = useDeleteComment(ticketId);

  const comments = data?.data?.comments || [];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    addComment.mutate({ message: message.trim(), isInternal }, {
      onSuccess: () => setMessage(''),
    });
  };

  if (isLoading) return <LoadingScreen />;

  return (
    <div className="space-y-4">
      {/* Comment list */}
      {comments.length === 0 ? (
        <p className="text-sm text-slate-400 text-center py-6">No comments yet. Be the first to comment.</p>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => (
            <div
              key={comment._id}
              className={`flex gap-3 p-3 rounded-xl ${
                comment.isInternal ? 'bg-amber-50 border border-amber-100' : 'bg-slate-50'
              }`}
            >
              <Avatar name={comment.userId?.name} size="sm" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-slate-800">{comment.userId?.name}</span>
                    <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full capitalize
                      ${comment.userId?.role === 'manager' ? 'bg-primary-100 text-primary-700' :
                        comment.userId?.role === 'contractor' ? 'bg-emerald-100 text-emerald-700' :
                        'bg-slate-100 text-slate-600'}`}>
                      {comment.userId?.role}
                    </span>
                    {comment.isInternal && (
                      <span className="flex items-center gap-1 text-[10px] font-medium text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded-full">
                        <Lock size={9} /> Internal
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400">{timeAgo(comment.createdAt)}</span>
                    {(comment.userId?._id === user?._id || user?.role === 'manager') && (
                      <button
                        onClick={() => deleteComment.mutate(comment._id)}
                        className="p-1 text-slate-300 hover:text-red-400 transition-colors"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-sm text-slate-600 mt-1 leading-relaxed">{comment.message}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add comment form */}
      <form onSubmit={handleSubmit} className="border-t border-slate-100 pt-4">
        <div className="flex gap-3">
          <Avatar name={user?.name} size="sm" />
          <div className="flex-1 space-y-2">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Add a comment..."
              rows={3}
              className="input resize-none text-sm"
            />
            <div className="flex items-center justify-between">
              {(user?.role === 'manager' || user?.role === 'contractor') && (
                <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isInternal}
                    onChange={(e) => setIsInternal(e.target.checked)}
                    className="w-3.5 h-3.5 accent-amber-500"
                  />
                  <Lock size={11} />
                  Internal note
                </label>
              )}
              <div className="ml-auto">
                <button
                  type="submit"
                  disabled={!message.trim() || addComment.isPending}
                  className="btn-primary py-2 text-xs"
                >
                  <Send size={13} />
                  {addComment.isPending ? 'Posting...' : 'Post'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
