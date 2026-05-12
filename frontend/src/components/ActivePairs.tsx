import { useTranslation } from 'react-i18next';
import type { Pair } from '@/utils/types';

interface ActivePairsProps {
  pairs: Pair[]
}

const ActivePairs = ({ pairs }: ActivePairsProps) => {
  const { t } = useTranslation();
  const levelColors = [
    '', 'bg-blue-100 text-blue-700', 'bg-teal-100 text-teal-700',
    'bg-amber-100 text-amber-700', 'bg-orange-100 text-orange-700',
    'bg-purple-100 text-purple-700',
  ];

  return (
    <div className="mb-8">
      <h2 className="text-xs font-medium uppercase tracking-wide mb-3">
        {t('matches.activeExchanges')}
      </h2>
      <div className="space-y-3">
        {pairs.map(pair => (
          <div
            key={pair.id}
            className="bg-white/50 dark:bg-gray-800/80 rounded-2xl border border-gray-200 dark:border-gray-700 p-4 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-blue-700 dark:text-blue-300 font-semibold text-sm shadow-xl">
                {pair.partner[0].toUpperCase()}
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  {pair.partner}
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  {t('matches.similarity', { pct: Math.round(pair.score * 100) })}
                </p>
              </div>
            </div>
            <span className={`text-xs font-medium px-2 py-1 rounded-full ${levelColors[pair.level]}`}>
              {t('task.level', { n: pair.level })}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ActivePairs;
