import { useMemo } from 'react';
import type { SortConfig } from '@/data/planets';

export const useSortedData = <T,>(
  data: T[],
  sortConfig: SortConfig,
  customSortLogic?: (a: T, b: T, key: string, direction: 'asc' | 'desc') => number,
) => {
  return useMemo(() => {
    if (!sortConfig) return data;

    const sorted = [...data];
    sorted.sort((a, b) => {
      if (customSortLogic) {
        return customSortLogic(a, b, sortConfig.key, sortConfig.direction);
      }

      const aValue = a[sortConfig.key as keyof T];
      const bValue = b[sortConfig.key as keyof T];

      if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });

    return sorted;
  }, [data, sortConfig, customSortLogic]);
};
