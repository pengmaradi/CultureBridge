import { PaginateButton } from '@/components/PaginateButton';
import { type PageItem } from '@/hooks/usePagination';
import type { ReactNode } from 'react';

interface PaginationProps {
  totalPages: number
  currentPage: number
  pageNumbers:  PageItem[]
  prevPage: () => void
  goToPage: (num: number) => void
  nextPage: () => void
  previous?: string | ReactNode
  next?: string | ReactNode
};

export default function Pagination({
  totalPages,
  currentPage,
  pageNumbers,
  prevPage,
  goToPage,
  nextPage,
  previous = 'previous',
  next = 'next',
}: PaginationProps) {
  return (
    <>
      <PaginateButton
        buttonText={previous}
        onClick={prevPage}
        disabled={currentPage === 1}
      />

      {pageNumbers.map((page, index) => {
        if (page === 'DOTS') {
          return (<span key={`dot-${index}`} className="px-2 dark:text-gray-400">...</span>);
        }

        return (
          /*num button*/
          <PaginateButton
            key={page}
            onClick={() => goToPage(page as number)}
            disabled={page === currentPage}
            buttonText={page.toString()}
            className={
              page === currentPage
                ? 'bg-sky-500'
                : 'bg-sky-500/30'
            }
          />

        );
      })}

      <PaginateButton
        buttonText={next}
        onClick={nextPage}
        disabled={currentPage === totalPages}
      />
    </>
  );
}
