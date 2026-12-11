'use client';

import { titleFont } from "@/config/fonts";
import { useCartStore, useUIStore, useWishlistStore } from "@/store";
import Link from "next/link";
import { useEffect, useState } from "react";
import { IoBagOutline, IoHeartOutline, IoMenuOutline, IoSearchOutline } from "react-icons/io5";

export const TopMenu = () => {
  const openSideMenu = useUIStore((state) => state.openSideMenu);
  const totalItemsInCart = useCartStore((state) => state.getTotalItems());
  const totalFavorites = useWishlistStore((state) => state.items.length);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoaded(true);
  }, []);

  return (
    <header className="print:hidden sticky top-0 z-30 w-full border-b border-neutral-100 bg-white/95 backdrop-blur-md pt-[env(safe-area-inset-top)]">
      <nav className="max-w-7xl mx-auto flex px-4 sm:px-6 h-14 sm:h-16 justify-between items-center">
        {/* Logo */}
        <Link href="/" className="flex items-baseline gap-1 tracking-tight">
          <span className={`${titleFont.className} antialiased font-extrabold text-lg sm:text-xl text-neutral-950`}>
            DELFI
          </span>
          <span className="text-xs sm:text-sm font-medium uppercase tracking-widest text-neutral-500">
            Store
          </span>
        </Link>

        {/* Center Menu Desktop */}
        <div className="hidden md:flex items-center gap-1 text-sm font-medium text-neutral-700">
          <Link className="px-3 py-1.5 rounded-full hover:bg-neutral-100 hover:text-neutral-950 transition-colors" href="/">
            Todo
          </Link>
          <Link className="px-3 py-1.5 rounded-full hover:bg-neutral-100 hover:text-neutral-950 transition-colors" href="/category/men">
            Hombres
          </Link>
          <Link className="px-3 py-1.5 rounded-full hover:bg-neutral-100 hover:text-neutral-950 transition-colors" href="/category/women">
            Mujeres
          </Link>
          <Link className="px-3 py-1.5 rounded-full hover:bg-neutral-100 hover:text-neutral-950 transition-colors" href="/category/kid">
            Niños
          </Link>
          <Link className="px-3 py-1.5 rounded-full hover:bg-neutral-100 hover:text-neutral-950 transition-colors" href="/category/unisex">
            Accesorios y Más
          </Link>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 sm:gap-2">
          <Link
            href="/search"
            aria-label="Buscar productos"
            className="p-2 rounded-full hover:bg-neutral-100 text-neutral-800 transition-colors"
          >
            <IoSearchOutline className="w-5 h-5" />
          </Link>

          <Link
            href="/favorites"
            aria-label="Mis favoritos"
            className="hidden sm:flex p-2 rounded-full hover:bg-neutral-100 text-neutral-800 transition-colors relative"
          >
            <IoHeartOutline className="w-5 h-5" />
            {loaded && totalFavorites > 0 && (
              <span className="fade-in absolute text-[10px] min-w-[16px] h-4 px-1 rounded-full font-bold top-0.5 right-0.5 bg-neutral-950 text-white flex items-center justify-center">
                {totalFavorites}
              </span>
            )}
          </Link>

          <Link
            href={loaded && totalItemsInCart === 0 ? "/empty" : "/cart"}
            aria-label="Bolsa de compras"
            className="p-2 rounded-full hover:bg-neutral-100 text-neutral-800 transition-colors relative"
          >
            <IoBagOutline className="w-5 h-5" />
            {loaded && totalItemsInCart > 0 && (
              <span className="fade-in absolute text-[10px] min-w-[16px] h-4 px-1 rounded-full font-bold top-0.5 right-0.5 bg-neutral-950 text-white flex items-center justify-center">
                {totalItemsInCart}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={openSideMenu}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-full text-sm font-semibold text-neutral-900 hover:bg-neutral-100 transition-colors"
          >
            <IoMenuOutline className="w-5 h-5" />
            <span>Menú</span>
          </button>
        </div>
      </nav>
    </header>
  );
};
