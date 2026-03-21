import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import Loading from "../components/Loading";
import { swapiFetch } from "../api/swapi";
import { imageFor } from "../utils/images";

type Person = {
  name: string;
  height: string;
  mass: string;
  gender: string;
  birth_year: string;
};

export default function PersonDetail() {
  const { id } = useParams();
  const [person, setPerson] = useState<Person | null>(null);
  const [peopleImages, setPeopleImages] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!id) return;
    swapiFetch<Person>(`people/${id}/`).then(setPerson);
    const loadImages = async () => {

        try {
            const imageUrl = await imageFor.person(id);
            setPeopleImages(imageUrl);
        } catch (error) {
            console.error(`Failed to load image for:`, error);
        }
    };
    
    loadImages();

  }, [id]);

  


  if (!person) return <Loading />;

  return (
    <div className="grid md:grid-cols-[auto,1fr] gap-6">
      <img alt="person"
        src={peopleImages}
        className="w-64 rounded shadow object-cover"
      />

      <div>
        <h1 className="text-3xl font-bold mb-4">{person.name}</h1>
        <div className="space-y-2 text-gray-200">
          <p>Height: {person.height}</p>
          <p>Mass: {person.mass}</p>
          <p>Gender: {person.gender}</p>
          <p>Birth Year: {person.birth_year}</p>
        </div>
      </div>
    </div>
  );
}
