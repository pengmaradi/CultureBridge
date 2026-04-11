import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { register } from '@/api/auth';
import { useTranslation } from 'react-i18next';

const LANGUAGES = [
  { value: 'de', label: 'Deutsch' },
  { value: 'fr', label: 'Français' },
  { value: 'it', label: 'Italiano' },
  { value: 'en', label: 'English' },
  { value: 'zh', label: '中文' },
  { value: 'es', label: 'Español' },
  { value: 'pt', label: 'Português' },
  { value: 'ar', label: 'العربية' },
];

const CANTONS = [
  'ZH', 'BE', 'LU', 'UR', 'SZ', 'OW', 'NW', 'GL', 'ZG',
  'FR', 'SO', 'BS', 'BL', 'SH', 'AR', 'AI', 'SG', 'GR',
  'AG', 'TG', 'TI', 'VD', 'VS', 'NE', 'GE', 'JU',
];

type RegisterResponse = {
  data: {
    access: string
  }
}

export default function RegisterPage() {
  const { t } = useTranslation();
  const [form, setForm] = useState({
    username: '', email: '', password: '', password2: '',
    native_language: '', learning_language: '',
    city: '', canton: '', interests: '', skills: '', needs: '',
  });
  const [error, setError] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const setAuth = useAuthStore(s => s.setAuth);
  const navigate = useNavigate();

  const update = (field: string, value: string) =>
    setForm(f => ({ ...f, [field]: value }));

    type ApiErrorData = Record<string, string[] | string>

    type ApiError = {
        response?: {
            data?: ApiErrorData
        }
    }

    function isApiError(err: unknown): err is ApiError {
      return typeof err === 'object' && err !== null && 'response' in err;
    }

    function normalizeError(data: ApiErrorData): Record<string, string> {
      const result: Record<string, string> = {};

      for (const key in data) {
        const value = data[key];
        result[key] = Array.isArray(value) ? value[0] : value;
      }

      return result;
    }

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setLoading(true);
      setError({});

      try {
        const res: RegisterResponse = await register(form);
        setAuth(res.data.access, form.username);
        navigate('/');
      } catch (err: unknown) {
        if (isApiError(err) && err.response?.data) {
          setError(normalizeError(err.response.data));
        } else if (err instanceof Error) {
          setError({ general: err.message });
        } else {
          setError({ general: 'Registration failed.' });
        }
      } finally {
        setLoading(false);
      }
    };

    const field = (label: string, key: string, type = 'text', placeholder = '') => {

      return (
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor={key}>{label}</label>
          <input
            id={key}
            type={type}
            autoComplete={type === 'password' ? 'new-password' : key}
            value={form[key as keyof typeof form]}
            onChange={e => update(key, e.target.value)}
            placeholder={placeholder}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {error[key] && <p className="text-red-500 text-xs mt-1">{error[key]}</p>}
        </div>
      );
    };

    return (
      <>
        <title>KulturBrücke - Register</title>
        <div className="flex items-center justify-center px-4 py-8">
          <div className="w-full max-w-lg rounded-2xl shadow-sm border border-gray-200 p-8">
            <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-1">{t('auth.logoText')} {t('auth.register')}</h1>
            <p className="text-sm dark:text-gray-400 mb-6">{t('auth.joinSubtitle')}</p>

            {error.general && (
              <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-3 mb-4">
                {error.general}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {field(t('auth.username'), 'username')}
              {field(t('auth.email'), 'email', 'email')}
              {field(t('password'), 'password', 'password')}
              {field(t('auth.confirmPassword'), 'password2', 'password')}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium  mb-1">
                    {t('matches.nativeLanguage')}
                  </label>
                  <select title="Select your native language"
                    value={form.native_language}
                    onChange={e => update('native_language', e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Select...</option>
                    {LANGUAGES.map(l => (
                      <option key={l.value} value={l.value}>{l.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    {t('matches.learning')}
                    <span className="text-gray-400 font-normal">{t('feedback.optional')}</span>
                  </label>
                  <select title="Select your native language"
                    value={form.learning_language}
                    onChange={e => update('learning_language', e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select... (optional)</option>
                    {LANGUAGES.map(l => (
                      <option key={l.value} value={l.value}>{l.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {field(t('profile.city'), 'city', 'text', 'Zürich')}
                <div>
                  <label className="block text-sm font-medium  mb-1">{t('profile.canton')}</label>
                  <select title="Select your canton"
                    value={form.canton}
                    onChange={e => update('canton', e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select...</option>
                    {CANTONS.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              {field(t('profile.interests'), 'interests', 'text', 'cooking, hiking, music')}
              {field(t('profile.skills'), 'skills', 'text', 'Deutsch unterrichten')}
              {field(t('profile.needs'), 'needs', 'text', 'Français lernen')}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600/90 text-white rounded-lg py-2 text-sm font-medium hover:bg-blue-700/80 disabled:opacity-50 transition-colors mt-2"
              >
                {loading ? t('auth.creating') : t('auth.register')}
              </button>
            </form>

            <p className="mt-4 text-center text-sm">
              {t('auth.hasAccount')}{' '}
              <Link to="/login" className="text-sky-600 hover:underline">{t('auth.login')}</Link>
            </p>
          </div>
        </div>

      </>
    );
}
