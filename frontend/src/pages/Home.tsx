'use client';

import { useState, useMemo } from 'react';
import { planets as initialPlanets, type Planets, type Inhabitants, type SortConfig } from '@/data/planets.ts';
import { useTranslation } from 'react-i18next';

// Tabellenkonfiguration mit Übersetzungen
const planetColumns = [
  { key: 'name', label: 'Name', translationKey: 'name' },
  { key: 'diameter', label: 'Durchmesser in km', translationKey: 'diameter' },
  { key: 'gravity', label: 'Gravitation', translationKey: 'gravity' },
  { key: 'terrain', label: 'Terrain', translationKey: 'terrain' },
  { key: 'population', label: 'Bevölkerung', translationKey: 'population' },
  { key: 'inhabitants', label: 'Namhafte Bewohner', translationKey: 'notableInhabitants' },
];

const inhabitantColumns = [
  { key: 'name', label: 'Name', translationKey: 'name' },
  { key: 'birthYear', label: 'Geburtsjahr', translationKey: 'birthYear' },
  { key: 'height', label: 'Grösse in cm', translationKey: 'height' },
  { key: 'gender', label: 'Geschlecht', translationKey: 'gender' },
  { key: 'homePlanet', label: 'Heimatplanet', translationKey: 'homePlanet' },
];

