import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { submitFeedback } from '@/api/tasks';

const MOODS = [
  { value: 1, label: '😞', desc: 'Very difficult' },
  { value: 2, label: '😕', desc: 'Difficult' },
  { value: 3, label: '😐', desc: 'OK' },
  { value: 4, label: '😊', desc: 'Good' },
  { value: 5, label: '😄', desc: 'Excellent' },
];

export default function FeedbackPage() {
  const { taskId } = useParams();
  const navigate   = useNavigate();

  const [mood,     setMood]     = useState<number>(0);
  const [nextType, setNextType] = useState('same');
  const [comment,  setComment]  = useState('');
  const [loading,  setLoading]  = useState(false);
  const [done,     setDone]     = useState(false);
  const [error,    setError]    = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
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
      <h2 className="text-lg font-semibold mb-2">Feedback submitted!</h2>
      <p className="text-sm">
        Waiting for your partner. AI will generate the next task when both submit.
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
          Your feedback helps AI generate the next task.
          </p>

          {error && (
            <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-3 mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Mood */}
            <div>
              <label className="block text-sm font-medium mb-3">
              How was the experience?
              </label>
              <div className="flex gap-3 justify-between">
                {MOODS.map(m => (
                  <button
                    key={m.value}
                    type="button"
                    onClick={() => setMood(m.value)}
                    className={`flex-1 flex flex-col items-center gap-1 py-3 rounded-xl border-2 transition-all ${
                      mood === m.value
                        ? 'border-blue-500 bg-sky-500/50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <span className="text-2xl">{m.label}</span>
                    <span className="text-xs">{m.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Next type */}
            <div>
              <label className="block text-sm font-medium mb-2">
              What would you like next?
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: 'online',  label: 'Online' },
                  { value: 'offline', label: 'Meet up' },
                  { value: 'same',    label: 'Same type' },
                ].map(opt => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setNextType(opt.value)}
                    className={`py-2 rounded-lg text-sm border-2 transition-all ${
                      nextType === opt.value
                        ? 'border-blue-500 bg-sky-500/80 text-blue-700'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Comment */}
            <div>
              <label className="block text-sm font-medium mb-1">
              Comment <span className="font-normal">(optional)</span>
              </label>
              <textarea
                value={comment}
                onChange={e => setComment(e.target.value)}
                rows={3}
                placeholder="Share how it went..."
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={loading || !mood}
                className="p-4 bg-blue-600/80 text-white rounded-xl py-3 text-sm font-medium hover:bg-blue-700/80 disabled:opacity-50 transition-colors"
              >
                {loading ? 'Submitting...' : 'Submit feedback'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>

  );
}
