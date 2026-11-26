import Link from "next/link";
import { Suspense } from "react";
import { getCategories, getPaginatedProductsWithImages } from "@/actions";
import type { ProductSortOption } from "@/actions/product/product-pagination";
import { CatalogFilters, Pagination, ProductGrid } from "@/components";

interface Props {
  searchParams: {
    page?: string;
    cat?: string;
    sort?: string;
    stock?: string;
  };
}

export default async function Home({ searchParams }: Props) {
  const page = searchParams.page ? parseInt(searchParams.page) : 1;
  const categoryId = searchParams.cat || undefined;
  const sortBy: ProductSortOption =
    searchParams.sort === "price_asc" || searchParams.sort === "price_desc"
      ? searchParams.sort
      : "newest";
  const inStockOnly = searchParams.stock === "1";

  const [{ products, totalPages }, categories] = await Promise.all([
    getPaginatedProductsWithImages({
      page,
      categoryId,
      sortBy,
      inStockOnly,
    }),
    getCategories(),
  ]);

  return (
    <div className="pt-3 sm:pt-5">
      {/* Franja minimalista local */}
      <div className="mx-4 sm:mx-0 mb-5 rounded-2xl bg-neutral-950 text-white px-5 py-5 sm:px-8 sm:py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-widest text-neutral-300 font-semibold">
            Tlapa de Comonfort y alrededores · Entrega local
          </p>
          <h1 className="text-xl sm:text-3xl font-bold tracking-tight mt-0.5">
            Moda, calzado y accesorios listos hoy
          </h1>
        </div>
        <div className="text-xs text-neutral-300 sm:text-right">
          <p className="font-semibold text-white">Paga al recibir, transferencia o tarjeta</p>
          <p>Envío directo a tu colonia o retiro en tienda</p>
        </div>
      </div>

      <Suspense fallback={null}>
        <CatalogFilters categories={categories} totalShowing={products.length} />
      </Suspense>

      {products.length === 0 ? (
        <div className="mx-4 sm:mx-0 my-10 rounded-2xl border border-neutral-200 bg-neutral-50 p-10 text-center">
          <p className="text-base font-semibold text-neutral-700 mb-3">
            No encontramos artículos con esa combinación de filtros.
          </p>
          <Link href="/" className="btn-primary inline-block px-5 py-2 text-sm font-semibold">
            Ver todo el catálogo
          </Link>
        </div>
      ) : (
        <>
          <ProductGrid products={products} />
          <Pagination totalPages={totalPages} />
        </>
      )}
    </div>
  );
}