// Generische Sortierfunktion
const useSortedData = <T,>(
  data: T[],
  sortConfig: SortConfig,
  customSortLogic?: (a: T, b: T, key: string, direction: 'asc' | 'desc') => number,
) => {
  return useMemo(() => {
    if (!sortConfig) return data;

    const sorted = [...data];
    sorted.sort((a, b) => {
      if (customSortLogic) {
        return customSortLogic(a, b, sortConfig.key, sortConfig.direction);
      }

      const aValue = a[sortConfig.key as keyof T];
      const bValue = b[sortConfig.key as keyof T];

      if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
    return sorted;
  }, [data, sortConfig, customSortLogic]);
};

export default function Home() {
  const { t } = useTranslation();
  const [planetSort, setPlanetSort] = useState<SortConfig>(null);
  const [inhabitantSort, setInhabitantSort] = useState<SortConfig>(null);
  const [planets, setPlanets] = useState<Planets[]>(initialPlanets);

  // Formular State
  const [showPlanetForm, setShowPlanetForm] = useState(false);
  const [showInhabitantForm, setShowInhabitantForm] = useState(false);
  const [newPlanet, setNewPlanet] = useState({
    name: '', diameter: '', gravity: '', terrain: '', population: '',
    inhabitantName: '', inhabitantBirthYear: '', inhabitantHeight: '',
    inhabitantGender: 'Männlich' as 'Männlich' | 'Weiblich' | 'Divers',
  });
  const [newInhabitant, setNewInhabitant] = useState({
    name: '', birthYear: '', height: '',
    gender: 'Männlich' as 'Männlich' | 'Weiblich' | 'Divers',
    homePlanetId: '',
  });

  // Error State
  const [planetErrors, setPlanetErrors] = useState({
    name: '', diameter: '', gravity: '', terrain: '', population: '',
    inhabitantBirthYear: '', inhabitantHeight: '',
  });
  const [inhabitantErrors, setInhabitantErrors] = useState({
    name: '', birthYear: '', height: '', homePlanetId: '',
  });

  // Daten für Bewohner-Tabelle vorbereiten
  const inhabitantsData = planets.flatMap((planet) =>
    planet.inhabitants.map((inhabitant) => ({
      ...inhabitant,
      homePlanet: planet.name,
    })),
  );

  type PlanetValue = string | number | null | Inhabitants[];
  // Benutzerdefinierte Sortierlogik für Planeten
  const planetSortLogic = (
    a: Planets,
    b: Planets,
    key: string,
    direction: 'asc' | 'desc',
  ): number => {
    let aValue: PlanetValue = a[key as keyof Planets];
    let bValue: PlanetValue = b[key as keyof Planets];

    if (key === 'population') {
      if (aValue === null) return 1;
      if (bValue === null) return -1;
    }
    if (key === 'inhabitants') {
      aValue = a.inhabitants.length;
      bValue = b.inhabitants.length;
    }

    if (aValue === null && bValue === null) return 0;
    if (aValue === null) return 1;
    if (bValue === null) return -1;

    if (aValue < bValue) return direction === 'asc' ? -1 : 1;
    if (aValue > bValue) return direction === 'asc' ? 1 : -1;
    return 0;
  };

  // Generische Sortierung
  const sortedPlanets = useSortedData(planets, planetSort, planetSortLogic);
  const sortedInhabitants = useSortedData(inhabitantsData, inhabitantSort);

  const handleSort = (key: string, table: 'planet' | 'inhabitant') => {
    const setSort = table === 'planet' ? setPlanetSort : setInhabitantSort;
    const currentSort = table === 'planet' ? planetSort : inhabitantSort;

    if (currentSort?.key === key) {
      if (currentSort.direction === 'asc') {
        setSort({ key, direction: 'desc' });
      } else {
        setSort(null);
      }
    } else {
      setSort({ key, direction: 'asc' });
    }
  };

  const getSortIndicator = (key: string, sortConfig: SortConfig) => {
    if (sortConfig?.key !== key) return ' ↕️';
    return sortConfig.direction === 'asc' ? ' ↑' : ' ↓';
  };

  // Validierungsfunktionen
  const validatePlanetField = (name: string, value: string) => {
    if (name === 'name' && !value.trim()) return 'Name ist erforderlich';
    if (name === 'terrain' && !value.trim()) return 'Terrain ist erforderlich';

    if (
      (name === 'diameter'
                || name === 'gravity'
                || name === 'population'
                || name === 'inhabitantBirthYear'
                || name === 'inhabitantHeight'
      ) && (!value || parseFloat(value) < 0)
    ) return `${name} muss Grösser als 0 sein`;
    return '';
  };

  const validateInhabitantField = (name: string, value: string) => {
    if (name === 'name' && !value.trim()) return 'Name ist erforderlich';
    if (name === 'homePlanetId' && !value) return 'Heimatplanet ist erforderlich';

    if (
      (name === 'birthYear' || name === 'height') && (!value || parseInt(value) < 0)
    ) return `${name} muss Grösser als 0 sein`;
    return '';
  };

  const handlePlanetInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setNewPlanet(prev => ({ ...prev, [name]: value }));
    const error = validatePlanetField(name, value);
    setPlanetErrors(prev => ({ ...prev, [name]: error }));
  };

  const handleAddPlanet = (e: React.FormEvent) => {
    e.preventDefault();

    const errors = {
      name: validatePlanetField('name', newPlanet.name),
      diameter: validatePlanetField('diameter', newPlanet.diameter),
      gravity: validatePlanetField('gravity', newPlanet.gravity),
      terrain: validatePlanetField('terrain', newPlanet.terrain),
      population: validatePlanetField('population', newPlanet.population),
      inhabitantBirthYear: validatePlanetField('inhabitantBirthYear', newPlanet.inhabitantBirthYear),
      inhabitantHeight: validatePlanetField('inhabitantHeight', newPlanet.inhabitantHeight),
    };

    setPlanetErrors(prev => ({ ...prev, ...errors }));

    if (Object.values(errors).some(e => e)) return;

    const planet: Planets = {
      id: Math.max(...planets.map(p => p.id), 0) + 1,
      name: newPlanet.name,
      diameter: parseFloat(newPlanet.diameter),
      gravity: parseFloat(newPlanet.gravity),
      terrain: newPlanet.terrain,
      population: newPlanet.population ? parseInt(newPlanet.population) : null,
      inhabitants: [],
    };

    if (newPlanet.inhabitantName) {
      planet.inhabitants.push({
        name: newPlanet.inhabitantName,
        birthYear: parseInt(newPlanet.inhabitantBirthYear),
        height: parseInt(newPlanet.inhabitantHeight),
        gender: newPlanet.inhabitantGender,
      });
    }

    setPlanets([...planets, planet]);
    setNewPlanet({
      name: '', diameter: '', gravity: '', terrain: '', population: '',
      inhabitantName: '', inhabitantBirthYear: '', inhabitantHeight: '',
      inhabitantGender: 'Männlich',
    });
    setPlanetErrors({ name: '', diameter: '', gravity: '', terrain: '', population: '', inhabitantBirthYear: '', inhabitantHeight: '' });
    setShowPlanetForm(false);
  };

  const handleInhabitantInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setNewInhabitant(prev => ({ ...prev, [name]: value }));
    const error = validateInhabitantField(name, value);
    setInhabitantErrors(prev => ({ ...prev, [name]: error }));
  };

  const handleAddInhabitant = (e: React.FormEvent) => {
    e.preventDefault();

    const errors = {
      name: validateInhabitantField('name', newInhabitant.name),
      birthYear: validateInhabitantField('birthYear', newInhabitant.birthYear),
      height: validateInhabitantField('height', newInhabitant.height),
      homePlanetId: validateInhabitantField('homePlanetId', newInhabitant.homePlanetId),
    };

    setInhabitantErrors(prev => ({ ...prev, ...errors }));

    if (Object.values(errors).some(e => e)) return;

    const selectedPlanet = planets.find(p => p.id === parseInt(newInhabitant.homePlanetId));
    if (!selectedPlanet) return;

    const updatedPlanets = planets.map(planet => {
      if (planet.id === parseInt(newInhabitant.homePlanetId)) {
        return {
          ...planet,
          inhabitants: [...planet.inhabitants, {
            name: newInhabitant.name,
            birthYear: parseInt(newInhabitant.birthYear),
            height: parseInt(newInhabitant.height),
            gender: newInhabitant.gender,
          }],
          population: planet.population !== null ? planet.population + 1 : planet.population,
        };
      }
      return planet;
    });

    setPlanets(updatedPlanets);
    setNewInhabitant({ name: '', birthYear: '', height: '', gender: 'Männlich', homePlanetId: '' });
    setInhabitantErrors({ name: '', birthYear: '', height: '', homePlanetId: '' });
    setShowInhabitantForm(false);
  };

  const renderTableHeader = (columns: typeof planetColumns, sortConfig: SortConfig, tableType: 'planet' | 'inhabitant') => (
    <thead>
      <tr>
        {columns.map((column) => (
          <th
            key={column.key}
            onClick={() => handleSort(column.key, tableType)}
          >
            {column.label}{getSortIndicator(column.key, sortConfig)}
          </th>
        ))}
      </tr>
    </thead>
  );

  return (
    <div className="planet">
      {/* Planeten-Tabelle */}
      <div className="mb-10">
        <div className="overflow-x-auto">
          <table>
            {renderTableHeader(planetColumns, planetSort, 'planet')}
            <tbody>
              {sortedPlanets.map((planet) => (
                <tr key={planet.id}>
                  <td>{planet.name}</td>
                  <td>{planet.diameter.toLocaleString()}</td>
                  <td>{planet.gravity}</td>
                  <td>{planet.terrain}</td>
                  <td>
                    {planet.population !== null ? planet.population.toLocaleString() : 'Unbekannt'}
                  </td>
                  <td>
                    {planet.inhabitants.map((inhabitant) => inhabitant.name).join(', ')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bewohner-Tabelle */}
      <div className="mb-10">
        <h2 className="text-2xl font-bold mb-4">{t('Notable Inhabitants')}</h2>
        <div className="overflow-x-auto">
          <table >
            {renderTableHeader(inhabitantColumns, inhabitantSort, 'inhabitant')}
            <tbody>
              {sortedInhabitants.map((inhabitant, idx) => (
                <tr key={idx}>
                  <td>{inhabitant.name}</td>
                  <td>{inhabitant.birthYear}</td>
                  <td>{inhabitant.height}</td>
                  <td>{inhabitant.gender}</td>
                  <td>{inhabitant.homePlanet}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Buttons */}
      <div className="add-button mb-6">
        <h2 className="text-2xl font-bold mb-4">{t('Planet')}</h2>
        <div className="flex gap-4">
          <button
            onClick={() => setShowInhabitantForm(!showInhabitantForm)}
            className="px-4 py-2 bg-orange-500/30 border rounded-md cursor-pointer hover:bg-orange-500/40"
          >
            {showInhabitantForm ? 'Abbrechen' : 'Bewohner hinzufügen'}
          </button>
          <button
            onClick={() => setShowPlanetForm(!showPlanetForm)}
            className="px-4 py-2 bg-sky-500/30 border rounded-md cursor-pointer hover:bg-sky-500/40"
          >
            {showPlanetForm ? 'Abbrechen' : 'Planet hinzufügen'}
          </button>
        </div>
      </div>

      {/* Formulare */}
      <div className="add-form">
        {showPlanetForm && (
          <form onSubmit={handleAddPlanet}>
            <h3 className="text-xl font-semibold mb-4">Neuen Planeten hinzufügen</h3>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block mb-1 font-medium">Name *</label>
                <input
                  type="text"
                  name="name"
                  value={newPlanet.name}
                  onChange={handlePlanetInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
                {planetErrors.name && <small className="text-red-500 block mt-1">{planetErrors.name}</small>}
              </div>
              <div>
                <label className="block mb-1 font-medium">Durchmesser (km) *</label>
                <input
                  type="number"
                  name="diameter"
                  value={newPlanet.diameter}
                  onChange={handlePlanetInputChange}
                  step="0.01"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
                {planetErrors.diameter && <small className="text-red-500 block mt-1">{planetErrors.diameter}</small>}
              </div>
              <div>
                <label className="block mb-1 font-medium">Gravitation *</label>
                <input
                  type="number"
                  name="gravity"
                  value={newPlanet.gravity}
                  onChange={handlePlanetInputChange}
                  step="0.1"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
                {planetErrors.gravity && <small className="text-red-500 block mt-1">{planetErrors.gravity}</small>}
              </div>
              <div>
                <label className="block mb-1 font-medium">Terrain *</label>
                <input
                  type="text"
                  name="terrain"
                  value={newPlanet.terrain}
                  onChange={handlePlanetInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
                {planetErrors.terrain && <small className="text-red-500 block mt-1">{planetErrors.terrain}</small>}
              </div>
              <div>
                <label className="block mb-1 font-medium">Bevölkerung</label>
                <input
                  type="number"
                  name="population"
                  value={newPlanet.population}
                  onChange={handlePlanetInputChange}
                  min="0"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
                {planetErrors.population && <small className="text-red-500 block mt-1">{planetErrors.population}</small>}
              </div>
            </div>

            <h4 className="font-semibold mb-3">Erster Bewohner (optional)</h4>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block mb-1">Name</label>
                <input
                  type="text"
                  name="inhabitantName"
                  value={newPlanet.inhabitantName}
                  onChange={handlePlanetInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
              <div>
                <label className="block mb-1">Geburtsjahr</label>
                <input
                  type="number"
                  name="inhabitantBirthYear"
                  value={newPlanet.inhabitantBirthYear}
                  onChange={handlePlanetInputChange}
                  min="0"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
                {planetErrors.inhabitantBirthYear && <small className="text-red-500 block mt-1">{planetErrors.inhabitantBirthYear}</small>}
              </div>
              <div>
                <label className="block mb-1">Grösse (cm)</label>
                <input
                  type="number"
                  name="inhabitantHeight"
                  value={newPlanet.inhabitantHeight}
                  onChange={handlePlanetInputChange}
                  min="0"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
                {planetErrors.inhabitantHeight && <small className="text-red-500 block mt-1">{planetErrors.inhabitantHeight}</small>}
              </div>
              <div>
                <label className="block mb-1">Geschlecht</label>
                <select
                  name="inhabitantGender"
                  value={newPlanet.inhabitantGender}
                  onChange={handlePlanetInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="Männlich">Männlich</option>
                  <option value="Weiblich">Weiblich</option>
                  <option value="Divers">Divers</option>
                </select>
              </div>
            </div>
            <div className="flex gap-4">
              <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded-md cursor-pointer hover:bg-green-700">Planeten hinzufügen</button>
              <button type="button" onClick={() => setShowPlanetForm(false)} className="px-4 py-2 bg-red-600 text-white rounded-md cursor-pointer hover:bg-red-700">Abbrechen</button>
            </div>
          </form>
        )}

        {showInhabitantForm && (
          <form onSubmit={handleAddInhabitant}>
            <h3 className="text-xl font-semibold mb-4">Neuen Bewohner hinzufügen</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block mb-1 font-medium">Name *</label>
                <input
                  type="text"
                  name="name"
                  value={newInhabitant.name}
                  onChange={handleInhabitantInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
                {inhabitantErrors.name && <small className="text-red-500 block mt-1">{inhabitantErrors.name}</small>}
              </div>
              <div>
                <label className="block mb-1 font-medium">Geburtsjahr *</label>
                <input
                  type="number"
                  name="birthYear"
                  value={newInhabitant.birthYear}
                  onChange={handleInhabitantInputChange}
                  min="0"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
                {inhabitantErrors.birthYear && <small className="text-red-500 block mt-1">{inhabitantErrors.birthYear}</small>}
              </div>
              <div>
                <label className="block mb-1 font-medium">Grösse (cm) *</label>
                <input
                  type="number"
                  name="height"
                  value={newInhabitant.height}
                  onChange={handleInhabitantInputChange}
                  min="0"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
                {inhabitantErrors.height && <small className="text-red-500 block mt-1">{inhabitantErrors.height}</small>}
              </div>
              <div>
                <label className="block mb-1 font-medium">Geschlecht *</label>
                <select
                  name="gender"
                  value={newInhabitant.gender}
                  onChange={handleInhabitantInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="Männlich">Männlich</option>
                  <option value="Weiblich">Weiblich</option>
                  <option value="Divers">Divers</option>
                </select>
              </div>
              <div className="col-span-2">
                <label className="block mb-1 font-medium">Heimatplanet *</label>
                <select
                  name="homePlanetId"
                  value={newInhabitant.homePlanetId}
                  onChange={handleInhabitantInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="">Bitte wählen</option>
                  {planets.map(planet => (
                    <option key={planet.id} value={planet.id}>{planet.name}</option>
                  ))}
                </select>
                {inhabitantErrors.homePlanetId && <small className="text-red-500 block mt-1">{inhabitantErrors.homePlanetId}</small>}
              </div>
            </div>
            <div className="flex gap-4 mt-5">
              <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md cursor-pointer hover:bg-blue-700">Bewohner hinzufügen</button>
              <button type="button" onClick={() => setShowInhabitantForm(false)} className="px-4 py-2 bg-red-600 text-white rounded-md cursor-pointer hover:bg-red-700">Abbrechen</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
