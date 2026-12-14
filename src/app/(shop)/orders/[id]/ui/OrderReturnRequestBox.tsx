"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ReturnResolution } from "@prisma/client";
import { createReturnRequest } from "@/actions/returns/return-actions";

interface ExistingReturn {
  id: string;
  reason: string;
  resolution: string;
  status: string;
  restockApproved: boolean;
  adminNotes?: string | null;
  createdAt: string;
}

interface Props {
  orderId: string;
  status: string;
  existingReturns: ExistingReturn[];
}

const STATUS_LABELS: Record<string, string> = {
  REQUESTED: "En revisión",
  APPROVED: "Aprobada",
  REJECTED: "Rechazada",
  COMPLETED: "Completada",
};

const RES_LABELS: Record<string, string> = {
  SIZE_EXCHANGE: "Cambio de talla",
  STORE_CREDIT: "Crédito en tienda",
  REFUND: "Reembolso",
};

export const OrderReturnRequestBox = ({ orderId, status, existingReturns }: Props) => {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [resolution, setResolution] = useState<ReturnResolution>("SIZE_EXCHANGE");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  if (status !== "DELIVERED" && existingReturns.length === 0) {
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    const res = await createReturnRequest({ orderId, reason, resolution });
    setBusy(false);
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      setOpen(false);
      setReason("");
      router.refresh();
    }
  };

  const hasPending = existingReturns.some((r) => r.status === "REQUESTED");

  return (
    <div className="mt-4 rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 space-y-2.5 print:hidden">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wide text-neutral-700">
          Cambios y Devoluciones (RMA)
        </span>
        {status === "DELIVERED" && !hasPending && !open && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="text-xs font-bold text-neutral-900 underline"
          >
            Solicitar cambio o devolución
          </button>
        )}
      </div>

      {feedback && (
        <div
          className={`rounded-lg p-2.5 text-xs font-semibold ${
            feedback.ok ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {existingReturns.map((r) => (
        <div
          key={r.id}
          className="rounded-lg border border-neutral-200 bg-white p-2.5 text-xs space-y-1"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-neutral-900">
              {RES_LABELS[r.resolution] || r.resolution}
            </span>
            <span className="rounded-full bg-neutral-900 px-2 py-0.5 text-[10px] font-bold text-white">
              {STATUS_LABELS[r.status] || r.status}
            </span>
          </div>
          <p className="text-neutral-700">{r.reason}</p>
          {r.adminNotes && (
            <p className="text-[11px] text-neutral-500">Nota tienda: {r.adminNotes}</p>
          )}
        </div>
      ))}

      {open && (
        <form onSubmit={handleSubmit} className="space-y-2 pt-1">
          <div>
            <label htmlFor="rmaResolution" className="block text-xs font-semibold text-neutral-700 mb-1">
              ¿Qué necesitas?
            </label>
            <select
              id="rmaResolution"
              value={resolution}
              onChange={(e) => setResolution(e.target.value as ReturnResolution)}
              className="w-full min-h-[40px] rounded-lg border border-neutral-300 bg-white px-2.5 text-xs"
            >
              <option value="SIZE_EXCHANGE">Cambio de talla gratis en tienda</option>
              <option value="STORE_CREDIT">Crédito / vale en tienda</option>
              <option value="REFUND">Reembolso</option>
            </select>
          </div>

          <div>
            <label htmlFor="rmaReason" className="block text-xs font-semibold text-neutral-700 mb-1">
              Motivo (ej. necesito talla M en vez de S)
            </label>
            <textarea
              id="rmaReason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              minLength={5}
              maxLength={350}
              required
              rows={2}
              className="w-full rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-xs"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={busy}
              className="min-h-[40px] rounded-full bg-neutral-950 px-4 text-xs font-bold text-white hover:bg-neutral-800 disabled:bg-neutral-400"
            >
              {busy ? "Enviando..." : "Enviar solicitud"}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => setOpen(false)}
              className="min-h-[40px] rounded-full border border-neutral-300 bg-white px-4 text-xs font-semibold text-neutral-700"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
