import type { Post } from '@/utils/types.ts';
import { useState } from 'react';
import { addComment, deleteComment, deleteMedia, reportContent } from '@/api/community.ts';
import i18n from '@/i18n';
import MediaDisplay from '@/components/MediaDisplay.tsx';
import { FaPhotoVideo } from 'react-icons/fa';
import { PiPaperclip } from 'react-icons/pi';
import MediaUploader from '@/components/MediaUploader.tsx';
import { TiDelete } from 'react-icons/ti';
import { MdOutlineReportProblem } from 'react-icons/md';
import { LuMessageCircleReply } from 'react-icons/lu';
import { BsChatDots } from 'react-icons/bs';

const LEVEL_COLORS = [
  '', 'bg-blue-100 text-blue-700', 'bg-teal-100 text-teal-700',
  'bg-amber-100 text-amber-700', 'bg-orange-100 text-orange-700',
  'bg-purple-100 text-purple-700',
];

export default function PostCard({ post, username, onLike, onComment }: {
    post: Post; username: string
    onLike: (e: React.MouseEvent) => void; onComment: () => void
}) {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [replyTo, setReplyTo] = useState<{ id: number, author: string } | null>(null);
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
        <div className="flex items-center gap-2 mb-3">
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${LEVEL_COLORS[post.level]}`}>
            {i18n.t('task.level', { n:  post.level })}
          </span>
          <span className="text-xs text-gray-600 dark:text-gray-300 capitalize">{post.task_type}</span>
          <span className="text-xs text-gray-600 dark:text-gray-300 ml-auto">
            {new Date(post.created_at).toLocaleDateString('en-CH')}
          </span>
        </div>

        <h2 className="font-medium text-gray-900 dark:text-white mb-1">
          {post.title}
        </h2>
        <p className="text-sm text-gray-800 dark:text-gray-400">
          {post.description}
        </p>

        {/* Media */}
        <MediaDisplay
          media={post.media}
          onDelete={async (id) => {
            await deleteMedia(id);
            onComment();
          }}
          onReport={async (id) => {
            const description = prompt(i18n.t('community.report_reason')) ?? '';
            if (description.length) {
              await reportContent({ media_id: id, report_type: 'inappropriate', description });
              alert( i18n.t('community.report') );
            }
          }}
        />

      </div>

      {/* Actions */}
      <div className="px-5 pb-3 flex justify-between items-center gap-4 border-t border-gray-100 dark:border-gray-700 pt-3">
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onLike(e);
          }}
          className={`flex items-center gap-1.5 text-sm transition-colors ${
            post.liked ? 'text-red-500' : 'hover:text-red-400'
          }`}
        >
          <span>{post.liked ? '❤️' : '🤍'}</span>
          <span>{post.likes_count}</span>
        </button>

        <button
          onClick={() => setShowComments(!showComments)}
          className="flex items-center gap-1.5 text-sm hover:text-blue-500 transition-colors"
        >
          <span><BsChatDots /></span>
          <span>{post.comments_count}</span>
        </button>

        {post.is_participant && (
          <button
            onClick={() => setShowUploader(!showUploader)}
            className="flex items-center gap-1.5 text-sm hover:text-sky-500 transition-colors ml-auto"
          >
            <span className="text-md"><PiPaperclip /></span>
            <span className="text-xs"><FaPhotoVideo size={20} /></span>
          </button>
        )}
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

      {/* Comments section */}
      {showComments && (
        <div className="border-t border-gray-100 dark:border-gray-700 px-5 py-4">

          {post.comments.length > 0 && (
            <div className="space-y-3 mb-4">
              {post.comments.map(comment => (
                <div key={comment.id} className="comments flex flex-col">

                  {/* Comment */}
                  <div className="flex items-start gap-2">
                    <div
                      className="w-7 h-7 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-xs font-medium text-gray-600 dark:text-gray-300 flex-shrink-0">
                      {comment.author[0]}
                    </div>
                    <div
                      className="flex-1 bg-gray-50/40 dark:bg-gray-700/50 rounded-xl px-3 py-2 flex items-start justify-between gap-2">
                      <div className="author">
                        <span
                          className="text-xs font-medium text-gray-500 dark:text-gray-400 mr-2">
                          {comment.author}
                        </span>
                        <span className="text-sm text-gray-700 dark:text-gray-300">
                          {comment.content}
                        </span>
                      </div>
                      {comment.is_mine && (
                        <button
                          onClick={async () => {
                            await deleteComment(comment.id);
                            onComment();
                          }}
                          className="hover:text-red-400 transition-colors text-base leading-none flex-shrink-0"
                        >
                          <TiDelete size={20}/>
                          <span className="sr-only">×</span>
                        </button>
                      )}
                      {!comment.is_mine && (
                        <button
                          onClick={async () => {
                            const description = prompt(i18n.t('community.report_reason')) ?? '';

                            if (description.length) {
                              await reportContent({
                                comment_id: comment.id,
                                report_type: 'inappropriate',
                                description,
                              });
                              alert(i18n.t('community.report'));
                            }
                          }}
                          className="transition-colors text-xs flex-shrink-0 my-2"
                          title="Report"
                        >
                          <MdOutlineReportProblem color={'orange'} size={20}/>
                        </button>
                      )}
                    </div>
                  </div>



                  {/* Replies */}
                  {comment.replies.length > 0 && (
                    <div className="ml-9 mt-2 space-y-2">
                      {comment.replies.map(reply => (
                        <div key={reply.id} className="flex items-start gap-2">
                          <div
                            className="w-6 h-6 rounded-full bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center text-xs font-medium text-blue-600 dark:text-blue-300 flex-shrink-0">
                            {reply.author[0]}
                          </div>
                          <div
                            className="flex-1 bg-gray-50/30 dark:bg-gray-700/50 rounded-xl px-3 py-2 flex items-start justify-between gap-2">
                            <div>
                              <span
                                className="text-xs font-medium text-gray-500 dark:text-gray-400 mr-2">
                                {reply.author}
                              </span>
                              <span className="text-sm text-gray-700 dark:text-gray-300">
                                {reply.content}
                              </span>
                            </div>
                            {reply.is_mine && (
                              <button
                                onClick={async () => {
                                  await deleteComment(reply.id);
                                  onComment();
                                }}
                                className="text-gray-600 dark:text-gray-300 hover:text-red-400 transition-colors text-base leading-none flex-shrink-0"
                              >
                                <TiDelete size={20}/>
                                <span className="sr-only">×</span>
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Reply button */}
                  <button
                    onClick={() => setReplyTo({ id: comment.id, author: comment.author })}
                    className="text-xs hover:text-blue-500 ml-auto my-2 mr-4 transition-colors"
                  ><LuMessageCircleReply size={'15'}/><span className="sr-only">Reply</span>
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Reply indicator */}
          {replyTo && (
            <div className="flex items-center gap-2 mb-2 text-xs text-blue-600 dark:text-blue-400">
              <span>Replying to {replyTo.author}</span>
              <button
                onClick={() => setReplyTo(null)}
                className="text-gray-400 hover:text-gray-600"
              ><TiDelete size={20}/>
                <span className="sr-only">×</span>
              </button>
            </div>
          )}

          {/* Comment input */}
          <div className="flex gap-2">
            <div
              className="w-7 h-7 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-xs font-medium text-blue-700 dark:text-blue-300 flex-shrink-0">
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
          </div>
        </div>
      )}
    </div>
  );
}
