import type { Metadata } from "next";
import Link from "next/link";
import { IoArrowBackOutline } from "react-icons/io5";
import { PrintManualButton } from "@/components/manuals/PrintManualButton";

export const metadata: Metadata = {
  title: "Manual Técnico | Delfi Store",
  description:
    "Arquitectura, base de datos, endpoints API, seguridad e instalación local de Delfi Store.",
};

const STACK_ROWS = [
  ["Frontend / SSR", "Next.js 14.2.24 (App Router), React 18, TypeScript, Tailwind CSS"],
  ["Estado cliente", "Zustand (carrito, favoritos y UI), Server Actions con validación en servidor"],
  ["Autenticación", "NextAuth (JWT HttpOnly) para web + Bearer JWT HS256 para API móvil + bcryptjs"],
  ["ORM y Base de Datos", "Prisma 6.5 sobre PostgreSQL 17 (Supabase Cloud en producción y Docker en local)"],
  ["Almacenamiento y Mapas", "Vercel Blob / Cloudinary opcional para imágenes; Leaflet + OpenStreetMap"],
  ["Pagos y Facturación", "Stripe SDK v23 (Test Mode + webhook HMAC), Simulador 3DS/SPEI y XML CFDI 4.0 sandbox"],
  ["Clientes Móviles", "PWA (Service Worker seguro), APK Android (Capacitor 6) y App nativa iOS 26 (SwiftUI)"],
];

const MODEL_GROUPS = [
  ["Catálogo e inventario", "Category, Product, ProductImage, ProductVariant (SKU/barras), StockMovement (Kardex)"],
  ["Usuarios y logística", "User (user / admin), DeliveryZone (16 zonas de Tlapa), UserAddress, OrderAddress"],
  ["Comercio y posventa", "Order (idempotencyKey, stockRestored, deliveryPin), OrderItem, Coupon, ReturnRequest, InvoiceRequest"],
];

const API_ROWS = [
  ["GET /api/health", "Verifica conectividad real contra PostgreSQL (SELECT 1)."],
  ["GET /api/orders/[id]/status", "Polling en vivo (401/403/200, Cache-Control: no-store) para cliente y admin."],
  ["POST /api/payments/stripe/create-session", "Crea sesión Stripe Checkout en MXN recalculando montos y cupón en servidor."],
  ["POST /api/payments/stripe/webhook", "Procesa eventos Stripe validando firma HMAC (stripe-signature) con idempotencia."],
  ["POST /api/invoices/emit · GET /[folio]/xml", "Genera y descarga comprobante XML CFDI 4.0 UTF-8 en modo sandbox."],
  ["GET /api/admin/reports/orders-csv", "Exportación CSV con BOM UTF-8 protegida por rol admin."],
  ["GET /api/admin/backup", "Respaldo JSON lógico de tablas sin exponer hashes de contraseña."],
  ["/api/mobile/* (12 handlers)", "API REST JSON para app nativa iOS 26 (catálogo, auth JWT, cupones, órdenes, Stripe)."],
];

