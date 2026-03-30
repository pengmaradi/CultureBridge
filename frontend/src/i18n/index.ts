import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import de from './locales/de.json';
import fr from './locales/fr.json';
import it from './locales/it.json';
import en from './locales/en.json';

// in react component use translation  useTranslation hook
// import { useTranslation } from 'react-i18next';
// const { t } = useTranslation();
// top of the component
// use translation i18n.t('key') to get the translation
// console.log('trans: ', i18n.t('planet.name'));

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: { de, fr, it, en },
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
    },
  });

export default i18n;
