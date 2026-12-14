import { getPaginatedOrders } from "@/actions";
import { Title } from "@/components";
import { redirect } from "next/navigation";
import { OrdersListLiveSync } from "@/app/(shop)/orders/ui/OrdersListLiveSync";
import { formatDateTimeMX } from "@/utils";
import { OrdersReportBar } from "./ui/OrdersReportBar";
import { OrdersTable } from "./ui/OrdersTable";

export const dynamic = "force-dynamic";

export default async function OrdersAdminPage() {
  const { ok, orders = [] } = await getPaginatedOrders();

  if (!ok) {
    redirect("/");
  }

  const generatedAt = formatDateTimeMX(new Date());

  return (
    <div className="mb-10 px-4 sm:px-0">
      <OrdersListLiveSync />
      <Title title="Todas las Órdenes" subtitle="Administración y despacho de compras en Tlapa de Comonfort" />

      <OrdersReportBar orders={orders} generatedAt={generatedAt} />

      <div className="mt-4">
        <OrdersTable orders={orders} />
      </div>
    </div>
  );
}
