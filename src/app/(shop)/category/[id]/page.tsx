import { notFound, redirect } from "next/navigation";
import { getPaginatedProductsWithImages } from "@/actions";
import { ProductGrid, Title, Pagination } from "@/components";
import { Gender } from "@prisma/client";

interface Props {
  params: {
    id: string;
  };
  searchParams: {
    page?: string;
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { id } = params;

  // Validar si el parámetro id coincide con los valores permitidos de Gender
  const validGenders = ["men", "women", "kid", "unisex"];
  if (!validGenders.includes(id)) {
    notFound();
  }

  const gender = id as Gender;
  const page = searchParams.page ? parseInt(searchParams.page) : 1;

  const { products, totalPages } = await getPaginatedProductsWithImages({
    page,
    gender,
  });

  if (products.length === 0 && page > 1) {
    redirect(`/category/${id}`);
  }

  const labels: Record<string, string> = {
    men: "para Hombres",
    women: "para Mujeres",
    kid: "para Niños",
    unisex: "Unisex / Todos",
  };

  const labels2: Record<string, string> = {
    men: "Prendas masculinas",
    women: "Prendas femeninas",
    kid: "Prendas infantiles",
    unisex: "Prendas para todos",
  };

  return (
    <>
      <Title
        title={`Artículos ${labels[id]}`}
        subtitle={`${labels2[id]} en Tlapa`}
        className="mb-2"
      />

      <ProductGrid products={products} />
      <Pagination totalPages={totalPages} />
    </>
  );
}