'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";
import { cancelOwnOrder, confirmSandboxPayment } from "@/actions";

interface Props {
  orderId: string;
  paymentMethod: string;
  status: string;
  isPaid: boolean;
}

export const OrderClientActions = ({
  orderId,
  paymentMethod,
  status,
  isPaid,
}: Props) => {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [reason, setReason] = useState("");
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const canPaySandbox = paymentMethod === "ONLINE" && status === "PENDING_PAYMENT" && !isPaid;
  const canSelfCancel = status === "PENDING_PAYMENT" && !isPaid;

  if (!canPaySandbox && !canSelfCancel) {
    return null;
  }

  const handleSandboxPay = async () => {
    setBusy(true);
    setFeedback(null);
    const resp = await confirmSandboxPayment(orderId);
    setBusy(false);
    setFeedback({ ok: resp.ok, text: resp.message });
    if (resp.ok) {
      router.refresh();
    }
  };

  const handleCancelOrder = async () => {
    setBusy(true);
    setFeedback(null);
    const resp = await cancelOwnOrder({ orderId, reason });
    setBusy(false);
    setFeedback({ ok: resp.ok, text: resp.message });
    if (resp.ok) {
      setConfirmCancel(false);
      router.refresh();
    }
  };

  return (
    <div className="mt-4 space-y-3">
      {feedback && (
        <div
          className={`rounded-lg p-3 text-xs font-semibold ${
            feedback.ok ? "bg-green-50 text-green-800 border border-green-200" : "bg-red-50 text-red-700 border border-red-200"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {canPaySandbox && (
        <button
          type="button"
          disabled={busy}
          onClick={handleSandboxPay}
          className="btn-primary w-full py-2.5 px-4 rounded-full text-xs sm:text-sm font-bold disabled:bg-neutral-400"
        >
          {busy ? "Procesando pago Sandbox..." : "Simular pago con tarjeta de débito (Sandbox)"}
        </button>
      )}

      {canSelfCancel && !confirmCancel && (
        <button
          type="button"
          disabled={busy}
          onClick={() => setConfirmCancel(true)}
          className="w-full py-2.5 px-4 rounded-full border border-red-300 text-xs font-semibold text-red-700 hover:bg-red-50 transition-colors"
        >
          Cancelar pedido (ya no deseo continuar)
        </button>
      )}

      {canSelfCancel && confirmCancel && (
        <div className="rounded-xl border border-red-200 bg-red-50/50 p-3 space-y-2">
          <p className="text-xs font-bold text-red-900">
            ¿Confirmas cancelar tu pedido antes de que entre a preparación?
          </p>
          <input
            type="text"
            value={reason}
            maxLength={250}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Motivo opcional (ej. elegí otra talla)"
            className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs focus:outline-none"
          />
          <div className="flex gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={handleCancelOrder}
              className="rounded-full bg-red-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-red-700 disabled:bg-gray-400"
            >
              {busy ? "Cancelando..." : "Sí, cancelar pedido"}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => setConfirmCancel(false)}
              className="rounded-full border border-neutral-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
            >
              Seguir esperando
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
