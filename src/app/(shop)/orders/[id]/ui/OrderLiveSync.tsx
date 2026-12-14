'use client';

import clsx from "clsx";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { IoCardOutline } from "react-icons/io5";

interface Props {
  orderId: string;
  initialStatus: string;
  initialIsPaid: boolean;
  initialUpdatedAt: string;
  initialPaidAt?: string | null;
  initialShippedAt?: string | null;
  initialCarrierName?: string | null;
  initialTrackingNumber?: string | null;
  initialDeliveryPin?: string | null;
  initialChannel?: string;
  initialDeliveredAt?: string | null;
  initialCancelledAt?: string | null;
  initialCancellationReason?: string | null;
}

const STEPS = [
  { key: "PENDING_PAYMENT", label: "Recibido" },
  { key: "PREPARING", label: "Preparación" },
  { key: "SHIPPED", label: "En camino" },
  { key: "DELIVERED", label: "Entregado" },
];

const getOrderStatusBadge = (status: string, isPaid: boolean) => {
  switch (status) {
    case "PREPARING":
      return isPaid
        ? { label: "Pagado · En preparación", tone: "bg-amber-600" }
        : { label: "En preparación (Pendiente de cobro)", tone: "bg-amber-600" };
    case "SHIPPED":
      return isPaid
        ? { label: "Pagado · En camino / Despachado", tone: "bg-blue-700" }
        : { label: "En camino (Cobro al entregar)", tone: "bg-blue-700" };
    case "DELIVERED":
      return { label: "Entregado y cobrado", tone: "bg-green-700" };
    case "PAID":
      return { label: "Pagada", tone: "bg-green-700" };
    case "CANCELLED":
      return { label: "Cancelada (Stock repuesto)", tone: "bg-gray-600" };
    default:
      return isPaid
        ? { label: "Pagada", tone: "bg-green-700" }
        : { label: "Recibido / Pendiente de cobro", tone: "bg-red-500" };
  }
};

