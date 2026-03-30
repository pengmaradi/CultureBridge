import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function About() {
  const { t } = useTranslation();

  return (
    <>
      <title>about</title>
      <h1 className="text-4xl font-bold mb-2">{t('sw.starWars')}</h1>
      <p className="text-gray-300">
        {t('sw.info')}
      </p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
        <Link
          to="/people"
          className="p-6 bg-gray-800/30 rounded-lg hover:bg-gray-700/60"
        >
          {t('sw.characters')}
        </Link>
        <Link
          to="/planets"
          className="p-6 bg-gray-800/30 rounded-lg hover:bg-gray-700/60"
        >
          {t('sw.planets')}
        </Link>
        <Link
          to="/films"
          className="p-6 bg-gray-800/30 rounded-lg hover:bg-gray-700/60"
        >
          {t('sw.films')}
        </Link>
      </div>
    </>
  );
}


