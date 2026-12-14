'use client';

import Link from "next/link";
import { IoCardOutline } from "react-icons/io5";
import { formatPaymentSummary } from "@/utils";

interface Order {
  id: string;
  total: number;
  isPaid: boolean;
  status: string;
  channel?: string;
  deliveryMethod: string;
  paymentMethod: string;
  cardBrand?: string | null;
  cardLast4?: string | null;
  receiptNumber?: string | null;
  OrderAddress?: {
    firstName: string;
    lastName: string;
  } | null;
}

interface Props {
  orders: Order[];
}

const getStatusBadge = (status: string, isPaid: boolean) => {
  switch (status) {
    case "PREPARING":
      return {
        label: isPaid ? "Pagada · En preparación" : "En preparación",
        cls: "text-amber-700 bg-amber-50 border-amber-200",
      };
    case "SHIPPED":
      return {
        label: isPaid ? "Pagada · En camino" : "En camino",
        cls: "text-blue-700 bg-blue-50 border-blue-200",
      };
    case "DELIVERED":
      return {
        label: "Entregada y cobrada",
        cls: "text-green-700 bg-green-50 border-green-200",
      };
    case "PAID":
      return {
        label: "Pagada",
        cls: "text-green-700 bg-green-50 border-green-200",
      };
    case "CANCELLED":
      return {
        label: "Cancelada",
        cls: "text-gray-700 bg-gray-100 border-gray-300",
      };
    default:
      return isPaid
        ? { label: "Pagada", cls: "text-green-700 bg-green-50 border-green-200" }
        : { label: "Pendiente", cls: "text-red-700 bg-red-50 border-red-200" };
  }
};

export const OrdersTable = ({ orders }: Props) => {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("es-MX", {
      style: "currency",
      currency: "MXN",
    }).format(value);
  };

  return (
    <div className="overflow-x-auto bg-white rounded-xl shadow border border-gray-100">
      {orders.length === 0 ? (
        <div className="text-center py-12 text-gray-500 font-medium bg-gray-50">
          No hay órdenes registradas en el sistema.
        </div>
      ) : (
        <table className="min-w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-100 text-gray-700">
            <tr>
              <th scope="col" className="text-sm font-semibold px-6 py-4">#ID Orden</th>
              <th scope="col" className="text-sm font-semibold px-6 py-4">Nombre Completo</th>
              <th scope="col" className="text-sm font-semibold px-6 py-4">Total</th>
              <th scope="col" className="text-sm font-semibold px-6 py-4">Estado Operativo</th>
              <th scope="col" className="text-sm font-semibold px-6 py-4">Método de Entrega</th>
              <th scope="col" className="text-sm font-semibold px-6 py-4">Opciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {orders.map((order) => {
              const badge = getStatusBadge(order.status, order.isPaid);
              return (
              <tr
                key={order.id}
                className="hover:bg-gray-50/50 transition-colors"
              >
                <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                  <div className="flex items-center gap-1.5">
                    <span>{order.id.split("-")[0].toUpperCase()}</span>
                    <span className="rounded bg-neutral-100 px-1.5 py-0.5 text-[10px] font-bold text-neutral-700 border border-neutral-200">
                      {order.channel === "POS" ? "POS" : "WEB"}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                  {order.OrderAddress
                    ? `${order.OrderAddress.firstName} ${order.OrderAddress.lastName}`
                    : "Usuario registrado"}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                  {formatCurrency(order.total)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  <div className="flex flex-col gap-1 text-sm font-medium">
                    <span className={`inline-flex w-fit items-center px-3 py-1 rounded-full text-xs font-bold border ${badge.cls}`}>
                      <IoCardOutline className="mr-1" size={16} />
                      {badge.label}
                    </span>
                    {(order.receiptNumber || order.cardLast4) && (
                      <span className="text-[11px] text-neutral-500">
                        {[formatPaymentSummary(order.cardBrand, order.cardLast4), order.receiptNumber]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                  {order.deliveryMethod === "PICKUP" ? "Retiro en tienda" : "Envío a domicilio"}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  <Link
                    href={`/orders/${order.id}`}
                    className="text-blue-600 hover:text-blue-800 hover:underline font-bold"
                  >
                    Gestionar / Ver
                  </Link>
                </td>
              </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
};
