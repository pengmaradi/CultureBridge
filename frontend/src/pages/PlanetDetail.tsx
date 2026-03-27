import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Loading from '@/components/Loading';
import { swapiFetch } from '@/api/swapi';
import SvgBall from '@/components/SvgBall'

interface Person {
  name: string
  height: number
  mass: number
  hair_color: string
  skin_color: string
  birth_year: string
  gender: string
  homeworld: string
}

interface Planet {
  name: string;
  climate: string;
  terrain: string;
  gravity: string;
  population: string;
  residents: string[]
};

export default function PlanetDetail() {
  const { id } = useParams();
  const [planet, setPlanet] = useState<Planet | null>(null);
  const [residents, setResidents] = useState<Person[]>([]);
  const [loadingResidents, setLoadingResidents] = useState(false);

  useEffect(() => {
    if (!id) return;

    swapiFetch<Planet>(`planets/${id}/`).then(async (planetData) => {
      setPlanet(planetData)

      if (planetData.residents.length) {
        setLoadingResidents(true)

        try {
          const residentsData = await Promise.all(
            planetData.residents.map(url => fetch(url).then(res => res.json()))
          );

          setResidents(residentsData);
        } catch (error) {
          console.error('Failed to fetch residents:', error);
        } finally {
          setLoadingResidents(false);
        }
      }

    });
  }, [id]);

  if (!planet) return <Loading />;

  return (
    <div className="grid md:grid-cols-[auto,1fr] gap-6">
      <SvgBall />
      <div>
        <h1 className="text-3xl font-bold mb-4">{planet.name}</h1>
        <div className="space-y-2 text-gray-200">
          <p>Climate: {planet.climate}</p>
          <p>Terrain: {planet.terrain}</p>
          <p>Population: {planet.population}</p>
          <p>Gravity: {planet.gravity}</p>
        </div>
        <div className="mt-8">
          <h2 className="text-2xl font-semibold mb-4">Residents ({planet.residents.length})</h2>
          {loadingResidents ? (
            <Loading />
            ) : residents ? (
              <ul className="space-y-2 ml-8">
                {residents.map((person) => (
                  <li key={person.name} className="text-gray-200">
                    {person.name} - {person.birth_year} - {person.gender}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-400">No known residents</p>
            )}
          </div>
      </div>
    </div>
  );
}
