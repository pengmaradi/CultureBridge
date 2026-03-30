'use client';

import type { Planets } from '@/data/planets';
import { useTranslation } from 'react-i18next';

type Props = {
  data: {
    name: string;
    birthYear: string;
    height: string;
    gender: 'Männlich' | 'Weiblich' | 'Divers';
    homePlanetId: string;
  };
  errors: {
    name?: string;
    birthYear?: string;
    height?: string;
    homePlanetId?: string;
  };
  planets: Planets[];
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  onSubmit: (e: React.SubmitEvent) => void;
  onCancel: () => void;
};

export default function InhabitantForm({
  data,
  errors,
  planets,
  onChange,
  onSubmit,
  onCancel,
}: Props) {
  const { t } = useTranslation();
  
  return (
    <form onSubmit={onSubmit}>
      <h3 className="text-xl font-semibold mb-4">
        {t('inhabitant.addNewInhabitant')}
      </h3>

      <div className="grid grid-cols-2 gap-4">
        {/* Name */}
        <div>
          <label className="block mb-1 font-medium" htmlFor="name">{t('planet.name')} *</label>
          <input 
            id="name"
            placeholder="name"
            type="text"
            name="name"
            value={data.name}
            onChange={onChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          />
          {errors.name && (
            <small className="text-red-500 block mt-1">
              {errors.name}
            </small>
          )}
        </div>

        {/* Birth Year */}
        <div>
          <label className="block mb-1 font-medium" htmlFor="birthYear">
            {t('planet.birthYear')} *
          </label>
          <input id="birthYear"
            placeholder="1234"
            type="number"
            name="birthYear"
            value={data.birthYear}
            onChange={onChange}
            min="0"
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          />
          {errors.birthYear && (
            <small className="text-red-500 block mt-1">
              {errors.birthYear}
            </small>
          )}
        </div>

        {/* Height */}
        <div>
          <label className="block mb-1 font-medium" htmlFor="height">
            {t('planet.height')} *
          </label>
          <input id="height"
            placeholder="180"
            type="number"
            name="height"
            value={data.height}
            onChange={onChange}
            min="0"
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          />
          {errors.height && (
            <small className="text-red-500 block mt-1">
              {errors.height}
            </small>
          )}
        </div>

        {/* Gender */}
        <div>
          <label className="block mb-1 font-medium" htmlFor="gender">
            {t('planet.gender')} *
          </label>
          <select id="gender"
            name="gender"
            value={data.gender}
            onChange={onChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          >
            <option value="Männlich">{t('planet.man')}</option>
            <option value="Weiblich">{t('planet.woman')}</option>
            <option value="Divers">{t('planet.divers')}</option>
          </select>
        </div>

        {/* Home Planet */}
        <div className="col-span-2">
          <label className="block mb-1 font-medium" htmlFor="homePlanetId">
            Heimatplanet *
          </label>
          <select id="homePlanetId"
            name="homePlanetId"
            value={data.homePlanetId}
            onChange={onChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          >
            <option value="">Bitte wählen</option>
            {planets.map((planet) => (
              <option key={planet.id} value={planet.id}>
                {planet.name}
              </option>
            ))}
          </select>
          {errors.homePlanetId && (
            <small className="text-red-500 block mt-1">
              {errors.homePlanetId}
            </small>
          )}
        </div>
      </div>

      {/* Buttons */}
      <div className="flex gap-4 mt-5">
        <button
          type="submit"
          className="px-4 py-2 bg-blue-600 text-white rounded-md cursor-pointer hover:bg-blue-700"
        >
          {t('planet.save')}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 bg-red-600 text-white rounded-md cursor-pointer hover:bg-red-700"
        >
          {t('planet.cancel')}
        </button>
      </div>
    </form>
  );
}
