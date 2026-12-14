import { redirect } from "next/navigation";
import { getReturnsAdmin } from "@/actions/returns/return-actions";
import { Title } from "@/components";
import { ReturnsAdminClient } from "./ui/ReturnsAdminClient";

export const dynamic = "force-dynamic";

export default async function AdminReturnsPage() {
  const res = await getReturnsAdmin();

  if (!res.ok) {
    redirect("/");
  }

  return (
    <div className="mb-14 px-4 sm:px-0">
      <Title
        title="Devoluciones y Cambios (RMA)"
        subtitle="Autorización de cambios de talla, reembolsos y reingreso automático al Kardex"
      />

      <ReturnsAdminClient initialReturns={res.returns} />
    </div>
  );
}
