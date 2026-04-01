import { useTranslation } from 'react-i18next';

const LANGUAGES = [
  { code: 'de', label: 'DE' },
  { code: 'fr', label: 'FR' },
  { code: 'it', label: 'IT' },
  { code: 'en', label: 'EN' },
];

export default function LanguageSwitcher() {
  const { i18n } = useTranslation();
  const current  = i18n.language?.slice(0, 2);

  return (
    <div className="language">
      {LANGUAGES.map(lang => (
        <button
          key={lang.code}
          onClick={() => i18n.changeLanguage(lang.code)}
          className={` ${
            current === lang.code
              ? 'active'
              : 'normal'
          }`}
        >
          {lang.label}
        </button>
      ))}
    </div>
  );
}