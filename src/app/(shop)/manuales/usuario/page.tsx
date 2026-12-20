import type { Metadata } from "next";
import Link from "next/link";
import { IoArrowBackOutline } from "react-icons/io5";
import { PrintManualButton } from "@/components/manuals/PrintManualButton";

export const metadata: Metadata = {
  title: "Manual de Usuario | Delfi Store",
  description:
    "Guía paso a paso para clientes y administradores de Delfi Store en Tlapa de Comonfort.",
};

const USER_SECTIONS = [
  {
    num: "1",
    title: "Acceso, registro y edición de perfil",
    summary:
      "Cualquier visitante puede explorar el catálogo sin cuenta. Para confirmar pedidos, guardar direcciones o revisar el historial es necesario iniciar sesión.",
    steps: [
      "Abre el menú principal y pulsa Ingresar / Registrarse (/auth/login o /auth/new-account).",
      "Completa nombre, correo y contraseña (mínimo 6 caracteres). La contraseña se almacena cifrada con bcryptjs.",
      "Desde /profile puedes actualizar tu nombre, teléfono local y contraseña en cualquier momento.",
    ],
  },
  {
    num: "2",
    title: "Catálogo, búsqueda, filtros y favoritos",
    summary:
      "La tienda reúne 9 categorías de ropa, calzado y tenis, bolsas y mochilas, cinturones, gorras, accesorios y cosméticos.",
    steps: [
      "Usa los filtros deslizables en Inicio (/) o el buscador (/search) por nombre, descripción o etiqueta.",
      "Activa Solo disponibles para ocultar artículos agotados y ordena por nombre o precio.",
      "Toca el corazón en cualquier tarjeta para guardar artículos en Favoritos (/favorites).",
      "En el detalle de producto (/product/[slug]) elige tu talla o presentación y verifica las existencias disponibles antes de agregar a la bolsa.",
    ],
  },
  {
    num: "3",
    title: "Carrito y dirección local en Tlapa de Comonfort",
    summary:
      "El flujo de entrega está adaptado a colonias y localidades de Tlapa de Comonfort y alrededores.",
    steps: [
      "Revisa cantidades y subtotales en la Bolsa (/cart); puedes regresar al catálogo sin perder tu selección.",
      "En /checkout/address elige una de las 16 zonas de entrega o retiro en tienda.",
      "Si tu calle no tiene nombre oficial, marca «Mi calle no tiene nombre» y escribe referencias obligatorias (color de casa, negocio o punto cercano).",
      "El código postal es opcional y puedes fijar tu ubicación exacta en el mapa interactivo (Leaflet + OpenStreetMap) o con GPS.",
    ],
  },
  {
    num: "4",
    title: "Confirmación, cupones y 4 métodos de pago",
    summary:
      "Antes de confirmar se muestran subtotal, descuentos, IVA, costo de envío (gratis desde $899 MXN) y total calculado en el servidor.",
    steps: [
      "Puedes aplicar cupones de prueba vigentes: BIENVENIDO10, TLAPA50 o ENVIOGRATIS.",
      "Efectivo contraentrega: pagas al recibir tu pedido en Tlapa.",
      "Transferencia SPEI: consulta los datos de transferencia y folio para validar tu pago.",
      "Terminal al recibir: cobro presencial con tarjeta de débito o crédito en la entrega.",
      "Pago en línea (Modo Prueba / Sandbox): admite Stripe Checkout Test Mode y simulador realista con detección Luhn, rechazo de prueba (0002), verificación 3D Secure (OTP 123456) y transferencia SPEI simulada. Nunca ingreses tarjetas reales en este entorno académico.",
    ],
  },
  {
    num: "5",
    title: "Seguimiento en tiempo real, cancelación y comprobante",
    summary:
      "El detalle de la orden (/orders/[id]) consulta el estado del pedido automáticamente cada 2 segundos sin recargar la página.",
    steps: [
      "Consulta el avance del pedido: Pendiente de pago → En preparación → Enviado (con guía y PIN de entrega) → Entregado.",
      "Si la orden aún está pendiente, puedes cancelarla desde la misma pantalla y el inventario se repone automáticamente una sola vez.",
      "Al acreditarse el pago electrónico, visualiza e imprime tu comprobante con folio único y desglose completo.",
    ],
  },
  {
    num: "6",
    title: "Autofacturación CFDI 4.0 (sandbox) y devoluciones (RMA)",
    summary:
      "Los módulos fiscales y de posventa operan en modo académico de demostración.",
    steps: [
      "Abre Facturar compra (/facturar) desde el menú o pie de página, ingresa el folio de orden, RFC, razón social, régimen fiscal y uso de CFDI para generar y descargar el XML v4.0 de prueba.",
      "En pedidos entregados puedes registrar una solicitud de devolución o cambio (RMA), que el administrador aprueba y reingresa al Kardex.",
    ],
  },
  {
    num: "7",
    title: "Instalación en celular (iPhone, Android y App iOS 26)",
    summary:
      "Delfi Store funciona como aplicación web progresiva (PWA) y cuenta con proyectos móviles nativos.",
    steps: [
      "iPhone (Safari): abre https://delfi-store-nine.vercel.app → Compartir → Agregar a pantalla de inicio.",
      "Android (Chrome / APK): instala desde el banner de la web o con el paquete APK generado con Capacitor (TiendaRopa-android.apk).",
      "App nativa iOS 26 (Liquid Glass): proyecto SwiftUI en ios-swiftui/DelfiStoreiOS del repositorio público, compilable desde Xcode 26 conectado a la API REST móvil.",
    ],
  },
  {
    num: "8",
    title: "Operación diaria para el administrador (/admin)",
    summary:
      "Las cuentas con rol admin ven la sección Administración Tienda en el menú lateral.",
    steps: [
      "Panel Ejecutivo (/admin): KPIs de ventas, órdenes pendientes, stock bajo y devoluciones.",
      "Caja Mostrador POS (/admin/pos): ventas presenciales con ticket térmico de 80 mm y corte X.",
      "Inventario y Kardex (/admin/inventory): existencias por variante SKU e historial auditable de entradas, salidas y devoluciones.",
      "Productos, Categorías y Cupones: altas con soporte PNG, edición, archivado seguro y promociones.",
      "Todas las Órdenes (/admin/orders): cambio de estado en tiempo real, exportación CSV (UTF-8) y respaldo JSON sin contraseñas.",
    ],
  },
];

