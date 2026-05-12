import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { confirmPasswordReset } from '@/api/auth';
import { isApiError } from '@/utils/errors.ts';
import { useTranslation } from 'react-i18next';


export default function ResetPasswordPage() {
  const { uid, token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { t } = useTranslation();

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (password !== password2) {
      setError(t('reset.notMatch'));
      return;
    }
    setLoading(true);
    setError('');
    try {
      await confirmPasswordReset({ uid: uid!, token: token!, password, password2 });
      navigate('/login', { state: { message: t('reset.resetSuccessful') } });
    } catch (err: unknown) {
      if (isApiError(err)) {
        setError((err.response.data?.error as string) ||
          (err.response.data?.detail as string) ||
          t('reset.expired'));
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError(t('reset.wrong'));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-50/10 rounded dark:bg-gray-900/30 py-10 flex items-center justify-center px-4">
      <div
        className="w-full max-w-sm bg-white/30 dark:bg-gray-800/30 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-8">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white mb-1">
          {t('reset.resetpass')}
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
          {t('reset.yourNewPass')}
        </p>

        {error && (
          <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-3 mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="new-password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              {t('reset.newpass')}
            </label>
            <input
              id="new-password"
              autoComplete="new-password"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              required minLength={8}
            />
          </div>
          <div>
            <label htmlFor="confirm-password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              {t('auth.confirmPassword')}
            </label>
            <input
              id="confirm-password"
              autoComplete="off"
              type="password"
              value={password2}
              onChange={e => setPassword2(e.target.value)}
              className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              required minLength={8}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full text-white rounded-lg py-2 text-sm font-medium bg-teal-600 hover:bg-teal-700 disabled:opacity-50 transition-colors"
          >
            {loading ? t('reset.resetting') : t('reset.resetpass')}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-gray-500">
          <Link to="/login" className="text-sky-600 hover:underline">
            {t('reset.backToLogin')}
          </Link>
        </p>
      </div>
    </div>
  );
}
