import { useEffect, useState, useCallback } from 'react';
import { getPosts, likePost, addComment, deleteComment, deleteMedia } from '@/api/community';
import MediaDisplay from '@/components/MediaDisplay';
import MediaUploader from '@/components/MediaUploader';
import { useAuthStore } from '@/store/authStore';
import { useTranslation } from 'react-i18next';
import { reportContent } from '@/api/community';
import { MdOutlineReportProblem } from 'react-icons/md';
import { LuMessageCircleReply } from 'react-icons/lu';
import { TiDelete } from 'react-icons/ti';
import { FcClearFilters } from 'react-icons/fc';
import { FaUserTie } from 'react-icons/fa';

const LEVEL_COLORS = [
  '', 'bg-blue-100 text-blue-700', 'bg-teal-100 text-teal-700',
  'bg-amber-100 text-amber-700', 'bg-orange-100 text-orange-700',
  'bg-purple-100 text-purple-700',
];

interface Reply {
    id: number;
    author: string;
    content: string;
    created_at: string;
    is_mine: boolean
}

interface Comment {
    id: number;
    author: string;
    content: string
    created_at: string;
    replies: Reply[];
    is_mine: boolean
}

interface MediaItem {
    id: number;
    media_type: string
    image_url: string | null;
    embed_url: string | null
    youtube_url: string | null;
    caption: string
    author: string;
    is_mine: boolean
}

interface Post {
    id: number;
    title: string;
    description: string
    task_type: string;
    level: number
    likes_count: number;
    liked: boolean
    comments_count: number;
    comments: Comment[]
    media: MediaItem[]
    created_at: string
    is_participant: boolean
}

