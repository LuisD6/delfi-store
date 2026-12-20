import { titleFont } from "@/config/fonts";
import Link from "next/link";
import React from "react";

export const Footer = () => {
  return (
    <footer className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-neutral-600 px-4 mb-24 sm:mb-10 border-t border-neutral-100 pt-5">
      <Link href="/" className="text-neutral-900">
        <span className={`${titleFont.className} antialiased font-bold`}>Delfi</span>
        <span>
          {" "}
          | Store ©{" "}
          {new Intl.DateTimeFormat("en-US", {
            year: "numeric",
            timeZone: "America/Mexico_City",
          }).format(new Date())}
        </span>
      </Link>

      <Link href="/manuales/usuario" className="hover:text-neutral-950 hover:underline">
        Manual de Usuario
      </Link>

      <Link href="/manuales/tecnico" className="hover:text-neutral-950 hover:underline">
        Manual Técnico
      </Link>

      <Link href="/facturar" className="hover:text-neutral-950 hover:underline">
        Facturar CFDI 4.0
      </Link>

      <Link href="/legal/terminos" className="hover:text-neutral-950 hover:underline">
        Términos (PROFECO)
      </Link>

      <Link href="/legal/privacidad" className="hover:text-neutral-950 hover:underline">
        Privacidad (LFPDPPP)
      </Link>

      <Link href="/legal/devoluciones" className="hover:text-neutral-950 hover:underline">
        Cambios y Devoluciones
      </Link>
    </footer>
  );
};
