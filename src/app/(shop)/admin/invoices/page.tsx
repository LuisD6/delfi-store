import { redirect } from "next/navigation";
import { getInvoicesAdmin } from "@/actions/invoice/invoice-actions";
import { Title } from "@/components";
import { InvoicesAdminClient } from "./ui/InvoicesAdminClient";

export const dynamic = "force-dynamic";

export default async function AdminInvoicesPage() {
  const res = await getInvoicesAdmin();

  if (!res.ok) {
    redirect("/");
  }

  return (
    <div className="mb-14 px-4 sm:px-0">
      <Title
        title="Facturación Electrónica CFDI 4.0"
        subtitle="Control fiscal de facturas individuales y emisión de Factura Global al público en general (XAXX010101000)"
      />

      <InvoicesAdminClient
        summary={res.summary}
        invoices={res.invoices}
        uninvoicedOrders={res.uninvoicedOrders}
      />
    </div>
  );
}
