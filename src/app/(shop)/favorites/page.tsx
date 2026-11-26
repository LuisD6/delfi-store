'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { IoHeartOutline, IoTrashOutline } from "react-icons/io5";
import { Title } from "@/components";
import { useWishlistStore } from "@/store";
import { formatCurrencyMXN, resolveProductImage } from "@/utils";

export default function FavoritesPage() {
  const [loaded, setLoaded] = useState(false);
  const items = useWishlistStore((s) => s.items);
  const removeFavorite = useWishlistStore((s) => s.removeFavorite);

  useEffect(() => {
    setLoaded(true);
  }, []);

  if (!loaded) {
    return (
      <div className="flex justify-center items-center h-[360px]">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-neutral-900" />
      </div>
    );
  }

  return (
    <div className="px-4 sm:px-0 mb-20">
      <Title title="Mis Favoritos" subtitle="Prendas y artículos guardados para tu próxima compra" />

      {items.length === 0 ? (
        <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-10 text-center">
          <IoHeartOutline size={44} className="mx-auto text-neutral-400 mb-3" />
          <p className="text-base font-medium text-neutral-700 mb-4">
            Aún no has guardado artículos en tus favoritos.
          </p>
          <Link href="/" className="btn-primary inline-block px-6 py-2.5 text-sm font-semibold">
            Explorar catálogo
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
          {items.map((item) => (
            <div
              key={item.id}
              className="group rounded-xl border border-neutral-100 bg-white overflow-hidden flex flex-col"
            >
              <Link
                href={`/product/${item.slug}`}
                className="relative block aspect-[3/4] bg-neutral-50 overflow-hidden"
              >
                <Image
                  fill
                  sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
                  src={resolveProductImage(item.image)}
                  alt={item.title}
                  className="object-contain p-2 transition-transform duration-300 group-hover:scale-105"
                />
              </Link>
              <div className="p-3 flex flex-col flex-1 justify-between gap-2">
                <Link
                  href={`/product/${item.slug}`}
                  className="text-xs sm:text-sm font-medium text-neutral-800 line-clamp-2 hover:underline"
                >
                  {item.title}
                </Link>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-sm sm:text-base font-bold text-neutral-950">
                    {formatCurrencyMXN(item.price)}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeFavorite(item.id)}
                    aria-label={`Quitar ${item.title} de favoritos`}
                    className="p-1.5 text-neutral-400 hover:text-red-600 rounded-full hover:bg-neutral-100 transition-colors"
                  >
                    <IoTrashOutline size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
