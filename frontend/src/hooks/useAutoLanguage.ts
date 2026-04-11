import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@/store/authStore';
import { getProfile } from '@/api/auth';

const LANGUAGE_MAP: Record<string, string> = {
  de: 'de',
  fr: 'fr',
  it: 'it',
  en: 'en',
  zh: 'en',
  ar: 'en',
  es: 'en',
  pt: 'en',
};

export function useAutoLanguage() {
  const { i18n }      = useTranslation();
  const token         = useAuthStore(s => s.token);
  const language      = useAuthStore(s => s.language);
  const setLanguage   = useAuthStore(s => s.setLanguage);

  useEffect(() => {
    if (!token) return;

    // 已经设置过语言就不重新请求
    if (language) {
      i18n.changeLanguage(language);
      return;
    }

    // 从 profile 获取用户语言
    getProfile()
      .then(res => {
        const native = (res as { data: { native_language: string } }).data.native_language;
        const lang   = LANGUAGE_MAP[native] || 'en';
        setLanguage(lang);
        i18n.changeLanguage(lang);
      })
      .catch(() => {
        i18n.changeLanguage('en');
      });
  }, [token]);
}
