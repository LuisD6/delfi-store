import Link from "next/link";
import { Title } from "@/components";

export default function TerminosPage() {
  return (
    <div className="mb-16 px-4 sm:px-0 max-w-3xl mx-auto space-y-5">
      <Title
        title="Términos y Condiciones de Uso"
        subtitle="Información al consumidor conforme al Art. 76 Bis de la LFPC (PROFECO)"
      />

      <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950">
        <strong>Aviso de entorno académico:</strong> Delfi Store opera como proyecto demostrativo y de
        práctica real para la asignatura Verificación y Validación del Software (ISC-1205, ITSM). Todos
        los pagos electrónicos y comprobantes fiscales se ejecutan en Modo Prueba / Sandbox sin cargos reales.
      </div>

      <section className="bg-white rounded-2xl border border-neutral-200 p-5 space-y-4 text-sm text-neutral-700 leading-relaxed">
        <div>
          <h2 className="font-bold text-neutral-950 text-base mb-1">1. Identidad del proveedor</h2>
          <p>
            <strong>Delfi Store · Tienda Ortiz</strong>, con domicilio de referencia en Tlapa de Comonfort,
            Guerrero, México (C.P. 41304). Atención directa vía WhatsApp al <strong>+52 222 758 4482</strong>.
          </p>
        </div>

        <div>
          <h2 className="font-bold text-neutral-950 text-base mb-1">2. Precios, IVA y transparencia</h2>
          <p>
            Todos los precios se expresan en Pesos Mexicanos (MXN). Antes de confirmar tu pedido, el resumen de
            checkout desglosa subtotal, descuentos por cupón (si aplican), IVA (16 %) y el costo exacto de envío
            según tu colonia en Tlapa de Comonfort (<strong>envío gratis en compras desde $899.00 MXN</strong> o
            retiro sin costo en tienda).
          </p>
        </div>

        <div>
          <h2 className="font-bold text-neutral-950 text-base mb-1">3. Cobertura y tiempos de entrega</h2>
          <p>
            Los envíos locales en Tlapa de Comonfort y comunidades cercanas se realizan en un plazo estimado de
            24 a 48 horas hábiles tras confirmar el pedido o acreditar el pago. Cada pedido incluye guía de
            seguimiento y un PIN personal de 4 dígitos para verificar la entrega.
          </p>
        </div>

        <div>
          <h2 className="font-bold text-neutral-950 text-base mb-1">4. Cancelaciones y devoluciones</h2>
          <p>
            Puedes cancelar sin costo desde el detalle de tu pedido mientras permanezca en estado{" "}
            <em>Recibido / Pendiente</em>. Para compras entregadas cuentas con hasta 15 días naturales para
            solicitar cambio de talla o devolución conforme a nuestra{" "}
            <Link href="/legal/devoluciones" className="underline font-semibold text-neutral-950">
              Política de Cambios y Devoluciones
            </Link>
            .
          </p>
        </div>
      </section>
    </div>
  );
}
