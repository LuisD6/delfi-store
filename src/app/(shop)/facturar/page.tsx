import { Suspense } from "react";
import { Title } from "@/components";
import { FacturarClient } from "./ui/FacturarClient";

export default function FacturarPage() {
  return (
    <div className="mb-16 px-4 sm:px-0 max-w-4xl mx-auto">
      <div className="print:hidden">
        <Title
          title="Portal de Autofacturación CFDI 4.0"
          subtitle="Genera la representación impresa y XML de tu compra en Delfi Store (Tienda Ortiz)"
        />
      </div>

      <Suspense
        fallback={
          <div className="py-12 text-center text-sm text-neutral-500">
            Cargando formulario fiscal...
          </div>
        }
      >
        <FacturarClient />
      </Suspense>
    </div>
  );
}
