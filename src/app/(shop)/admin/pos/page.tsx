import { redirect } from "next/navigation";
import { getPosCatalogAndSummary } from "@/actions";
import { Title } from "@/components";
import { PosTerminalClient } from "./ui/PosTerminalClient";

export const dynamic = "force-dynamic";

export default async function AdminPosPage() {
  const res = await getPosCatalogAndSummary();

  if (!res.ok) {
    redirect("/");
  }

  return (
    <div className="mb-14 px-4 sm:px-0">
      <div className="print:hidden">
        <Title
          title="Caja Mostrador (POS)"
          subtitle="Venta física conectada en tiempo real al inventario SKU web y Corte de Caja X"
        />
      </div>

      <PosTerminalClient initialProducts={res.products} initialSummary={res.summary} />
    </div>
  );
}
