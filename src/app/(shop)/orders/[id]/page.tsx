import { Suspense } from "react";
import { getOrderById } from "@/actions";
import { Title } from "@/components";
import { authOptions } from "@/lib/auth";
import { getServerSession } from "next-auth";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { IoArrowBackOutline, IoLocationOutline, IoLogoWhatsapp } from "react-icons/io5";
import {
  buildClientWhatsAppUrl,
  buildGoogleMapsUrl,
  buildWhatsAppUrl,
  formatSizeLabel,
  getPaymentMethodLabel,
  resolveProductImage,
} from "@/utils";
import { OrderAdminActions } from "./ui/OrderAdminActions";
import { OrderClientActions } from "./ui/OrderClientActions";
import { OrderLiveSync } from "./ui/OrderLiveSync";
import { OnlinePaymentGateway } from "./ui/OnlinePaymentGateway";
import { OrderReturnRequestBox } from "./ui/OrderReturnRequestBox";
import { PaymentReceipt } from "./ui/PaymentReceipt";
import { isStripeConfigured } from "@/lib/payments";
import { formatPaymentSummary } from "@/utils";

export const dynamic = "force-dynamic";

interface Props {
  params: {
    id: string;
  };
}

export default async function OrderDetailPage({ params }: Props) {
  const { id } = params;
  const [order, session] = await Promise.all([
    getOrderById(id),
    getServerSession(authOptions),
  ]);

  if (!order) {
    notFound();
  }

  const sessionUser = session?.user as { id?: string; role?: string } | undefined;
  const isAdmin = sessionUser?.role === "admin";
  const isOwner = sessionUser?.id === order.userId;
  const folio = id.split("-")[0].toUpperCase();

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("es-MX", {
      style: "currency",
      currency: "MXN",
    }).format(value);

  const address = order.OrderAddress;
  const items = order.OrderItem;
  const isPickup = order.deliveryMethod === "PICKUP";
  const mapsUrl = buildGoogleMapsUrl(address?.latitude, address?.longitude);
  const storeWhatsAppMsg =
    order.paymentMethod === "TRANSFER"
      ? `Hola Delfi Store, envío comprobante de transferencia SPEI del pedido #${folio} por ${formatCurrency(
          order.total
        )}. Colonia: ${address?.deliveryZone?.name || "Tlapa"}.`
      : `Hola Delfi Store, consulto sobre mi pedido #${folio} por ${formatCurrency(order.total)} en ${
          address?.deliveryZone?.name || "Tlapa"
        }.`;
  const storeWhatsAppUrl = buildWhatsAppUrl(storeWhatsAppMsg);
  const clientWhatsAppUrl = address
    ? buildClientWhatsAppUrl(
        address.phone,
        `Hola ${address.firstName}, te escribimos de Delfi Store sobre tu pedido #${folio}.`
      )
    : null;

  return (
    <div className="flex justify-center items-center mb-24 px-4 sm:px-0">
      <div className="flex flex-col w-full max-w-[1000px]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <Link
            href={isAdmin ? "/admin/orders" : "/orders"}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-neutral-700 hover:text-neutral-950"
          >
            <IoArrowBackOutline className="w-4 h-4" />
            {isAdmin ? "Volver a órdenes" : "Volver a mis pedidos"}
          </Link>
          <Link href="/" className="text-xs font-semibold text-neutral-500 hover:text-neutral-900 underline">
            Seguir comprando
          </Link>
        </div>

        <Title title={`Orden #${folio}`} />

        <OrderLiveSync
          orderId={order.id}
          initialStatus={order.status}
          initialIsPaid={order.isPaid}
          initialUpdatedAt={order.updatedAt.toISOString()}
          initialPaidAt={order.paidAt ? order.paidAt.toISOString() : null}
          initialShippedAt={order.shippedAt ? order.shippedAt.toISOString() : null}
          initialCarrierName={order.carrierName ?? null}
          initialTrackingNumber={order.trackingNumber ?? null}
          initialDeliveryPin={order.deliveryPin ?? null}
          initialChannel={order.channel}
          initialDeliveredAt={order.deliveredAt ? order.deliveredAt.toISOString() : null}
          initialCancelledAt={order.cancelledAt ? order.cancelledAt.toISOString() : null}
          initialCancellationReason={order.cancellationReason ?? null}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 sm:gap-10">
          {/* Artículos de la Orden */}
          <div className="flex flex-col">
            {items.map((item) => (
              <div key={`${item.productId}-${item.size}`} className="flex mb-4 border-b border-neutral-100 pb-3">
                <Image
                  src={resolveProductImage(item.product.ProductImage[0]?.url)}
                  width={80}
                  height={80}
                  style={{ width: "80px", height: "80px" }}
                  alt={item.product.title}
                  className="mr-4 rounded object-contain bg-neutral-50 border border-neutral-100"
                />

                <div>
                  <p className="font-semibold text-neutral-900 text-sm sm:text-base">{item.product.title}</p>
                  <p className="text-neutral-600 text-xs sm:text-sm">
                    Talla: {formatSizeLabel(item.size)}
                    {item.sku ? ` · SKU ${item.sku}` : ""}
                  </p>
                  <p className="text-xs sm:text-sm font-medium">
                    {formatCurrency(item.price)} x {item.quantity}
                  </p>
                  <p className="font-bold text-neutral-950 mt-1 text-sm">
                    Subtotal: {formatCurrency(item.price * item.quantity)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Resumen y Dirección */}
          <div className="bg-white rounded-2xl shadow-sm p-5 sm:p-7 border border-neutral-200 h-fit">
            <h2 className="text-lg font-bold mb-3 border-b border-neutral-100 pb-2">Dirección de entrega</h2>
            {address ? (
              <div className="mb-5 bg-neutral-50 p-4 rounded-xl text-sm space-y-1">
                <p className="font-bold text-neutral-900">
                  {address.firstName} {address.lastName}
                </p>
                <p className="text-neutral-700">
                  {address.noStreetName ? "Calle sin nombre" : address.address}
                </p>
                {address.address2 && <p className="text-neutral-600 text-xs">Ref: {address.address2}</p>}
                <p className="text-neutral-700">
                  Colonia: <span className="font-semibold">{address.deliveryZone?.name}</span>
                </p>
                <p className="text-neutral-700">
                  {address.city}, {address.state}
                  {address.postalCode ? ` · C.P. ${address.postalCode}` : ""}
                </p>
                <p className="text-neutral-700">Tel: {address.phone}</p>

                <div className="flex flex-wrap gap-2 pt-2">
                  {mapsUrl && (
                    <a
                      href={mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-neutral-300 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-900 hover:bg-neutral-100"
                    >
                      <IoLocationOutline className="w-4 h-4" />
                      Abrir ubicación en Google Maps
                    </a>
                  )}
                  {isAdmin && clientWhatsAppUrl && (
                    <a
                      href={clientWhatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-green-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-green-700"
                    >
                      <IoLogoWhatsapp className="w-4 h-4" />
                      WhatsApp al cliente
                    </a>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-gray-500 mb-5">Sin dirección registrada.</p>
            )}

            <h2 className="text-lg font-bold mb-3 border-b border-neutral-100 pb-2">Resumen de orden</h2>
            <div className="grid grid-cols-2 gap-y-2 text-sm mb-5 border-b border-neutral-100 pb-4">
              <span>No. Productos</span>
              <span className="text-right font-medium">
                {order.itemsInOrder} {order.itemsInOrder === 1 ? "artículo" : "artículos"}
              </span>

              <span>Subtotal</span>
              <span className="text-right font-medium">{formatCurrency(order.subTotal)}</span>

              {order.discountAmount > 0 && (
                <>
                  <span className="text-emerald-700 font-semibold">
                    Descuento{order.couponCode ? ` (${order.couponCode})` : ""}
                  </span>
                  <span className="text-right font-semibold text-emerald-700">
                    -{formatCurrency(order.discountAmount)}
                  </span>
                </>
              )}

              <span>Impuestos (16% IVA)</span>
              <span className="text-right font-medium text-neutral-500">{formatCurrency(order.tax)}</span>

              <span>Envío ({isPickup ? "Retiro en tienda" : `Col. ${address?.deliveryZone?.name}`})</span>
              <span className="text-right font-medium text-neutral-900">
                {order.deliveryFee > 0 ? formatCurrency(order.deliveryFee) : "Gratis"}
              </span>

              <span className="mt-3 text-xl font-bold border-t border-neutral-100 pt-2">Total</span>
              <span className="mt-3 text-xl text-right font-bold text-neutral-950 border-t border-neutral-100 pt-2">
                {formatCurrency(order.total)}
              </span>
            </div>

            <h2 className="text-base font-bold mb-2">
              Método: {getPaymentMethodLabel(order.paymentMethod)}
            </h2>

            {order.paymentMethod === "CASH_ON_DELIVERY" && (
              <div className="bg-amber-50 border border-amber-200 text-amber-900 p-3.5 rounded-xl text-xs leading-relaxed">
                <p>
                  Pagarás en efectivo al repartidor o en tienda por un total de{" "}
                  <strong>{formatCurrency(order.total)}</strong>.
                </p>
              </div>
            )}

            {order.paymentMethod === "CARD_ON_DELIVERY" && (
              <div className="bg-slate-50 border border-slate-200 text-slate-800 p-3.5 rounded-xl text-xs leading-relaxed">
                <p>
                  Llevamos terminal inalámbrica al entregar para cobrar con tu tarjeta de débito{" "}
                  <strong>{formatCurrency(order.total)}</strong>.
                </p>
              </div>
            )}

            {order.paymentMethod === "TRANSFER" && (
              <div className="bg-blue-50 border border-blue-200 text-blue-900 p-3.5 rounded-xl text-xs space-y-1.5">
                <p>Realiza tu transferencia SPEI sin comisión y envía el comprobante por WhatsApp:</p>
                <ul className="list-disc list-inside space-y-0.5">
                  <li><strong>Banco:</strong> BBVA México</li>
                  <li><strong>CLABE:</strong> 012 180 00123456789 0</li>
                  <li><strong>Beneficiario:</strong> Delfi Store Tlapa</li>
                  <li><strong>Monto:</strong> {formatCurrency(order.total)}</li>
                  <li><strong>Referencia:</strong> {folio}</li>
                </ul>
              </div>
            )}

            {order.paymentMethod === "ONLINE" && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 p-3.5 rounded-xl text-xs space-y-1">
                {order.isPaid ? (
                  <>
                    <p className="font-semibold">
                      Tu pago electrónico fue aprobado ({formatPaymentSummary(order.cardBrand, order.cardLast4) || "En línea"}).
                    </p>
                    {order.receiptNumber && (
                      <p className="text-[11px] text-emerald-800">
                        Folio de comprobante: <strong>{order.receiptNumber}</strong>
                      </p>
                    )}
                  </>
                ) : (
                  <p>
                    Completa el pago seguro con tarjeta de crédito/débito o transferencia SPEI usando la pasarela inferior.
                  </p>
                )}
              </div>
            )}

            {isOwner && order.paymentMethod === "ONLINE" && order.status === "PENDING_PAYMENT" && !order.isPaid && (
              <Suspense fallback={null}>
                <OnlinePaymentGateway
                  orderId={order.id}
                  folio={folio}
                  total={order.total}
                  stripeEnabled={isStripeConfigured()}
                  initialFailureReason={order.paymentFailureReason ?? null}
                />
              </Suspense>
            )}

            {order.isPaid && (isOwner || isAdmin) && (
              <PaymentReceipt
                folio={folio}
                receiptNumber={order.receiptNumber ?? null}
                transactionId={order.transactionId ?? null}
                paymentProvider={order.paymentProvider ?? null}
                paymentMethod={order.paymentMethod}
                cardBrand={order.cardBrand ?? null}
                cardLast4={order.cardLast4 ?? null}
                paidAt={order.paidAt ? order.paidAt.toISOString() : null}
                customerName={
                  address
                    ? `${address.firstName} ${address.lastName}`
                    : "Cliente Delfi Store"
                }
                zoneName={address?.deliveryZone?.name ?? null}
                subTotal={order.subTotal}
                tax={order.tax}
                deliveryFee={order.deliveryFee}
                total={order.total}
                items={items.map((item) => ({
                  productId: item.productId,
                  title: item.product.title,
                  size: item.size,
                  quantity: item.quantity,
                  price: item.price,
                }))}
              />
            )}

            <div className="mt-4 print:hidden">
              <a
                href={storeWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full min-h-[44px] rounded-full bg-green-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-green-700 transition-colors"
              >
                <IoLogoWhatsapp className="w-4 h-4" />
                {order.paymentMethod === "TRANSFER"
                  ? "Enviar comprobante por WhatsApp"
                  : "Contactar tienda por WhatsApp"}
              </a>
            </div>

            {isOwner && (
              <OrderClientActions
                orderId={order.id}
                status={order.status}
                isPaid={order.isPaid}
              />
            )}

            {isOwner && (
              <OrderReturnRequestBox
                orderId={order.id}
                status={order.status}
                existingReturns={order.ReturnRequest.map((r) => ({
                  id: r.id,
                  reason: r.reason,
                  resolution: r.resolution,
                  status: r.status,
                  restockApproved: r.restockApproved,
                  adminNotes: r.adminNotes,
                  createdAt: r.createdAt.toISOString(),
                }))}
              />
            )}

            {isAdmin && (
              <OrderAdminActions
                orderId={order.id}
                status={order.status}
                total={order.total}
                paymentMethod={order.paymentMethod}
                isPaid={order.isPaid}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
