"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  IoBarcodeOutline,
  IoCashOutline,
  IoCardOutline,
  IoPrintOutline,
  IoReceiptOutline,
  IoSwapHorizontalOutline,
  IoTrashOutline,
} from "react-icons/io5";
import { createPosSale, validateCoupon } from "@/actions";
import { calculateOrderPricing, type AppliedCouponSummary } from "@/lib/pricing";
import { formatSizeLabel } from "@/utils";

interface VariantRow {
  id: string;
  size: string;
  sku: string;
  barcode: string;
  stock: number;
}

interface ProductRow {
  id: string;
  title: string;
  price: number;
  slug: string;
  categoryName: string;
  image: string;
  inStock: number;
  variants: VariantRow[];
}

interface DailySummary {
  totalOrdersToday: number;
  posCount: number;
  webCount: number;
  cashTotal: number;
  cardTerminalTotal: number;
  transferTotal: number;
  onlineTotal: number;
  grandTotal: number;
}

interface PosCartItem {
  variantId: string;
  productId: string;
  title: string;
  size: string;
  sku: string;
  price: number;
  maxStock: number;
  quantity: number;
}

interface GeneratedTicket {
  orderId: string;
  folio: string;
  receiptNumber: string;
  createdAt: string;
  customerName: string;
  paymentMethod: string;
  subTotal: number;
  discountAmount: number;
  couponCode: string | null;
  tax: number;
  total: number;
  cashReceived: number;
  changeDue: number;
  items: Array<{
    title: string;
    size: string;
    sku: string;
    quantity: number;
    unitPrice: number;
  }>;
}

interface Props {
  initialProducts: ProductRow[];
  initialSummary: DailySummary;
}

const fmtMxn = (value: number) =>
  new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(value);

