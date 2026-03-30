'use client';

import { useTranslation } from 'react-i18next';

type GenderKey = 'Männlich' | 'Weiblich' | 'Divers';

type Props = {
  data: {
    name: string;
    diameter: string;
    gravity: string;
    terrain: string;
    population: string;
    inhabitantName: string;
    inhabitantBirthYear: string;
    inhabitantHeight: string;
    inhabitantGender: GenderKey;
  };
  errors: {
    name?: string;
    diameter?: string;
    gravity?: string;
    terrain?: string;
    population?: string;
    inhabitantBirthYear?: string;
    inhabitantHeight?: string;
  };
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  onSubmit: (e: React.SubmitEvent) => void;
  onCancel: () => void;
};

export default function PlanetForm({
  data,
  errors,
  onChange,
  onSubmit,
  onCancel,
}: Props) {
  const { t } = useTranslation();
  return (
    <form onSubmit={onSubmit}>
      <h3 className="text-xl font-semibold mb-4">
        {t('planet.addNewPlanet')}
      </h3>

      {/* Planet fields */}
      <div className="grid grid-cols-2 gap-4 mb-4">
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

        {/* Diameter */}
        <div>
          <label className="block mb-1 font-medium" htmlFor="diameter">
            {t('planet.diameter')} *
          </label>
          <input
            id="diameter"
            placeholder="123456789"
            type="number"
            name="diameter"
            value={data.diameter}
            onChange={onChange}
            step="0.01"
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          />
          {errors.diameter && (
            <small className="text-red-500 block mt-1">
              {errors.diameter}
            </small>
          )}
        </div>

        {/* Gravity */}
        <div>
          <label className="block mb-1 font-medium" htmlFor="gravity">
            {t('planet.gravity')} *
          </label>
          <input
            id="gravity"
            placeholder="0.9"
            type="number"
            name="gravity"
            value={data.gravity}
            onChange={onChange}
            step="0.1"
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          />
          {errors.gravity && (
            <small className="text-red-500 block mt-1">
              {errors.gravity}
            </small>
          )}
        </div>

        {/* Terrain */}
        <div>
          <label className="block mb-1 font-medium" htmlFor="terrain">
            {t('planet.terrain')} *
          </label>
          <input
            id="terrain"
            placeholder="Terrain"
            type="text"
            name="terrain"
            value={data.terrain}
            onChange={onChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          />
          {errors.terrain && (
            <small className="text-red-500 block mt-1">
              {errors.terrain}
            </small>
          )}
        </div>

        {/* Population */}
        <div>
          <label className="block mb-1 font-medium" htmlFor="population">
            {t('planet.population')}
          </label>
          <input
            id="population"
            placeholder="123,456,000"
            type="number"
            name="population"
            value={data.population}
            onChange={onChange}
            min="0"
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          />
          {errors.population && (
            <small className="text-red-500 block mt-1">
              {errors.population}
            </small>
          )}
        </div>
      </div>

      {/* Optional first inhabitant */}
      <h4 className="font-semibold mb-3">
        {t('planet.firstInhabitant')}
      </h4>

      <div className="grid grid-cols-2 gap-4 mb-4">
        {/* Inhabitant name */}
        <div>
          <label className="block mb-1" htmlFor="inhabitantName">{t('planet.name')}</label>
          <input id="inhabitantName"
            placeholder="name"
            type="text"
            name="inhabitantName"
            value={data.inhabitantName}
            onChange={onChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          />
        </div>

        {/* Birth year */}
        <div>
          <label className="block mb-1" htmlFor="inhabitantBirthYear">{t('planet.birthYear')}</label>
          <input id="inhabitantBirthYear"
            type="number"
            placeholder="1234"
            name="inhabitantBirthYear"
            value={data.inhabitantBirthYear}
            onChange={onChange}
            min="0"
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          />
          {errors.inhabitantBirthYear && (
            <small className="text-red-500 block mt-1">
              {errors.inhabitantBirthYear}
            </small>
          )}
        </div>

        {/* Height */}
        <div>
          <label className="block mb-1" htmlFor="inhabitantHeight">{t('planet.height')}</label>
          <input id="inhabitantHeight"
            type="number"
            placeholder="185"
            name="inhabitantHeight"
            value={data.inhabitantHeight}
            onChange={onChange}
            min="0"
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          />
          {errors.inhabitantHeight && (
            <small className="text-red-500 block mt-1">
              {errors.inhabitantHeight}
            </small>
          )}
        </div>

        {/* Gender */}
        <div>
          <label className="block mb-1" htmlFor="inhabitantGender">{t('planet.gender')}</label>
          <select id="inhabitantGender"
            name="inhabitantGender"
            value={data.inhabitantGender}
            onChange={onChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          >
            <option value="{t('planet.man')}">{t('planet.man')}</option>
            <option value="{t('planet.woman')}">{t('planet.woman')}</option>
            <option value="{t('planet.divers')}">{t('planet.divers')}</option>
          </select>
        </div>
      </div>

      {/* Buttons */}
      <div className="flex gap-4">
        <button
          type="submit"
          className="px-4 py-2 bg-green-600 text-white rounded-md cursor-pointer hover:bg-green-700"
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
