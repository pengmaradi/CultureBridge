import { useEffect, useState, useCallback } from 'react';
import { getPosts, likePost } from '@/api/community';
import { useAuthStore } from '@/store/authStore';
import { useTranslation } from 'react-i18next';
import { FcClearFilters } from 'react-icons/fc';
import type { Post } from '@/utils/types';
import i18n from '@/i18n';
import Loading from '@/components/Loading';
import PostCard from '@/components/PostCard';
import SearchBox from '@/components/SearchBox';
import { usePagination } from '@/hooks/usePagination';
import Pagination from '@/components/Pagination';
import { MdNavigateNext } from 'react-icons/md';
import { MdNavigateBefore } from 'react-icons/md';

const ITEMS_PER_PAGE = 5;
const SIBLING_COUNT = 2;
const PREVIOUS = <MdNavigateBefore />;
const NEXT = <MdNavigateNext />;

export default function CommunityPage() {
  const [currentLang, setCurrentLang] = useState(i18n.language?.slice(0, 2) || 'en');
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

  const {
    currentData,
    currentPage,
    totalPages,
    pageNumbers,
    goToPage,
    nextPage,
    prevPage,
  } = usePagination({
    data: posts,
    itemsPerPage: ITEMS_PER_PAGE,
    siblingCount: SIBLING_COUNT,
    resetKey: `${search}-${mineOnly}-${level}`,
  });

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

  useEffect(() => {
    const handler = (lang: string) => setCurrentLang(lang.slice(0, 2));
    i18n.on('languageChanged', handler);
    return () => i18n.off('languageChanged', handler);
  }, []);

  useEffect(() => {
    const shouldSearch = !search || search.length >= 2;
    const delay = search ? 400 : 0;

    setLoading(true);

    const timer = setTimeout(() => {
      if (shouldSearch) {
        getPosts({ search, mine: mineOnly, level })
          .then(r => setPosts(r.data as Post[]))
          .finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [search, mineOnly, level, currentLang]);

  const handleLike = async (postId: number) => {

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
    <Loading />
  );

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">

      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
          {t('community.bord')}
        </h1>
        <p className="text-sm text-gray-800 dark:text-gray-200 mt-1">
          {t('community.exchanges')}
        </p>
      </div>

      <div className="mb-6">
        {/* search + filter */}
        <SearchBox
          search={search}
          setSearch={setSearch}
          mineOnly={mineOnly}
          setMineOnly={handleSetMineOnly}
          level={level}
          setLevel={handleSetLevel}
        />

        {/* rearch result */}
        {!loading && (search || mineOnly || level) && (
          <p className="text-xs">
            {posts.length} result{posts.length !== 1 ? 's' : ''} {search && ` for "${search}"`}
          </p>
        )}
      </div>

      {loading ? (
        <Loading />
      ) : posts.length === 0 ? (
        <div
          className="text-center py-16 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700">
          <p className="text-sm">
            {search || mineOnly || level ?  t('community.noresult') : t('community.notask')}
          </p>
          {(search || mineOnly || level) && (
            <button
              type="button"
              onClick={() => {
                handleSetMineOnly(false);
                handleSetLevel(undefined);
                setSearch('');
              }}
              className="text-xs text-blue-500 hover:underline mt-2 cursor-pointer"
            ><FcClearFilters size={20} />
              <span className="sr-only">{t('community.clear')}</span>
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 flex-wrap">
              <Pagination
                totalPages={totalPages}
                currentPage={currentPage}
                pageNumbers={pageNumbers}
                prevPage={prevPage}
                goToPage={goToPage}
                nextPage={nextPage}
                previous={PREVIOUS}
                next={NEXT}
              />
            </div>
          )}

          {currentData.map(post => (
            <PostCard
              key={post.id}
              post={post}
              username={username!}
              onLike={(e: React.MouseEvent) => {
                e.preventDefault();
                e.stopPropagation();
                handleLike(post.id);
              }}
              onComment={() => fetchPostsSilently()}
            />
          ))}

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 flex-wrap">
              <Pagination
                totalPages={totalPages}
                currentPage={currentPage}
                pageNumbers={pageNumbers}
                prevPage={prevPage}
                goToPage={goToPage}
                nextPage={nextPage}
                previous={PREVIOUS}
                next={NEXT}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
