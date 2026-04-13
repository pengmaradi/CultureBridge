import { useTranslation } from 'react-i18next';
import { LANGUAGES } from '@/utils/options';

// show only de, fr, it, en
const LANGUAGE_OPTIONS = Object.entries(LANGUAGES).slice(0, 4);

export default function LanguageSwitcher() {
  const { i18n } = useTranslation();

  return (
    <div className="language">
      {LANGUAGE_OPTIONS.map(([code, name]) => (

        <button
          key={code}
          onClick={() => i18n.changeLanguage(code)}
          className={`${
            i18n.language === code
              ? 'active'
              : 'normal'
          }`}
        >
          {name}
        </button>
      ))}
    </div>
  );
}
