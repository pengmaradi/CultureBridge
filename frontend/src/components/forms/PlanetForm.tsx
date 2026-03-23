'use client';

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
    inhabitantGender: 'Männlich' | 'Weiblich' | 'Divers';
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
  return (
    <form onSubmit={onSubmit}>
      <h3 className="text-xl font-semibold mb-4">
        Neuen Planeten hinzufügen
      </h3>

      {/* Planet fields */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        {/* Name */}
        <div>
          <label className="block mb-1 font-medium">Name *</label>
          <input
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
          <label className="block mb-1 font-medium">
            Durchmesser (km) *
          </label>
          <input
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
          <label className="block mb-1 font-medium">
            Gravitation *
          </label>
          <input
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
          <label className="block mb-1 font-medium">
            Terrain *
          </label>
          <input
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
          <label className="block mb-1 font-medium">
            Bevölkerung
          </label>
          <input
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
        Erster Bewohner (optional)
      </h4>

      <div className="grid grid-cols-2 gap-4 mb-4">
        {/* Inhabitant name */}
        <div>
          <label className="block mb-1">Name</label>
          <input
            type="text"
            name="inhabitantName"
            value={data.inhabitantName}
            onChange={onChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          />
        </div>

        {/* Birth year */}
        <div>
          <label className="block mb-1">Geburtsjahr</label>
          <input
            type="number"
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
          <label className="block mb-1">Grösse (cm)</label>
          <input
            type="number"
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
          <label className="block mb-1">Geschlecht</label>
          <select
            name="inhabitantGender"
            value={data.inhabitantGender}
            onChange={onChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          >
            <option value="Männlich">Männlich</option>
            <option value="Weiblich">Weiblich</option>
            <option value="Divers">Divers</option>
          </select>
        </div>
      </div>

      {/* Buttons */}
      <div className="flex gap-4">
        <button
          type="submit"
          className="px-4 py-2 bg-green-600 text-white rounded-md cursor-pointer hover:bg-green-700"
        >
          Planeten hinzufügen
        </button>

        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 bg-red-600 text-white rounded-md cursor-pointer hover:bg-red-700"
        >
          Abbrechen
        </button>
      </div>
    </form>
  );
}
