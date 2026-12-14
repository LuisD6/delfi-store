import Link from "next/link";
import { Title } from "@/components";

export default function DevolucionesPage() {
  return (
    <div className="mb-16 px-4 sm:px-0 max-w-3xl mx-auto space-y-5">
      <Title
        title="Política de Cambios, Devoluciones y Envíos"
        subtitle="Atención postventa ordenada mediante solicitudes RMA en línea"
      />

      <section className="bg-white rounded-2xl border border-neutral-200 p-5 space-y-4 text-sm text-neutral-700 leading-relaxed">
        <div>
          <h2 className="font-bold text-neutral-950 text-base mb-1">
            1. Cambios de talla sin costo en Tlapa
          </h2>
          <p>
            Dentro de los <strong>7 a 15 días naturales</strong> posteriores a recibir tu compra, puedes
            solicitar cambio de talla directamente desde el detalle de tu pedido en{" "}
            <Link href="/orders" className="underline font-semibold text-neutral-950">
              Mis Órdenes
            </Link>
            . La prenda deberá conservar su etiqueta original, sin uso ni manchas.
          </p>
        </div>

        <div>
          <h2 className="font-bold text-neutral-950 text-base mb-1">2. Opciones de resolución (RMA)</h2>
          <ul className="list-disc list-inside space-y-1">
            <li>
              <strong>Cambio de talla:</strong> sujeto a disponibilidad en inventario SKU.
            </li>
            <li>
              <strong>Crédito en tienda:</strong> vale electrónico por el 100 % del valor del artículo.
            </li>
            <li>
              <strong>Reembolso:</strong> devolución por el mismo medio de pago ante defecto de fábrica.
            </li>
          </ul>
        </div>

        <div>
          <h2 className="font-bold text-neutral-950 text-base mb-1">3. Envíos y entrega segura</h2>
          <p>
            Envío gratis en pedidos desde <strong>$899.00 MXN</strong> o al elegir{" "}
            <em>Retiro en tienda</em>. Para tu seguridad, cada entrega a domicilio cuenta con guía de rastreo y
            PIN personal de 4 dígitos.
          </p>
        </div>
      </section>
    </div>
  );
}
