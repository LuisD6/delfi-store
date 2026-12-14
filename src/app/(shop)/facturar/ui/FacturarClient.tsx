"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  IoDocumentTextOutline,
  IoDownloadOutline,
  IoPrintOutline,
  IoSparklesOutline,
} from "react-icons/io5";
import { SAT_REGIMENES, SAT_USOS_CFDI } from "@/lib/cfdi-xml";

interface IssuedInvoice {
  folioFiscal: string;
  rfc: string;
  razonSocial: string;
  codigoPostal: string;
  regimenFiscal: string;
  usoCfdi: string;
  subTotal: number;
  iva: number;
  total: number;
  createdAt: string;
}

const fmtMxn = (value: number) =>
  new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(value);

export const FacturarClient = () => {
  const searchParams = useSearchParams();
  const initialFolio = searchParams.get("folio") || "";

  const [orderRef, setOrderRef] = useState(initialFolio);
  const [rfc, setRfc] = useState("");
  const [razonSocial, setRazonSocial] = useState("");
  const [codigoPostal, setCodigoPostal] = useState("");
  const [regimenFiscal, setRegimenFiscal] = useState("626");
  const [usoCfdi, setUsoCfdi] = useState("G03");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [invoice, setInvoice] = useState<IssuedInvoice | null>(null);

  useEffect(() => {
    if (initialFolio && !orderRef) {
      setOrderRef(initialFolio);
    }
  }, [initialFolio, orderRef]);

  const fillTestData = () => {
    setRfc("CAOJ010101ABC");
    setRazonSocial("JOSE LUIS CASAREZ ORTIZ");
    setCodigoPostal("41304");
    setRegimenFiscal("626");
    setUsoCfdi("G03");
    if (!email) setEmail("juan@gmail.com");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/invoices/emit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderRef,
          rfc,
          razonSocial,
          codigoPostal,
          regimenFiscal,
          usoCfdi,
          email,
        }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        message: string;
        invoice?: IssuedInvoice;
      };
      setFeedback({ ok: data.ok, text: data.message });
      if (data.ok && data.invoice) {
        setInvoice(data.invoice);
      }
    } catch {
      setFeedback({
        ok: false,
        text: "No se pudo conectar con el servicio de facturación",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 mt-4">
      <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs sm:text-sm text-amber-950 print:hidden">
        <p className="font-bold">
          Modo Práctica Académica (CFDI 4.0 Sandbox — Sin validez fiscal ante el SAT)
        </p>
        <p className="mt-1 text-xs text-amber-900">
          Simulador fiel de timbrado XML CFDI 4.0 conectado a tus órdenes pagadas en web y tickets POS de mostrador.
          Para emitir facturas reales en operación comercial se conecta con un PAC autorizado (ej. Facturapi).
        </p>
      </div>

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

      {invoice && (
        <section
          id="cfdi-preview"
          className="rounded-2xl border-2 border-neutral-800 bg-white p-5 sm:p-6 shadow-sm space-y-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-neutral-200 pb-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 flex items-center gap-1.5">
                <IoDocumentTextOutline size={16} />
                Representación Impresa · CFDI 4.0 (Sandbox Académico)
              </p>
              <h2 className="text-lg font-extrabold text-neutral-950 mt-0.5">
                TIENDA ORTIZ · DELFI STORE
              </h2>
              <p className="text-xs text-neutral-600">
                Emisor RFC: TIOR000101AAA · Régimen 626 RESICO · Lugar expedición: 41304 Tlapa de Comonfort, Gro.
              </p>
            </div>
            <div className="text-left sm:text-right text-xs font-mono">
              <p className="font-bold text-neutral-900">Folio Fiscal (UUID):</p>
              <p className="text-[11px] break-all text-neutral-700">{invoice.folioFiscal}</p>
              <p className="text-[11px] text-neutral-500 mt-0.5">
                {new Intl.DateTimeFormat("es-MX", {
                  dateStyle: "medium",
                  timeStyle: "short",
                }).format(new Date(invoice.createdAt))}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl bg-neutral-50 p-4 text-xs">
            <p>
              <strong>Receptor:</strong> {invoice.razonSocial}
            </p>
            <p>
              <strong>RFC Receptor:</strong> <span className="font-mono">{invoice.rfc}</span>
            </p>
            <p>
              <strong>Domicilio Fiscal (C.P.):</strong> {invoice.codigoPostal}
            </p>
            <p>
              <strong>Régimen Fiscal:</strong> {invoice.regimenFiscal} ·{" "}
              {SAT_REGIMENES[invoice.regimenFiscal] || ""}
            </p>
            <p className="sm:col-span-2">
              <strong>Uso de CFDI:</strong> {invoice.usoCfdi} ·{" "}
              {SAT_USOS_CFDI[invoice.usoCfdi] || ""}
            </p>
          </div>

          <div className="border-t border-b border-neutral-200 py-3 text-sm space-y-1">
            <div className="flex justify-between">
              <span className="text-neutral-600">Subtotal gravado</span>
              <span className="font-medium">{fmtMxn(invoice.subTotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600">IVA Trasladado (16%)</span>
              <span className="font-medium">{fmtMxn(invoice.iva)}</span>
            </div>
            <div className="flex justify-between text-lg font-extrabold text-neutral-950 pt-1">
              <span>Total CFDI</span>
              <span>{fmtMxn(invoice.total)}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 print:hidden">
            <a
              href={`/api/invoices/${encodeURIComponent(invoice.folioFiscal)}/xml?rfc=${encodeURIComponent(
                invoice.rfc
              )}`}
              download
              className="inline-flex items-center gap-2 min-h-[44px] rounded-full bg-neutral-950 px-5 py-2 text-xs sm:text-sm font-bold text-white hover:bg-neutral-800"
            >
              <IoDownloadOutline size={18} />
              Descargar XML CFDI 4.0
            </a>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 min-h-[44px] rounded-full border border-neutral-300 bg-white px-5 py-2 text-xs sm:text-sm font-bold text-neutral-900 hover:bg-neutral-50"
            >
              <IoPrintOutline size={18} />
              Imprimir / Guardar PDF
            </button>
          </div>
        </section>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-neutral-200 p-5 sm:p-6 shadow-sm space-y-4 print:hidden"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 pb-3">
          <h2 className="text-base font-bold text-neutral-950">Datos fiscales del receptor</h2>
          <button
            type="button"
            onClick={fillTestData}
            className="inline-flex items-center gap-1.5 min-h-[40px] rounded-full border border-neutral-300 bg-neutral-50 px-3.5 py-1.5 text-xs font-bold text-neutral-900 hover:bg-neutral-100"
          >
            <IoSparklesOutline size={15} />
            Autocompletar datos de prueba SAT
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label htmlFor="orderRef" className="block text-xs font-bold text-neutral-700 mb-1">
              Folio de orden, ticket POS o recibo (ej. EB8397E9, POS-..., DS-...) *
            </label>
            <input
              id="orderRef"
              type="text"
              value={orderRef}
              onChange={(e) => setOrderRef(e.target.value)}
              placeholder="Ingresa el folio que aparece en tu comprobante"
              required
              minLength={6}
              className="w-full min-h-[44px] rounded-xl border border-neutral-300 bg-neutral-50 px-3.5 text-base font-mono"
            />
          </div>

          <div>
            <label htmlFor="rfc" className="block text-xs font-bold text-neutral-700 mb-1">
              RFC (tal como aparece en tu Constancia) *
            </label>
            <input
              id="rfc"
              type="text"
              value={rfc}
              onChange={(e) => setRfc(e.target.value.toUpperCase())}
              placeholder="CAOJ010101ABC"
              maxLength={13}
              required
              className="w-full min-h-[44px] rounded-xl border border-neutral-300 bg-neutral-50 px-3.5 text-base font-mono uppercase"
            />
          </div>

          <div>
            <label htmlFor="codigoPostal" className="block text-xs font-bold text-neutral-700 mb-1">
              Código Postal fiscal (5 dígitos) *
            </label>
            <input
              id="codigoPostal"
              type="text"
              inputMode="numeric"
              value={codigoPostal}
              onChange={(e) => setCodigoPostal(e.target.value.replace(/\D/g, "").slice(0, 5))}
              placeholder="41304"
              maxLength={5}
              required
              className="w-full min-h-[44px] rounded-xl border border-neutral-300 bg-neutral-50 px-3.5 text-base font-mono"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="razonSocial" className="block text-xs font-bold text-neutral-700 mb-1">
              Nombre o Razón Social (sin régimen societario) *
            </label>
            <input
              id="razonSocial"
              type="text"
              value={razonSocial}
              onChange={(e) => setRazonSocial(e.target.value.toUpperCase())}
              placeholder="JOSE LUIS CASAREZ ORTIZ"
              required
              minLength={3}
              maxLength={140}
              className="w-full min-h-[44px] rounded-xl border border-neutral-300 bg-neutral-50 px-3.5 text-base uppercase"
            />
          </div>

          <div>
            <label htmlFor="regimenFiscal" className="block text-xs font-bold text-neutral-700 mb-1">
              Régimen Fiscal *
            </label>
            <select
              id="regimenFiscal"
              value={regimenFiscal}
              onChange={(e) => setRegimenFiscal(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-neutral-300 bg-white px-3 text-sm"
            >
              {Object.entries(SAT_REGIMENES).map(([code, label]) => (
                <option key={code} value={code}>
                  {code} — {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="usoCfdi" className="block text-xs font-bold text-neutral-700 mb-1">
              Uso de CFDI *
            </label>
            <select
              id="usoCfdi"
              value={usoCfdi}
              onChange={(e) => setUsoCfdi(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-neutral-300 bg-white px-3 text-sm"
            >
              {Object.entries(SAT_USOS_CFDI).map(([code, label]) => (
                <option key={code} value={code}>
                  {code} — {label}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="invoiceEmail" className="block text-xs font-bold text-neutral-700 mb-1">
              Correo de envío / confirmación de tu compra *
            </label>
            <input
              id="invoiceEmail"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu-correo@ejemplo.com"
              required
              className="w-full min-h-[44px] rounded-xl border border-neutral-300 bg-neutral-50 px-3.5 text-base"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <Link href="/orders" className="text-xs font-semibold text-neutral-600 underline">
            Consultar mis pedidos
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="btn-primary min-h-[48px] rounded-full px-6 py-2.5 text-sm font-bold disabled:bg-neutral-400"
          >
            {submitting ? "Timbrando CFDI 4.0..." : "Generar CFDI 4.0 (XML + PDF)"}
          </button>
        </div>
      </form>
    </div>
  );
};
