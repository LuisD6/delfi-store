'use client';

import { useState } from "react";
import { QuantitySelector, SizeSelector } from "@/components";
import { CartProduct, useCartStore } from "@/store";
import { Product, Size } from "@/interfaces";

interface Props {
  product: Product;
}

export const AddToCart = ({ product }: Props) => {
  const addProductToCart = useCartStore((state) => state.addProductToCart);

  const [size, setSize] = useState<Size | undefined>();
  const [quantity, setQuantity] = useState<number>(1);
  const [posted, setPosted] = useState(false);
  const [showNotification, setShowNotification] = useState(false);

  const addToCart = () => {
    setPosted(true);

    if (!size) return;

    const cartProduct: CartProduct = {
      id: product.id,
      slug: product.slug,
      title: product.title,
      price: product.price,
      quantity: quantity,
      size: size,
      image: product.images[0],
    };

    addProductToCart(cartProduct);
    
    // Mostrar notificación
    setShowNotification(true);
    setTimeout(() => {
      setShowNotification(false);
    }, 3000);

    // Resetear formulario
    setPosted(false);
    setQuantity(1);
    setSize(undefined);
  };

  return (
    <>
      {showNotification && (
        <div className="fixed bottom-5 right-5 bg-white/95 backdrop-blur-md border border-green-200 shadow-2xl p-4 rounded-xl flex items-center gap-3 z-50 transition-all duration-300 fade-in">
          <div className="bg-green-600 text-white rounded-full p-2">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <div>
            <p className="font-bold text-gray-800">¡Producto agregado!</p>
            <p className="text-xs text-gray-500">Se añadió {quantity} {quantity === 1 ? 'unidad' : 'unidades'} a tu carrito.</p>
          </div>
        </div>
      )}
      {posted && !size && (
        <span className="text-red-500 font-semibold fade-in text-sm">
          * Debes seleccionar una talla
        </span>
      )}

      {/* Selector de Tallas */}
      <SizeSelector
        selectedSize={size}
        availableSizes={product.sizes}
        onSizeChanged={setSize}
      />

      {/* Selector de Cantidad */}
      <QuantitySelector
        quantity={quantity}
        onQuantityChanged={setQuantity}
      />

      {/* Botón agregar */}
      <button onClick={addToCart} className="btn-primary my-5 w-full md:w-auto px-10 py-3 rounded">
        Agregar al carrito
      </button>
    </>
  );
};
