'use client';

import { useEffect, useState } from 'react';
import {
  planets as initialPlanets,
  type Planets,
  type Inhabitants,
  type SortConfig,
} from '@/data/planets';

import { useSortedData } from '@/hooks/useSortedData';

import PlanetTable from '@/components/table/PlanetTable';
import InhabitantTable from '@/components/table/InhabitantTable';
import PlanetForm from '@/components/forms/PlanetForm';
import InhabitantForm from '@/components/forms/InhabitantForm';

// 表格列配置
const planetColumns = [
  { key: 'name' as keyof Planets, label: 'Name' },
  { key: 'diameter' as keyof Planets, label: 'Durchmesser in km' },
  { key: 'gravity' as keyof Planets, label: 'Gravitation' },
  { key: 'terrain' as keyof Planets, label: 'Terrain' },
  { key: 'population' as keyof Planets, label: 'Bevölkerung' },
  { key: 'inhabitants' as keyof Planets, label: 'Bewohner' },
];

const inhabitantColumns = [
  { key: 'name' as keyof Inhabitants, label: 'Name' },
  { key: 'birthYear' as keyof Inhabitants, label: 'Geburtsjahr' },
  { key: 'height' as keyof Inhabitants, label: 'Grösse in cm' },
  { key: 'gender' as keyof Inhabitants, label: 'Geschlecht' },
  { key: 'homePlanet' as keyof Inhabitants, label: 'Heimatplanet' },
];

