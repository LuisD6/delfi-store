import { Title } from "@/components";
import { getOrdersByUser } from "@/actions";
import Link from "next/link";
import { redirect } from "next/navigation";
import { IoCardOutline } from "react-icons/io5";
import { OrdersListLiveSync } from "./ui/OrdersListLiveSync";
import { formatPaymentSummary } from "@/utils";

export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const resp = await getOrdersByUser();

  if (!resp.ok) {
    redirect("/auth/login?callbackUrl=/orders");
  }

  const orders = resp.orders || [];

  return (
    <div className="px-4 sm:px-0">
      <OrdersListLiveSync />
      <Title title="Mis Órdenes" subtitle="Historial de pedidos en Tlapa de Comonfort" />

      <div className="mb-10 overflow-x-auto">
        {orders.length === 0 ? (
          <div className="text-center py-10 bg-gray-50 rounded-lg border">
            <p className="text-lg font-medium text-gray-500">Aún no has colocado ninguna orden.</p>
            <Link href="/" className="mt-3 inline-block btn-primary px-6 py-2 rounded-lg">
              Comenzar a comprar
            </Link>
          </div>
        ) : (
          <table className="min-w-full border-collapse">
            <thead className="bg-gray-100 border-b">
              <tr>
                <th scope="col" className="text-sm font-semibold text-gray-900 px-6 py-4 text-left">
                  #ID Orden
                </th>
                <th scope="col" className="text-sm font-semibold text-gray-900 px-6 py-4 text-left">
                  Nombre completo
                </th>
                <th scope="col" className="text-sm font-semibold text-gray-900 px-6 py-4 text-left">
                  Estado de pago
                </th>
                <th scope="col" className="text-sm font-semibold text-gray-900 px-6 py-4 text-left">
                  Opciones
                </th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr
                  key={order.id}
                  className="bg-white border-b transition duration-300 ease-in-out hover:bg-gray-50"
                >
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                    {order.id.split("-")[0].toUpperCase()}
                  </td>
                  <td className="text-sm text-gray-900 px-6 py-4 whitespace-nowrap">
                    {order.OrderAddress?.firstName} {order.OrderAddress?.lastName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex flex-col gap-1 text-sm font-medium">
                      {order.status === "CANCELLED" ? (
                        <span className="inline-flex w-fit items-center text-gray-700 bg-gray-100 px-2.5 py-1 rounded-full text-xs font-bold">
                          <IoCardOutline className="mr-1" />
                          Cancelada
                        </span>
                      ) : order.status === "PREPARING" ? (
                        <span className="inline-flex w-fit items-center text-amber-700 bg-amber-100 px-2.5 py-1 rounded-full text-xs font-bold">
                          <IoCardOutline className="mr-1" />
                          {order.isPaid ? "Pagada · En preparación" : "En preparación"}
                        </span>
                      ) : order.isPaid ? (
                        <span className="inline-flex w-fit items-center text-green-700 bg-green-100 px-2.5 py-1 rounded-full text-xs font-bold">
                          <IoCardOutline className="mr-1" />
                          Entregada y pagada
                        </span>
                      ) : (
                        <span className="inline-flex w-fit items-center text-red-700 bg-red-100 px-2.5 py-1 rounded-full text-xs font-bold">
                          <IoCardOutline className="mr-1" />
                          Pendiente de pago
                        </span>
                      )}
                      {(order.receiptNumber || order.cardLast4) && (
                        <span className="text-[11px] text-neutral-500">
                          {[formatPaymentSummary(order.cardBrand, order.cardLast4), order.receiptNumber]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="text-sm text-gray-900 px-6 whitespace-nowrap">
                    <Link
                      href={`/orders/${order.id}`}
                      className="text-blue-600 hover:text-blue-800 hover:underline font-semibold"
                    >
                      Ver orden
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}