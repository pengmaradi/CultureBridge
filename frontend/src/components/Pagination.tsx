type Props = {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
};

export default function Pagination({ page, totalPages, onChange }: Props) {
  return (
    <div className="flex items-center gap-4 mt-6">
      <button
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        className="px-4 py-2 bg-gray-800 rounded disabled:opacity-40"
      >
        Prev
      </button>
      <span className="text-sm text-gray-300">
        Page {page} / {totalPages}
      </span>
      <button
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        className="px-4 py-2 bg-gray-800 rounded disabled:opacity-40"
      >
        Next
      </button>
    </div>
  );
}
