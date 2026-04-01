import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { register } from '@/api/auth';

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

    const field = (label: string, key: string, type = 'text', placeholder = '') => (
      <div>
        <label className="block text-sm font-medium mb-1">{label}</label>
        <input
          type={type}
          value={form[key as keyof typeof form]}
          onChange={e => update(key, e.target.value)}
          placeholder={placeholder}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {error[key] && <p className="text-red-500 text-xs mt-1">{error[key]}</p>}
      </div>
    );

    return (
      <>
        <title>KulturBrücke - Register</title>
        <div className="flex items-center justify-center px-4 py-8">
          <div className="w-full max-w-lg rounded-2xl shadow-sm border border-gray-200 p-8">
            <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-1">Join KulturBrücke</h1>
            <p className="text-sm dark:text-gray-400 mb-6">Connect through culture and language</p>

            {error.general && (
              <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-3 mb-4">
                {error.general}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {field('Username', 'username')}
              {field('Email', 'email', 'email')}
              {field('Password', 'password', 'password')}
              {field('Confirm password', 'password2', 'password')}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium  mb-1">
                                    Native language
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
                                    Learning<span className="text-gray-400 font-normal">(optional)</span>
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
                {field('City', 'city', 'text', 'Zürich')}
                <div>
                  <label className="block text-sm font-medium  mb-1">Canton</label>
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

              {field('Interests', 'interests', 'text', 'cooking, hiking, music')}
              {field('Skills I offer', 'skills', 'text', 'Deutsch unterrichten')}
              {field('What I want to learn', 'needs', 'text', 'Français lernen')}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600/90 text-white rounded-lg py-2 text-sm font-medium hover:bg-blue-700/80 disabled:opacity-50 transition-colors mt-2"
              >
                {loading ? 'Creating account...' : 'Create account'}
              </button>
            </form>

            <p className="mt-4 text-center text-sm">
                        Already have an account?{' '}
              <Link to="/login" className="text-sky-600 hover:underline">Sign in</Link>
            </p>
          </div>
        </div>

      </>
    );
}