export default function CommunityPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const username = useAuthStore(s => s.username);
  const [search, setSearch] = useState('');
  const [mineOnly, setMineOnly] = useState<boolean>(() => {
    return localStorage.getItem('community_mine') === 'true';
  });
  const [level, setLevel] = useState<number | undefined>(() => {
    const saved = localStorage.getItem('community_level');
    return saved ? Number(saved) : undefined;
  });
  const { t } = useTranslation();

  const handleSetMineOnly = (val: boolean) => {
    setMineOnly(val);
    localStorage.setItem('community_mine', String(val));
  };

  const handleSetLevel = (val: number | undefined) => {
    setLevel(val);
    if (val === undefined) {
      localStorage.removeItem('community_level');
    } else {
      localStorage.setItem('community_level', String(val));
    }
  };

  const fetchPosts = useCallback(() => {
    setLoading(true);
    getPosts({ search, mine: mineOnly, level })
      .then(r => setPosts(r.data as Post[]))
      .finally(() => setLoading(false));
  }, [search, mineOnly, level]);

  useEffect(() => {
    const timer = setTimeout(() => fetchPosts(), search ? 400 : 0);
    return () => clearTimeout(timer);
  }, [fetchPosts]);


  const handleLike = async (postId: number) => {
    /*await likePost(postId)
        fetchPosts()*/
    setPosts(prev => prev.map(p =>
      p.id === postId
        ? { ...p, liked: !p.liked, likes_count: p.liked ? p.likes_count - 1 : p.likes_count + 1 }
        : p,
    ));
    // 后台同步
    try {
      await likePost(postId);
    } catch {
      // 失败时回滚
      setPosts(prev => prev.map(p =>
        p.id === postId
          ? { ...p, liked: !p.liked, likes_count: p.liked ? p.likes_count - 1 : p.likes_count + 1 }
          : p,
      ));
    }
  };

  const fetchPostsSilently = useCallback(() => {
    // 不设置 loading，静默刷新
    getPosts({ search, mine: mineOnly, level })
      .then(r => setPosts(r.data as Post[]));
  }, [search, mineOnly, level]);

  if (loading) return (
    <div className="flex items-center justify-center py-20 text-gray-400">Loading...</div>
  );

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
          {t('community.bord')}
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          {t('community.exchanges')}
        </p>
      </div>

      {/* 搜索栏 + 过滤 */}
      <div className="flex flex-col gap-3 mb-6">
        {/* 搜索输入 */}
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
            🔍
          </span>
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search tasks..."
            className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white placeholder-gray-400"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            ><TiDelete size={20}/>
              <span className="sr-only">×</span>
            </button>
          )}
        </div>

        {/* 过滤按钮 */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => handleSetMineOnly(!mineOnly)}
            className={`flex gap-2 text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
              mineOnly
                ? 'bg-teal-600 text-white'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          ><FaUserTie size={15} />
            {t('community.task')}
            <span className="sr-only">👤 {t('community.task')}</span>
          </button>

          {[1, 2, 3, 4, 5].map(l => (
            <button
              key={l}
              onClick={() => handleSetLevel(level === l ? undefined : l)}
              className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
                level === l
                  ? 'bg-teal-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
                            Level {l}
            </button>
          ))}

          {(mineOnly || level || search) && (
            <button
              onClick={() => {
                handleSetMineOnly(false);
                handleSetLevel(undefined);
                setSearch('');
              }}
              className="text-xs text-red-400 hover:text-red-600 transition-colors ml-auto"
            ><FcClearFilters size={20} />
              <span className="sr-only">Clear filters</span>
            </button>
          )}
        </div>
      </div>

      {/* 结果数量 */}
      {!loading && (search || mineOnly || level) && (
        <p className="text-xs text-gray-400 mb-4">
          {posts.length} result{posts.length !== 1 ? 's' : ''}
          {search && ` for "${search}"`}
        </p>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20 text-gray-400">
                    Loading...
        </div>
      ) : posts.length === 0 ? (
        <div
          className="text-center py-16 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700">
          <p className="text-gray-400 text-sm">
            {search || mineOnly || level ? 'No results found.' : 'No completed tasks yet.'}
          </p>
          {(search || mineOnly || level) && (
            <button
              onClick={() => {
                handleSetMineOnly(false);
                handleSetLevel(undefined);
                setSearch('');
              }}
              className="text-xs text-blue-500 hover:underline mt-2"
            ><FcClearFilters size={20} />
              <span className="sr-only">Clear filters</span>
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {posts.map(post => (
            <PostCard
              key={post.id}
              post={post}
              username={username!}
              onLike={(e: React.MouseEvent) => {
                e.preventDefault();
                e.stopPropagation();
                handleLike(post.id);
              }}
              // onComment={() => fetchPosts()}
              onComment={() => fetchPostsSilently()}
            />
          ))}
        </div>
      )}


    </div>
  );
}

function PostCard({ post, username, onLike, onComment }: {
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
      className="bg-white/50 dark:bg-gray-800/60 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">

      {/* Post header */}
      <div className="p-5">
        <div className="flex items-center gap-2 mb-3">
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${LEVEL_COLORS[post.level]}`}>
                        Level {post.level}
          </span>
          <span className="text-xs text-gray-400 capitalize">{post.task_type}</span>
          <span className="text-xs text-gray-300 dark:text-gray-600 ml-auto">
            {new Date(post.created_at).toLocaleDateString('en-CH')}
          </span>
        </div>

        <h2 className="font-medium text-gray-900 dark:text-white mb-1">
          {post.title}
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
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
            await reportContent({ media_id: id, report_type: 'inappropriate' });
            alert('Report submitted. Thank you!');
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
            post.liked ? 'text-red-500' : 'text-gray-400 hover:text-red-400'
          }`}
        >
          <span>{post.liked ? '❤️' : '🤍'}</span>
          <span>{post.likes_count}</span>
        </button>

        <button
          onClick={() => setShowComments(!showComments)}
          className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-blue-500 transition-colors"
        >
          <span>💬</span>
          <span>{post.comments_count}</span>
        </button>

        {post.is_participant && (
          <button
            onClick={() => setShowUploader(!showUploader)}
            className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-green-500 transition-colors ml-auto"
          >
            <span>📎</span>
            <span className="text-xs">Add media</span>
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
                      className="flex-1 bg-gray-50 dark:bg-gray-700/50 rounded-xl px-3 py-2 flex items-start justify-between gap-2">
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
                          className="text-gray-300 hover:text-red-400 transition-colors text-base leading-none flex-shrink-0"
                        >
                          <TiDelete size={20}/>
                          <span className="sr-only">×</span>
                        </button>
                      )}
                      {!comment.is_mine && (
                        <button
                          onClick={async () => {
                            await reportContent({
                              comment_id: comment.id,
                              report_type: 'inappropriate',
                            });
                            alert('Report submitted. Thank you!');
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
                            className="flex-1 bg-gray-50 dark:bg-gray-700/50 rounded-xl px-3 py-2 flex items-start justify-between gap-2">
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
                                className="text-gray-300 hover:text-red-400 transition-colors text-base leading-none flex-shrink-0"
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
                    className="text-xs text-gray-400 hover:text-blue-500 ml-auto my-1 mr-4 transition-colors"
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
                className="flex-1 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white placeholder-gray-400"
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
