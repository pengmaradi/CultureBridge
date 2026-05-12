import { TiDelete } from 'react-icons/ti';
import { useTranslation } from 'react-i18next';
import { FcClearFilters } from 'react-icons/fc';
import { FaUserTie } from 'react-icons/fa';
import { memo } from 'react';

interface SearchBoxProps {
  search: string;
  setSearch: (value: string) => void;

  mineOnly: boolean;
  setMineOnly: (value: boolean) => void;

  level?: number;
  setLevel: (value: number | undefined) => void;
}

const SearchBox = memo(({
  search,
  setSearch,
  mineOnly,
  setMineOnly,
  level,
  setLevel,
}: SearchBoxProps) => {
  const { t } = useTranslation();
  const levels = [1,2,3,4,5];

  return (
    <div className="flex flex-col gap-3 mb-6">
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
          🔍
        </span>
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search tasks..."
          className="w-full bg-white/50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white placeholder-gray-400"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-600"
          ><TiDelete size={20}/>
            <span className="sr-only">×</span>
          </button>
        )}
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <button
          onClick={() => setMineOnly(!mineOnly)}
          className={`flex gap-2 text-xs px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer shadow-xl ${
            mineOnly
              ? 'bg-teal-600 text-white'
              : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
          }`}
        >
          <FaUserTie size={15} />

          {t('community.task')}

          <span className="sr-only">
            👤 {t('community.task')}
          </span>
        </button>

        {levels.map(l => (
          <button
            key={l}
            onClick={() => setLevel(level === l ? undefined : l)}
            className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer shadow-xl ${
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
            type="button"
            onClick={() => {
              setMineOnly(false);
              setLevel(undefined);
              setSearch('');
            }}
            className="text-xs text-red-400 hover:text-red-600 transition-colors ml-auto cursor-pointer"
          >
            <FcClearFilters size={20} />
            <span className="sr-only">Clear filters</span>
          </button>
        )}
      </div>
    </div>

  );
});

export default memo(SearchBox);
