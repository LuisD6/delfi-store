import Link from "next/link";
import { redirect } from "next/navigation";
import {
  IoBarcodeOutline,
  IoDocumentTextOutline,
  IoLayersOutline,
  IoPeopleOutline,
  IoPricetagOutline,
  IoPricetagsOutline,
  IoReturnDownBackOutline,
  IoShirtOutline,
  IoTicketOutline,
} from "react-icons/io5";
import { getExecutiveDashboard } from "@/actions/admin/dashboard-actions";
import { Title } from "@/components";

export const dynamic = "force-dynamic";

const fmtMxn = (v: number) =>
  new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(v);

const MODULES = [
  { href: "/admin/pos", title: "Caja Mostrador (POS)", desc: "Cobro en tienda física + ticket 80mm", Icon: IoBarcodeOutline },
  { href: "/admin/orders", title: "Órdenes y Envíos", desc: "Preparar, despachar guía, CSV y JSON", Icon: IoTicketOutline },
  { href: "/admin/inventory", title: "Inventario y Kardex", desc: "SKUs por talla, stock bajo y bitácora", Icon: IoLayersOutline },
  { href: "/admin/products", title: "Catálogo de Productos", desc: "Alta, edición y tallas disponibles", Icon: IoShirtOutline },
  { href: "/admin/categories", title: "Categorías", desc: "Ropa, calzado, bolsas y accesorios", Icon: IoPricetagsOutline },
  { href: "/admin/coupons", title: "Cupones", desc: "Códigos promocionales y mínimos", Icon: IoPricetagOutline },
  { href: "/admin/returns", title: "Devoluciones (RMA)", desc: "Cambios de talla y reingreso Kardex", Icon: IoReturnDownBackOutline },
  { href: "/admin/invoices", title: "Facturación CFDI 4.0", desc: "XML sandbox y Factura Global", Icon: IoDocumentTextOutline },
  { href: "/admin/users", title: "Usuarios y Roles", desc: "Control de acceso RBAC", Icon: IoPeopleOutline },
];

