import { getCategories, getProductBySlug } from "@/actions";
import { Title } from "@/components";
import { notFound } from "next/navigation";
import { ProductForm } from "./ui/ProductForm";

interface Props {
  params: {
    slug: string;
  };
}

export default async function ProductAdminPage({ params }: Props) {
  const { slug } = params;

  const categories = await getCategories();

  if (slug === "new") {
    return (
      <div className="mb-10 px-10 sm:px-0">
        <Title title="Nuevo Producto" subtitle="Crea un nuevo artículo en tu catálogo local" />
        <ProductForm product={null} categories={categories} />
      </div>
    );
  }

  const product = await getProductBySlug(slug, true);

  if (!product) {
    notFound();
  }

  return (
    <div className="mb-10 px-10 sm:px-0">
      <Title title="Editar Producto" subtitle={product.title} />
      <ProductForm product={product} categories={categories} />
    </div>
  );
}
