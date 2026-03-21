import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import SearchBar from "../components/SearchBar";
import Pagination from "../components/Pagination";
import Card from "../components/Card";
import Loading from "../components/Loading";
import { swapiFetch } from "../api/swapi";
import { getIdFromUrl } from "../utils/getIdFromUrl";
import { imageFor } from "../utils/images";

type Person = {
  name: string;
  url: string;
  gender: string;
};

type ApiResponse = {
  results: Person[];
  count: number;
};

const PAGE_SIZE = 10;

export default function People() {
  const [people, setPeople] = useState<Person[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const navigate = useNavigate();
  const [peopleImages, setPeopleImages] = useState<Record<string, string>>({});

  useEffect(() => {
    const loadImages = async () => {
        const imageMap: Record<string, string> = {};
        
        for (const p of people) {
            const id = getIdFromUrl(p.url);
            try {
                const imageUrl = await imageFor.person(id);
                imageMap[p.url] = imageUrl;
            } catch (error) {
                console.error(`Failed to load image for ${p.name}:`, error);
                imageMap[p.url] = ''; // Fallback image or empty string
            }
        }
    
        setPeopleImages(imageMap);
  };
  
  loadImages();
}, [people]);

  useEffect(() => {
    setLoading(true);
    swapiFetch<ApiResponse>(`people/?page=${page}&search=${search}`)
      .then((data) => {
        setPeople(data.results);
        setTotalCount(data.count);
      })
      .finally(() => setLoading(false));
  }, [page, search]);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  if (loading) return <Loading />;

  return (
    <div>
      <h1 className="text-3xl font-bold mb-4">Characters</h1>

      <SearchBar value={search} onChange={(v) => { setPage(1); setSearch(v); }} />

      {people.length === 0 && (
        <p className="text-gray-400">No results.</p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {people.map((p) => {
          const id = getIdFromUrl(p.url);

          return (
            <Card
              key={p.url}
              title={p.name}
              subtitle={p.gender}
              image={peopleImages[p.url] || ''}
              onClick={() => navigate(`/people/${id}`)}
            />
          );
        })}
      </div>

      <Pagination page={page} totalPages={totalPages} onChange={setPage} />
    </div>
  );
}