export default function Home() {
  // ================= STATE =================
  const [planets, setPlanets] = useState<Planets[]>(() => {
    const saved = localStorage.getItem('planets');
    return saved ? JSON.parse(saved) : initialPlanets;
  });

  useEffect(() => {
    localStorage.setItem('planets', JSON.stringify(planets));
  }, [planets]);

  const [planetSort, setPlanetSort] = useState<SortConfig>(null);
  const [inhabitantSort, setInhabitantSort] = useState<SortConfig>(null);

  const [showPlanetForm, setShowPlanetForm] = useState(false);
  const [showInhabitantForm, setShowInhabitantForm] = useState(false);

  // ===== 表单 state =====
  const [newPlanet, setNewPlanet] = useState({
    name: '',
    diameter: '',
    gravity: '',
    terrain: '',
    population: '',
    inhabitantName: '',
    inhabitantBirthYear: '',
    inhabitantHeight: '',
    inhabitantGender: 'Männlich' as 'Männlich' | 'Weiblich' | 'Divers',
  });

  const [newInhabitant, setNewInhabitant] = useState({
    name: '',
    birthYear: '',
    height: '',
    gender: 'Männlich' as 'Männlich' | 'Weiblich' | 'Divers',
    homePlanetId: '',
  });

  type PlanetErrors = {
    name?: string;
    diameter?: string;
    gravity?: string;
    terrain?: string;
    population?: string;
    inhabitantBirthYear?: string;
    inhabitantHeight?: string;
  };

  type InhabitantErrors = {
    name?: string;
    birthYear?: string;
    height?: string;
    homePlanetId?: string;
  };

  // ===== error state =====
  const [planetErrors, _setPlanetErrors] = useState<PlanetErrors>({});
  const [inhabitantErrors, setInhabitantErrors] = useState<InhabitantErrors>({});

  // ================= DERIVED DATA =================
  const inhabitantsData = planets.flatMap((planet) =>
    planet.inhabitants.map((inhabitant) => ({
      ...inhabitant,
      homePlanet: planet.name,
    })),
  );

  // ================= SORT =================
  const sortedPlanets = useSortedData(planets, planetSort);
  const sortedInhabitants = useSortedData(
    inhabitantsData,
    inhabitantSort,
  );

  const handleSort = (key: string, type: 'planet' | 'inhabitant') => {
    const current = type === 'planet' ? planetSort : inhabitantSort;
    const setter = type === 'planet' ? setPlanetSort : setInhabitantSort;

    if (current?.key === key) {
      if (current.direction === 'asc') {
        setter({ key, direction: 'desc' });
      } else {
        setter(null);
      }
    } else {
      setter({ key, direction: 'asc' });
    }
  };

  // ================= HANDLERS =================

  // planet input
  const handlePlanetInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setNewPlanet((prev) => ({ ...prev, [name]: value }));
  };

  // inhabitant input
  const handleInhabitantInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setNewInhabitant((prev) => ({ ...prev, [name]: value }));
  };

  // add planet
  const handleAddPlanet = (e: React.SubmitEvent<Element>) => {
    e.preventDefault();

    const newId =
      Math.max(0, ...planets.map((p) => p.id)) + 1;

    const planet: Planets = {
      id: newId,
      name: newPlanet.name,
      diameter: Number(newPlanet.diameter),
      gravity: Number(newPlanet.gravity),
      terrain: newPlanet.terrain,
      population: newPlanet.population
        ? Number(newPlanet.population)
        : null,
      inhabitants: [],
    };

    if (
      newPlanet.inhabitantName &&
      newPlanet.inhabitantBirthYear &&
      newPlanet.inhabitantHeight
    ) {
      planet.inhabitants.push({
        name: newPlanet.inhabitantName,
        birthYear: Number(newPlanet.inhabitantBirthYear),
        height: Number(newPlanet.inhabitantHeight),
        gender: newPlanet.inhabitantGender,
      });
    }

    setPlanets([...planets, planet]);
    setNewPlanet({
      name: '',
      diameter: '',
      gravity: '',
      terrain: '',
      population: '',
      inhabitantName: '',
      inhabitantBirthYear: '',
      inhabitantHeight: '',
      inhabitantGender: 'Männlich',
    });
    setShowPlanetForm(false);
  };

  // add inhabitant
  const handleAddInhabitant = (e: React.SubmitEvent<Element>) => {
    e.preventDefault();

    const planetId = Number(newInhabitant.homePlanetId);

    if (!newInhabitant.homePlanetId) {
      setInhabitantErrors((prev) => ({
        ...prev,
        homePlanetId: 'Heimatplanet ist erforderlich',
      }));
      return; // 阻止提交
    }

    const updated = planets.map((p) => {
      if (p.id === planetId) {
        return {
          ...p,
          inhabitants: [
            ...p.inhabitants,
            {
              name: newInhabitant.name,
              birthYear: Number(newInhabitant.birthYear),
              height: Number(newInhabitant.height),
              gender: newInhabitant.gender,
            },
          ],
        };
      }
      return p;
    });
    setNewInhabitant({
      name: '',
      birthYear: '',
      height: '',
      gender: 'Männlich',
      homePlanetId: '',
    });
    setPlanets(updated);

    setShowInhabitantForm(false);
  };

  // ================= UI =================
  return (
    <div className="planet p-6 space-y-10">
      {/* Planet Table */}
      <div className="max-w-full overflow-x-auto">
        <PlanetTable
          planets={sortedPlanets}
          columns={planetColumns}
          sortConfig={planetSort}
          onSort={(key) => handleSort(key, 'planet')}
        />
      </div>
      
      {/* Inhabitant Table */}
      <div className="max-w-full overflow-x-auto">
        <InhabitantTable
          inhabitants={sortedInhabitants}
          columns={inhabitantColumns}
          sortConfig={inhabitantSort}
          onSort={(key) => handleSort(key, 'inhabitant')}
        />
      </div>

      {/* Buttons */}
      <div className="add-form flex gap-4">
        <button onClick={() => setShowPlanetForm(!showPlanetForm)}>
          Planet hinzufügen
        </button>

        <button
          onClick={() =>
            setShowInhabitantForm(!showInhabitantForm)
          }
        >
          Bewohner hinzufügen
        </button>
      </div>

      {/* Forms */}
      {showPlanetForm && (
        <PlanetForm
          data={newPlanet}
          errors={planetErrors}
          onChange={handlePlanetInputChange}
          onSubmit={handleAddPlanet}
          onCancel={() => setShowPlanetForm(false)}
        />
      )}

      {showInhabitantForm && (
        <InhabitantForm
          data={newInhabitant}
          errors={inhabitantErrors}
          planets={planets}
          onChange={handleInhabitantInputChange}
          onSubmit={handleAddInhabitant}
          onCancel={() => setShowInhabitantForm(false)}
        />
      )}
    </div>
  );
}
