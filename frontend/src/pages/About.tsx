import { Link } from 'react-router-dom';

export default function About() {
  return (
    <>
      <title>about</title>
      <h1 className="text-4xl font-bold mb-2">Star Wars Browser</h1>
      <p className="text-gray-300">
                Browse characters, planets and films from the Star Wars universe.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
        <Link
          to="/people"
          className="p-6 bg-gray-800/30 rounded-lg hover:bg-gray-700/60"
        >
                    Characters
        </Link>
        <Link
          to="/planets"
          className="p-6 bg-gray-800/30 rounded-lg hover:bg-gray-700/60"
        >
                    Planets
        </Link>
        <Link
          to="/films"
          className="p-6 bg-gray-800/30 rounded-lg hover:bg-gray-700/60"
        >
                    Films
        </Link>
      </div>
    </>
  );
}


