import { useState } from 'react';
import { Link } from 'react-router-dom';
import { requestPasswordReset } from '@/api/auth';
import { useTranslation } from 'react-i18next';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const { t } = useTranslation();

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await requestPasswordReset(email);
      setDone(true);
    } catch {
      setError(`${t('reset.wrong')}`);
    } finally {
      setLoading(false);
    }
  };

  if (done) return (
    <div className="bg-gray-50/30 dark:bg-gray-900/30 py-10 flex items-center justify-center px-4">
      <div className="w-full max-w-sm bg-white/30 dark:bg-gray-800/30 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-8 text-center">
        <div className="text-4xl mb-4">📧</div>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          {t('reset.checkMail')}
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {t('reset.receive')}
        </p>
        <Link to="/login" className="block mt-6 text-sm text-blue-600 hover:underline">
          {t('reset.backToLogin')}
        </Link>
      </div>
    </div>
  );

  return (
    <div className="bg-gray-50/10 dark:bg-gray-900/60 rounded py-10 flex items-center justify-center px-4">
      <div className="w-full max-w-sm bg-white/10 dark:bg-gray-800/50 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-8">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white mb-1">
          {t('reset.forget')}
        </h1>
        <p className="text-sm dark:text-gray-400 mb-6">
          {t('reset.enterEamil')}
        </p>

        {error && (
          <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-3 mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white/50 dark:bg-gray-700/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white rounded-lg py-2 text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {loading ? t('reset.sending') : t('reset.send')}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-gray-500">
          <Link to="/login" className="text-sky-800 dark:text-sky-600 hover:underline">
            {t('reset.backToLogin')}
          </Link>
        </p>
      </div>
    </div>
  );
}
