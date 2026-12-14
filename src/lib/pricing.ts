export const FREE_SHIPPING_THRESHOLD_MXN = 899;
export const FREE_SHIPPING_THRESHOLD_CENTS = FREE_SHIPPING_THRESHOLD_MXN * 100;

export interface AppliedCouponSummary {
  code: string;
  type: "PERCENTAGE" | "FIXED" | "FREE_SHIPPING";
  value: number;
  minOrderAmount: number;
  description: string;
}

export interface OrderPricingInput {
  subTotalCents: number;
  baseDeliveryFeeCents: number;
  isPickup: boolean;
  coupon?: AppliedCouponSummary | null;
}

export interface OrderPricingResult {
  subTotalCents: number;
  discountCents: number;
  taxableSubTotalCents: number;
  taxCents: number;
  deliveryFeeCents: number;
  totalCents: number;
  subTotal: number;
  discountAmount: number;
  tax: number;
  deliveryFee: number;
  total: number;
  qualifiesFreeShipping: boolean;
  amountForFreeShippingCents: number;
}

export function calculateOrderPricing({
  subTotalCents,
  baseDeliveryFeeCents,
  isPickup,
  coupon = null,
}: OrderPricingInput): OrderPricingResult {
  const safeSubTotalCents = Math.max(0, Math.round(subTotalCents));
  const safeBaseDeliveryCents = Math.max(0, Math.round(baseDeliveryFeeCents));

  let discountCents = 0;
  let couponFreeShipping = false;

  if (coupon && safeSubTotalCents >= Math.round(coupon.minOrderAmount * 100)) {
    if (coupon.type === "PERCENTAGE") {
      discountCents = Math.min(
        safeSubTotalCents,
        Math.round(safeSubTotalCents * (Math.max(0, Math.min(100, coupon.value)) / 100))
      );
    } else if (coupon.type === "FIXED") {
      discountCents = Math.min(
        safeSubTotalCents,
        Math.max(0, Math.round(coupon.value * 100))
      );
    } else if (coupon.type === "FREE_SHIPPING") {
      couponFreeShipping = true;
    }
  }

  const taxableSubTotalCents = Math.max(0, safeSubTotalCents - discountCents);
  const taxCents = Math.round(taxableSubTotalCents * 0.16);
  const qualifiesFreeShipping =
    isPickup ||
    safeSubTotalCents >= FREE_SHIPPING_THRESHOLD_CENTS ||
    couponFreeShipping;
  const deliveryFeeCents = qualifiesFreeShipping ? 0 : safeBaseDeliveryCents;
  const totalCents = taxableSubTotalCents + taxCents + deliveryFeeCents;
  const amountForFreeShippingCents = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD_CENTS - safeSubTotalCents
  );

  return {
    subTotalCents: safeSubTotalCents,
    discountCents,
    taxableSubTotalCents,
    taxCents,
    deliveryFeeCents,
    totalCents,
    subTotal: safeSubTotalCents / 100,
    discountAmount: discountCents / 100,
    tax: taxCents / 100,
    deliveryFee: deliveryFeeCents / 100,
    total: totalCents / 100,
    qualifiesFreeShipping,
    amountForFreeShippingCents,
  };
}
