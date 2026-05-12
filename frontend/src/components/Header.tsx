import Darkmode from './Darkmode';
import Logo from './Logo';
import LanguageSwitcher from './LanguageSwitcher';
import { useAuthStore } from '@/store/authStore';
import { useNavigate, NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FaUserCog } from 'react-icons/fa';
import { RiLogoutCircleRLine, RiUserCommunityLine } from 'react-icons/ri';
import { PiGameController } from 'react-icons/pi';

export default function Header() {
  const { token, username, logout } = useAuthStore();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };
  return (
    <>
      <Darkmode/>

      <Logo textColor={'text-sky-800 text-shadow-xl text-shadow-gray-600 dark:text-sky-500/90'}/>

      {token && (
        <div className="flex items-center gap-4">
          <NavLink
            to="/matches"
            className={({ isActive }) => `navLink ${
              isActive ? 'active' : 'normal' }`
            }
          ><PiGameController size={20} />{t('nav.matches')}
          </NavLink>
          <NavLink
            to="/community"
            className={({ isActive }) => `navLink ${
              isActive ? 'active' : 'normal' }`}
          ><RiUserCommunityLine size={20} />{t('auth.community')}
          </NavLink>
          <NavLink to="/profile"
            className={({ isActive }) => `navLink ${
              isActive ? 'active' : 'normal' }`}
          >
            <FaUserCog size="20" />{username}
            <span className="sr-only">{t('auth.profile')}</span>
          </NavLink>
          <button
            onClick={handleLogout}
            className="navLink cursor-pointer"
          ><RiLogoutCircleRLine size="20" />{t('nav.logout')}
          </button>
        </div>
      )}

      <LanguageSwitcher/>
    </>
  );
}
