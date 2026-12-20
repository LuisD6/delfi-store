import type { Metadata } from "next";
import Link from "next/link";
import {
  IoArrowForwardOutline,
  IoBookOutline,
  IoCodeSlashOutline,
  IoLogoGithub,
  IoPulseOutline,
} from "react-icons/io5";

export const metadata: Metadata = {
  title: "Manuales del Sistema | Delfi Store",
  description:
    "Centro de documentación integrado en Delfi Store: Manual de Usuario y Manual Técnico.",
};

export default function ManualesPage() {
  return (
    <section className="w-full max-w-[1000px] mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-neutral-500">
          Documentación integrada · ISC-1205
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-950 mt-2">
          Manuales del Sistema · Delfi Store
        </h1>
        <p className="text-sm sm:text-base text-neutral-600 mt-2 max-w-2xl leading-relaxed">
          Consulta directamente dentro de la tienda la guía operativa para clientes y
          administradores, así como la documentación técnica de arquitectura, base de datos,
          seguridad e instalación.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Link
          href="/manuales/usuario"
          className="group rounded-2xl border border-neutral-200 bg-white p-6 hover:border-neutral-900 transition-colors flex flex-col justify-between"
        >
          <div>
            <div className="w-11 h-11 rounded-xl bg-neutral-950 text-white flex items-center justify-center mb-4">
              <IoBookOutline size={22} />
            </div>
            <h2 className="text-xl font-bold text-neutral-950">Manual de Usuario</h2>
            <p className="text-sm text-neutral-600 mt-2 leading-relaxed">
              Guía paso a paso para registro, catálogo, carrito, dirección en Tlapa con mapa,
              cuatro métodos de pago, seguimiento en vivo, autofacturación CFDI 4.0, instalación
              móvil y operación diaria del panel administrativo.
            </p>
          </div>
          <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-neutral-950 group-hover:translate-x-0.5 transition-transform">
            Abrir Manual de Usuario
            <IoArrowForwardOutline size={16} />
          </span>
        </Link>

        <Link
          href="/manuales/tecnico"
          className="group rounded-2xl border border-neutral-200 bg-white p-6 hover:border-neutral-900 transition-colors flex flex-col justify-between"
        >
          <div>
            <div className="w-11 h-11 rounded-xl bg-neutral-950 text-white flex items-center justify-center mb-4">
              <IoCodeSlashOutline size={22} />
            </div>
            <h2 className="text-xl font-bold text-neutral-950">Manual Técnico</h2>
            <p className="text-sm text-neutral-600 mt-2 leading-relaxed">
              Arquitectura Next.js 14 / Prisma / PostgreSQL 17, resumen de las 14 tablas con RLS,
              mapa de rutas web, admin y API REST móvil, controles de seguridad, instalación local y
              respaldos.
            </p>
          </div>
          <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-neutral-950 group-hover:translate-x-0.5 transition-transform">
            Abrir Manual Técnico
            <IoArrowForwardOutline size={16} />
          </span>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
        <a
          href="https://github.com/LuisD6/delfi-store"
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-xl border border-neutral-200 bg-neutral-50 px-5 py-4 flex items-center justify-between hover:bg-neutral-100 transition-colors"
        >
          <div className="flex items-center gap-3">
            <IoLogoGithub size={22} className="text-neutral-900" />
            <div>
              <p className="text-sm font-semibold text-neutral-950">Repositorio público en GitHub</p>
              <p className="text-xs text-neutral-500">LuisD6/delfi-store · rama main</p>
            </div>
          </div>
          <IoArrowForwardOutline size={16} className="text-neutral-500" />
        </a>

        <a
          href="/api/health"
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-xl border border-neutral-200 bg-neutral-50 px-5 py-4 flex items-center justify-between hover:bg-neutral-100 transition-colors"
        >
          <div className="flex items-center gap-3">
            <IoPulseOutline size={22} className="text-emerald-700" />
            <div>
              <p className="text-sm font-semibold text-neutral-950">Estado del servidor y base de datos</p>
              <p className="text-xs text-neutral-500">Endpoint GET /api/health (JSON)</p>
            </div>
          </div>
          <IoArrowForwardOutline size={16} className="text-neutral-500" />
        </a>
      </div>
    </section>
  );
}
