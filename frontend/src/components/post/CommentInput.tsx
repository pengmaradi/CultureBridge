import type { ReplyToType } from '@/utils/types';

interface CommentInputProps {
  username: string;
  commentText: string;
  setCommentText: (s: string) => void;
  handleComment: () => void;
  replyTo: ReplyToType;
  submitting: boolean;
}

const CommentInput = ({
  username,
  commentText,
  setCommentText,
  handleComment,
  replyTo,
  submitting,
}: CommentInputProps) => {
  return (
    <>
      <div className="w-7 h-7 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-xs font-medium text-blue-700 dark:text-blue-300 flex-shrink-0">
        {username[0].toUpperCase()}
      </div>
      <div className="flex-1 flex gap-2">
        <input
          type="text"
          value={commentText}
          onChange={e => setCommentText(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleComment()}
          placeholder={replyTo ? `Reply to ${replyTo.author}...` : 'Add a comment...'}
          maxLength={500}
          className="flex-1 bg-gray-50/80 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white placeholder-gray-400"
        />
        <button
          onClick={handleComment}
          disabled={submitting || !commentText.trim()}
          className="bg-blue-600 text-white px-3 py-2 rounded-xl text-sm hover:bg-blue-700 disabled:opacity-40 transition-colors"
        >
          {submitting ? '...' : 'Post'}
        </button>
      </div>
    </>
  );
};

export default CommentInput;
