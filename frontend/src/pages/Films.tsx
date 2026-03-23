import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SearchBar from '../components/SearchBar';
import Pagination from '../components/Pagination';
import Card from '../components/Card';
import Loading from '../components/Loading';
import { swapiFetch } from '../api/swapi';
import { getIdFromUrl } from '../utils/getIdFromUrl';
import { imageFor } from '../utils/images';

type Film = {
  title: string;
  url: string;
  episode_id: number;
};

type ApiResponse = {
  results: Film[];
  count: number;
};

const PAGE_SIZE = 10;

export default function Films() {
  const [films, setFilms] = useState<Film[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    swapiFetch<ApiResponse>(`films/?page=${page}&search=${search}`)
      .then((data) => {
        setFilms(data.results);
        setTotalCount(data.count);
      })
      .finally(() => setLoading(false));
  }, [page, search]);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  if (loading) return <Loading />;

  return (
    <div>
      <h1 className="text-3xl font-bold mb-4">Films</h1>

      <SearchBar value={search} onChange={(v) => { setPage(1); setSearch(v); }} />

      {films.length === 0 && (
        <p className="text-gray-400">No results.</p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {films.map((f) => {
          const id = getIdFromUrl(f.url);
          return (
            <Card
              key={f.url}
              title={f.title}
              subtitle={`Episode ${f.episode_id}`}
              image={imageFor.film(id)}
              onClick={() => navigate(`/films/${id}`)}
            />
          );
        })}
      </div>

      <Pagination page={page} totalPages={totalPages} onChange={setPage} />
    </div>
  );
}
