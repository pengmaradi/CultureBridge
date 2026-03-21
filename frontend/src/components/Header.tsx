import Darkmode from './Darkmode'
import Logo from './Logo'
import LanguageSwitcher from './LanguageSwitcher'
import { useAuthStore } from '@/store/authStore'
import { useNavigate, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

export default function Header() {
    const { token,username, logout } = useAuthStore()
    const navigate = useNavigate()
    const { t } = useTranslation()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }
  return (
    <>
        <Darkmode />
        <Logo textColor={'text-gray-900/70 text-shadow-xl text-shadow-gray-600 dark:text-sky-500/90'} />
        <LanguageSwitcher />
        {token && (
            <div className="flex items-center gap-4">
                <Link to="/matches" className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-300">
                    {t('nav.matches')}
                </Link>
                <Link to="/community" className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-300">
                  Community
                </Link>
                <Link to="/profile" className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-300">
                    {username}
                </Link>
                <button
                    onClick={handleLogout}
                    className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-300"
                >
                    {t('nav.logout')}
                </button>
            </div>
        )}

        {!token && (
            <div className="flex items-center gap-4">

                <Link to="/login" className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-300">
                    login
                </Link>
                <Link to="/about" className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-300">
                    about
                </Link>
            </div>
        )}

    </>
  )
}
