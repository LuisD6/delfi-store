import { Title } from "@/components";

export default function PrivacidadPage() {
  return (
    <div className="mb-16 px-4 sm:px-0 max-w-3xl mx-auto space-y-5">
      <Title
        title="Aviso de Privacidad Integral"
        subtitle="Protección de datos personales conforme a la LFPDPPP en México"
      />

      <section className="bg-white rounded-2xl border border-neutral-200 p-5 space-y-4 text-sm text-neutral-700 leading-relaxed">
        <div>
          <h2 className="font-bold text-neutral-950 text-base mb-1">1. Responsable de los datos</h2>
          <p>
            <strong>Delfi Store (Tienda Ortiz)</strong> en Tlapa de Comonfort, Guerrero, es responsable del
            resguardo y tratamiento de los datos personales capturados en la tienda web, PWA iOS y APK Android.
          </p>
        </div>

        <div>
          <h2 className="font-bold text-neutral-950 text-base mb-1">2. Datos personales recabados</h2>
          <p>
            Recabamos nombre completo, correo electrónico, teléfono de contacto, domicilio de entrega, colonia y
            (solo si el usuario lo autoriza en el mapa) coordenadas aproximadas de ubicación en Tlapa de
            Comonfort para facilitar la entrega local.
          </p>
        </div>

        <div>
          <h2 className="font-bold text-neutral-950 text-base mb-1">
            3. Seguridad financiera y tarjetas (PCI-DSS)
          </h2>
          <p>
            <strong>Delfi Store jamás almacena números completos de tarjeta ni códigos CVV.</strong> Los pagos en
            línea se procesan mediante Stripe en entorno tokenizado (Modo Prueba académico), guardando únicamente
            marca, los últimos 4 dígitos y el folio de transacción para emitir tu comprobante.
          </p>
        </div>

        <div>
          <h2 className="font-bold text-neutral-950 text-base mb-1">4. Derechos ARCO</h2>
          <p>
            Puedes ejercer tus derechos de Acceso, Rectificación, Cancelación u Oposición (ARCO) editando tu
            perfil directamente en <code>/profile</code> o solicitándolo por WhatsApp al{" "}
            <strong>+52 222 758 4482</strong>.
          </p>
        </div>
      </section>
    </div>
  );
}
