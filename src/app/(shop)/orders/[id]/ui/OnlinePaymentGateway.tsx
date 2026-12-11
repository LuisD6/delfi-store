'use client';

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  IoCardOutline,
  IoCheckmarkCircleOutline,
  IoLockClosedOutline,
  IoShieldCheckmarkOutline,
  IoSwapHorizontalOutline,
} from "react-icons/io5";
import { confirmSandboxPayment } from "@/actions";
import {
  detectCardBrand,
  formatCardBrandLabel,
  formatCardNumber,
  formatCurrencyMXN,
  formatExpiry,
  isExpiryValid,
  isValidLuhn,
  onlyDigits,
} from "@/utils";

interface Props {
  orderId: string;
  folio: string;
  total: number;
  stripeEnabled: boolean;
  initialFailureReason?: string | null;
}

export const OnlinePaymentGateway = ({
  orderId,
  folio,
  total,
  stripeEnabled,
  initialFailureReason = null,
}: Props) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const stripeSessionId = searchParams.get("stripe_session_id");
  const paymentCancelled = searchParams.get("payment") === "cancelled";

  const [showSimulator, setShowSimulator] = useState(!stripeEnabled);
  const [activeTab, setActiveTab] = useState<"CARD" | "SPEI">("CARD");
  const [busy, setBusy] = useState(false);
  const [verifyingStripe, setVerifyingStripe] = useState(Boolean(stripeSessionId));

  const [holderName, setHolderName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");

  const [otpChallenge, setOtpChallenge] = useState<{
    brand: string;
    last4: string;
  } | null>(null);
  const [otpCode, setOtpCode] = useState("");

  const [errorMsg, setErrorMsg] = useState<string | null>(initialFailureReason);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    setErrorMsg(initialFailureReason);
  }, [initialFailureReason]);

  useEffect(() => {
    if (!stripeSessionId) return;
    let active = true;

    const verifyReturn = async () => {
      setVerifyingStripe(true);
      try {
        const res = await fetch("/api/payments/stripe/verify-session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId, sessionId: stripeSessionId }),
        });
        const data = (await res.json()) as { ok?: boolean; message?: string };
        if (!active) return;
        if (res.ok && data.ok) {
          setSuccessMsg(data.message || "Pago verificado correctamente.");
          setErrorMsg(null);
          router.replace(`/orders/${orderId}`);
          router.refresh();
        } else {
          setErrorMsg(data.message || "No se pudo verificar el pago de Stripe.");
        }
      } catch {
        if (active) setErrorMsg("Error de red al verificar tu pago con Stripe.");
      } finally {
        if (active) setVerifyingStripe(false);
      }
    };

    void verifyReturn();
    return () => {
      active = false;
    };
  }, [orderId, stripeSessionId, router]);

  const rawDigits = onlyDigits(cardNumber);
  const detectedBrand = detectCardBrand(rawDigits);
  const isDeclinedPresetCard = rawDigits === "4000000000000002";
  const is3dsPresetCard = rawDigits === "5555555555554444";

  const applyPresetCard = (preset: "APPROVED" | "DECLINED" | "3DS") => {
    setErrorMsg(null);
    setOtpChallenge(null);
    setOtpCode("");
    if (!holderName.trim()) {
      setHolderName("Cliente Delfi Prueba");
    }
    if (preset === "APPROVED") {
      setCardNumber("4242 4242 4242 4242");
      setExpiry("12/28");
      setCvv("123");
    } else if (preset === "DECLINED") {
      setCardNumber("4000 0000 0000 0002");
      setExpiry("12/28");
      setCvv("123");
    } else {
      setCardNumber("5555 5555 5555 4444");
      setExpiry("12/28");
      setCvv("456");
    }
  };

  const handleStripeCheckout = async () => {
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/payments/stripe/create-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId }),
      });
      const data = (await res.json()) as { ok?: boolean; url?: string; message?: string };
      if (!res.ok || !data.ok || !data.url) {
        setErrorMsg(data.message || "No se pudo abrir Stripe Checkout.");
        setShowSimulator(true);
        setBusy(false);
        return;
      }
      window.location.href = data.url;
    } catch {
      setErrorMsg("Error de conexión al iniciar Stripe Checkout.");
      setBusy(false);
    }
  };

  const executeSandboxCardCharge = async (used3ds = false) => {
    const cleanDigits = onlyDigits(cardNumber);
    const last4 = cleanDigits.slice(-4);
    const brand = detectedBrand === "unknown" ? "visa" : detectedBrand;

    setBusy(true);
    setErrorMsg(null);

    if (isDeclinedPresetCard) {
      const resp = await confirmSandboxPayment({
        orderId,
        channel: "CARD",
        outcome: "DECLINED",
        cardBrand: "visa",
        cardLast4: "0002",
        holderName: holderName.trim(),
        failureReason: "Tarjeta rechazada por el banco emisor: fondos insuficientes (código 51).",
      });
      setBusy(false);
      setErrorMsg(resp.message);
      router.refresh();
      return;
    }

    const resp = await confirmSandboxPayment({
      orderId,
      channel: "CARD",
      outcome: "APPROVED",
      cardBrand: brand,
      cardLast4: last4,
      holderName: holderName.trim(),
      used3ds,
    });

    setBusy(false);
    if (!resp.ok) {
      setErrorMsg(resp.message);
      return;
    }

    setOtpChallenge(null);
    setSuccessMsg(resp.message);
    router.refresh();
  };

  const handleCardSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanHolder = holderName.trim();
    const cleanDigits = onlyDigits(cardNumber);
    const cleanCvv = onlyDigits(cvv);

    if (cleanHolder.length < 3) {
      setErrorMsg("Ingresa el nombre del titular de la tarjeta.");
      return;
    }

    if (!isDeclinedPresetCard && !isValidLuhn(cleanDigits)) {
      setErrorMsg("El número de tarjeta no es válido (revisa los dígitos o usa un chip de prueba).");
      return;
    }

    if (!isExpiryValid(expiry)) {
      setErrorMsg("Ingresa una vigencia válida en formato MM/AA no vencida.");
      return;
    }

    const minCvv = detectedBrand === "amex" ? 4 : 3;
    if (cleanCvv.length < minCvv) {
      setErrorMsg(`Ingresa un CVV válido de ${minCvv} dígitos.`);
      return;
    }

    if (is3dsPresetCard && !otpChallenge) {
      setOtpChallenge({ brand: "mastercard", last4: cleanDigits.slice(-4) });
      setOtpCode("");
      return;
    }

    await executeSandboxCardCharge(false);
  };

  const handleConfirm3dsOtp = async () => {
    if (otpCode.trim() !== "123456") {
      setErrorMsg("Código 3D Secure incorrecto. Usa el código de prueba 123456.");
      return;
    }
    await executeSandboxCardCharge(true);
  };

  const handleSpeiConfirm = async () => {
    setBusy(true);
    setErrorMsg(null);
    const resp = await confirmSandboxPayment({
      orderId,
      channel: "SPEI",
      outcome: "APPROVED",
      cardBrand: "spei",
      cardLast4: "SPEI",
    });
    setBusy(false);
    if (!resp.ok) {
      setErrorMsg(resp.message);
      return;
    }
    setSuccessMsg(resp.message);
    router.refresh();
  };

  if (verifyingStripe) {
    return (
      <div className="mt-4 rounded-2xl border border-neutral-200 bg-neutral-50 p-4 text-sm font-semibold text-neutral-800">
        Verificando cobro con Stripe en modo prueba...
      </div>
    );
  }

  return (
    <div className="mt-4 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 pb-3">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-neutral-950 flex items-center gap-1.5">
            <IoLockClosedOutline className="w-4 h-4 text-emerald-700" />
            Pago electrónico seguro · {formatCurrencyMXN(total)}
          </h3>
          <p className="text-xs text-neutral-500 mt-0.5">
            {stripeEnabled
              ? "Stripe Test Mode activo + Simulador interactivo disponible"
              : "Simulador interactivo realista (PCI-DSS: nunca guardamos número completo ni CVV)"}
          </p>
        </div>

        {stripeEnabled && (
          <button
            type="button"
            onClick={() => setShowSimulator((prev) => !prev)}
            className="min-h-[44px] rounded-full border border-neutral-300 px-3.5 py-2 text-xs font-semibold text-neutral-800 hover:bg-neutral-50"
          >
            {showSimulator ? "Usar Stripe Test" : "Probar en Simulador"}
          </button>
        )}
      </div>

      {paymentCancelled && !errorMsg && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-medium text-amber-900">
          El pago en Stripe fue cancelado antes de completarse. Puedes reintentar o usar el simulador.
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          data-testid="payment-error-alert"
          className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs sm:text-sm font-semibold text-red-800"
        >
          {errorMsg}
        </div>
      )}

      {successMsg && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs sm:text-sm font-semibold text-emerald-900 flex items-center gap-2"
        >
          <IoCheckmarkCircleOutline className="w-5 h-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {stripeEnabled && (
        <button
          type="button"
          disabled={busy}
          onClick={handleStripeCheckout}
          className="btn-primary w-full min-h-[48px] rounded-full py-3 px-4 text-sm font-bold flex items-center justify-center gap-2 disabled:bg-neutral-400"
        >
          <IoCardOutline className="w-5 h-5" />
          {busy ? "Abriendo Stripe Checkout..." : `Pagar ${formatCurrencyMXN(total)} con Stripe (Modo Prueba)`}
        </button>
      )}

      {showSimulator && (
        <div className="space-y-4">
          {/* Tabs Tarjeta vs SPEI */}
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-neutral-100 p-1">
            <button
              type="button"
              onClick={() => {
                setActiveTab("CARD");
                setOtpChallenge(null);
              }}
              className={`min-h-[44px] rounded-lg px-3 py-2 text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all ${
                activeTab === "CARD"
                  ? "bg-neutral-950 text-white shadow-sm"
                  : "text-neutral-700 hover:text-neutral-950"
              }`}
            >
              <IoCardOutline className="w-4 h-4" />
              Tarjeta Crédito / Débito
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab("SPEI");
                setOtpChallenge(null);
              }}
              className={`min-h-[44px] rounded-lg px-3 py-2 text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all ${
                activeTab === "SPEI"
                  ? "bg-neutral-950 text-white shadow-sm"
                  : "text-neutral-700 hover:text-neutral-950"
              }`}
            >
              <IoSwapHorizontalOutline className="w-4 h-4" />
              SPEI simulado
            </button>
          </div>

          {activeTab === "CARD" ? (
            <div className="space-y-4">
              <div>
                <p className="text-xs font-semibold text-neutral-700 mb-2">
                  Autocompletar tarjeta de prueba:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    data-testid="preset-card-approved"
                    onClick={() => applyPresetCard("APPROVED")}
                    className="min-h-[44px] rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-900 hover:bg-emerald-100 text-left"
                  >
                    ✅ Visa Aprobada (4242)
                  </button>
                  <button
                    type="button"
                    data-testid="preset-card-declined"
                    onClick={() => applyPresetCard("DECLINED")}
                    className="min-h-[44px] rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs font-bold text-red-900 hover:bg-red-100 text-left"
                  >
                    ❌ Rechazada (Fondos insuf.)
                  </button>
                  <button
                    type="button"
                    data-testid="preset-card-3ds"
                    onClick={() => applyPresetCard("3DS")}
                    className="min-h-[44px] rounded-xl border border-blue-300 bg-blue-50 px-3 py-2 text-xs font-bold text-blue-900 hover:bg-blue-100 text-left"
                  >
                    🔐 Mastercard 3D Secure
                  </button>
                </div>
              </div>

              {otpChallenge ? (
                <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 space-y-3">
                  <div className="flex items-center gap-2 text-blue-950 font-bold text-sm">
                    <IoShieldCheckmarkOutline className="w-5 h-5 text-blue-700" />
                    Verificación Bancaria 3D Secure ({formatCardBrandLabel(otpChallenge.brand)} •••• {otpChallenge.last4})
                  </div>
                  <p className="text-xs text-blue-900">
                    Para aprobar el cobro por <strong>{formatCurrencyMXN(total)}</strong>, ingresa el código OTP bancario de prueba: <strong>123456</strong>.
                  </p>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(onlyDigits(e.target.value).slice(0, 6))}
                    placeholder="Código OTP (123456)"
                    className="w-full min-h-[44px] rounded-xl border border-blue-300 bg-white px-3.5 py-2.5 text-base font-bold tracking-widest text-neutral-950 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleConfirm3dsOtp}
                      className="min-h-[44px] rounded-full bg-blue-700 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-blue-800 disabled:bg-neutral-400"
                    >
                      {busy ? "Validando..." : "Autorizar 3DS"}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setOtpChallenge(null)}
                      className="min-h-[44px] rounded-full border border-neutral-300 bg-white px-4 py-2.5 text-xs sm:text-sm font-semibold text-neutral-700 hover:bg-neutral-50"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleCardSubmit} className="space-y-3">
                  <div>
                    <label
                      htmlFor="cardHolder"
                      className="block text-xs font-semibold text-neutral-700 mb-1"
                    >
                      Titular de la tarjeta
                    </label>
                    <input
                      id="cardHolder"
                      type="text"
                      value={holderName}
                      onChange={(e) => setHolderName(e.target.value)}
                      placeholder="Nombre completo como en la tarjeta"
                      autoComplete="off"
                      className="w-full min-h-[44px] rounded-xl border border-neutral-300 bg-neutral-50 px-3.5 py-2.5 text-base text-neutral-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900"
                      required
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label
                        htmlFor="cardNumber"
                        className="text-xs font-semibold text-neutral-700"
                      >
                        Número de tarjeta (Crédito o Débito)
                      </label>
                      {rawDigits.length > 0 && (
                        <span className="rounded-full bg-neutral-900 px-2 py-0.5 text-[11px] font-bold text-white">
                          {formatCardBrandLabel(detectedBrand)}
                        </span>
                      )}
                    </div>
                    <input
                      id="cardNumber"
                      type="text"
                      inputMode="numeric"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                      placeholder="4242 4242 4242 4242"
                      autoComplete="off"
                      className="w-full min-h-[44px] rounded-xl border border-neutral-300 bg-neutral-50 px-3.5 py-2.5 text-base font-mono tracking-wider text-neutral-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="cardExpiry"
                        className="block text-xs font-semibold text-neutral-700 mb-1"
                      >
                        Vigencia (MM/AA)
                      </label>
                      <input
                        id="cardExpiry"
                        type="text"
                        inputMode="numeric"
                        maxLength={5}
                        value={expiry}
                        onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                        placeholder="12/28"
                        autoComplete="off"
                        className="w-full min-h-[44px] rounded-xl border border-neutral-300 bg-neutral-50 px-3.5 py-2.5 text-base font-mono text-neutral-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900"
                        required
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="cardCvv"
                        className="block text-xs font-semibold text-neutral-700 mb-1"
                      >
                        CVV
                      </label>
                      <input
                        id="cardCvv"
                        type="password"
                        inputMode="numeric"
                        maxLength={4}
                        value={cvv}
                        onChange={(e) => setCvv(onlyDigits(e.target.value).slice(0, 4))}
                        placeholder="123"
                        autoComplete="off"
                        className="w-full min-h-[44px] rounded-xl border border-neutral-300 bg-neutral-50 px-3.5 py-2.5 text-base font-mono text-neutral-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900"
                        required
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={busy}
                    data-testid="submit-sandbox-card"
                    className="btn-primary w-full min-h-[48px] rounded-full py-3 px-4 text-sm font-bold disabled:bg-neutral-400"
                  >
                    {busy ? "Procesando pago..." : `Pagar ${formatCurrencyMXN(total)} ahora`}
                  </button>
                </form>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 space-y-3 text-xs sm:text-sm">
              <p className="font-bold text-neutral-900">
                Transferencia SPEI instantánea (Simulación controlada)
              </p>
              <div className="space-y-1 text-neutral-700">
                <p><strong>CLABE prueba:</strong> <span className="font-mono">012 180 00198765432 1</span></p>
                <p><strong>Beneficiario:</strong> Delfi Store Tlapa</p>
                <p><strong>Referencia única:</strong> <span className="font-mono font-bold">SPEI-{folio}</span></p>
                <p><strong>Importe exacto:</strong> {formatCurrencyMXN(total)}</p>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={handleSpeiConfirm}
                className="btn-primary w-full min-h-[48px] rounded-full py-3 px-4 text-sm font-bold disabled:bg-neutral-400"
              >
                {busy ? "Validando transferencia..." : "Confirmar transferencia SPEI simulada"}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
