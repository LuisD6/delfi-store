import { getPaginatedProductsWithImages } from "@/actions";
import { Title, Pagination } from "@/components";
import Link from "next/link";
import { ProductsTable } from "./ui/ProductsTable";

interface Props {
  searchParams: {
    page?: string;
  };
}

export default async function ProductsAdminPage({ searchParams }: Props) {
  const page = searchParams.page ? parseInt(searchParams.page) : 1;

  const { products, totalPages } = await getPaginatedProductsWithImages({
    page,
    take: 10,
    includeInactive: true,
  });

  return (
    <div className="mb-10 px-4 sm:px-0">
      <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
        <Title title="Mantenimiento de Productos" subtitle="Control de catálogo e inventario" />
        
        <Link
          href="/admin/product/new"
          className="btn-primary px-5 py-2.5 rounded-lg text-sm font-bold shadow-md transition-all"
        >
          Nuevo Producto
        </Link>
      </div>

      <div className="mt-5">
        <ProductsTable products={products} />
      </div>

      <div className="mt-8">
        <Pagination totalPages={totalPages} />
      </div>
    </div>
  );
}
