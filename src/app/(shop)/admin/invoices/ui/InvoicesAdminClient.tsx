"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { IoDownloadOutline, IoReceiptOutline } from "react-icons/io5";
import { emitGlobalInvoice } from "@/actions/invoice/invoice-actions";

interface InvoiceRow {
  id: string;
  orderId: string | null;
  folioFiscal: string;
  rfc: string;
  razonSocial: string;
  usoCfdi: string;
  subTotal: number;
  iva: number;
  total: number;
  isGlobal: boolean;
  orderIdsSummary: string | null;
  createdAt: string;
}

interface UninvoicedOrder {
  id: string;
  folio: string;
  channel: string;
  total: number;
  createdAt: string;
}

interface Props {
  summary: {
    totalInvoices: number;
    totalInvoicedAmount: number;
    pendingGlobalCount: number;
    pendingGlobalAmount: number;
  };
  invoices: InvoiceRow[];
  uninvoicedOrders: UninvoicedOrder[];
}

const fmtMxn = (value: number) =>
  new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(value);

export const InvoicesAdminClient = ({ summary, invoices, uninvoicedOrders }: Props) => {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const handleEmitGlobal = async () => {
    setBusy(true);
    setFeedback(null);
    const res = await emitGlobalInvoice();
    setBusy(false);
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      router.refresh();
    }
  };

  return (
    <div className="mt-4 space-y-6">
      <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950">
        <strong>Entorno Sandbox Académico SAT:</strong> Los comprobantes CFDI 4.0 y la Factura Global{" "}
        <code>XAXX010101000</code> generan XML estructural válido sin timbre comercial de PAC.
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-bold uppercase text-neutral-500">CFDIs Emitidos</p>
          <p className="text-2xl font-bold text-neutral-950 mt-1">{summary.totalInvoices}</p>
        </div>
        <div className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-bold uppercase text-neutral-500">Monto Facturado</p>
          <p className="text-2xl font-bold text-emerald-700 mt-1">
            {fmtMxn(summary.totalInvoicedAmount)}
          </p>
        </div>
        <div className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-bold uppercase text-neutral-500">
            Pagadas sin facturar
          </p>
          <p className="text-2xl font-bold text-amber-700 mt-1">{summary.pendingGlobalCount}</p>
        </div>
        <div className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-bold uppercase text-neutral-500">
            Base Factura Global
          </p>
          <p className="text-2xl font-bold text-neutral-950 mt-1">
            {fmtMxn(summary.pendingGlobalAmount)}
          </p>
        </div>
      </div>

      {feedback && (
        <div
          className={`rounded-xl px-4 py-3 text-sm font-semibold border ${
            feedback.ok
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl border border-neutral-200 p-4 shadow-sm">
        <div>
          <h2 className="text-sm font-bold text-neutral-950">
            Cierre Fiscal · Factura Global al Público en General
          </h2>
          <p className="text-xs text-neutral-600 mt-0.5">
            {uninvoicedOrders.length > 0
              ? `Hay ${uninvoicedOrders.length} orden(es) pagadas listas para consolidarse en RFC XAXX010101000.`
              : "Todas las órdenes pagadas actuales ya cuentan con CFDI individual o global."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/facturar"
            className="min-h-[44px] inline-flex items-center px-4 rounded-full border border-neutral-300 text-xs font-bold text-neutral-800 hover:bg-neutral-50"
          >
            Abrir portal cliente /facturar
          </Link>
          <button
            type="button"
            disabled={busy || summary.pendingGlobalCount === 0}
            onClick={() => void handleEmitGlobal()}
            className="min-h-[44px] inline-flex items-center gap-2 px-5 rounded-full bg-neutral-950 text-white text-xs font-bold hover:bg-neutral-800 disabled:bg-neutral-300"
          >
            <IoReceiptOutline size={16} />
            {busy ? "Generando..." : "Emitir Factura Global del Día (XAXX010101000)"}
          </button>
        </div>
      </div>

      <div className="overflow-x-auto bg-white rounded-2xl border border-neutral-200 shadow-sm">
        <table className="min-w-full text-left text-xs sm:text-sm">
          <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 uppercase text-[11px]">
            <tr>
              <th className="px-4 py-3">Fecha</th>
              <th className="px-4 py-3">Tipo</th>
              <th className="px-4 py-3">RFC / Receptor</th>
              <th className="px-4 py-3">Folio Fiscal (UUID)</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">XML</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {invoices.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-neutral-500">
                  Aún no se han emitido comprobantes CFDI 4.0.
                </td>
              </tr>
            ) : (
              invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-neutral-50/70">
                  <td className="px-4 py-3 whitespace-nowrap text-xs text-neutral-600">
                    {new Intl.DateTimeFormat("es-MX", {
                      dateStyle: "short",
                      timeStyle: "short",
                    }).format(new Date(inv.createdAt))}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        inv.isGlobal
                          ? "bg-blue-100 text-blue-800"
                          : "bg-emerald-100 text-emerald-800"
                      }`}
                    >
                      {inv.isGlobal ? "Global" : "Individual"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-mono font-bold text-neutral-900">{inv.rfc}</p>
                    <p className="text-xs text-neutral-500">
                      {inv.razonSocial}
                      {inv.orderIdsSummary ? ` · ${inv.orderIdsSummary}` : ""}
                    </p>
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px] text-neutral-700 break-all max-w-[240px]">
                    {inv.folioFiscal}
                  </td>
                  <td className="px-4 py-3 font-bold whitespace-nowrap">{fmtMxn(inv.total)}</td>
                  <td className="px-4 py-3">
                    <a
                      href={`/api/invoices/${encodeURIComponent(inv.folioFiscal)}/xml`}
                      download
                      className="inline-flex items-center gap-1 rounded-lg border border-neutral-300 px-3 py-1.5 text-xs font-bold text-neutral-900 hover:bg-neutral-100"
                    >
                      <IoDownloadOutline size={14} />
                      XML
                    </a>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
