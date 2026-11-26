import Link from "next/link";
import { getCategories } from "@/actions";
import { Title } from "@/components";
import prisma from "@/lib/prisma";
import { IoArrowBackOutline } from "react-icons/io5";
import { CategoriesManager } from "./ui/CategoriesManager";

export const dynamic = "force-dynamic";

export default async function CategoriesAdminPage() {
  const [categories, counts] = await Promise.all([
    getCategories(),
    prisma.product.groupBy({
      by: ["categoryId"],
      _count: { id: true },
    }),
  ]);

  const countMap = new Map(counts.map((c) => [c.categoryId, c._count.id]));
  const items = categories.map((c) => ({
    id: c.id,
    name: c.name,
    productCount: countMap.get(c.id) ?? 0,
  }));

  return (
    <div className="mb-10 px-4 sm:px-0">
      <div className="mb-3">
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-neutral-700 hover:text-neutral-950"
        >
          <IoArrowBackOutline className="w-4 h-4" />
          Volver a productos
        </Link>
      </div>
      <Title title="Categorías de la Tienda" subtitle="Crear, renombrar y organizar secciones de Delfi Store" />
      <CategoriesManager initialCategories={items} />
    </div>
  );
}