export default function ManualTecnicoPage() {
  return (
    <article className="w-full max-w-[960px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 print:mb-4">
        <Link
          href="/manuales"
          className="print:hidden inline-flex items-center gap-2 text-sm font-medium text-neutral-700 hover:text-neutral-950"
        >
          <IoArrowBackOutline size={16} />
          Volver a Manuales
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href="/manuales/usuario"
            className="print:hidden inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-xl border border-neutral-200 bg-neutral-50 text-sm font-medium text-neutral-800 hover:bg-neutral-100"
          >
            Ver Manual de Usuario
          </Link>
          <PrintManualButton />
        </div>
      </div>

      <header className="rounded-2xl border border-neutral-200 bg-neutral-950 text-white p-6 sm:p-8 mb-8">
        <p className="text-xs uppercase tracking-widest text-neutral-300">
          Delfi Store (04-tienda-ropa) · Arquitectura y Mantenimiento
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mt-2">
          Manual Técnico
        </h1>
        <p className="text-sm text-neutral-300 mt-2 max-w-2xl leading-relaxed">
          Especificación de arquitectura, modelo relacional (14 tablas), endpoints API,
          controles de seguridad, instalación local con datos ficticios y respaldos.
        </p>
      </header>

      <div className="space-y-6">
        <section className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6 break-inside-avoid">
          <h2 className="text-lg font-bold text-neutral-950 mb-3">1. Arquitectura y stack tecnológico</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-neutral-100 text-left text-neutral-900">
                  <th className="p-2.5 border border-neutral-200 font-semibold">Capa</th>
                  <th className="p-2.5 border border-neutral-200 font-semibold">Tecnologías</th>
                </tr>
              </thead>
              <tbody>
                {STACK_ROWS.map(([k, v]) => (
                  <tr key={k}>
                    <td className="p-2.5 border border-neutral-200 font-medium text-neutral-900 whitespace-nowrap">
                      {k}
                    </td>
                    <td className="p-2.5 border border-neutral-200 text-neutral-700">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6 break-inside-avoid">
          <h2 className="text-lg font-bold text-neutral-950 mb-2">
            2. Base de datos relacional (14 tablas · RLS activo)
          </h2>
          <p className="text-sm text-neutral-600 mb-3 leading-relaxed">
            Definida en <code>prisma/schema.prisma</code> con 5 migraciones incrementales,
            claves primarias UUID, restricciones de unicidad (<code>slug</code>, <code>sku</code>,{" "}
            <code>idempotencyKey</code>) y transacciones ACID para impedir sobreventa o doble
            reposición de stock (<code>stockRestored</code>).
          </p>
          <div className="grid grid-cols-1 gap-3">
            {MODEL_GROUPS.map(([group, tables]) => (
              <div key={group} className="rounded-xl border border-neutral-200 bg-neutral-50 p-3.5">
                <p className="text-xs font-bold uppercase tracking-wider text-neutral-500">{group}</p>
                <p className="text-sm text-neutral-900 mt-1 font-mono">{tables}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6 break-inside-avoid">
          <h2 className="text-lg font-bold text-neutral-950 mb-3">3. Mapa de endpoints API</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-neutral-100 text-left text-neutral-900">
                  <th className="p-2.5 border border-neutral-200 font-semibold">Ruta</th>
                  <th className="p-2.5 border border-neutral-200 font-semibold">Responsabilidad</th>
                </tr>
              </thead>
              <tbody>
                {API_ROWS.map(([route, desc]) => (
                  <tr key={route}>
                    <td className="p-2.5 border border-neutral-200 font-mono text-xs text-neutral-900">
                      {route}
                    </td>
                    <td className="p-2.5 border border-neutral-200 text-neutral-700">{desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6 break-inside-avoid">
          <h2 className="text-lg font-bold text-neutral-950 mb-2">4. Controles de seguridad</h2>
          <ul className="space-y-2 text-sm text-neutral-800 list-disc pl-5 leading-relaxed">
            <li>RBAC estricto en middleware, layouts de servidor, Server Actions y API routes.</li>
            <li>Recálculo obligatorio de precios, impuestos, descuentos y envíos desde PostgreSQL.</li>
            <li>Cabeceras HTTP: CSP restrictiva, HSTS, X-Frame-Options: DENY, nosniff y Permissions-Policy.</li>
            <li>Límite de peticiones (HTTP 429 con Retry-After) en endpoints sensibles y pagos.</li>
            <li>Verificación HMAC de webhooks de Stripe; nunca se almacenan números PAN ni CVV.</li>
            <li>Exportación CSV protegida contra inyección de fórmulas y respaldos sin contraseñas.</li>
          </ul>
        </section>

        <section className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6 break-inside-avoid">
          <h2 className="text-lg font-bold text-neutral-950 mb-2">
            5. Instalación local, respaldos y código fuente
          </h2>
          <pre className="rounded-xl bg-neutral-950 text-neutral-100 p-4 text-xs overflow-x-auto leading-relaxed">
{`git clone https://github.com/LuisD6/delfi-store.git
cd delfi-store
npm install
# Copiar .env.template a .env usando una BD de pruebas aislada
docker compose up -d
npx prisma migrate dev
# Precaución: npm run seed elimina registros previos antes de sembrar
npm run seed
npm run dev`}
          </pre>
          <p className="text-sm text-neutral-600 mt-3 leading-relaxed">
            Respaldos lógicos en local mediante <code>scripts/db-backup.ps1</code> y restauración
            controlada con <code>scripts/db-restore.ps1</code>. Código público auditable en{" "}
            <a
              href="https://github.com/LuisD6/delfi-store"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-blue-700 underline"
            >
              https://github.com/LuisD6/delfi-store
            </a>
            .
          </p>
        </section>
      </div>
    </article>
  );
}
