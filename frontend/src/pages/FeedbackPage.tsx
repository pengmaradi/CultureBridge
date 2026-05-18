import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { submitFeedback } from '@/api/tasks';
import MoodSection from '@/components/MoodSection.tsx';
import NextType from '@/components/NextType.tsx';


export default function FeedbackPage() {
  const { t } = useTranslation();
  const { taskId } = useParams();
  const navigate   = useNavigate();

  const [mood, setMood] = useState<number>(0);
  const [nextType, setNextType] = useState('same');
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');


  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!mood) { setError('Please select a mood.'); return; }
    setLoading(true);
    setError('');
    try {
      const res = await submitFeedback(Number(taskId), {
        mood,
        next_type: nextType,
        comment,
      });
      setDone(true);
      if ((res.data  as {both_submitted: boolean})?.both_submitted) {
        setTimeout(() => navigate('/'), 2000);
      }
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'response' in err) {
        const error = err as { response?: { data?: { error?: string } } };
        setError(error.response?.data?.error || 'Submission failed.');
      } else {
        setError('Submission failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (done) return (
    <div className="text-center py-16">
      <div className="text-4xl mb-4">✅</div>
      <h2 className="text-lg font-semibold mb-2">{t('feedback.submitted')}</h2>
      <p className="text-sm">
        {t('feedback.subtitle')}
      </p>
    </div>
  );

  return (
    <>
      <title>KulturBrücke - Feedback</title>
      <div className="max-w-2xl mx-auto px-4 py-8">
        <Link to="/" className="text-sm text-sky-600 hover:underline mb-6 block">
        ← Back
        </Link>

        <div className="rounded-2xl border border-gray-200 p-6">
          <h1 className="text-xl font-semibold mb-1">How did it go?</h1>
          <p className="text-sm mb-6">
            {t('feedback.subtitle')}
          </p>

          {error && (
            <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-3 mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Mood */}
            <MoodSection
              mood={mood}
              setMood={setMood}
            />

            {/* Next type */}
            <NextType
              nextType={nextType}
              setNextType={setNextType}
            />

            {/* Comment */}
            <div>
              <label className="block text-sm font-medium mb-1" htmlFor="comment">
                {t('feedback.comment')} <span className="font-normal">{t('feedback.optional')}</span>
              </label>
              <textarea
                id="comment"
                value={comment}
                onChange={e => setComment(e.target.value)}
                rows={3}
                placeholder={t('feedback.placeholder')}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm placeholder-gray-200 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={loading || !mood}
                className="p-4 text-white rounded-xl py-3 text-sm font-medium bg-teal-600/80 hover:bg-teal-700/80 disabled:opacity-50 transition-colors"
              >
                {loading ? t('feedback.submitting') : t('feedback.submit')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>

  );
}
