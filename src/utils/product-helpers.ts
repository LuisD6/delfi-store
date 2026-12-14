export const formatSizeLabel = (size: string): string => {
  if (size === "UNICA") return "Única";
  if (size.startsWith("MX_")) return `${size.replace("MX_", "")} MX`;
  return size;
};

export const resolveProductImage = (url?: string): string => {
  if (!url) return "/imgs/delfi-placeholder.png";
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("/")) {
    return url;
  }
  return `/products/${url}`;
};

export const formatCurrencyMXN = (value: number): string =>
  new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
  }).format(value);

export const buildWhatsAppUrl = (message: string): string => {
  const rawNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "522227584482";
  const digits = rawNumber.replace(/\D/g, "") || "522227584482";
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
};

export const buildClientWhatsAppUrl = (phone: string, message: string): string | null => {
  const rawDigits = (phone || "").replace(/\D/g, "");
  if (rawDigits.length < 7) return null;
  const digits = rawDigits.length === 10 ? `52${rawDigits}` : rawDigits;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
};

export const buildGoogleMapsUrl = (lat?: number | null, lng?: number | null): string | null => {
  if (typeof lat !== "number" || typeof lng !== "number") return null;
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return `https://www.google.com/maps?q=${lat},${lng}`;
};

export const getPaymentMethodLabel = (method: string): string => {
  switch (method) {
    case "CASH_ON_DELIVERY":
      return "Efectivo al recibir";
    case "TRANSFER":
      return "Transferencia SPEI";
    case "CARD_ON_DELIVERY":
      return "Tarjeta de débito al recibir (Terminal)";
    case "ONLINE":
      return "Pago en línea (Tarjeta Crédito / Débito o SPEI)";
    default:
      return method;
  }
};

export const formatDateTimeMX = (value: string | Date): string => {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Mexico_City",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const pick = (t: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === t)?.value ?? "00";
  return `${pick("day")}/${pick("month")}/${pick("year")}, ${pick("hour")}:${pick("minute")}`;
};
