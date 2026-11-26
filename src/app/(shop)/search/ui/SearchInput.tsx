'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Props {
  defaultValue?: string;
}

export const SearchInput = ({ defaultValue = "" }: Props) => {
  const router = useRouter();
  const [value, setValue] = useState(defaultValue);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/search?q=${encodeURIComponent(value.trim())}`);
  };

  return (
    <form onSubmit={onSubmit} className="flex gap-2 max-w-md w-full mb-8">
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Buscar sudaderas, camisetas, gorros..."
        className="w-full p-2.5 border rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg"
      />
      <button type="submit" className="btn-primary px-6 py-2.5 rounded-lg font-semibold text-lg">
        Buscar
      </button>
    </form>
  );
};
