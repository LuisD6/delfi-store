'use client';

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PaymentMethod } from "@prisma/client";
import { IoArrowBackOutline, IoLocationOutline } from "react-icons/io5";
import { useAddressStore, useCartStore } from "@/store";
import { buildGoogleMapsUrl, formatSizeLabel, resolveProductImage } from "@/utils";

interface Zone {
  id: string;
  name: string;
  deliveryFee: number;
}

interface Props {
  zones: Zone[];
}

const PAYMENT_OPTIONS: Array<{
  id: PaymentMethod;
  title: string;
  subtitle: string;
}> = [
  {
    id: "CASH_ON_DELIVERY",
    title: "Efectivo al recibir (Contraentrega)",
    subtitle: "Paga en efectivo al repartidor o en tienda. Sin comisiones.",
  },
  {
    id: "TRANSFER",
    title: "Transferencia bancaria SPEI",
    subtitle: "Transfiere sin comisión y envía tu comprobante por WhatsApp.",
  },
  {
    id: "CARD_ON_DELIVERY",
    title: "Tarjeta de débito al recibir (Terminal)",
    subtitle: "Llevamos terminal inalámbrica al entregar tu ropa en Tlapa.",
  },
  {
    id: "ONLINE",
    title: "Pago en línea (Tarjeta Crédito / Débito o SPEI)",
    subtitle: "Pasarela electrónica segura (Stripe Test Mode o Simulador realista con comprobante).",
  },
];

