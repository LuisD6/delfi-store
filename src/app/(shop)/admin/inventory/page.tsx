import { redirect } from "next/navigation";
import { getInventoryAndKardex } from "@/actions";
import { Title } from "@/components";
import { InventoryKardexClient } from "./ui/InventoryKardexClient";

export const dynamic = "force-dynamic";

export default async function AdminInventoryPage() {
  const res = await getInventoryAndKardex();

  if (!res.ok) {
    redirect("/");
  }

  return (
    <div className="mb-14 px-4 sm:px-0">
      <Title
        title="Inventario por SKU y Kardex"
        subtitle="Control por talla, código de barras e historial inmutable de entradas y salidas"
      />

      <InventoryKardexClient
        summary={res.summary}
        variants={res.variants}
        movements={res.movements}
      />
    </div>
  );
}
