import i18n from '@/i18n';
import MediaDisplay from '@/components/MediaDisplay.tsx';
import { deleteMedia, reportContent } from '@/api/community.ts';
import type { Post } from '@/utils/types.ts';

const LEVEL_COLORS = [
  '', 'bg-blue-100 text-blue-700', 'bg-teal-100 text-teal-700',
  'bg-amber-100 text-amber-700', 'bg-orange-100 text-orange-700',
  'bg-purple-100 text-purple-700',
];

const PostHeader = ({ post, onComment }: {
  post: Post;
  onComment: () => void;
}) => {
  return (
    <>
      <div className="flex items-center gap-2 mb-3">
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${LEVEL_COLORS[post.level]}`}>
          {i18n.t('task.level', { n: post.level })}
        </span>
        <span className="text-xs text-gray-600 dark:text-gray-300 capitalize">{post.task_type}</span>
        <span className="text-xs text-gray-600 dark:text-gray-300">
          {i18n.t('task.with', { name:  post.partner })}
        </span>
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
    </>
  );
};

export default PostHeader;
