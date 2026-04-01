const PROVIDERS = [
  {
    id:    'google',
    label: 'Continue with Google',
    icon:  '🔵',
    color: 'hover:bg-red-50 dark:hover:bg-red-900/20 border-gray-200',
    authUrl: (clientId: string, redirectUri: string) =>
      `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=openid%20email%20profile`,
  },
  {
    id:    'github',
    label: 'Continue with GitHub',
    icon:  '⚫',
    color: 'hover:bg-gray-50 dark:hover:bg-gray-700 border-gray-200',
    authUrl: (clientId: string, redirectUri: string) =>
      `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&scope=user:email`,
  },
  {
    id:    'gitlab',
    label: 'Continue with GitLab',
    icon:  '🟠',
    color: 'hover:bg-orange-50 dark:hover:bg-orange-900/20 border-gray-200',
    authUrl: (clientId: string, redirectUri: string) =>
      `https://gitlab.com/oauth/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=read_user`,
  },
  {
    id:    'facebook',
    label: 'Continue with Facebook',
    icon:  '🔷',
    color: 'hover:bg-blue-50 dark:hover:bg-blue-900/20 border-gray-200',
    authUrl: (clientId: string, redirectUri: string) =>
      `https://www.facebook.com/v18.0/dialog/oauth?client_id=${clientId}&redirect_uri=${redirectUri}&scope=email`,
  },
];

const CLIENT_IDS: Record<string, string> = {
  google:   import.meta.env.VITE_GOOGLE_CLIENT_ID   || '',
  github:   import.meta.env.VITE_GITHUB_CLIENT_ID   || '',
  gitlab:   import.meta.env.VITE_GITLAB_CLIENT_ID   || '',
  facebook: import.meta.env.VITE_FACEBOOK_APP_ID    || '',
};

export default function SocialLoginButtons() {
  const handleLogin = (provider: typeof PROVIDERS[0]) => {
    const clientId   = CLIENT_IDS[provider.id];
    if (!clientId) {
      alert(`${provider.label} is not configured yet.`);
      return;
    }
    const redirectUri = `${window.location.origin}/auth/${provider.id}/callback`;

    window.location.href = provider.authUrl(clientId, redirectUri);
  };

  return (
    <div className="space-y-2">
      {PROVIDERS.map(provider => (
        <button
          key={provider.id}
          onClick={() => handleLogin(provider)}
          className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl border text-sm font-medium text-gray-700 dark:text-gray-300 transition-colors ${provider.color}`}
        >
          <span className="text-lg">{provider.icon}</span>
          {provider.label}
        </button>
      ))}
    </div>
  );
}