export default function ManualUsuarioPage() {
  return (
    <article className="w-full max-w-[920px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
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
            href="/manuales/tecnico"
            className="print:hidden inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-xl border border-neutral-200 bg-neutral-50 text-sm font-medium text-neutral-800 hover:bg-neutral-100"
          >
            Ver Manual Técnico
          </Link>
          <PrintManualButton />
        </div>
      </div>

      <header className="rounded-2xl border border-neutral-200 bg-neutral-950 text-white p-6 sm:p-8 mb-8">
        <p className="text-xs uppercase tracking-widest text-neutral-300">
          Delfi Store · Tienda Ortiz · ISC-1205
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mt-2">
          Manual de Usuario
        </h1>
        <p className="text-sm text-neutral-300 mt-2 max-w-2xl leading-relaxed">
          Guía operativa para clientes de Tlapa de Comonfort y administradores de tienda.
          Entorno académico con Stripe en modo prueba y facturación CFDI 4.0 en sandbox.
        </p>
      </header>

      <div className="space-y-5">
        {USER_SECTIONS.map((sec) => (
          <section
            key={sec.num}
            className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6 break-inside-avoid"
          >
            <h2 className="text-lg font-bold text-neutral-950">
              {sec.num}. {sec.title}
            </h2>
            <p className="text-sm text-neutral-600 mt-1.5 leading-relaxed">{sec.summary}</p>
            <ul className="mt-3 space-y-2">
              {sec.steps.map((st, idx) => (
                <li
                  key={idx}
                  className="text-sm text-neutral-800 flex items-start gap-2.5 leading-relaxed"
                >
                  <span className="mt-0.5 flex-shrink-0 w-5 h-5 rounded-full bg-neutral-100 text-neutral-900 text-xs font-bold flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <span>{st}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </article>
  );
}
