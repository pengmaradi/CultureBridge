import { useState, useEffect } from 'react';

type Props = {
  value: string;
  onChange: (v: string) => void;
  debounceMs?: number; // 可选防抖时间，默认 500ms
};

export default function SearchBar({ value, onChange, debounceMs = 500 }: Props) {
  const [inputValue, setInputValue] = useState(value);

  useEffect(() => {
    setInputValue(value); // 当父组件 value 变化时同步
  }, [value]);

  useEffect(() => {
    const handler = setTimeout(() => {
      if (inputValue !== value) {
        onChange(inputValue);
      }
    }, debounceMs);

    return () => clearTimeout(handler);
  }, [inputValue, debounceMs, onChange, value]);

  return (
    <input 
      name="search"
      value={inputValue}
      onChange={(e) => setInputValue(e.target.value)}
      placeholder="Search..."
      className="w-full p-3 rounded bg-gray-800 text-white mb-4 outline-none border border-gray-700 focus:border-yellow-400"
    />
  );
}