import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SearchBar from '@/components/SearchBar';
import Pagination from '@/components/Pagination';
import Card from '@/components/Card';
import Loading from '@/components/Loading';
import { swapiFetch } from '@/api/swapi';
import { getIdFromUrl } from '@/utils/getIdFromUrl';
import { imageFor } from '@/utils/images';


interface Planet {
  name: string;
  climate: string;
  terrain: string;
  gravity: string;
  population: string;
  residents: string[];
  url: string;
};

type ApiResponse = {
  results: Planet[];
  count: number;
};

const PAGE_SIZE = 10;

export default function Planets() {
  const [planets, setPlanets] = useState<Planet[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    swapiFetch<ApiResponse>(`planets/?page=${page}&search=${search}`)
      .then((data) => {
        setPlanets(data.results);
        setTotalCount(data.count);
      })
      .finally(() => setLoading(false));
  }, [page, search]);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  if (loading) return <Loading />;

  return (
    <div>
      <h1 className="text-3xl font-bold mb-4">Planets</h1>

      <SearchBar value={search} onChange={(v) => { setPage(1); setSearch(v); }} />

      {planets.length === 0 && (
        <p className="text-gray-400">No results.</p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {planets.map((p) => {
          const id = getIdFromUrl(p.url);
          return (
            <Card
              key={p.url}
              title={p.name}
              subtitle={p.climate}
              image={imageFor.planet(id)}
              imgClass="h-48 w-48 shadow-xl/30 dark:shadow-xl/90 object-cover rounded-full"
              onClick={() => navigate(`/planets/${id}`)}
            />
          );
        })}
      </div>

      <Pagination page={page} totalPages={totalPages} onChange={setPage} />
    </div>
  );
}
