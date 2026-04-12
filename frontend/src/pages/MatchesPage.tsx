import { useEffect, useState } from 'react';
import { getCandidates, getPairs, acceptMatch } from '@/api/matching';
import { useTranslation } from 'react-i18next';

const LANGUAGES: Record<string, string> = {
  de: 'Deutsch', fr: 'Français', it: 'Italiano',
  en: 'English', zh: '中文', es: 'Español',
  pt: 'Português', ar: 'العربية',
};

interface Candidate {
  username:          string
  city:              string
  native_language:   string
  learning_language: string
  interests:         string
  similarity:        number
}

interface Pair {
  id:      number
  partner: string
  level:   number
  status:  string
  score:   number
}

export default function MatchesPage() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [pairs,      setPairs]      = useState<Pair[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [accepting,  setAccepting]  = useState<string | null>(null);
  const [success,    setSuccess]    = useState('');
  const { t } = useTranslation();

  useEffect(() => {
    Promise.all([getCandidates(), getPairs()])
      .then(([c, p]) => {
        setCandidates(c.data as Candidate[]);
        setPairs(p.data as Pair[]);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleAccept = async (username: string) => {
    setAccepting(username);
    try {
      await acceptMatch(username);
      setSuccess(`Matched with ${username}!`);
      const [c, p] = await Promise.all([getCandidates(), getPairs()]);
      setCandidates(c.data as Candidate[]);
      setPairs(p.data as Pair[]);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: unknown) {
      console.error(err);
    } finally {
      setAccepting(null);
    }
  };

  const similarityColor = (s: number) => {
    if (s >= 0.9)  return 'bg-teal-100 text-teal-700';
    if (s >= 0.75) return 'bg-blue-100 text-blue-700';
    return 'bg-gray-100 text-gray-600';
  };

  const levelColors = [
    '', 'bg-blue-100 text-blue-700', 'bg-teal-100 text-teal-700',
    'bg-amber-100 text-amber-700', 'bg-orange-100 text-orange-700',
    'bg-purple-100 text-purple-700',
  ];

  if (loading) return (
    <div className="flex items-center justify-center py-20 text-gray-400">
      Loading...
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">

      {success && (
        <div className="bg-green-50 text-green-700 text-sm rounded-lg px-4 py-3 mb-4">
          {success}
        </div>
      )}

      {/* Active pairs */}
      {pairs.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xs font-medium uppercase tracking-wide mb-3">
            Active exchanges
          </h2>
          <div className="space-y-3">
            {pairs.map(pair => (
              <div
                key={pair.id}
                className="bg-white/80 dark:bg-gray-800/80 rounded-2xl border border-gray-200 dark:border-gray-700 p-4 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-blue-700 dark:text-blue-300 font-semibold text-sm">
                    {pair.partner[0].toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {pair.partner}
                    </p>
                    <p className="text-xs text-gray-400">
                      Similarity {Math.round(pair.score * 100)}%
                    </p>
                  </div>
                </div>
                <span className={`text-xs font-medium px-2 py-1 rounded-full ${levelColors[pair.level]}`}>
                  Level {pair.level}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Candidates */}
      <div>
        <h2 className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-3">
          {t('matches.aiSuggested')}
        </h2>

        {candidates.length === 0 ? (
          <div className="text-center py-16 bg-white/80 dark:bg-gray-800/80 rounded-2xl border border-gray-200 dark:border-gray-700">
            <p className="text-gray-400 text-sm">
              {t('matches.noCandidates')}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {candidates.map(c => (
              <div
                key={c.username}
                className="bg-white/80 dark:bg-gray-800/80 rounded-2xl border border-gray-200 dark:border-gray-700 p-5"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-purple-100 dark:bg-purple-900 flex items-center justify-center text-purple-700 dark:text-purple-300 font-semibold">
                      {c.username[0].toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {c.username}
                      </p>
                      <p className="text-xs text-gray-400">{c.city}</p>
                    </div>
                  </div>
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${similarityColor(c.similarity)}`}>
                    {Math.round(c.similarity * 100)}% match
                  </span>
                </div>

                {/* Languages */}
                <div className="flex gap-2 mb-3">
                  <span className="text-xs bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-2 py-1 rounded-full">
                    {LANGUAGES[c.native_language] || c.native_language} native
                  </span>
                  <span className="text-xs bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 px-2 py-1 rounded-full">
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
                  className="w-full bg-blue-600 text-white rounded-xl py-2.5 text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
                >
                  {accepting === c.username ? 'Connecting...' : 'Start exchange'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
