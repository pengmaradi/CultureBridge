import {useState} from 'react'
import {useNavigate, Link} from 'react-router-dom'
import {useAuthStore} from '@/store/authStore'
import {login} from '@/api/auth'
import {useTranslation} from 'react-i18next'

export default function LoginPage() {
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const setAuth = useAuthStore(s => s.setAuth)
    const navigate = useNavigate()
    const {t} = useTranslation()

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError('')
        try {
            const res = await login(username, password)
            setAuth(res.data.access, username)
            navigate('/')
        } catch {
            setError('Invalid username or password.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <>
            <title>{t('auth.signInTo')}</title>
            <div className="flex items-center justify-center px-4">
                <div className="w-full max-w-sm rounded-2xl shadow-sm border border-gray-200 p-8">
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-1">{t('auth.login')} login:</h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">{t('auth.signInTo')}</p>

                    {error && (
                        <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-3 mb-4">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">
                                {t('auth.username')}
                            </label>
                            <input
                                type="text"
                                autoComplete="username"
                                name="username"
                                value={username}
                                onChange={e => setUsername(e.target.value)}
                                placeholder={t('auth.username')}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">
                                {t('auth.password')}
                            </label>
                            <input
                                autoComplete="current-password"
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

                    <p className="mt-4 text-center text-sm">
                        {t('auth.noAccount')} {' '}
                        <Link to="/register" className="text-sky-600 hover:underline">
                            {t('auth.register')}
                        </Link>
                    </p>
                </div>
            </div>
        </>
    )
}
