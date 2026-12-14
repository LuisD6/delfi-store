"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { resolveReturnRequest } from "@/actions/returns/return-actions";
import { formatSizeLabel } from "@/utils";

interface ReturnRow {
  id: string;
  orderId: string;
  folio: string;
  orderTotal: number;
  channel: string;
  customerName: string;
  customerEmail: string;
  reason: string;
  resolution: string;
  status: string;
  restockApproved: boolean;
  adminNotes: string | null;
  createdAt: string;
  items: Array<{ title: string; size: string; quantity: number }>;
}

interface Props {
  initialReturns: ReturnRow[];
}

const fmtMxn = (v: number) =>
  new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(v);

const RES_TEXT: Record<string, string> = {
  SIZE_EXCHANGE: "Cambio de talla",
  STORE_CREDIT: "Crédito en tienda",
  REFUND: "Reembolso",
};

export const ReturnsAdminClient = ({ initialReturns }: Props) => {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notesById, setNotesById] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const handleResolve = async (
    returnId: string,
    decision: "APPROVED" | "REJECTED" | "COMPLETED",
    restock: boolean
  ) => {
    setBusyId(returnId);
    setFeedback(null);
    const res = await resolveReturnRequest({
      returnId,
      decision,
      restock,
      adminNotes: notesById[returnId] || "",
    });
    setBusyId(null);
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      router.refresh();
    }
  };

  return (
    <div className="mt-4 space-y-5">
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

      {initialReturns.length === 0 ? (
        <div className="rounded-2xl border border-neutral-200 bg-white p-10 text-center text-sm text-neutral-500">
          No hay solicitudes de cambio o devolución registradas todavía.
        </div>
      ) : (
        <div className="space-y-4">
          {initialReturns.map((r) => (
            <div
              key={r.id}
              className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-neutral-100 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/orders/${r.orderId}`}
                      className="font-bold text-neutral-950 hover:underline"
                    >
                      Orden #{r.folio}
                    </Link>
                    <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-[11px] font-bold text-neutral-700">
                      {RES_TEXT[r.resolution] || r.resolution}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        r.status === "REQUESTED"
                          ? "bg-amber-100 text-amber-800"
                          : r.status === "REJECTED"
                          ? "bg-red-100 text-red-700"
                          : "bg-emerald-100 text-emerald-800"
                      }`}
                    >
                      {r.status}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    {r.customerName} ({r.customerEmail}) · {fmtMxn(r.orderTotal)}
                  </p>
                </div>

                <span className="text-xs text-neutral-500">
                  {new Intl.DateTimeFormat("es-MX", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  }).format(new Date(r.createdAt))}
                </span>
              </div>

              <p className="text-sm text-neutral-800">
                <strong>Motivo cliente:</strong> {r.reason}
              </p>

              <div className="flex flex-wrap gap-2 text-xs text-neutral-600">
                {r.items.map((it, idx) => (
                  <span
                    key={`${it.title}-${idx}`}
                    className="rounded-lg bg-neutral-50 border border-neutral-200 px-2.5 py-1"
                  >
                    {it.quantity}× {it.title} ({formatSizeLabel(it.size)})
                  </span>
                ))}
              </div>

              {r.restockApproved && (
                <p className="text-xs font-semibold text-emerald-700">
                  ✓ Unidades reingresadas al inventario (Kardex RETURN_IN)
                </p>
              )}

              {r.status === "REQUESTED" && (
                <div className="pt-2 space-y-2 border-t border-neutral-100">
                  <input
                    type="text"
                    placeholder="Nota interna o respuesta para el cliente (opcional)"
                    value={notesById[r.id] || ""}
                    onChange={(e) =>
                      setNotesById((prev) => ({ ...prev, [r.id]: e.target.value }))
                    }
                    className="w-full min-h-[40px] rounded-xl border border-neutral-300 bg-neutral-50 px-3 text-xs"
                  />
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={busyId === r.id}
                      onClick={() => void handleResolve(r.id, "APPROVED", true)}
                      className="min-h-[42px] rounded-full bg-emerald-700 px-4 text-xs font-bold text-white hover:bg-emerald-800 disabled:bg-neutral-400"
                    >
                      Aprobar + Reingresar al Kardex
                    </button>
                    <button
                      type="button"
                      disabled={busyId === r.id}
                      onClick={() => void handleResolve(r.id, "APPROVED", false)}
                      className="min-h-[42px] rounded-full border border-neutral-300 bg-white px-4 text-xs font-bold text-neutral-800 hover:bg-neutral-50"
                    >
                      Aprobar sin reingreso (Merma)
                    </button>
                    <button
                      type="button"
                      disabled={busyId === r.id}
                      onClick={() => void handleResolve(r.id, "REJECTED", false)}
                      className="min-h-[42px] rounded-full border border-red-300 bg-white px-4 text-xs font-bold text-red-700 hover:bg-red-50"
                    >
                      Rechazar solicitud
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
