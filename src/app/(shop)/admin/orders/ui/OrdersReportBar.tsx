"use client";

import { useMemo } from "react";
import {
  IoDownloadOutline,
  IoPrintOutline,
  IoServerOutline,
} from "react-icons/io5";

interface OrderSummaryRow {
  id: string;
  total: number;
  isPaid: boolean;
  status: string;
  paymentMethod: string;
  createdAt?: Date | string;
}

interface Props {
  orders: OrderSummaryRow[];
}

export const OrdersReportBar = ({ orders }: Props) => {
  const metrics = useMemo(() => {
    const totalOrders = orders.length;
    const paidCount = orders.filter(
      (o) => o.isPaid && o.status !== "CANCELLED"
    ).length;
    const pendingCount = orders.filter(
      (o) => !o.isPaid && o.status !== "CANCELLED"
    ).length;
    const cancelledCount = orders.filter((o) => o.status === "CANCELLED").length;
    const collectedRevenue = orders
      .filter((o) => o.isPaid && o.status !== "CANCELLED")
      .reduce((acc, o) => acc + o.total, 0);

    return {
      totalOrders,
      paidCount,
      pendingCount,
      cancelledCount,
      collectedRevenue,
    };
  }, [orders]);

  const formattedRevenue = new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
  }).format(metrics.collectedRevenue);

  const formattedDate = new Intl.DateTimeFormat("es-MX", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(new Date());

  return (
    <section aria-label="Resumen operativo y exportación de órdenes" className="mt-5 mb-5">
      <div className="hidden print:block mb-4 border-b border-gray-300 pb-3">
        <h2 className="text-lg font-bold text-gray-900">
          Delfi Store — Reporte Operativo de Órdenes
        </h2>
        <p className="text-xs text-gray-600">
          Tienda Ortiz · Tlapa de Comonfort, Guerrero · Generado el {formattedDate}
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
            Órdenes totales
          </p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {metrics.totalOrders}
          </p>
        </div>

        <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
            Pagadas / En curso
          </p>
          <p className="text-2xl font-bold text-emerald-700 mt-1">
            {metrics.paidCount}
          </p>
        </div>

        <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
            Pendientes / Canceladas
          </p>
          <p className="text-2xl font-bold text-amber-700 mt-1">
            {metrics.pendingCount}{" "}
            <span className="text-sm font-medium text-gray-500">
              / {metrics.cancelledCount} cancel.
            </span>
          </p>
        </div>

        <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
            Ingresos cobrados
          </p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {formattedRevenue}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 print:hidden">
        <a
          href="/api/admin/reports/orders-csv"
          download
          className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-lg bg-neutral-950 hover:bg-neutral-800 text-white text-sm font-semibold transition-colors"
        >
          <IoDownloadOutline size={18} />
          Exportar CSV
        </a>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-neutral-900 text-sm font-semibold border border-neutral-200 transition-colors"
        >
          <IoPrintOutline size={18} />
          Imprimir reporte
        </button>

        <a
          href="/api/admin/backup"
          download
          className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-lg bg-white hover:bg-gray-50 text-neutral-900 text-sm font-semibold border border-gray-300 transition-colors"
        >
          <IoServerOutline size={18} />
          Respaldo JSON
        </a>
      </div>
    </section>
  );
};
