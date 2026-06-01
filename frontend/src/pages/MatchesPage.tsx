import { useEffect, useState } from 'react';
import { getCandidates, getPairs, acceptMatch } from '@/api/matching';
import { useTranslation } from 'react-i18next';
import type { Candidate, Pair } from '@/utils/types';
import Loading from '@/components/Loading';
import ActivePairs from '@/components/ActivePairs';
import Candidates from '@/components/Candidates';



export default function MatchesPage() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [pairs, setPairs] = useState<Pair[]>([]);
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState<string | null>(null);
  const [success, setSuccess] = useState('');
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

  if (loading) return (
    <Loading />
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
        <ActivePairs pairs={pairs} />
      )}

      {/* Candidates */}
      <div className="candidates">
        <h2 className="text-xs font-medium uppercase tracking-wide mb-3">
          {t('matches.aiSuggested')}
        </h2>

        {candidates.length === 0 ? (
          <div
            className="text-center py-16 bg-white/50 dark:bg-gray-800/80 rounded-2xl border border-gray-200 dark:border-gray-700">
            <p className="text-gray-700 dark:text-gray-400 text-sm">
              {t('matches.noCandidates')}
            </p>
          </div>
        ) : (
          <Candidates
            candidates={candidates}
            accepting={accepting}
            handleAccept={handleAccept}
          />
        )}
      </div>
    </div>
  );
}
