export type CardBrand = "visa" | "mastercard" | "amex" | "spei" | "unknown";

export const onlyDigits = (value: string): string => value.replace(/\D/g, "");

export const detectCardBrand = (rawDigits: string): Exclude<CardBrand, "spei"> => {
  const digits = onlyDigits(rawDigits);
  if (digits.startsWith("4")) return "visa";
  if (/^(5[1-5]|222[1-9]|22[3-9]\d|2[3-6]\d{2}|27[01]\d|2720)/.test(digits)) {
    return "mastercard";
  }
  if (/^3[47]/.test(digits)) return "amex";
  return "unknown";
};

export const isValidLuhn = (rawDigits: string): boolean => {
  const digits = onlyDigits(rawDigits);
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = Number(digits[i]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
};

export const formatCardNumber = (raw: string): string => {
  const digits = onlyDigits(raw).slice(0, 16);
  const brand = detectCardBrand(digits);
  if (brand === "amex") {
    const p1 = digits.slice(0, 4);
    const p2 = digits.slice(4, 10);
    const p3 = digits.slice(10, 15);
    return [p1, p2, p3].filter(Boolean).join(" ");
  }
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ").trim();
};

export const formatExpiry = (raw: string): string => {
  const digits = onlyDigits(raw).slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
};

export const isExpiryValid = (mmYY: string): boolean => {
  const match = /^(\d{2})\/(\d{2})$/.exec(mmYY.trim());
  if (!match) return false;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return false;

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  return year > currentYear || (year === currentYear && month >= currentMonth);
};

export const formatCardBrandLabel = (brand?: string | null): string => {
  switch ((brand || "").toLowerCase()) {
    case "visa":
      return "Visa";
    case "mastercard":
      return "Mastercard";
    case "amex":
      return "American Express";
    case "spei":
      return "Transferencia SPEI";
    default:
      return brand ? brand.toUpperCase() : "Tarjeta";
  }
};

export const formatPaymentSummary = (
  cardBrand?: string | null,
  cardLast4?: string | null
): string | null => {
  if (!cardBrand && !cardLast4) return null;
  const brandLabel = formatCardBrandLabel(cardBrand);
  if (!cardLast4 || cardLast4.toUpperCase() === "SPEI") {
    return brandLabel;
  }
  return `${brandLabel} •••• ${cardLast4}`;
};
