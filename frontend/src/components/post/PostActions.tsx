import { BsChatDots } from 'react-icons/bs';
import { PiPaperclip } from 'react-icons/pi';
import { FaPhotoVideo } from 'react-icons/fa';
import type { Post } from '@/utils/types.ts';

interface PostActionsProps {
  onLike: (e: React.MouseEvent) => void;
  post: Post;
  showComments: boolean;
  setShowComments: (b: boolean) => void
  showUploader: boolean;
  setShowUploader: (b: boolean) => void
}

const PostActions = ({
  onLike,
  post,
  showComments,
  setShowComments,
  showUploader,
  setShowUploader,
}: PostActionsProps) => {
  return (
    <>
      <button
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onLike(e);
        }}
        className={`flex items-center gap-1.5 text-sm transition-colors cursor-pointer ${
          post.liked ? 'text-red-500' : 'hover:text-red-400'
        }`}
      >
        <span>{post.liked ? '❤️' : '🤍'}</span>
        <span>{post.likes_count}</span>
      </button>

      <button
        onClick={() => setShowComments(!showComments)}
        className="flex items-center gap-1.5 text-sm hover:text-blue-500 transition-colors cursor-pointer"
      >
        <span><BsChatDots/></span>
        <span>{post.comments_count}</span>
      </button>

      {post.is_participant && (
        <button
          onClick={() => setShowUploader(!showUploader)}
          className="flex items-center gap-1.5 text-sm hover:text-sky-500 transition-colors ml-auto"
        >
          <span className="text-md"><PiPaperclip/></span>
          <span className="text-xs"><FaPhotoVideo size={20}/></span>
        </button>
      )}
    </>
  );
};

export default PostActions;
