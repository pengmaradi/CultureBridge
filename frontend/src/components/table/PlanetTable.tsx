import TableHeader from './TableHeader';
import type { Planets, SortConfig } from '@/data/planets';

type Column = {
  key: keyof Planets | 'inhabitants'; // 👈 特殊字段
  label: string;
};

type Props = {
  planets: Planets[];
  columns: Column[];
  sortConfig: SortConfig;
  onSort: (key: string) => void;
};

export default function PlanetTable({
  planets,
  columns,
  sortConfig,
  onSort,
}: Props) {
  return (
    <table>
      <TableHeader columns={columns} sortConfig={sortConfig} onSort={onSort} />
      <tbody>
        {planets.map((planet) => (
          <tr key={planet.id}>
            <td>{planet.name}</td>
            <td>{planet.diameter.toLocaleString()}</td>
            <td>{planet.gravity}</td>
            <td>{planet.terrain}</td>
            <td>
              {planet.population !== null
                ? planet.population.toLocaleString()
                : 'Unbekannt'}
            </td>
            <td>
              {planet.inhabitants.map((i) => i.name).join(', ')}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
