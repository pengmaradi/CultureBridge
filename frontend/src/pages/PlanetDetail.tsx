import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Loading from '../components/Loading';
import { swapiFetch } from '../api/swapi';
import { imageFor } from '../utils/images';

type Planet = {
  name: string;
  climate: string;
  terrain: string;
  population: string;
};

export default function PlanetDetail() {
  const { id } = useParams();
  const [planet, setPlanet] = useState<Planet | null>(null);

  useEffect(() => {
    if (!id) return;
    swapiFetch<Planet>(`planets/${id}/`).then(setPlanet);
  }, [id]);

  if (!planet) return <Loading />;

  return (
    <div className="grid md:grid-cols-[auto,1fr] gap-6">
      <img alt="planet"
        src={imageFor.planet(id!)}
        className="w-64 rounded shadow object-cover"
      />

      <div>
        <h1 className="text-3xl font-bold mb-4">{planet.name}</h1>
        <div className="space-y-2 text-gray-200">
          <p>Climate: {planet.climate}</p>
          <p>Terrain: {planet.terrain}</p>
          <p>Population: {planet.population}</p>
        </div>
      </div>
    </div>
  );
}
