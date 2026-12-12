'use client';

import { useEffect, useState } from "react";
import { IoHeart, IoHeartOutline, IoLogoWhatsapp } from "react-icons/io5";
import { QuantitySelector, SizeSelector } from "@/components";
import { CartProduct, useCartStore, useWishlistStore } from "@/store";
import { Product, Size } from "@/interfaces";
import { buildWhatsAppUrl, formatCurrencyMXN } from "@/utils";

interface Props {
  product: Product;
}

export const AddToCart = ({ product }: Props) => {
  const addProductToCart = useCartStore((state) => state.addProductToCart);
  const toggleFavorite = useWishlistStore((s) => s.toggleFavorite);
  const favorite = useWishlistStore((s) => s.items.some((i) => i.id === product.id));

  const singleSize = product.sizes.length === 1 ? product.sizes[0] : undefined;
  const [size, setSize] = useState<Size | undefined>(singleSize);
  const [quantity, setQuantity] = useState<number>(1);
  const [posted, setPosted] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isOutOfStock = product.inStock <= 0;

  const addToCart = () => {
    setPosted(true);
    if (isOutOfStock) return;
    if (!size) return;

    const safeQty = Math.min(quantity, product.inStock);
    const cartProduct: CartProduct = {
      id: product.id,
      slug: product.slug,
      title: product.title,
      price: product.price,
      quantity: safeQty,
      size: size,
      image: product.images[0] || "",
    };

    addProductToCart(cartProduct);

    setShowNotification(true);
    setTimeout(() => {
      setShowNotification(false);
    }, 2800);

    setPosted(false);
    setQuantity(1);
    setSize(singleSize);
  };

  const whatsappHref = buildWhatsAppUrl(
    `Hola Delfi Store, me interesa "${product.title}" (${formatCurrencyMXN(product.price)}) para envío en Tlapa de Comonfort.`
  );

  return (
    <>
      {showNotification && (
        <div className="fixed bottom-[calc(8.75rem+env(safe-area-inset-bottom))] sm:bottom-6 left-4 right-4 sm:left-auto sm:right-6 bg-white/95 backdrop-blur-md border border-green-200 shadow-2xl p-3.5 rounded-xl flex items-center gap-3 z-50 fade-in">
          <div className="bg-green-600 text-white rounded-full p-1.5">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <div>
            <p className="font-bold text-sm text-neutral-900">Agregado a tu bolsa</p>
            <p className="text-xs text-neutral-500">{product.title}</p>
          </div>
        </div>
      )}

      {/* Indicador de disponibilidad real */}
      <div className="mb-3">
        {isOutOfStock ? (
          <span className="inline-block rounded-full bg-red-50 border border-red-200 px-3 py-1 text-xs font-bold text-red-700">
            Agotado temporalmente
          </span>
        ) : (
          <span className="inline-block rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-800">
            Disponible: {product.inStock} {product.inStock === 1 ? "unidad" : "unidades"}
          </span>
        )}
      </div>

      {posted && !size && !isOutOfStock && (
        <span className="text-red-600 font-semibold fade-in text-sm block mb-1">
          * Selecciona una talla o presentación primero
        </span>
      )}

      <SizeSelector
        selectedSize={size}
        availableSizes={product.sizes}
        onSizeChanged={setSize}
      />

      {!isOutOfStock && (
        <div className="my-4">
          <span className="text-xs font-bold uppercase tracking-wider text-neutral-600 block mb-2">
            Cantidad
          </span>
          <QuantitySelector
            quantity={quantity}
            onQuantityChanged={(q) => setQuantity(Math.min(Math.max(1, q), product.inStock))}
          />
        </div>
      )}

      {/* Acciones principales Desktop + Tablet */}
      <div className="mt-5 flex flex-col sm:flex-row gap-2.5">
        <button
          type="button"
          disabled={isOutOfStock}
          onClick={addToCart}
          className="btn-primary flex-1 py-3.5 px-6 text-sm sm:text-base font-bold rounded-xl disabled:bg-neutral-300 disabled:text-neutral-500"
        >
          {isOutOfStock ? "Producto agotado" : "Agregar al carrito"}
        </button>

        <button
          type="button"
          aria-label="Guardar en favoritos"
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
          className="rounded-xl border border-neutral-300 px-4 py-3 flex items-center justify-center gap-2 text-sm font-semibold text-neutral-800 hover:border-neutral-950 transition-colors"
        >
          {mounted && favorite ? (
            <IoHeart size={20} className="text-rose-600" />
          ) : (
            <IoHeartOutline size={20} />
          )}
          <span className="sm:hidden">Favorito</span>
        </button>
      </div>

      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 w-full rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 py-2.5 px-4 flex items-center justify-center gap-2 text-xs sm:text-sm font-bold transition-colors"
      >
        <IoLogoWhatsapp size={18} />
        <span>Consultar dudas o talla por WhatsApp</span>
      </a>

      {/* Barra fija inferior móvil arriba de MobileBottomNav */}
      <div className="print:hidden sm:hidden fixed bottom-[calc(60px+env(safe-area-inset-bottom))] left-0 right-0 z-20 border-t border-neutral-200 bg-white/95 backdrop-blur-md px-4 py-2.5 flex items-center justify-between gap-3 shadow-[0_-4px_14px_rgba(0,0,0,0.06)]">
        <div>
          <p className="text-[10px] uppercase text-neutral-500 font-semibold">Precio local</p>
          <p className="text-base font-extrabold text-neutral-950">
            {formatCurrencyMXN(product.price)}
          </p>
        </div>
        <button
          type="button"
          disabled={isOutOfStock}
          onClick={addToCart}
          className="btn-primary flex-1 min-h-[44px] py-2.5 px-4 text-sm font-bold rounded-full disabled:bg-neutral-300 disabled:text-neutral-500"
        >
          {isOutOfStock ? "Agotado" : "Agregar al carrito"}
        </button>
      </div>
    </>
  );
};