export const PlaceOrder = ({ zones }: Props) => {
  const router = useRouter();
  const [loaded, setLoaded] = useState(false);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("CASH_ON_DELIVERY");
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
  }, [cartSignature, paymentMethod]);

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
      <div className="flex justify-center items-center h-[400px]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-neutral-900"></div>
      </div>
    );
  }

  const selectedZone = zones.find((z) => z.id === address.zoneId);
  const deliveryFeeCents = Math.round((selectedZone?.deliveryFee ?? 0) * 100);
  const deliveryFee = deliveryFeeCents / 100;
  const isPickup = selectedZone?.name.toLowerCase().includes("retiro") || false;
  const mapsUrl = buildGoogleMapsUrl(address.latitude, address.longitude);

  const total = (subTotalCents + taxCents + deliveryFeeCents) / 100;

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("es-MX", {
      style: "currency",
      currency: "MXN",
    }).format(value);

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
        paymentMethod,
        expectedTotal: total,
        idempotencyKey: idempotencyKeyRef.current,
      });

      if (!resp.ok) {
        setErrorMessage(resp.message || "Error al crear la orden");
        setIsPlacingOrder(false);
        return;
      }

      clearCart();
      router.replace(`/orders/${resp.orderId}`);
    } catch (err) {
      console.error(err);
      setErrorMessage("Ocurrió un error inesperado al procesar la orden.");
      setIsPlacingOrder(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-neutral-100">
        <Link
          href="/checkout/address"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-neutral-700 hover:text-neutral-950"
        >
          <IoArrowBackOutline className="w-4 h-4" />
          Cambiar dirección
        </Link>
        <div className="flex items-center gap-4 text-xs font-semibold">
          <Link href="/cart" className="text-neutral-600 hover:text-neutral-950 underline">
            Editar carrito
          </Link>
          <Link href="/" className="text-neutral-500 hover:text-neutral-950 underline">
            Cancelar y seguir comprando
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 sm:gap-10">
        {/* Carrito */}
        <div className="flex flex-col">
          <span className="text-lg font-bold mb-3">Artículos en tu pedido</span>

          {cart.map((product) => (
            <div key={`${product.slug}-${product.size}`} className="flex mb-4 border-b border-neutral-100 pb-3">
              <Image
                src={resolveProductImage(product.image)}
                width={80}
                height={80}
                style={{ width: "80px", height: "80px" }}
                alt={product.title}
                className="mr-4 rounded object-contain bg-neutral-50 border border-neutral-100"
              />

              <div>
                <p className="font-semibold text-sm sm:text-base">{product.title}</p>
                <p className="text-neutral-600 text-xs sm:text-sm">
                  Talla: {formatSizeLabel(product.size)} · Cantidad: {product.quantity}
                </p>
                <p className="font-bold text-neutral-950 mt-1">
                  {formatCurrency(product.price * product.quantity)}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Resumen de orden y Entrega */}
        <div className="bg-white rounded-2xl shadow-sm p-5 sm:p-7 border border-neutral-200">
          <h2 className="text-lg font-bold mb-3 border-b border-neutral-100 pb-2">Información de entrega</h2>
          <div className="mb-5 bg-neutral-50 p-3.5 rounded-xl text-sm space-y-1">
            <p className="font-bold text-neutral-900">
              {address.firstName} {address.lastName}
            </p>
            <p className="text-neutral-700">
              {address.noStreetName ? "Calle sin nombre" : address.address}
            </p>
            {address.address2 && <p className="text-neutral-600 text-xs">Ref: {address.address2}</p>}
            <p className="text-neutral-700">
              Colonia: <span className="font-semibold">{selectedZone?.name}</span>
            </p>
            <p className="text-neutral-700">
              {address.city}, {address.state}
              {address.postalCode ? ` · C.P. ${address.postalCode}` : ""}
            </p>
            <p className="text-neutral-700">Tel: {address.phone}</p>
            {mapsUrl && (
              <p className="pt-1 text-xs font-semibold text-emerald-700 flex items-center gap-1">
                <IoLocationOutline className="w-4 h-4" />
                Ubicación fijada en mapa de Tlapa
              </p>
            )}
          </div>

          <h2 className="text-lg font-bold mb-3 border-b border-neutral-100 pb-2">Método de pago</h2>
          <div className="mb-6 space-y-2">
            {PAYMENT_OPTIONS.map((option) => {
              const selected = paymentMethod === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setPaymentMethod(option.id)}
                  className={`w-full text-left rounded-xl border p-3 transition-all ${
                    selected
                      ? "border-neutral-950 bg-neutral-950 text-white"
                      : "border-neutral-200 bg-white text-neutral-800 hover:bg-neutral-50"
                  }`}
                >
                  <p className="text-sm font-bold">{option.title}</p>
                  <p className={`text-xs mt-0.5 ${selected ? "text-neutral-300" : "text-neutral-500"}`}>
                    {option.subtitle}
                  </p>
                </button>
              );
            })}
          </div>

          <h2 className="text-lg font-bold mb-3 border-b border-neutral-100 pb-2">Resumen de orden</h2>
          <div className="grid grid-cols-2 gap-y-2 text-sm mb-5">
            <span>No. Productos</span>
            <span className="text-right font-medium">{itemsInCart} artículos</span>

            <span>Subtotal</span>
            <span className="text-right font-medium">{formatCurrency(subTotal)}</span>

            <span>Impuestos (16% IVA)</span>
            <span className="text-right font-medium text-neutral-500">{formatCurrency(tax)}</span>

            <span>Envío ({isPickup ? "Retiro en tienda" : `Col. ${selectedZone?.name}`})</span>
            <span className="text-right font-medium text-neutral-900">
              {deliveryFee > 0 ? formatCurrency(deliveryFee) : "Gratis"}
            </span>

            <span className="mt-3 text-xl font-bold border-t border-neutral-100 pt-2">Total</span>
            <span className="mt-3 text-xl text-right font-bold text-neutral-950 border-t border-neutral-100 pt-2">
              {formatCurrency(total)}
            </span>
          </div>

          {errorMessage && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg mb-4 text-sm font-medium">
              {errorMessage}
            </div>
          )}

          <div className="space-y-2.5">
            <button
              onClick={onPlaceOrder}
              disabled={isPlacingOrder}
              className="flex btn-primary justify-center w-full py-3.5 rounded-full text-base font-bold disabled:bg-gray-400"
            >
              {isPlacingOrder ? "Procesando pedido..." : "Confirmar pedido"}
            </button>

            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/checkout/address"
                className="flex justify-center items-center py-2.5 rounded-full border border-neutral-300 text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
              >
                Regresar a dirección
              </Link>
              <Link
                href="/"
                className="flex justify-center items-center py-2.5 rounded-full border border-neutral-300 text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
              >
                Seguir comprando
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
