'use client';

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { QuantitySelector, Title } from "@/components";
import { useCartStore } from "@/store";
import { formatSizeLabel, resolveProductImage } from "@/utils";

export default function CartPage() {
  const router = useRouter();
  const [loaded, setLoaded] = useState(false);
  
  const cart = useCartStore((state) => state.cart);
  const updateProductQuantity = useCartStore((state) => state.updateProductQuantity);
  const removeProductFromCart = useCartStore((state) => state.removeProductFromCart);
  
  // Calcular totales directamente en el componente para evitar loops infinitos de Zustand
  const subTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = subTotal * 0.16; // 16% IVA
  const total = subTotal + tax;
  const itemsInCart = cart.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded && cart.length === 0) {
      router.replace("/empty");
    }
  }, [loaded, cart, router]);

  if (!loaded || cart.length === 0) {
    return (
      <div className="flex justify-center items-center h-[500px]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("es-MX", {
      style: "currency",
      currency: "MXN",
    }).format(value);
  };

  return (
    <div className="flex justify-center items-center mb-72 px-4 sm:px-0">
      <div className="flex flex-col w-full max-w-[1000px]">
        <Title title="Carrito" subtitle="Tus productos seleccionados" />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
          {/* Carrito */}
          <div className="flex flex-col mt-5">
            <span className="text-xl">Agregar más items</span>
            <Link href="/" className="underline mb-5 text-blue-600 hover:text-blue-800">
              Continúa comprando
            </Link>

            {/* Items */}
            {cart.map((product) => (
              <div key={`${product.slug}-${product.size}`} className="flex mb-5 border-b pb-5">
                <Image
                  src={resolveProductImage(product.image)}
                  width={100}
                  height={100}
                  style={{
                    width: "100px",
                    height: "100px",
                  }}
                  alt={product.title}
                  className="mr-5 rounded object-contain bg-neutral-50 border border-neutral-100"
                />

                <div className="flex-1">
                  <p className="font-semibold text-lg">{product.title}</p>
                  <p className="text-gray-600 text-sm">Talla: <span className="font-bold">{formatSizeLabel(product.size)}</span></p>
                  <p className="text-blue-700 font-semibold mb-2">{formatCurrency(product.price)}</p>
                  
                  <div className="flex items-center justify-between mt-2">
                    <QuantitySelector
                      quantity={product.quantity}
                      onQuantityChanged={(quantity) => updateProductQuantity(product, quantity)}
                    />

                    <button
                      onClick={() => removeProductFromCart(product)}
                      className="text-red-500 hover:text-red-700 underline text-sm font-medium"
                    >
                      Remover
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Checkout - Resumen de orden */}
          <div className="bg-white rounded-xl shadow-xl p-7 h-fit border border-gray-100">
            <h2 className="text-2xl font-bold mb-4 border-b pb-2">Resumen de orden</h2>

            <div className="grid grid-cols-2 gap-y-2">
              <span>No. Productos</span>
              <span className="text-right font-medium">
                {itemsInCart} {itemsInCart === 1 ? "artículo" : "artículos"}
              </span>

              <span>Subtotal</span>
              <span className="text-right font-medium">{formatCurrency(subTotal)}</span>

              <span>Impuestos (16% IVA)</span>
              <span className="text-right font-medium text-gray-500">{formatCurrency(tax)}</span>

              <span className="mt-5 text-2xl font-bold border-t pt-2">Total</span>
              <span className="mt-5 text-2xl text-right font-bold text-blue-700 border-t pt-2">
                {formatCurrency(total)}
              </span>
            </div>

            <div className="mt-5 mb-2 w-full flex flex-col gap-2.5">
              <Link
                className="flex btn-primary justify-center text-center w-full py-3 rounded-full font-bold"
                href="/checkout/address"
              >
                Continuar a entrega
              </Link>
              <Link
                className="flex justify-center text-center w-full py-2.5 rounded-full border border-neutral-300 text-sm font-semibold text-neutral-800 hover:bg-neutral-50"
                href="/"
              >
                Seguir comprando
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}