const formatDate = (value?: string | null) => {
  if (!value) return null;
  return new Intl.DateTimeFormat("es-MX", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
};

export const OrderLiveSync = ({
  orderId,
  initialStatus,
  initialIsPaid,
  initialUpdatedAt,
  initialPaidAt = null,
  initialShippedAt = null,
  initialCarrierName = null,
  initialTrackingNumber = null,
  initialDeliveryPin = null,
  initialChannel = "WEB",
  initialDeliveredAt = null,
  initialCancelledAt = null,
  initialCancellationReason = null,
}: Props) => {
  const router = useRouter();
  const [liveStatus, setLiveStatus] = useState(initialStatus);
  const [liveIsPaid, setLiveIsPaid] = useState(initialIsPaid);
  const [livePaidAt, setLivePaidAt] = useState<string | null>(initialPaidAt);
  const [liveShippedAt, setLiveShippedAt] = useState<string | null>(initialShippedAt);
  const [liveCarrierName, setLiveCarrierName] = useState<string | null>(initialCarrierName);
  const [liveTrackingNumber, setLiveTrackingNumber] = useState<string | null>(initialTrackingNumber);
  const [liveDeliveryPin, setLiveDeliveryPin] = useState<string | null>(initialDeliveryPin);
  const [liveChannel, setLiveChannel] = useState<string>(initialChannel);
  const [liveDeliveredAt, setLiveDeliveredAt] = useState<string | null>(initialDeliveredAt);
  const [liveCancelledAt, setLiveCancelledAt] = useState<string | null>(initialCancelledAt);
  const [liveReason, setLiveReason] = useState<string | null>(initialCancellationReason);
  const [justUpdated, setJustUpdated] = useState(false);

  const snapshotRef = useRef({
    status: initialStatus,
    isPaid: initialIsPaid,
    updatedAt: initialUpdatedAt,
  });

  useEffect(() => {
    snapshotRef.current = {
      status: initialStatus,
      isPaid: initialIsPaid,
      updatedAt: initialUpdatedAt,
    };
    setLiveStatus(initialStatus);
    setLiveIsPaid(initialIsPaid);
    setLivePaidAt(initialPaidAt);
    setLiveShippedAt(initialShippedAt);
    setLiveCarrierName(initialCarrierName);
    setLiveTrackingNumber(initialTrackingNumber);
    setLiveDeliveryPin(initialDeliveryPin);
    setLiveChannel(initialChannel);
    setLiveDeliveredAt(initialDeliveredAt);
    setLiveCancelledAt(initialCancelledAt);
    setLiveReason(initialCancellationReason);
  }, [
    initialStatus,
    initialIsPaid,
    initialUpdatedAt,
    initialPaidAt,
    initialShippedAt,
    initialCarrierName,
    initialTrackingNumber,
    initialDeliveryPin,
    initialChannel,
    initialDeliveredAt,
    initialCancelledAt,
    initialCancellationReason,
  ]);

  useEffect(() => {
    const isTerminal = liveStatus === "DELIVERED" || liveStatus === "CANCELLED";
    if (isTerminal) return;

    let cancelled = false;

    const checkStatus = async () => {
      try {
        const resp = await fetch(`/api/orders/${encodeURIComponent(orderId)}/status?t=${Date.now()}`, {
          cache: "no-store",
        });
        if (!resp.ok || cancelled) return;
        const data = (await resp.json()) as {
          status?: string;
          isPaid?: boolean;
          paidAt?: string | null;
          shippedAt?: string | null;
          carrierName?: string | null;
          trackingNumber?: string | null;
          deliveryPin?: string | null;
          channel?: string;
          deliveredAt?: string | null;
          cancelledAt?: string | null;
          cancellationReason?: string | null;
          updatedAt?: string;
        };
        if (
          data.status &&
          (data.status !== snapshotRef.current.status ||
            Boolean(data.isPaid) !== snapshotRef.current.isPaid ||
            data.updatedAt !== snapshotRef.current.updatedAt)
        ) {
          snapshotRef.current = {
            status: data.status,
            isPaid: Boolean(data.isPaid),
            updatedAt: data.updatedAt || "",
          };
          setLiveStatus(data.status);
          setLiveIsPaid(Boolean(data.isPaid));
          setLivePaidAt(data.paidAt ?? null);
          setLiveShippedAt(data.shippedAt ?? null);
          setLiveCarrierName(data.carrierName ?? null);
          setLiveTrackingNumber(data.trackingNumber ?? null);
          if (data.deliveryPin) setLiveDeliveryPin(data.deliveryPin);
          if (data.channel) setLiveChannel(data.channel);
          setLiveDeliveredAt(data.deliveredAt ?? null);
          setLiveCancelledAt(data.cancelledAt ?? null);
          setLiveReason(data.cancellationReason ?? null);
          setJustUpdated(true);
          router.refresh();
        }
      } catch {
        // Silencioso para tolerar cortes momentáneos de red móvil
      }
    };

    const interval = setInterval(() => {
      void checkStatus();
    }, 2000);

    const onFocusOrVisible = () => {
      void checkStatus();
    };

    window.addEventListener("focus", onFocusOrVisible);
    document.addEventListener("visibilitychange", onFocusOrVisible);

    return () => {
      cancelled = true;
      clearInterval(interval);
      window.removeEventListener("focus", onFocusOrVisible);
      document.removeEventListener("visibilitychange", onFocusOrVisible);
    };
  }, [orderId, liveStatus, router]);

  const currentIndex =
    liveStatus === "DELIVERED" || liveStatus === "PAID"
      ? 3
      : liveStatus === "SHIPPED"
      ? 2
      : liveStatus === "PREPARING"
      ? 1
      : 0;

  const statusBadge = getOrderStatusBadge(liveStatus, liveIsPaid);

  return (
    <div className="space-y-4 mb-5">
      <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wide text-neutral-700">
              Seguimiento en tiempo real
            </span>
            <span className="rounded-full bg-neutral-900 px-2 py-0.5 text-[10px] font-bold text-white">
              {liveChannel === "POS" ? "Mostrador POS" : "Tienda Web"}
            </span>
          </div>
          <span className="text-[11px] font-medium text-neutral-500">
            {liveStatus === "DELIVERED" || liveStatus === "CANCELLED"
              ? liveIsPaid
                ? "Pedido finalizado y pagado"
                : "Pedido finalizado"
              : justUpdated
              ? "Estado actualizado al instante"
              : "Sincronización automática activa"}
          </span>
        </div>

        {liveStatus === "CANCELLED" ? (
          <div className="rounded-lg bg-neutral-200 px-3 py-2 text-xs font-bold text-neutral-800">
            Pedido cancelado — existencias devueltas al catálogo
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-2">
            {STEPS.map((step, idx) => {
              const active = idx <= currentIndex;
              return (
                <div key={step.key} className="flex flex-col gap-1">
                  <div
                    className={`h-1.5 rounded-full transition-colors ${
                      active ? "bg-neutral-950" : "bg-neutral-200"
                    }`}
                  />
                  <span
                    className={`text-[11px] font-semibold ${
                      active ? "text-neutral-950" : "text-neutral-400"
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div
        className={clsx(
          "flex items-center rounded-xl py-2.5 px-3.5 text-xs font-bold text-white",
          statusBadge.tone
        )}
      >
        <IoCardOutline size={24} />
        <span className="mx-2">{statusBadge.label}</span>
      </div>

      {(liveTrackingNumber || liveDeliveryPin) && liveStatus !== "CANCELLED" && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-xs text-blue-950 flex flex-wrap items-center justify-between gap-2">
          <div>
            {liveTrackingNumber ? (
              <p>
                <strong>Guía ({liveCarrierName || "Reparto"}):</strong>{" "}
                <span className="font-mono font-bold">{liveTrackingNumber}</span>
                {liveShippedAt ? ` · Despachado ${formatDate(liveShippedAt)}` : ""}
              </p>
            ) : (
              <p>Entrega protegida con PIN personal</p>
            )}
          </div>
          {liveDeliveryPin && (
            <span className="rounded-lg bg-white border border-blue-300 px-2.5 py-1 font-mono font-bold text-blue-900">
              PIN entrega: {liveDeliveryPin}
            </span>
          )}
        </div>
      )}

      {livePaidAt && (
        <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
          <strong>Pago confirmado:</strong> {formatDate(livePaidAt)}
        </p>
      )}

      {liveDeliveredAt && (
        <p className="text-xs text-green-800 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
          <strong>Entrega registrada:</strong> {formatDate(liveDeliveredAt)}
        </p>
      )}

      {liveStatus === "CANCELLED" && (
        <p className="text-xs text-gray-700 bg-gray-100 border border-gray-300 rounded-lg px-3 py-2">
          <strong>Orden cancelada</strong>
          {liveCancelledAt ? ` (${formatDate(liveCancelledAt)})` : ""}
          {liveReason ? `: ${liveReason}` : ""}
        </p>
      )}
    </div>
  );
};
