'use client';

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAddressStore, useCartStore } from "@/store";

interface Zone {
  id: string;
  name: string;
  deliveryFee: number;
}

interface Props {
  zones: Zone[];
}

export const PlaceOrder = ({ zones }: Props) => {
  const router = useRouter();
  const [loaded, setLoaded] = useState(false);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const idempotencyKeyRef = useRef<string>("");

  const cart = useCartStore((state) => state.cart);
  const clearCart = useCartStore((state) => state.clearCart);
  const address = useAddressStore((state) => state.address);

  const cartSignature = cart.map((i) => `${i.id}:${i.size}:${i.quantity}`).join("|");
  useEffect(() => {
    idempotencyKeyRef.current =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }, [cartSignature]);

  // Calcular totales directamente en el componente para evitar loops infinitos de Zustand
  const subTotalCents = cart.reduce((sum, item) => sum + Math.round(item.price * 100) * item.quantity, 0);
  const taxCents = Math.round(subTotalCents * 0.16);
  const subTotal = subTotalCents / 100;
  const tax = taxCents / 100;
  const itemsInCart = cart.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded && cart.length === 0 && !isPlacingOrder) {
      router.replace("/empty");
    } else if (loaded && !address) {
      router.replace("/checkout/address");
    }
  }, [loaded, cart, address, router, isPlacingOrder]);

  if (!loaded || cart.length === 0 || !address) {
    return (
      <div className="flex justify-center items-center h-[500px]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Resolver colonia y costo de envío
  const selectedZone = zones.find((z) => z.id === address.zoneId);
  const deliveryFeeCents = Math.round((selectedZone?.deliveryFee ?? 0) * 100);
  const deliveryFee = deliveryFeeCents / 100;
  const isPickup = selectedZone?.name.toLowerCase().includes("retiro") || false;

  const total = (subTotalCents + taxCents + deliveryFeeCents) / 100;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("es-MX", {
      style: "currency",
      currency: "MXN",
    }).format(value);
  };

  const onPlaceOrder = async () => {
    setIsPlacingOrder(true);
    setErrorMessage("");

    try {
      const { placeOrder } = await import("@/actions/order/place-order");

      const orderItems = cart.map((item) => ({
        productId: item.id,
        quantity: item.quantity,
        size: item.size,
      }));

      const resp = await placeOrder({
        orderItems,
        address,
        paymentMethod: "CASH_ON_DELIVERY",
        expectedTotal: total,
        idempotencyKey: idempotencyKeyRef.current,
      });

      if (!resp.ok) {
        setErrorMessage(resp.message || "Error al crear la orden");
        setIsPlacingOrder(false);
        return;
      }

      // Vaciar carrito
      clearCart();

      // Redirigir al detalle de la orden
      router.replace(`/orders/${resp.orderId}`);
    } catch (err) {
      console.error(err);
      setErrorMessage("Ocurrió un error inesperado al procesar la orden.");
      setIsPlacingOrder(false);
    }
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
      {/* Carrito */}
      <div className="flex flex-col mt-5">
        <span className="text-xl font-bold">Ajustar Elementos</span>
        <Link href="/cart" className="underline mb-5 text-blue-600 hover:text-blue-800">
          Editar carrito
        </Link>

        {/* Items */}
        {cart.map((product) => (
          <div key={`${product.slug}-${product.size}`} className="flex mb-5 border-b pb-3">
            <Image
              src={`/products/${product.image}`}
              width={80}
              height={80}
              style={{
                width: "80px",
                height: "80px",
              }}
              alt={product.title}
              className="mr-5 rounded object-cover"
            />

            <div>
              <p className="font-semibold">{product.title}</p>
              <p className="text-gray-600 text-sm">
                Talla: {product.size} | Cantidad: {product.quantity}
              </p>
              <p className="font-bold text-blue-700">
                Subtotal: {formatCurrency(product.price * product.quantity)}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Resumen de orden y Entrega */}
      <div className="bg-white rounded-xl shadow-xl p-7 border border-gray-100">
        <h2 className="text-2xl font-bold mb-4 border-b pb-2">Información de entrega</h2>
        <div className="mb-6 bg-gray-50 p-4 rounded-lg">
          <p className="text-xl font-bold text-gray-800">
            {address.firstName} {address.lastName}
          </p>
          <p className="text-gray-700 mt-1">{address.address}</p>
          {address.address2 && <p className="text-gray-500 text-sm">Ref: {address.address2}</p>}
          <p className="text-gray-700">Colonia: <span className="font-semibold">{selectedZone?.name}</span></p>
          <p className="text-gray-700">Ciudad: {address.city}, {address.state}</p>
          <p className="text-gray-700">C.P. {address.postalCode}</p>
          <p className="text-gray-700">Tel: {address.phone}</p>
          <div className="mt-3">
            <Link href="/checkout/address" className="text-blue-600 hover:underline text-sm font-semibold">
              Editar dirección
            </Link>
          </div>
        </div>

        {/* Método de Pago */}
        <h2 className="text-2xl font-bold mb-4 border-b pb-2">Método de pago</h2>
        <div className="mb-6 rounded-lg border p-3">
          <p className="font-semibold">Efectivo al recibir (contraentrega)</p>
          <p className="text-xs text-gray-500">Paga en efectivo al recibir tu pedido.</p>
        </div>

        {/* Resumen de orden */}
        <h2 className="text-2xl font-bold mb-4 border-b pb-2">Resumen de orden</h2>
        <div className="grid grid-cols-2 gap-y-2 mb-6">
          <span>No. Productos</span>
          <span className="text-right font-medium">{itemsInCart} artículos</span>

          <span>Subtotal</span>
          <span className="text-right font-medium">{formatCurrency(subTotal)}</span>

          <span>Impuestos (16% IVA)</span>
          <span className="text-right font-medium text-gray-500">{formatCurrency(tax)}</span>

          <span>Envío ({isPickup ? "Retiro en tienda" : `Col. ${selectedZone?.name}`})</span>
          <span className="text-right font-medium text-blue-600">
            {deliveryFee > 0 ? formatCurrency(deliveryFee) : "Gratis"}
          </span>

          <span className="mt-5 text-2xl font-bold border-t pt-2">Total</span>
          <span className="mt-5 text-2xl text-right font-bold text-blue-700 border-t pt-2">
            {formatCurrency(total)}
          </span>
        </div>

        {errorMessage && (
          <div className="bg-red-100 text-red-700 p-3 rounded mb-4 font-medium">
            {errorMessage}
          </div>
        )}

        <div className="mt-5 w-full">
          <p className="mb-5 text-xs text-gray-500 leading-normal">
            Al hacer clic en &quot;Confirmar pedido&quot;, aceptas nuestros{" "}
            <a href="#" className="underline">
              términos y condiciones
            </a>{" "}
            y{" "}
            <a href="#" className="underline">
              políticas de venta local
            </a>.
          </p>

          <button
            onClick={onPlaceOrder}
            disabled={isPlacingOrder}
            className="flex btn-primary justify-center w-full py-3 rounded-lg text-lg font-bold disabled:bg-gray-400"
          >
            {isPlacingOrder ? "Procesando pedido..." : "Confirmar pedido"}
          </button>
        </div>
      </div>
    </div>
  );
};
