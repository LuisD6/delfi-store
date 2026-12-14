'use client';

import Link from "next/link";
import { IoDocumentTextOutline, IoPrintOutline, IoReceiptOutline } from "react-icons/io5";
import {
  formatCurrencyMXN,
  formatPaymentSummary,
  formatSizeLabel,
  getPaymentMethodLabel,
} from "@/utils";

interface ReceiptItem {
  productId: string;
  title: string;
  size: string;
  quantity: number;
  price: number;
}

interface Props {
  folio: string;
  receiptNumber?: string | null;
  transactionId?: string | null;
  paymentProvider?: string | null;
  paymentMethod: string;
  cardBrand?: string | null;
  cardLast4?: string | null;
  paidAt?: string | null;
  customerName: string;
  zoneName?: string | null;
  subTotal: number;
  tax: number;
  deliveryFee: number;
  total: number;
  items: ReceiptItem[];
}

const formatProviderLabel = (provider?: string | null): string => {
  switch ((provider || "").toLowerCase()) {
    case "stripe":
      return "Stripe (Modo Prueba)";
    case "sandbox":
      return "Simulador Delfi Store (Sandbox)";
    default:
      return "Caja / Confirmación Delfi Store";
  }
};

export const PaymentReceipt = ({
  folio,
  receiptNumber,
  transactionId,
  paymentProvider,
  paymentMethod,
  cardBrand,
  cardLast4,
  paidAt,
  customerName,
  zoneName,
  subTotal,
  tax,
  deliveryFee,
  total,
  items,
}: Props) => {
  const paidDateText = paidAt
    ? new Intl.DateTimeFormat("es-MX", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(paidAt))
    : "Confirmado";

  const cardOrChannelSummary = formatPaymentSummary(cardBrand, cardLast4);
  const methodDisplay = cardOrChannelSummary
    ? `${cardOrChannelSummary}`
    : getPaymentMethodLabel(paymentMethod);

  return (
    <section
      id="delfi-receipt"
      aria-label="Comprobante de compra"
      className="mt-5 rounded-2xl border border-emerald-200 bg-white p-4 sm:p-5 shadow-sm space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 pb-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 flex items-center gap-1">
            <IoReceiptOutline className="w-4 h-4" />
            Comprobante de pago · Delfi Store
          </p>
          <p className="text-base font-extrabold text-neutral-950">
            Folio {receiptNumber || `DS-${folio}`}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 print:hidden">
          <Link
            href={`/facturar?folio=${encodeURIComponent(receiptNumber || folio)}`}
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-full bg-neutral-950 px-3.5 py-2 text-xs font-bold text-white hover:bg-neutral-800"
          >
            <IoDocumentTextOutline className="w-4 h-4" />
            Facturar (CFDI 4.0)
          </Link>

          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-full border border-neutral-300 bg-neutral-50 px-3.5 py-2 text-xs font-bold text-neutral-900 hover:bg-neutral-100"
          >
            <IoPrintOutline className="w-4 h-4" />
            Imprimir / Guardar comprobante
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-neutral-700 bg-neutral-50 rounded-xl p-3">
        <p><strong>Orden:</strong> #{folio}</p>
        <p><strong>Fecha de pago:</strong> {paidDateText}</p>
        <p><strong>Cliente:</strong> {customerName}</p>
        <p><strong>Zona:</strong> {zoneName || "Tlapa de Comonfort"}</p>
        <p><strong>Método:</strong> {methodDisplay}</p>
        <p><strong>Pasarela:</strong> {formatProviderLabel(paymentProvider)}</p>
        {transactionId && (
          <p className="sm:col-span-2 break-all">
            <strong>ID Transacción:</strong>{" "}
            <span className="font-mono text-[11px]">{transactionId}</span>
          </p>
        )}
      </div>

      <div className="divide-y divide-neutral-100 text-xs">
        {items.map((item) => (
          <div
            key={`${item.productId}-${item.size}`}
            className="flex items-center justify-between py-1.5 gap-2"
          >
            <span className="text-neutral-800">
              {item.quantity}× {item.title} ({formatSizeLabel(item.size)})
            </span>
            <span className="font-semibold text-neutral-950 whitespace-nowrap">
              {formatCurrencyMXN(item.price * item.quantity)}
            </span>
          </div>
        ))}
      </div>

      <div className="border-t border-neutral-200 pt-2.5 text-xs space-y-1">
        <div className="flex justify-between text-neutral-600">
          <span>Subtotal</span>
          <span>{formatCurrencyMXN(subTotal)}</span>
        </div>
        <div className="flex justify-between text-neutral-600">
          <span>IVA (16%)</span>
          <span>{formatCurrencyMXN(tax)}</span>
        </div>
        <div className="flex justify-between text-neutral-600">
          <span>Envío</span>
          <span>{deliveryFee > 0 ? formatCurrencyMXN(deliveryFee) : "Gratis"}</span>
        </div>
        <div className="flex justify-between text-sm font-extrabold text-neutral-950 pt-1 border-t border-neutral-100">
          <span>Total pagado</span>
          <span>{formatCurrencyMXN(total)}</span>
        </div>
      </div>
    </section>
  );
};
