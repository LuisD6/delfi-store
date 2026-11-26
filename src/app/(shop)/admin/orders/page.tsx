import { getPaginatedOrders } from "@/actions";
import { Title } from "@/components";
import { redirect } from "next/navigation";
import { OrdersTable } from "./ui/OrdersTable";

export default async function OrdersAdminPage() {
  const { ok, orders = [] } = await getPaginatedOrders();

  if (!ok) {
    redirect("/");
  }

  return (
    <div className="mb-10 px-4 sm:px-0">
      <Title title="Todas las Órdenes" subtitle="Administración y despacho de compras en Tlapa de Comonfort" />

      <div className="mt-5">
        <OrdersTable orders={orders} />
      </div>
    </div>
  );
}
