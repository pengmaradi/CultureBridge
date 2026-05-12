import { deleteComment, reportContent } from '@/api/community.ts';
import { TiDelete } from 'react-icons/ti';
import i18n from '@/i18n';
import { MdOutlineReportProblem } from 'react-icons/md';
import { LuMessageCircleReply } from 'react-icons/lu';
import { useTranslation } from 'react-i18next';
import type { Post } from '@/utils/types.ts';
import type { ReplyToType } from '@/utils/types';


interface CommentItemProps {
  post: Post;
  setReplyTo: (replyTo: ReplyToType) => void;
  onComment: () => void;
}

const CommentItem = ({
  post,
  setReplyTo,
  onComment,
}: CommentItemProps) => {
  const { t } = useTranslation();
  return (
    <>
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
                    type="button"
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
                    className="p-2 bg-transparent hover:bg-white shadow-xl border rounded-full transition-colors text-xs flex-shrink-0 my-2 cursor-pointer"
                    title={t('community.report')}
                  >
                    <MdOutlineReportProblem color={'red'} size={20}/>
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
              type="button"
              onClick={() => setReplyTo({ id: comment.id, author: comment.author })}
              className="text-xs hover:text-blue-500 ml-auto my-2 mr-4 transition-colors cursor-pointer"
            ><LuMessageCircleReply size={'15'}/><span className="sr-only">Reply</span>
            </button>

          </div>
        ))}
      </div>
    </>
  );
};

export default CommentItem;