export default async function AdminPage() {
  const res = await getExecutiveDashboard();

  if (!res.ok) {
    redirect("/");
  }

  const m = res.metrics;

  return (
    <div className="mb-14 px-4 sm:px-0 space-y-6">
      <Title
        title="Panel Ejecutivo Omnicanal"
        subtitle="Resumen financiero, canales Web vs Mostrador (POS) y alertas operativas de Delfi Store"
      />

      {/* KPIs Financieros */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-bold uppercase text-neutral-500">Ingresos cobrados</p>
          <p className="text-2xl font-extrabold text-neutral-950 mt-1">
            {fmtMxn(m.collectedRevenue)}
          </p>
          <p className="text-xs text-neutral-500 mt-1">
            {m.paidOrdersCount} órdenes cobradas de {m.totalOrders} totales
          </p>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-bold uppercase text-neutral-500">Ticket promedio (AOV)</p>
          <p className="text-2xl font-extrabold text-neutral-950 mt-1">{fmtMxn(m.aov)}</p>
          <p className="text-xs text-neutral-500 mt-1">
            IVA trasladado (16%): {fmtMxn(m.collectedVat)}
          </p>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-bold uppercase text-neutral-500">Canales Web vs POS</p>
          <p className="text-sm font-bold text-neutral-900 mt-1">
            Web: {fmtMxn(m.webRevenue)} ({m.webOrdersCount})
          </p>
          <p className="text-sm font-bold text-indigo-700 mt-0.5">
            POS: {fmtMxn(m.posRevenue)} ({m.posOrdersCount})
          </p>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-bold uppercase text-neutral-500">Neto est. tras Stripe</p>
          <p className="text-2xl font-extrabold text-emerald-700 mt-1">
            {fmtMxn(m.netAfterEstimatedFees)}
          </p>
          <p className="text-xs text-neutral-500 mt-1">
            Comisión est. pasarela: -{fmtMxn(m.stripeFeesEstimated)}
          </p>
        </div>
      </section>

      {/* Alertas Operativas */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Link
          href="/admin/orders"
          className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 hover:bg-amber-100/70 transition-colors"
        >
          <p className="text-[11px] font-bold uppercase text-amber-800">Por cobrar / atender</p>
          <p className="text-xl font-bold text-amber-950 mt-1">
            {m.pendingOrdersCount}{" "}
            <span className="text-xs font-semibold">· {m.shippedOrdersCount} en camino</span>
          </p>
        </Link>

        <Link
          href="/admin/inventory"
          className="rounded-xl border border-red-200 bg-red-50 p-3.5 hover:bg-red-100/70 transition-colors"
        >
          <p className="text-[11px] font-bold uppercase text-red-800">SKUs stock bajo (&le; 3)</p>
          <p className="text-xl font-bold text-red-950 mt-1">{m.lowStockSkus}</p>
        </Link>

        <Link
          href="/admin/returns"
          className="rounded-xl border border-blue-200 bg-blue-50 p-3.5 hover:bg-blue-100/70 transition-colors"
        >
          <p className="text-[11px] font-bold uppercase text-blue-800">Devoluciones RMA abiertas</p>
          <p className="text-xl font-bold text-blue-950 mt-1">{m.pendingReturnsCount}</p>
        </Link>

        <Link
          href="/admin/invoices"
          className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 hover:bg-emerald-100/70 transition-colors"
        >
          <p className="text-[11px] font-bold uppercase text-emerald-800">CFDIs emitidos</p>
          <p className="text-xl font-bold text-emerald-950 mt-1">{m.invoiceCount}</p>
        </Link>
      </section>

      {/* Desglose Métodos + Top 5 Productos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wide text-neutral-700">
            Ingresos cobrados por método de pago
          </h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between py-1 border-b border-neutral-100">
              <span>Efectivo (Contraentrega / POS)</span>
              <strong>{fmtMxn(m.byPaymentMethod.CASH_ON_DELIVERY)}</strong>
            </div>
            <div className="flex justify-between py-1 border-b border-neutral-100">
              <span>Tarjeta en Terminal</span>
              <strong>{fmtMxn(m.byPaymentMethod.CARD_ON_DELIVERY)}</strong>
            </div>
            <div className="flex justify-between py-1 border-b border-neutral-100">
              <span>Transferencia SPEI</span>
              <strong>{fmtMxn(m.byPaymentMethod.TRANSFER)}</strong>
            </div>
            <div className="flex justify-between py-1">
              <span>Pago en línea (Stripe / Sandbox)</span>
              <strong>{fmtMxn(m.byPaymentMethod.ONLINE)}</strong>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wide text-neutral-700">
            Top 5 artículos más vendidos
          </h2>
          {m.topProducts.length === 0 ? (
            <p className="text-xs text-neutral-500">Sin ventas activas registradas todavía.</p>
          ) : (
            <div className="space-y-2 text-sm">
              {m.topProducts.map((p, idx) => (
                <div
                  key={p.productId}
                  className="flex items-center justify-between gap-2 py-1 border-b border-neutral-100 last:border-b-0"
                >
                  <span className="truncate">
                    <strong>#{idx + 1}</strong> {p.title}
                  </span>
                  <span className="text-xs font-bold whitespace-nowrap rounded-full bg-neutral-100 px-2.5 py-0.5">
                    {p.unitsSold} pzas · {fmtMxn(p.price)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Accesos rápidos a los 9 módulos */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-neutral-950">Módulos operativos de la tienda</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {MODULES.map(({ href, title, desc, Icon }) => (
            <Link
              key={href}
              href={href}
              className="rounded-2xl border border-neutral-200 bg-white p-4 hover:border-neutral-950 hover:shadow-sm transition-all flex items-start gap-3"
            >
              <div className="rounded-xl bg-neutral-100 p-2.5 text-neutral-900">
                <Icon size={22} />
              </div>
              <div>
                <p className="text-sm font-bold text-neutral-950">{title}</p>
                <p className="text-xs text-neutral-500 mt-0.5">{desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
