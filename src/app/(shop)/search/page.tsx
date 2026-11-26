import { Title, ProductGrid, Pagination } from "@/components";
import { getPaginatedProductsWithImages } from "@/actions";
import { Product } from "@/interfaces";
import { SearchInput } from "./ui/SearchInput";

interface Props {
  searchParams: {
    q?: string;
    page?: string;
  };
}

export default async function SearchPage({ searchParams }: Props) {
  const query = searchParams.q || "";
  const page = searchParams.page ? parseInt(searchParams.page) : 1;

  let products: Product[] = [];
  let totalPages = 0;

  if (query.trim().length > 0) {
    const result = await getPaginatedProductsWithImages({
      page,
      searchQuery: query.trim(),
      take: 12,
    });
    products = result.products;
    totalPages = result.totalPages;
  }

  return (
    <div className="flex flex-col mb-20 px-4 sm:px-0">
      <Title title="Búsqueda" subtitle="Encuentra tus prendas locales en Tlapa de Comonfort" />

      <div className="flex flex-col items-center justify-center w-full mt-5">
        {/* Input de Búsqueda de Cliente */}
        <SearchInput defaultValue={query} />

        {query.trim().length === 0 ? (
          <div className="text-center py-10 text-gray-500 font-medium text-lg bg-gray-50 rounded-lg border w-full">
            Escribe un término en la barra de arriba para iniciar tu búsqueda de ropa local.
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-10 text-gray-500 font-medium text-lg bg-gray-50 rounded-lg border w-full">
            No se encontraron productos que coincidan con la búsqueda:{" "}
            <span className="font-bold text-gray-800">&quot;{query}&quot;</span>.
          </div>
        ) : (
          <div className="w-full">
            <h3 className="font-semibold text-lg text-gray-600 mb-5">
              Resultados de búsqueda para: <span className="font-bold text-blue-700">&quot;{query}&quot;</span>
            </h3>

            <ProductGrid products={products} />
            <Pagination totalPages={totalPages} />
          </div>
        )}
      </div>
    </div>
  );
}
