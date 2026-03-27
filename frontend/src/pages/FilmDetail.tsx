import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Loading from '@/components/Loading';
import { swapiFetch } from '@/api/swapi';
import { imageFor } from '@/utils/images';

type Film = {
  title: string;
  episode_id: number;
  director: string;
  producer: string;
  release_date: string;
  opening_crawl: string;
};

export default function FilmDetail() {
  const { id } = useParams();
  const [film, setFilm] = useState<Film | null>(null);

  useEffect(() => {
    if (!id) return;
    swapiFetch<Film>(`films/${id}/`).then(setFilm);
  }, [id]);

  if (!film) return <Loading />;

  return (
    <div className="grid md:grid-cols-[auto,1fr] gap-6">
      
      <img alt="film"
        src={imageFor.film(id!)}
        className="w-64 rounded shadow object-cover"
      />

      <div>
        <h1 className="text-3xl font-bold mb-2">
          {film.title} (Episode {film.episode_id})
        </h1>
        <p className="text-gray-300 mb-4">
          Directed by {film.director}, produced by {film.producer}
        </p>
        <p className="text-gray-400 text-sm mb-2">
          Release date: {film.release_date}
        </p>
        <p className="whitespace-pre-line text-gray-200">
          {film.opening_crawl}
        </p>
      </div>
    </div>
  );
}