export const PosTerminalClient = ({ initialProducts, initialSummary }: Props) => {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [cart, setCart] = useState<PosCartItem[]>([]);
  const [customerName, setCustomerName] = useState("Público General");
  const [paymentMethod, setPaymentMethod] = useState<
    "CASH_ON_DELIVERY" | "CARD_ON_DELIVERY" | "TRANSFER"
  >("CASH_ON_DELIVERY");
  const [cashReceived, setCashReceived] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCouponSummary | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [ticket, setTicket] = useState<GeneratedTicket | null>(null);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return initialProducts.slice(0, 24);
    return initialProducts.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        p.variants.some(
          (v) =>
            v.sku.toLowerCase().includes(q) ||
            v.barcode.toLowerCase().includes(q)
        )
    );
  }, [initialProducts, query]);

  const addVariantToCart = (product: ProductRow, variant: VariantRow) => {
    if (variant.stock <= 0) {
      setFeedback({ ok: false, text: `${variant.sku} sin existencias en tienda` });
      return;
    }
    setFeedback(null);
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.variantId === variant.id);
      if (idx >= 0) {
        const current = prev[idx];
        if (current.quantity >= variant.stock) {
          setFeedback({
            ok: false,
            text: `Máximo disponible alcanzado para ${variant.sku} (${variant.stock})`,
          });
          return prev;
        }
        return prev.map((item, i) =>
          i === idx ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [
        ...prev,
        {
          variantId: variant.id,
          productId: product.id,
          title: product.title,
          size: variant.size,
          sku: variant.sku,
          price: product.price,
          maxStock: variant.stock,
          quantity: 1,
        },
      ];
    });
  };

  const handleBarcodeEnter = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    const clean = query.trim().toUpperCase();
    if (!clean) return;
    for (const p of initialProducts) {
      const exactVariant = p.variants.find(
        (v) => v.sku.toUpperCase() === clean || v.barcode.toUpperCase() === clean
      );
      if (exactVariant) {
        addVariantToCart(p, exactVariant);
        setQuery("");
        return;
      }
    }
  };

  const updateCartQty = (variantId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.variantId !== variantId) return item;
          const next = item.quantity + delta;
          if (next > item.maxStock) return item;
          return { ...item, quantity: next };
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const subTotalCents = cart.reduce(
    (acc, item) => acc + Math.round(item.price * 100) * item.quantity,
    0
  );

  const pricing = calculateOrderPricing({
    subTotalCents,
    baseDeliveryFeeCents: 0,
    isPickup: true,
    coupon: appliedCoupon,
  });

  const cashNumeric = Number(cashReceived) || 0;
  const previewChange = Math.max(0, cashNumeric - pricing.total);

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    const res = await validateCoupon(couponInput, pricing.subTotal);
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok && res.coupon) {
      setAppliedCoupon(res.coupon);
    }
  };

  const handleCheckoutPos = async () => {
    if (cart.length === 0) return;
    setSubmitting(true);
    setFeedback(null);

    const res = await createPosSale({
      items: cart.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
      paymentMethod,
      customerName,
      couponCode: appliedCoupon?.code,
      cashReceived:
        paymentMethod === "CASH_ON_DELIVERY"
          ? cashNumeric || pricing.total
          : pricing.total,
    });

    setSubmitting(false);

    if (!res.ok) {
      setFeedback({ ok: false, text: res.message });
      return;
    }

    setTicket(res.ticket);
    setCart([]);
    setAppliedCoupon(null);
    setCouponInput("");
    setCashReceived("");
    setFeedback({ ok: true, text: res.message });
    router.refresh();
  };

  return (
    <div className="mt-4 space-y-6">
      {/* Corte de Caja X del Día */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 print:hidden">
        <div className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-bold uppercase text-neutral-500">Corte X · Ventas Hoy</p>
          <p className="text-xl font-bold text-neutral-950 mt-1">
            {fmtMxn(initialSummary.grandTotal)}
          </p>
          <p className="text-xs text-neutral-500 mt-0.5">
            {initialSummary.totalOrdersToday} operaciones totales
          </p>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-bold uppercase text-neutral-500">Canales Hoy</p>
          <p className="text-xl font-bold text-neutral-950 mt-1">
            {initialSummary.posCount} POS · {initialSummary.webCount} Web
          </p>
          <p className="text-xs text-neutral-500 mt-0.5">Inventario sincronizado</p>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-bold uppercase text-neutral-500">Efectivo / Terminal</p>
          <p className="text-sm font-bold text-emerald-700 mt-1">
            Efectivo: {fmtMxn(initialSummary.cashTotal)}
          </p>
          <p className="text-xs font-semibold text-neutral-700 mt-0.5">
            Terminal: {fmtMxn(initialSummary.cardTerminalTotal)}
          </p>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-bold uppercase text-neutral-500">SPEI / Stripe Web</p>
          <p className="text-sm font-bold text-blue-700 mt-1">
            SPEI: {fmtMxn(initialSummary.transferTotal)}
          </p>
          <p className="text-xs font-semibold text-neutral-700 mt-0.5">
            Online: {fmtMxn(initialSummary.onlineTotal)}
          </p>
        </div>
      </section>

      {feedback && (
        <div
          className={`rounded-xl px-4 py-3 text-sm font-semibold border print:hidden ${
            feedback.ok
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Ticket Térmico 80mm generado */}
      {ticket && (
        <div
          id="pos-thermal-ticket"
          className="mx-auto max-w-sm rounded-2xl border-2 border-dashed border-neutral-400 bg-white p-5 font-mono text-xs text-neutral-900 shadow-sm"
        >
          <div className="text-center border-b border-dashed border-neutral-300 pb-3 mb-3">
            <p className="text-base font-bold tracking-wider">DELFI STORE</p>
            <p className="text-[11px]">Tienda Ortiz · Tlapa de Comonfort, Gro.</p>
            <p className="text-[11px] mt-1 font-bold">TICKET MOSTRADOR POS</p>
            <p className="text-[11px]">Folio: {ticket.receiptNumber}</p>
            <p className="text-[10px] text-neutral-600">
              {new Intl.DateTimeFormat("es-MX", {
                dateStyle: "short",
                timeStyle: "short",
              }).format(new Date(ticket.createdAt))}
            </p>
          </div>

          <p className="mb-2 text-[11px]">
            <strong>Cliente:</strong> {ticket.customerName}
          </p>

          <div className="border-t border-b border-dashed border-neutral-300 py-2 space-y-1.5">
            {ticket.items.map((item) => (
              <div key={item.sku} className="flex justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-bold">{item.title}</p>
                  <p className="text-[10px] text-neutral-600">
                    {item.quantity} x {fmtMxn(item.unitPrice)} · {item.sku}
                  </p>
                </div>
                <span className="font-bold whitespace-nowrap">
                  {fmtMxn(item.unitPrice * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-2 space-y-1">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{fmtMxn(ticket.subTotal)}</span>
            </div>
            {ticket.discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Desc. ({ticket.couponCode})</span>
                <span>-{fmtMxn(ticket.discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>IVA (16%)</span>
              <span>{fmtMxn(ticket.tax)}</span>
            </div>
            <div className="flex justify-between text-sm font-bold border-t border-neutral-300 pt-1">
              <span>TOTAL</span>
              <span>{fmtMxn(ticket.total)}</span>
            </div>
            <div className="flex justify-between text-[11px] pt-1">
              <span>Recibido / Pagado</span>
              <span>{fmtMxn(ticket.cashReceived)}</span>
            </div>
            {ticket.changeDue > 0 && (
              <div className="flex justify-between text-[11px] font-bold">
                <span>Cambio</span>
                <span>{fmtMxn(ticket.changeDue)}</span>
              </div>
            )}
          </div>

          <div className="mt-4 flex flex-wrap gap-2 print:hidden">
            <button
              type="button"
              onClick={() => window.print()}
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-lg bg-neutral-950 px-3 py-2 text-xs font-bold text-white hover:bg-neutral-800"
            >
              <IoPrintOutline size={16} />
              Imprimir ticket
            </button>
            <Link
              href={`/orders/${ticket.orderId}`}
              className="inline-flex items-center justify-center min-h-[44px] rounded-lg border border-neutral-300 px-3 py-2 text-xs font-bold text-neutral-800 hover:bg-neutral-50"
            >
              Ver orden
            </Link>
            <Link
              href={`/facturar?folio=${encodeURIComponent(ticket.receiptNumber)}`}
              className="w-full inline-flex items-center justify-center min-h-[44px] rounded-lg border border-neutral-900 px-3 py-2 text-xs font-bold text-neutral-950 hover:bg-neutral-50"
            >
              Facturar (CFDI 4.0)
            </Link>
            <button
              type="button"
              onClick={() => setTicket(null)}
              className="w-full min-h-[40px] rounded-lg bg-neutral-100 text-xs font-semibold text-neutral-700 hover:bg-neutral-200"
            >
              Cerrar vista de ticket
            </button>
          </div>
        </div>
      )}

      {/* Área Principal POS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 print:hidden">
        {/* Catálogo / Lector SKU */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative">
            <IoBarcodeOutline className="w-5 h-5 text-neutral-500 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleBarcodeEnter}
              placeholder="Escanea código de barras, escribe SKU o busca prenda..."
              className="w-full min-h-[48px] rounded-xl border border-neutral-300 bg-white pl-11 pr-4 text-base focus:outline-none focus:ring-2 focus:ring-neutral-950"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[620px] overflow-y-auto pr-1">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="rounded-xl border border-neutral-200 bg-white p-3.5 shadow-sm flex flex-col justify-between gap-2.5"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-neutral-900 line-clamp-2">
                      {product.title}
                    </h3>
                    <span className="text-sm font-bold text-neutral-950 whitespace-nowrap">
                      {fmtMxn(product.price)}
                    </span>
                  </div>
                  <p className="text-[11px] text-neutral-500 mt-0.5">
                    {product.categoryName} · Total stock: {product.inStock}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {product.variants.map((variant) => (
                    <button
                      key={variant.id}
                      type="button"
                      disabled={variant.stock <= 0}
                      onClick={() => addVariantToCart(product, variant)}
                      title={`SKU ${variant.sku} · Código ${variant.barcode}`}
                      className={`min-h-[38px] px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors ${
                        variant.stock > 0
                          ? "border-neutral-300 bg-neutral-50 text-neutral-900 hover:bg-neutral-950 hover:text-white"
                          : "border-neutral-200 bg-neutral-100 text-neutral-400 cursor-not-allowed line-through"
                      }`}
                    >
                      {formatSizeLabel(variant.size)} ({variant.stock})
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Panel Derecho de Cobro */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-neutral-200 p-5 shadow-sm h-fit space-y-4">
          <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
            <h2 className="text-base font-bold text-neutral-950 flex items-center gap-2">
              <IoReceiptOutline size={20} />
              Ticket actual ({cart.reduce((a, b) => a + b.quantity, 0)} pzas)
            </h2>
            {cart.length > 0 && (
              <button
                type="button"
                onClick={() => setCart([])}
                className="text-xs font-semibold text-red-600 hover:underline"
              >
                Vaciar
              </button>
            )}
          </div>

          {cart.length === 0 ? (
            <p className="text-sm text-neutral-500 py-8 text-center bg-neutral-50 rounded-xl border border-dashed border-neutral-200">
              Selecciona una talla o escanea un código de barras para comenzar el cobro en mostrador.
            </p>
          ) : (
            <div className="space-y-2.5 max-h-[260px] overflow-y-auto pr-1">
              {cart.map((item) => (
                <div
                  key={item.variantId}
                  className="flex items-center justify-between gap-2 border-b border-neutral-100 pb-2"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-neutral-900 truncate">{item.title}</p>
                    <p className="text-[11px] text-neutral-500 font-mono">
                      {formatSizeLabel(item.size)} · {item.sku} · {fmtMxn(item.price)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.variantId, -1)}
                      className="w-8 h-8 rounded-lg border border-neutral-300 font-bold text-sm hover:bg-neutral-100"
                    >
                      -
                    </button>
                    <span className="w-6 text-center text-xs font-bold">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.variantId, 1)}
                      className="w-8 h-8 rounded-lg border border-neutral-300 font-bold text-sm hover:bg-neutral-100"
                    >
                      +
                    </button>
                    <button
                      type="button"
                      aria-label="Quitar artículo"
                      onClick={() => updateCartQty(item.variantId, -item.quantity)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      <IoTrashOutline size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div>
            <label htmlFor="posCustomer" className="block text-xs font-bold text-neutral-700 mb-1">
              Cliente / Nota de ticket
            </label>
            <input
              id="posCustomer"
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              maxLength={80}
              className="w-full min-h-[42px] rounded-xl border border-neutral-300 bg-neutral-50 px-3 text-sm"
            />
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
              placeholder="Cupón opcional"
              disabled={Boolean(appliedCoupon)}
              className="flex-1 min-h-[42px] rounded-xl border border-neutral-300 bg-neutral-50 px-3 text-sm uppercase"
            />
            {appliedCoupon ? (
              <button
                type="button"
                onClick={() => {
                  setAppliedCoupon(null);
                  setCouponInput("");
                }}
                className="px-3 rounded-xl border border-red-300 text-xs font-bold text-red-700"
              >
                Quitar
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void handleApplyCoupon()}
                className="px-3 rounded-xl bg-neutral-900 text-white text-xs font-bold"
              >
                Aplicar
              </button>
            )}
          </div>

          <div>
            <span className="block text-xs font-bold text-neutral-700 mb-1.5">
              Forma de cobro en mostrador
            </span>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMethod("CASH_ON_DELIVERY")}
                className={`min-h-[44px] rounded-xl border p-2 text-xs font-bold flex flex-col items-center justify-center gap-1 ${
                  paymentMethod === "CASH_ON_DELIVERY"
                    ? "border-neutral-950 bg-neutral-950 text-white"
                    : "border-neutral-200 bg-white text-neutral-800"
                }`}
              >
                <IoCashOutline size={16} />
                Efectivo
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod("CARD_ON_DELIVERY")}
                className={`min-h-[44px] rounded-xl border p-2 text-xs font-bold flex flex-col items-center justify-center gap-1 ${
                  paymentMethod === "CARD_ON_DELIVERY"
                    ? "border-neutral-950 bg-neutral-950 text-white"
                    : "border-neutral-200 bg-white text-neutral-800"
                }`}
              >
                <IoCardOutline size={16} />
                Terminal
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod("TRANSFER")}
                className={`min-h-[44px] rounded-xl border p-2 text-xs font-bold flex flex-col items-center justify-center gap-1 ${
                  paymentMethod === "TRANSFER"
                    ? "border-neutral-950 bg-neutral-950 text-white"
                    : "border-neutral-200 bg-white text-neutral-800"
                }`}
              >
                <IoSwapHorizontalOutline size={16} />
                SPEI
              </button>
            </div>
          </div>

          {paymentMethod === "CASH_ON_DELIVERY" && (
            <div className="grid grid-cols-2 gap-3 rounded-xl bg-neutral-50 p-3 border border-neutral-200">
              <div>
                <label htmlFor="cashReceived" className="block text-[11px] font-bold text-neutral-600 mb-1">
                  Efectivo recibido
                </label>
                <input
                  id="cashReceived"
                  type="number"
                  step="0.01"
                  min={0}
                  value={cashReceived}
                  onChange={(e) => setCashReceived(e.target.value)}
                  placeholder={pricing.total.toFixed(2)}
                  className="w-full min-h-[40px] rounded-lg border border-neutral-300 bg-white px-2.5 text-sm font-bold"
                />
              </div>
              <div className="flex flex-col justify-center text-right">
                <span className="text-[11px] font-bold text-neutral-500">Cambio a entregar</span>
                <span className="text-lg font-bold text-emerald-700">
                  {fmtMxn(cashReceived ? previewChange : 0)}
                </span>
              </div>
            </div>
          )}

          <div className="border-t border-neutral-100 pt-3 space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-neutral-600">Subtotal</span>
              <span className="font-medium">{fmtMxn(pricing.subTotal)}</span>
            </div>
            {pricing.discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>Descuento ({appliedCoupon?.code})</span>
                <span>-{fmtMxn(pricing.discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-neutral-600">IVA (16%)</span>
              <span className="font-medium">{fmtMxn(pricing.tax)}</span>
            </div>
            <div className="flex justify-between text-xl font-bold text-neutral-950 pt-1">
              <span>Total a cobrar</span>
              <span>{fmtMxn(pricing.total)}</span>
            </div>
          </div>

          <button
            type="button"
            disabled={cart.length === 0 || submitting}
            onClick={() => void handleCheckoutPos()}
            className="w-full min-h-[48px] rounded-full bg-neutral-950 hover:bg-neutral-800 text-white font-bold text-base disabled:bg-neutral-300 transition-colors"
          >
            {submitting ? "Registrando venta..." : "Cobrar y generar ticket"}
          </button>
        </div>
      </div>
    </div>
  );
};
