import { getCategories, getPaginatedProductsWithImages } from "@/actions";
import { Title, Pagination } from "@/components";
import Link from "next/link";
import { ProductsTable } from "./ui/ProductsTable";

export const dynamic = "force-dynamic";

interface Props {
  searchParams: {
    page?: string;
    q?: string;
    cat?: string;
  };
}

export default async function ProductsAdminPage({ searchParams }: Props) {
  const page = searchParams.page ? parseInt(searchParams.page) : 1;
  const searchQuery = searchParams.q?.trim() || undefined;
  const categoryId = searchParams.cat?.trim() || undefined;

  const [{ products, totalPages }, categories] = await Promise.all([
    getPaginatedProductsWithImages({
      page,
      take: 15,
      searchQuery,
      categoryId,
      includeInactive: true,
    }),
    getCategories(),
  ]);

  return (
    <div className="mb-10 px-4 sm:px-0">
      <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
        <Title title="Mantenimiento de Productos" subtitle="Control completo de catálogo e inventario" />

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/categories"
            className="rounded-full border border-neutral-300 px-4 py-2 text-xs sm:text-sm font-semibold text-neutral-800 hover:bg-neutral-100 transition-colors"
          >
            Gestionar Categorías
          </Link>
          <Link
            href="/admin/product/new"
            className="btn-primary px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold shadow-sm transition-all"
          >
            Nuevo Producto
          </Link>
        </div>
      </div>

      <form method="GET" className="mb-4 flex flex-col sm:flex-row gap-2 bg-white p-3 rounded-2xl border border-neutral-200">
        <input
          type="text"
          name="q"
          defaultValue={searchQuery || ""}
          placeholder="Buscar por nombre o descripción..."
          className="flex-1 rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm focus:bg-white focus:outline-none"
        />
        <select
          name="cat"
          defaultValue={categoryId || ""}
          className="rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm focus:bg-white focus:outline-none"
        >
          <option value="">Todas las categorías</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-xl bg-neutral-950 px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-neutral-800"
        >
          Filtrar
        </button>
        {(searchQuery || categoryId) && (
          <Link
            href="/admin/products"
            className="inline-flex items-center justify-center rounded-xl border border-neutral-300 px-4 py-2 text-xs sm:text-sm font-semibold text-neutral-700 hover:bg-neutral-100"
          >
            Limpiar
          </Link>
        )}
      </form>

      <div className="mt-4">
        <ProductsTable products={products} />
      </div>

      <div className="mt-8">
        <Pagination totalPages={totalPages} />
      </div>
    </div>
  );
}
