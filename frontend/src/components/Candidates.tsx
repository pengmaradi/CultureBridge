import { LANGUAGES } from '@/utils/options';
import type { Candidate } from '@/utils/types';
import { useTranslation } from 'react-i18next';


interface CandidatesProps {
  candidates: Candidate[]
  accepting: string | null
  handleAccept: (username: string) => void
}

const Candidates = ({ accepting, candidates, handleAccept }: CandidatesProps) => {
  const { t } = useTranslation();
  const similarityColor = (s: number) => {
    if (s >= 0.9) return 'bg-teal-100 text-teal-700';
    if (s >= 0.75) return 'bg-blue-100 text-blue-700';
    return 'bg-gray-100 text-gray-600';
  };

  return (
    <div className="space-y-4">
      {candidates.map(c => (
        <div
          key={c.username}
          className="flex flex-col bg-white/50 dark:bg-gray-800/80 rounded-2xl border border-gray-200 dark:border-gray-700 p-5"
        >
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3">
              <div
                className="w-11 h-11 rounded-full bg-purple-100 dark:bg-purple-900 flex items-center justify-center text-purple-700 dark:text-purple-300 font-semibold shadow-xl">
                {c.username[0].toUpperCase()}
              </div>
              <div>
                <p className="font-medium text-gray-900 dark:text-white">
                  {c.username}
                </p>
                <p className="text-xs dark:text-gray-400">{c.city}</p>
              </div>
            </div>
            <span className={`text-xs font-medium px-2 py-1 rounded-full ${similarityColor(c.similarity)}`}>
              {Math.round(c.similarity * 100)}% match
            </span>
          </div>

          {/* Languages */}
          <div className="flex gap-2 mb-3">
            <span
              className="text-xs bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-2 py-1 rounded-full">
              {LANGUAGES[c.native_language] || c.native_language} native
            </span>
            <span
              className="text-xs bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 px-2 py-1 rounded-full">
              learning {LANGUAGES[c.learning_language] || c.learning_language}
            </span>
          </div>

          {/* Interests */}
          <div className="flex flex-wrap gap-1 mb-4">
            {c.interests.split(',').map(i => (
              <span
                key={i}
                className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded-full"
              >
                {i.trim()}
              </span>
            ))}
          </div>

          <button
            onClick={() => handleAccept(c.username)}
            disabled={accepting === c.username}
            className="text-white rounded-xl p-2.5 ml-auto text-sm font-medium bg-teal-600 hover:bg-teal-700 disabled:opacity-50 transition-colors cursor-pointer"
          >
            {accepting === c.username ? t('matches.connecting') : t('matches.startExchange')}
          </button>
        </div>
      ))}
    </div>
  );
};

export default Candidates;
