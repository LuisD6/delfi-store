'use client';

import { useRouter, useSearchParams } from "next/navigation";

interface Category {
  id: string;
  name: string;
}

interface Props {
  categories: Category[];
  totalShowing: number;
}

export const CatalogFilters = ({ categories, totalShowing }: Props) => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const activeCategory = searchParams.get("cat") || "";
  const activeSort = searchParams.get("sort") || "newest";
  const inStockOnly = searchParams.get("stock") === "1";

  const updateParams = (patch: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("page");
    for (const [k, v] of Object.entries(patch)) {
      if (!v) params.delete(k);
      else params.set(k, v);
    }
    const qs = params.toString();
    router.push(qs ? `/?${qs}` : "/");
  };

  return (
    <section className="mb-5 px-4 sm:px-0">
      {/* Pills deslizables tipo app móvil */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2">
        <button
          type="button"
          onClick={() => updateParams({ cat: null })}
          className={`shrink-0 rounded-full px-4 py-1.5 text-xs sm:text-sm font-medium border transition-colors ${
            activeCategory === ""
              ? "bg-neutral-950 text-white border-neutral-950"
              : "bg-white text-neutral-700 border-neutral-200 hover:border-neutral-400"
          }`}
        >
          Todo
        </button>

        {categories.map((cat) => {
          const isSelected = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => updateParams({ cat: isSelected ? null : cat.id })}
              className={`shrink-0 rounded-full px-4 py-1.5 text-xs sm:text-sm font-medium border transition-colors ${
                isSelected
                  ? "bg-neutral-950 text-white border-neutral-950"
                  : "bg-white text-neutral-700 border-neutral-200 hover:border-neutral-400"
              }`}
            >
              {cat.name}
            </button>
          );
        })}
      </div>

      {/* Controles compactos de disponibilidad y orden */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-600 border-y border-neutral-100 py-2.5">
        <span className="font-medium">
          Mostrando <strong className="text-neutral-950">{totalShowing}</strong> artículos
        </span>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => updateParams({ stock: inStockOnly ? null : "1" })}
            className={`rounded-full px-3 py-1 border font-medium transition-colors ${
              inStockOnly
                ? "bg-neutral-950 text-white border-neutral-950"
                : "bg-neutral-50 text-neutral-700 border-neutral-200 hover:border-neutral-400"
            }`}
          >
            Solo disponibles
          </button>

          <select
            aria-label="Ordenar productos"
            value={activeSort}
            onChange={(e) =>
              updateParams({ sort: e.target.value === "newest" ? null : e.target.value })
            }
            className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-800 focus:outline-none focus:ring-1 focus:ring-neutral-900"
          >
            <option value="newest">Orden: Nombre A–Z</option>
            <option value="price_asc">Precio: menor a mayor</option>
            <option value="price_desc">Precio: mayor a menor</option>
          </select>
        </div>
      </div>
    </section>
  );
};
