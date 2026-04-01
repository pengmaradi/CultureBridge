import { useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { socialLogin } from '@/api/auth';

export default function SocialCallbackPage() {
  const { provider }     = useParams();
  const [searchParams]   = useSearchParams();
  const navigate         = useNavigate();
  const setAuth          = useAuthStore(s => s.setAuth);

  useEffect(() => {
    const code = searchParams.get('code');

    console.log('Provider:', provider);
    console.log('Code:', code?.substring(0, 20));
    console.log('Full URL:', window.location.href);

    if (!code || !provider) {
      navigate('/login');
      return;
    }

    const redirectUri = `${window.location.origin}/auth/${provider}/callback`;

    console.log('Sending to:', `/users/auth/${provider}/`);
    console.log('redirect_uri:', redirectUri);

    socialLogin(provider, code, redirectUri)
      .then(res => {
        console.log('Success:', res.data);
        const { access, user } = res.data;
        setAuth(access, user.username);
        navigate('/');
      })
      .catch((err) => {
        console.error('Error:', err.response?.status, err.response?.data);
        navigate('/login?error=social_login_failed');
      });
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="text-4xl mb-4">⏳</div>
        <p className="text-gray-500">Completing login...</p>
      </div>
    </div>
  );
}