export type SortConfig = {
    key: string;
    direction: 'asc' | 'desc';
} | null;

export interface Inhabitants {
    name: string
    birthYear: number
    height: number // in cm
    gender: 'Männlich' | 'Weiblich' | 'Divers'
}

export interface Planets {
  id: number
  name: string
  diameter: number // in km
  gravity: number
  terrain: string
  population: number | null
  inhabitants: Inhabitants[]
}

export const planets: Planets[] = [
  {
    id: 1,
    name: 'Tatooine',
    diameter: 10465,
    gravity: 1.0,
    terrain: 'Wüste',
    population: 200000,
    inhabitants: [
      {
        name: 'Luke Skywalker',
        birthYear: 19,
        height: 172,
        gender: 'Männlich',
      },
      {
        name: 'Anakin Skywalker',
        birthYear: -41,
        height: 188,
        gender: 'Männlich',
      },
    ],
  },
  {
    id: 2,
    name: 'Alderaan',
    diameter: 12500,
    gravity: 1.0,
    terrain: 'Grasland, Berge',
    population: 2000000000,
    inhabitants: [
      {
        name: 'Leia Organa',
        birthYear: 19,
        height: 150,
        gender: 'Weiblich',
      },
      {
        name: 'Bail Organa',
        birthYear: -67,
        height: 191,
        gender: 'Männlich',
      },
    ],
  },
  {
    id: 3,
    name: 'Dagobah',
    diameter: 8900,
    gravity: 0.9,
    terrain: 'Sumpf, Dschungel',
    population: 1000,
    inhabitants: [
      {
        name: 'Yoda',
        birthYear: -896,
        height: 66,
        gender: 'Männlich',
      },
    ],
  },
  {
    id: 4,
    name: 'Naboo',
    diameter: 12120,
    gravity: 1.0,
    terrain: 'Grasland, Seen, Wälder',
    population: 4500000000,
    inhabitants: [
      {
        name: 'Padmé Amidala',
        birthYear: -46,
        height: 165,
        gender: 'Weiblich',
      },
      {
        name: 'Jar Jar Binks',
        birthYear: -52,
        height: 196,
        gender: 'Männlich',
      },
      {
        name: 'Boss Nass',
        birthYear: -100,
        height: 206,
        gender: 'Männlich',
      },
    ],
  },
  {
    id: 5,
    name: 'Hoth',
    diameter: 7200,
    gravity: 1.1,
    terrain: 'Eis, Tundra',
    population: 0,
    inhabitants: [
      {
        name: 'Han Solo',
        birthYear: -29,
        height: 180,
        gender: 'Männlich',
      },
      {
        name: 'Chewbacca',
        birthYear: -200,
        height: 228,
        gender: 'Männlich',
      },
    ],
  },
];
