import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import Darkmode from './Darkmode';


export default function Layout() {
  const { username, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      <title>KulturBrücke</title>
      <Darkmode />
      <div className="">
        <nav className="bg-gray-300 dark:bg-gray-500 border-b border-gray-200 dark:border-gray-600 px-6 py-4 flex items-center justify-between">
          <Link to="/" className="text-xl font-semibold text-blue-700">
            KulturBrücke
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-sm">{username}</span>
            <button
              onClick={handleLogout}
              className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-300"
            >
              Logout
            </button>
          </div>
        </nav>
        <main className="max-w-2xl mx-auto px-4 py-8">
          <Outlet />
        </main>
      </div>
    </>
  );
}