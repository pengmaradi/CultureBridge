import TableHeader from './TableHeader';
import { type SortConfig } from '@/data/planets';

type InhabitantRow = {
  name: string;
  birthYear: number;
  height: number;
  gender: 'Männlich' | 'Weiblich' | 'Divers';
  homePlanet: string;
};

type Column = {
  key: keyof InhabitantRow;
  label: string;
};

type Props = {
  inhabitants: InhabitantRow[];
  columns?: Column[];
  sortConfig: SortConfig;
  onSort: (key: string) => void;
};

export default function InhabitantTable({
  inhabitants,
  columns,
  sortConfig,
  onSort,
}: Props) {
  return (
    <table>
      <TableHeader columns={columns ?? []} sortConfig={sortConfig} onSort={onSort} />
      <tbody>
        {inhabitants.map((inhabitant, idx) => (
          <tr key={idx}>
            <td>{inhabitant.name}</td>
            <td>{inhabitant.birthYear}</td>
            <td>{inhabitant.height}</td>
            <td>{inhabitant.gender}</td>
            <td>{inhabitant.homePlanet}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
