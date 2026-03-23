import { type SortConfig } from '@/data/planets';

type Props = {
  columns: { key: string; label: string }[];
  sortConfig: SortConfig;
  onSort: (key: string) => void;
};

export default function TableHeader({ columns, sortConfig, onSort }: Props) {
  const getSortIndicator = (key: string) => {
    if (sortConfig?.key !== key) return ' ↕️';
    return sortConfig.direction === 'asc' ? ' ↑' : ' ↓';
  };

  return (
    <thead>
      <tr>
        {columns.map((col) => (
          <th key={col.key} onClick={() => onSort(col.key)}>
            {col.label}
            {getSortIndicator(col.key)}
          </th>
        ))}
      </tr>
    </thead>
  );
}
