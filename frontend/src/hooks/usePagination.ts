import { useEffect, useMemo, useState } from 'react';

export type PageItem = number | 'DOTS'
interface UsePaginationOptions<T> {
  data: T[]
  itemsPerPage?: number
  siblingCount?: number
  resetKey?: string
}

const getPageNumbers = (
  currentPage: number,
  totalPages: number,
  siblingCount: number,
): PageItem[] => {
  const pages: PageItem[] = [];

  const leftSibling = Math.max(currentPage - siblingCount, 1);

  const rightSibling = Math.min(currentPage + siblingCount, totalPages);

  if (leftSibling > 2) {
    pages.push(1, 'DOTS');
  } else {
    for (let i = 1; i < leftSibling; i++) {
      pages.push(i);
    }
  }

  for (let i = leftSibling; i <= rightSibling; i++) {
    pages.push(i);
  }

  if (rightSibling < totalPages - 1) {
    pages.push('DOTS', totalPages);
  } else {
    for (let i = rightSibling + 1; i <= totalPages; i++) {
      pages.push(i);
    }
  }

  return pages;
};

export function usePagination<T>({
  data,
  itemsPerPage = 10,
  siblingCount = 2,
  resetKey,
}: UsePaginationOptions<T>) {

  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.ceil(data.length / itemsPerPage);

  const currentData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;

    return data.slice(
      startIndex,
      startIndex + itemsPerPage,
    );
  }, [data, currentPage, itemsPerPage]);

  const pageNumbers = useMemo(
    () =>
      getPageNumbers(
        currentPage,
        totalPages,
        siblingCount,
      ),
    [currentPage, totalPages, siblingCount],
  );

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  // state change ->
  // component update ->
  // execute side effects ->
  // scroll
  useEffect(() => {
    scrollToTop();
  }, [currentPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [resetKey]);

  const goToPage = (page: number) => {
    if (page < 1 || page > totalPages) return;

    setCurrentPage(page);
  };

  const nextPage = () => {
    goToPage(currentPage + 1);
  };

  const prevPage = () => {
    goToPage(currentPage - 1);
  };

  return {
    currentData,
    currentPage,
    totalPages,
    pageNumbers,
    goToPage,
    nextPage,
    prevPage,
  };
}
