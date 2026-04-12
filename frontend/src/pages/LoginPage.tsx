import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { login, getProfile } from '@/api/auth';
import { useTranslation } from 'react-i18next';


const LANG_MAP: Record<string, string> = {
  de: 'de', fr: 'fr', it: 'it', en: 'en', zh: 'en', ar: 'en',
};

export default function LoginPage() {

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const setAuth = useAuthStore(s => s.setAuth);
  const navigate = useNavigate();
  const { t } = useTranslation();
  const setLanguage = useAuthStore(s => s.setLanguage);
  const { i18n } = useTranslation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await login(username, password);
      const data = res.data as { access: string; username: string };
      const returnedUsername = data.username || username;
      setAuth(data.access, returnedUsername);

      const profile = await getProfile();
      const profileData = profile.data as { native_language: string };
      const native = profileData.native_language;
      const lang = LANG_MAP[native] || 'en';
      setLanguage(lang);
      i18n.changeLanguage(lang);

      navigate('/');
    } catch {
      setError('Invalid username or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <title>{t('auth.signInTo')}</title>
      <div className="flex items-center justify-center px-4">
        <div className="w-full max-w-sm rounded-2xl shadow-sm border border-gray-200 p-8">
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-1">{t('auth.login')}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">{t('auth.signInTo')}</p>

          {error && (
            <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-3 mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1" htmlFor="username">
                {t('auth.username')}
              </label>
              <input
                type="text"
                autoComplete="username"
                id="username"
                name="username"
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder={t('auth.usernameOrEmail')}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" htmlFor="password">
                {t('auth.password')}
              </label>
              <input
                autoComplete="current-password"
                id="password"
                name="password"
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder={t('auth.password')}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600/90 text-white rounded-lg py-2 text-sm font-medium hover:bg-blue-700/80 disabled:opacity-50 transition-colors"
            >
              {t('auth.login')}{loading ? '...' : ''}
            </button>
          </form>

          <div className="flex justify-end mt-1">
            <Link to="/forgot-password" className="text-xs text-blue-600 hover:underline">
                            Forgot password?
            </Link>
          </div>

          <p className="mt-4 text-center text-sm">
            {t('auth.noAccount')} {' '}
            <Link to="/register" className="text-sky-600 hover:underline">
              {t('auth.register')}
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}
