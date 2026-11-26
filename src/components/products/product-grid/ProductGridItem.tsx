'use client';

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { IoHeart, IoHeartOutline } from "react-icons/io5";
import { Product } from "@/interfaces";
import { useWishlistStore } from "@/store";
import { formatCurrencyMXN, resolveProductImage } from "@/utils";

interface Props {
  product: Product;
}

export const ProductGridItem = ({ product }: Props) => {
  const [displayImage, setDisplayImage] = useState(product.images[0] || "");
  const [mounted, setMounted] = useState(false);

  const toggleFavorite = useWishlistStore((s) => s.toggleFavorite);
  const favorite = useWishlistStore((s) => s.items.some((i) => i.id === product.id));

  useEffect(() => {
    setMounted(true);
  }, []);

  const hasSecondImage = Boolean(product.images[1]);
  const isOut = product.inStock <= 0;
  const isLow = product.inStock > 0 && product.inStock <= 3;

  return (
    <article className="group flex flex-col fade-in">
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-neutral-50 border border-neutral-100">
        <Link href={`/product/${product.slug}`} className="block w-full h-full">
          <Image
            fill
            sizes="(min-width: 1024px) 24vw, (min-width: 768px) 32vw, 48vw"
            src={resolveProductImage(displayImage)}
            alt={product.title}
            className="object-contain p-2 transition-transform duration-300 group-hover:scale-105"
            onMouseEnter={() => {
              if (hasSecondImage) setDisplayImage(product.images[1]);
            }}
            onMouseLeave={() => setDisplayImage(product.images[0] || "")}
          />
        </Link>

        {/* Wishlist toggle */}
        <button
          type="button"
          aria-label={favorite ? `Quitar ${product.title} de favoritos` : `Guardar ${product.title} en favoritos`}
          onClick={() =>
            toggleFavorite({
              id: product.id,
              slug: product.slug,
              title: product.title,
              price: product.price,
              image: product.images[0] || "",
              inStock: product.inStock,
            })
          }
          className="absolute top-2 right-2 z-10 w-8 h-8 rounded-full bg-white/90 shadow-sm flex items-center justify-center text-neutral-800 hover:scale-105 transition-transform"
        >
          {mounted && favorite ? (
            <IoHeart size={18} className="text-rose-600" />
          ) : (
            <IoHeartOutline size={18} />
          )}
        </button>

        {/* Estado discreto de inventario */}
        {isOut ? (
          <span className="absolute bottom-2 left-2 rounded-full bg-neutral-900/85 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
            Agotado
          </span>
        ) : isLow ? (
          <span className="absolute bottom-2 left-2 rounded-full bg-amber-100/95 px-2.5 py-0.5 text-[10px] font-bold text-amber-900 border border-amber-200">
            Últimas {product.inStock}
          </span>
        ) : null}
      </div>

      <div className="pt-2.5 pb-1 flex flex-col gap-1">
        <Link
          className="text-xs sm:text-sm text-neutral-800 font-medium line-clamp-2 hover:underline leading-snug"
          href={`/product/${product.slug}`}
        >
          {product.title}
        </Link>
        <div className="flex items-center justify-between">
          <span className="text-sm sm:text-base font-bold text-neutral-950">
            {formatCurrencyMXN(product.price)}
          </span>
          <span className="text-[10px] text-neutral-400 uppercase font-medium">
            {product.sizes.length} {product.sizes.length === 1 ? "talla" : "tallas"}
          </span>
        </div>
      </div>
    </article>
  );
};
