import type { Post, ReplyToType } from '@/utils/types';
import { useState } from 'react';
import { addComment } from '@/api/community';
import MediaUploader from '@/components/MediaUploader';
import PostHeader from '@/components/post/PostHeader';
import CommentInput from '@/components/post/CommentInput';
import PostActions from '@/components/post/PostActions';
import CommentItem from '@/components/post/CommentItem';
import ReplyItem from '@/components/post/ReplyItem';


interface PostCardProps {
  post: Post;
  username: string;
  onLike: (e: React.MouseEvent) => void;
  onComment: () => void;
}

export default function PostCard({ post, username, onLike, onComment }: PostCardProps) {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [replyTo, setReplyTo] = useState<ReplyToType>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showUploader, setShowUploader] = useState(false);

  const handleComment = async () => {
    if (!commentText.trim()) return;
    setSubmitting(true);
    try {
      await addComment(post.id, commentText, replyTo?.id);
      setCommentText('');
      setReplyTo(null);
      onComment();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="bg-white/20 dark:bg-gray-800/60 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">

      {/* Post header */}
      <div className="p-5">
        <PostHeader
          post={post}
          onComment={onComment}
        />

      </div>

      {/* Actions */}
      <div className="px-5 pb-3 flex justify-between items-center gap-4 border-t border-gray-100 dark:border-gray-700 pt-3">
        <PostActions
          onLike={onLike}
          post={post}
          showComments={showComments}
          setShowComments={setShowComments}
          showUploader={showUploader}
          setShowUploader={setShowUploader}
        />
      </div>

      {/* Media uploader */}
      {showUploader && (
        <div className="px-5 pb-4">
          <MediaUploader
            postId={post.id}
            onUpload={() => {
              setShowUploader(false);
              onComment();
            }}
          />
        </div>
      )}

      {/* Comments + Reply section */}
      {showComments && (
        <div className="border-t border-gray-100 dark:border-gray-700 px-5 py-4">

          {/* comment items */}
          {post.comments.length > 0 && (
            <CommentItem
              post={post}
              setReplyTo={setReplyTo}
              onComment={onComment}
            />
          )}

          {/* Reply indicator */}
          {replyTo && (
            <ReplyItem
              replyTo={replyTo}
              setReplyTo={setReplyTo}
            />
          )}

          {/* Comment input */}
          <div className="flex gap-2">
            <CommentInput
              username={username}
              commentText={commentText}
              setCommentText={setCommentText}
              handleComment={handleComment}
              replyTo={replyTo}
              submitting={submitting}
            />
          </div>

        </div>
      )}
    </div>
  );
}
