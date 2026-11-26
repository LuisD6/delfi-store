import { getOrderById } from "@/actions";
import { Title } from "@/components";
import { authOptions } from "@/lib/auth";
import clsx from "clsx";
import { getServerSession } from "next-auth";
import Image from "next/image";
import { notFound } from "next/navigation";
import { IoCardOutline } from "react-icons/io5";
import { OrderAdminActions } from "./ui/OrderAdminActions";

interface Props {
  params: {
    id: string;
  };
}

const getOrderStatusBadge = (status: string, isPaid: boolean) => {
  switch (status) {
    case "PREPARING":
      return { label: "En preparación (Pendiente de cobro)", tone: "bg-amber-600" };
    case "DELIVERED":
      return { label: "Entregado y cobrado", tone: "bg-green-700" };
    case "PAID":
      return { label: "Pagada", tone: "bg-green-700" };
    case "CANCELLED":
      return { label: "Cancelada (Stock repuesto)", tone: "bg-gray-600" };
    default:
      return isPaid
        ? { label: "Pagada", tone: "bg-green-700" }
        : { label: "Recibido / Pendiente de cobro", tone: "bg-red-500" };
  }
};

export default async function OrderDetailPage({ params }: Props) {
  const { id } = params;
  const [order, session] = await Promise.all([
    getOrderById(id),
    getServerSession(authOptions),
  ]);

  if (!order) {
    notFound();
  }

  const isAdmin = (session?.user as { role?: string } | undefined)?.role === "admin";
  const statusBadge = getOrderStatusBadge(order.status, order.isPaid);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("es-MX", {
      style: "currency",
      currency: "MXN",
    }).format(value);
  };

  const formatDate = (value: Date | null) => {
    if (!value) return null;
    return new Intl.DateTimeFormat("es-MX", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(value));
  };

  const address = order.OrderAddress;
  const items = order.OrderItem;
  const isPickup = order.deliveryMethod === "PICKUP";

  return (
    <div className="flex justify-center items-center mb-72 px-4 sm:px-0">
      <div className="flex flex-col w-full max-w-[1000px]">
        <Title title={`Orden #${id.split("-")[0].toUpperCase()}`} />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 sm:gap-10">
          {/* Artículos de la Orden */}
          <div className="flex flex-col mt-5">
            {/* Estado de Orden y Pago Header */}
            <div
              className={clsx(
                "flex items-center rounded-lg py-2 px-3.5 text-xs font-bold text-white mb-5",
                statusBadge.tone
              )}
            >
              <IoCardOutline size={30} />
              <span className="mx-2">{statusBadge.label}</span>
            </div>

            {order.deliveredAt && (
              <p className="mb-4 text-xs text-green-800 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
                <strong>Entrega y cobro registrados:</strong> {formatDate(order.deliveredAt)}
              </p>
            )}

            {order.status === "CANCELLED" && (
              <p className="mb-4 text-xs text-gray-700 bg-gray-100 border border-gray-300 rounded-lg px-3 py-2">
                <strong>Orden cancelada</strong>
                {order.cancelledAt ? ` (${formatDate(order.cancelledAt)})` : ""}
                {order.cancellationReason ? `: ${order.cancellationReason}` : ""}
              </p>
            )}

            {/* Items List */}
            {items.map((item) => (
              <div key={`${item.productId}-${item.size}`} className="flex mb-5 border-b pb-3">
                <Image
                  src={`/products/${item.product.ProductImage[0]?.url}`}
                  width={80}
                  height={80}
                  style={{
                    width: "80px",
                    height: "80px",
                  }}
                  alt={item.product.title}
                  className="mr-5 rounded object-cover"
                />

                <div>
                  <p className="font-semibold text-gray-800">{item.product.title}</p>
                  <p className="text-gray-600 text-sm">Talla: {item.size}</p>
                  <p className="text-sm font-medium">
                    {formatCurrency(item.price)} x {item.quantity}
                  </p>
                  <p className="font-bold text-blue-700 mt-1">
                    Subtotal: {formatCurrency(item.price * item.quantity)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Resumen y Dirección */}
          <div className="bg-white rounded-xl shadow-xl p-7 border border-gray-100">
            {/* Dirección de Entrega */}
            <h2 className="text-2xl font-bold mb-4 border-b pb-2">Dirección de entrega</h2>
            {address ? (
              <div className="mb-6 bg-gray-50 p-4 rounded-lg">
                <p className="text-xl font-bold text-gray-800">
                  {address.firstName} {address.lastName}
                </p>
                <p className="text-gray-700 mt-1">{address.address}</p>
                {address.address2 && <p className="text-gray-500 text-sm">Ref: {address.address2}</p>}
                <p className="text-gray-700">Colonia: <span className="font-semibold">{address.deliveryZone?.name}</span></p>
                <p className="text-gray-700">Ciudad: {address.city}, {address.state}</p>
                <p className="text-gray-700">C.P. {address.postalCode}</p>
                <p className="text-gray-700">Tel: {address.phone}</p>
              </div>
            ) : (
              <p className="text-gray-500 mb-6">Sin dirección registrada.</p>
            )}

            {/* Resumen de orden */}
            <h2 className="text-2xl font-bold mb-4 border-b pb-2">Resumen de orden</h2>
            <div className="grid grid-cols-2 gap-y-2 mb-6 border-b pb-4">
              <span>No. Productos</span>
              <span className="text-right font-medium">
                {order.itemsInOrder} {order.itemsInOrder === 1 ? "artículo" : "artículos"}
              </span>

              <span>Subtotal</span>
              <span className="text-right font-medium">{formatCurrency(order.subTotal)}</span>

              <span>Impuestos (16% IVA)</span>
              <span className="text-right font-medium text-gray-500">{formatCurrency(order.tax)}</span>

              <span>Envío ({isPickup ? "Retiro en tienda" : `Col. ${address?.deliveryZone?.name}`})</span>
              <span className="text-right font-medium text-blue-600">
                {order.deliveryFee > 0 ? formatCurrency(order.deliveryFee) : "Gratis"}
              </span>

              <span className="mt-5 text-2xl font-bold border-t pt-2">Total</span>
              <span className="mt-5 text-2xl text-right font-bold text-blue-700 border-t pt-2">
                {formatCurrency(order.total)}
              </span>
            </div>

            {/* Instrucciones específicas por Método de Pago */}
            <h2 className="text-xl font-bold mb-3">Detalles de pago</h2>
            {order.paymentMethod === "CASH_ON_DELIVERY" && (
              <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 p-4 rounded-lg">
                <h3 className="font-bold text-sm">Efectivo al recibir (Contraentrega)</h3>
                <p className="text-xs mt-1 leading-relaxed">
                  Pagarás tu pedido en efectivo al repartidor al recibirlo en tu domicilio. 
                  Por favor, asegúrate de tener el monto exacto de{" "}
                  <strong>{formatCurrency(order.total)}</strong> listo.
                </p>
              </div>
            )}

            {order.paymentMethod === "TRANSFER" && (
              <div className="bg-blue-50 border border-blue-200 text-blue-800 p-4 rounded-lg">
                <h3 className="font-bold text-sm">Datos para Transferencia Bancaria (SPEI)</h3>
                <p className="text-xs mt-1">Por favor realiza tu transferencia y envía el comprobante a nuestro teléfono local:</p>
                <ul className="text-xs mt-2 list-disc list-inside space-y-1">
                  <li><strong>Banco:</strong> BBVA México</li>
                  <li><strong>CLABE:</strong> 012 180 00123456789 0</li>
                  <li><strong>Beneficiario:</strong> Delfi Store Tlapa</li>
                  <li><strong>Monto a pagar:</strong> {formatCurrency(order.total)}</li>
                  <li><strong>Referencia:</strong> {order.id.split("-")[0].toUpperCase()}</li>
                </ul>
                <p className="text-[10px] mt-3 text-blue-600 font-semibold border-t pt-2">
                  * Tu orden será despachada una vez que confirmemos tu comprobante de depósito.
                </p>
              </div>
            )}

            {order.paymentMethod === "ONLINE" && (
              <div className="bg-green-50 border border-green-200 text-green-800 p-4 rounded-lg">
                <h3 className="font-bold text-sm">Pago en línea</h3>
                {order.isPaid ? (
                  <p className="text-xs mt-1">
                    Tu pago ha sido recibido y verificado con éxito. ¡Gracias por tu preferencia!
                  </p>
                ) : (
                  <div>
                    <p className="text-xs mt-1">Tu pago está pendiente de procesamiento.</p>
                    <button className="btn-primary mt-3 text-xs w-full py-2 rounded">
                      Proceder a Pagar en Línea
                    </button>
                  </div>
                )}
              </div>
            )}

            {isAdmin && (
              <OrderAdminActions
                orderId={order.id}
                status={order.status}
                total={order.total}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}