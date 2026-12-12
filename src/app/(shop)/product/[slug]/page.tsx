import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPaginatedProductsWithImages, getProductBySlug } from "@/actions";
import { ProductGrid, ProductMobileSlideshow, ProductSlideshow } from "@/components";
import { titleFont } from "@/config/fonts";
import { formatCurrencyMXN, resolveProductImage } from "@/utils";
import { AddToCart } from "./ui/AddToCart";

interface Props {
  params: {
    slug: string;
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProductBySlug(params.slug);
  const firstImg = resolveProductImage(product?.images[0]);

  return {
    title: product ? `${product.title} - Delfi Store` : "Producto no encontrado",
    description: product?.description ?? "",
    openGraph: {
      title: product?.title ?? "",
      description: product?.description ?? "",
      images: [firstImg],
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const product = await getProductBySlug(params.slug);

  if (!product) {
    notFound();
  }

  const { products: candidates } = await getPaginatedProductsWithImages({
    gender: product.gender,
    take: 5,
    inStockOnly: true,
  });
  const relatedProducts = candidates.filter((p) => p.id !== product.id).slice(0, 4);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-0 pt-4 pb-28 sm:pb-12">
      {/* Breadcrumb minimalista */}
      <nav aria-label="Ruta del producto" className="text-xs text-neutral-500 mb-4 flex items-center gap-2">
        <Link href="/" className="hover:text-neutral-900 hover:underline">
          Inicio
        </Link>
        <span>/</span>
        <Link href={`/category/${product.gender}`} className="hover:text-neutral-900 hover:underline capitalize">
          {product.gender === "men"
            ? "Hombres"
            : product.gender === "women"
            ? "Mujeres"
            : product.gender === "kid"
            ? "Niños"
            : "Unisex"}
        </Link>
        <span>/</span>
        <span className="text-neutral-900 font-medium truncate">{product.title}</span>
      </nav>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-10 items-start">
        {/* Galería sin recortes */}
        <div className="md:col-span-7">
          <ProductMobileSlideshow
            title={product.title}
            images={product.images}
            className="block md:hidden"
          />
          <ProductSlideshow
            title={product.title}
            images={product.images}
            className="hidden md:block"
          />
        </div>

        {/* Panel de compra */}
        <div className="md:col-span-5 md:sticky md:top-20 rounded-2xl border border-neutral-100 bg-white p-5 sm:p-6 shadow-sm">
          <h1 className={`${titleFont.className} antialiased font-bold text-xl sm:text-2xl text-neutral-950 mb-1.5`}>
            {product.title}
          </h1>
          <p className="text-2xl font-extrabold text-neutral-950 mb-4">
            {formatCurrencyMXN(product.price)}
          </p>

          <AddToCart product={product} />

          <div className="mt-6 pt-5 border-t border-neutral-100">
            <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-600 mb-2">
              Descripción del artículo
            </h2>
            <p className="text-sm text-neutral-700 leading-relaxed">
              {product.description}
            </p>
          </div>

          <div className="mt-4 rounded-xl bg-neutral-50 border border-neutral-100 p-3.5 text-xs text-neutral-600 space-y-1">
            <p className="font-semibold text-neutral-900">Entrega en Tlapa de Comonfort y alrededores</p>
            <p>• Pago en línea con tarjeta, efectivo contraentrega, transferencia SPEI o terminal al recibir.</p>
            <p>• Cambios sujetos a disponibilidad en tienda local.</p>
          </div>
        </div>
      </div>

      {/* Recomendados */}
      {relatedProducts.length > 0 && (
        <section className="mt-12 pt-8 border-t border-neutral-100">
          <h2 className="text-lg sm:text-xl font-bold text-neutral-950 mb-4 px-4 sm:px-0">
            También te puede gustar
          </h2>
          <ProductGrid products={relatedProducts} />
        </section>
      )}
    </div>
  );
}
