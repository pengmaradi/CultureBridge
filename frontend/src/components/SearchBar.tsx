type Props = {
  value: string;
  onChange: (v: string) => void;
};

export default function SearchBar({ value, onChange }: Props) {
  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Search..."
      className="w-full p-3 rounded bg-gray-800 text-white mb-4 outline-none border border-gray-700 focus:border-yellow-400"
    />
  );
}
