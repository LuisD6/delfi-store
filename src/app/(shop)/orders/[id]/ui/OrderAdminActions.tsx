'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateOrderStatus } from "@/actions";

interface Props {
  orderId: string;
  status: string;
  total: number;
  paymentMethod: string;
  isPaid: boolean;
}

export const OrderAdminActions = ({
  orderId,
  status,
  total,
  paymentMethod,
  isPaid,
}: Props) => {
  const router = useRouter();
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [showDispatchForm, setShowDispatchForm] = useState(false);
  const [carrierName, setCarrierName] = useState("Reparto Local Tlapa");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [showCancelForm, setShowCancelForm] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  if (status !== "PENDING_PAYMENT" && status !== "PREPARING" && status !== "SHIPPED") {
    return null;
  }

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(value);

  const handleTransition = async (
    nextStatus: "PREPARING" | "SHIPPED" | "DELIVERED" | "CANCELLED",
    reason?: string,
    markPaid = false
  ) => {
    setLoadingAction(markPaid ? "CONFIRM_TRANSFER" : nextStatus);
    setFeedback(null);

    const resp = await updateOrderStatus({
      orderId,
      nextStatus,
      cancellationReason: reason,
      markPaid,
      carrierName: nextStatus === "SHIPPED" ? carrierName : undefined,
      trackingNumber: nextStatus === "SHIPPED" ? trackingNumber : undefined,
    });

    setLoadingAction(null);
    setFeedback({ ok: resp.ok, text: resp.message });

    if (resp.ok) {
      setShowCancelForm(false);
      setShowDispatchForm(false);
      setCancelReason("");
      setTrackingNumber("");
      router.refresh();
    }
  };

  return (
    <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 print:hidden">
      <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wide text-slate-700 mb-3">
        Gestión operativa del pedido (Admin)
      </h3>

      {feedback && (
        <div
          className={`mb-3 rounded-lg p-2.5 text-xs font-semibold ${
            feedback.ok ? "bg-green-100 text-green-800" : "bg-red-100 text-red-700"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="flex flex-col sm:flex-row flex-wrap gap-2">
        {status === "PENDING_PAYMENT" && paymentMethod === "TRANSFER" && !isPaid && (
          <button
            type="button"
            disabled={loadingAction !== null}
            onClick={() => handleTransition("PREPARING", undefined, true)}
            className="rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-800 disabled:bg-gray-400 transition-colors"
          >
            {loadingAction === "CONFIRM_TRANSFER"
              ? "Confirmando..."
              : "Confirmar transferencia SPEI y preparar"}
          </button>
        )}

        {status === "PENDING_PAYMENT" && (
          <button
            type="button"
            disabled={loadingAction !== null}
            onClick={() => handleTransition("PREPARING")}
            className="rounded-lg bg-amber-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-amber-700 disabled:bg-gray-400 transition-colors"
          >
            {loadingAction === "PREPARING" ? "Actualizando..." : "Iniciar preparación"}
          </button>
        )}

        {(status === "PENDING_PAYMENT" || status === "PREPARING") && !showDispatchForm && (
          <button
            type="button"
            disabled={loadingAction !== null}
            onClick={() => setShowDispatchForm(true)}
            className="rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
          >
            Despachar / En camino
          </button>
        )}

        <button
          type="button"
          disabled={loadingAction !== null}
          onClick={() => handleTransition("DELIVERED")}
          className="rounded-lg bg-green-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-green-800 disabled:bg-gray-400 transition-colors"
        >
          {loadingAction === "DELIVERED"
            ? "Registrando..."
            : isPaid
            ? "Confirmar entrega"
            : `Entregar y cobrar (${formatCurrency(total)})`}
        </button>

        {!showCancelForm && (
          <button
            type="button"
            disabled={loadingAction !== null}
            onClick={() => setShowCancelForm(true)}
            className="rounded-lg border border-red-300 bg-white px-3.5 py-2 text-xs font-bold text-red-700 hover:bg-red-50 disabled:opacity-50 transition-colors"
          >
            Cancelar y reponer stock
          </button>
        )}
      </div>

      {showDispatchForm && (
        <div className="mt-3 rounded-lg border border-blue-200 bg-white p-3 space-y-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label htmlFor="carrierName" className="block text-xs font-semibold text-gray-700 mb-1">
                Paquetería / Reparto
              </label>
              <select
                id="carrierName"
                value={carrierName}
                onChange={(e) => setCarrierName(e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-xs bg-white"
              >
                <option value="Reparto Local Tlapa">Reparto Local Tlapa</option>
                <option value="Estafeta">Estafeta</option>
                <option value="DHL">DHL</option>
                <option value="FedEx">FedEx</option>
              </select>
            </div>
            <div>
              <label htmlFor="trackingNumber" className="block text-xs font-semibold text-gray-700 mb-1">
                Número de guía (opcional)
              </label>
              <input
                id="trackingNumber"
                type="text"
                maxLength={80}
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
                placeholder="Automático si se deja vacío"
                className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-xs"
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={loadingAction !== null}
              onClick={() => handleTransition("SHIPPED")}
              className="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700 disabled:bg-gray-400"
            >
              {loadingAction === "SHIPPED" ? "Despachando..." : "Confirmar envío y guía"}
            </button>
            <button
              type="button"
              disabled={loadingAction !== null}
              onClick={() => setShowDispatchForm(false)}
              className="rounded-md border border-gray-300 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
            >
              Volver
            </button>
          </div>
        </div>
      )}

      {showCancelForm && (
        <div className="mt-3 rounded-lg border border-red-200 bg-white p-3">
          <label
            htmlFor="cancelReason"
            className="block text-xs font-semibold text-gray-700 mb-1"
          >
            Motivo de cancelación (opcional)
          </label>
          <input
            id="cancelReason"
            type="text"
            maxLength={300}
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            placeholder="Ej: Cliente canceló antes del envío"
            className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-red-400 mb-2"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={loadingAction !== null}
              onClick={() => handleTransition("CANCELLED", cancelReason)}
              className="rounded-md bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-700 disabled:bg-gray-400"
            >
              {loadingAction === "CANCELLED" ? "Cancelando..." : "Confirmar cancelación"}
            </button>
            <button
              type="button"
              disabled={loadingAction !== null}
              onClick={() => {
                setShowCancelForm(false);
                setCancelReason("");
              }}
              className="rounded-md border border-gray-300 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
            >
              Volver
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
