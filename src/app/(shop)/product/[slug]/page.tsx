import { notFound } from "next/navigation";
import { getProductBySlug } from "@/actions";
import { titleFont } from "@/config/fonts";
import { ProductMobileSlideshow, ProductSlideshow } from "@/components";
import { AddToCart } from "./ui/AddToCart";
import { Metadata } from "next";

interface Props {
  params: {
    slug: string;
  };
}

// Generación de metadatos dinámica para SEO
export async function generateMetadata(
  { params }: Props
): Promise<Metadata> {
  const slug = params.slug;
  const product = await getProductBySlug(slug);

  return {
    title: product ? `${product.title} - Delfi Store` : "Producto no encontrado",
    description: product?.description ?? "",
    openGraph: {
      title: product?.title ?? "",
      description: product?.description ?? "",
      images: [`/products/${product?.images[0]}`],
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("es-MX", {
      style: "currency",
      currency: "MXN",
    }).format(value);
  };

  return (
    <div className="mt-5 mb-20 grid grid-cols-1 md:grid-cols-3 gap-3">
      {/* Slideshow */}
      <div className="col-span-1 md:col-span-2">
        {/* Mobile Slideshow */}
        <ProductMobileSlideshow
          title={product.title}
          images={product.images}
          className="block md:hidden"
        />

        {/* Desktop Slideshow */}
        <ProductSlideshow
          title={product.title}
          images={product.images}
          className="hidden md:block"
        />
      </div>

      {/* Detalles */}
      <div className="col-span-1 px-5">
        <h1 className={`${titleFont.className} antialiased font-bold text-2xl mb-2`}>
          {product.title}
        </h1>
        <p className="text-xl font-semibold text-blue-700 mb-5">{formatCurrency(product.price)}</p>

        {/* Componente interactivo de agregar al carrito */}
        <AddToCart product={product} />

        {/* Descripcion */}
        <h3 className="font-bold text-sm mt-5">Descripción</h3>
        <p className="font-light text-gray-700 leading-relaxed mt-1">
          {product.description}
        </p>
      </div>
    </div>
  );
}