"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CouponType } from "@prisma/client";
import { createCoupon, toggleCouponActive } from "@/actions";

interface CouponRow {
  id: string;
  code: string;
  description: string;
  type: CouponType;
  value: number;
  minOrderAmount: number;
  maxUses: number | null;
  usedCount: number;
  isActive: boolean;
}

interface Props {
  initialCoupons: CouponRow[];
}

export const CouponsManager = ({ initialCoupons }: Props) => {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<CouponType>("PERCENTAGE");
  const [value, setValue] = useState("15");
  const [minOrderAmount, setMinOrderAmount] = useState("250");
  const [maxUses, setMaxUses] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);

    const res = await createCoupon({
      code,
      description,
      type,
      value: Number(value) || 0,
      minOrderAmount: Number(minOrderAmount) || 0,
      maxUses: maxUses.trim() ? Number(maxUses) : null,
    });

    setBusy(false);
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      setCode("");
      setDescription("");
      setMaxUses("");
      router.refresh();
    }
  };

  const handleToggle = async (id: string) => {
    setBusy(true);
    const res = await toggleCouponActive(id);
    setBusy(false);
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      router.refresh();
    }
  };

  return (
    <div className="mt-4 space-y-6">
      {feedback && (
        <div
          className={`rounded-xl px-4 py-3 text-sm font-semibold border ${
            feedback.ok
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <form
        onSubmit={handleCreate}
        className="bg-white rounded-2xl border border-neutral-200 p-5 shadow-sm space-y-4"
      >
        <h2 className="text-base font-bold text-neutral-950">Nuevo cupón promocional</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div>
            <label htmlFor="couponCode" className="block text-xs font-bold text-neutral-700 mb-1">
              Código
            </label>
            <input
              id="couponCode"
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="EJ. VERANO15"
              maxLength={24}
              required
              className="w-full min-h-[42px] rounded-xl border border-neutral-300 bg-neutral-50 px-3 text-sm uppercase"
            />
          </div>

          <div>
            <label htmlFor="couponType" className="block text-xs font-bold text-neutral-700 mb-1">
              Tipo de beneficio
            </label>
            <select
              id="couponType"
              value={type}
              onChange={(e) => setType(e.target.value as CouponType)}
              className="w-full min-h-[42px] rounded-xl border border-neutral-300 bg-white px-3 text-sm"
            >
              <option value="PERCENTAGE">Porcentaje (%)</option>
              <option value="FIXED">Monto fijo (MXN)</option>
              <option value="FREE_SHIPPING">Envío local gratis</option>
            </select>
          </div>

          <div>
            <label htmlFor="couponVal" className="block text-xs font-bold text-neutral-700 mb-1">
              Valor {type === "PERCENTAGE" ? "(%)" : type === "FIXED" ? "(MXN)" : "(Opcional 0)"}
            </label>
            <input
              id="couponVal"
              type="number"
              step="0.01"
              min={0}
              disabled={type === "FREE_SHIPPING"}
              value={type === "FREE_SHIPPING" ? "0" : value}
              onChange={(e) => setValue(e.target.value)}
              className="w-full min-h-[42px] rounded-xl border border-neutral-300 bg-neutral-50 px-3 text-sm disabled:opacity-60"
            />
          </div>

          <div>
            <label htmlFor="couponMin" className="block text-xs font-bold text-neutral-700 mb-1">
              Compra mínima (MXN)
            </label>
            <input
              id="couponMin"
              type="number"
              step="0.01"
              min={0}
              value={minOrderAmount}
              onChange={(e) => setMinOrderAmount(e.target.value)}
              className="w-full min-h-[42px] rounded-xl border border-neutral-300 bg-neutral-50 px-3 text-sm"
            />
          </div>

          <div>
            <label htmlFor="couponMax" className="block text-xs font-bold text-neutral-700 mb-1">
              Límite de usos (vacío = ilimitado)
            </label>
            <input
              id="couponMax"
              type="number"
              min={1}
              value={maxUses}
              onChange={(e) => setMaxUses(e.target.value)}
              placeholder="Ilimitado"
              className="w-full min-h-[42px] rounded-xl border border-neutral-300 bg-neutral-50 px-3 text-sm"
            />
          </div>

          <div>
            <label htmlFor="couponDesc" className="block text-xs font-bold text-neutral-700 mb-1">
              Descripción
            </label>
            <input
              id="couponDesc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ej. Descuento especial de temporada"
              maxLength={140}
              required
              className="w-full min-h-[42px] rounded-xl border border-neutral-300 bg-neutral-50 px-3 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={busy}
          className="btn-primary rounded-full px-6 py-2.5 text-sm font-bold disabled:bg-neutral-400"
        >
          {busy ? "Guardando..." : "Crear cupón"}
        </button>
      </form>

      <div className="overflow-x-auto bg-white rounded-2xl border border-neutral-200 shadow-sm">
        <table className="min-w-full text-left text-xs sm:text-sm">
          <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 uppercase text-[11px]">
            <tr>
              <th className="px-4 py-3">Código</th>
              <th className="px-4 py-3">Beneficio</th>
              <th className="px-4 py-3">Mínimo</th>
              <th className="px-4 py-3">Usos</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3">Acción</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {initialCoupons.map((c) => (
              <tr key={c.id} className="hover:bg-neutral-50/60">
                <td className="px-4 py-3">
                  <p className="font-mono font-bold text-neutral-950">{c.code}</p>
                  <p className="text-xs text-neutral-500">{c.description}</p>
                </td>
                <td className="px-4 py-3 font-semibold">
                  {c.type === "PERCENTAGE"
                    ? `${c.value}%`
                    : c.type === "FIXED"
                    ? `$${c.value.toFixed(2)} MXN`
                    : "Envío gratis"}
                </td>
                <td className="px-4 py-3">${c.minOrderAmount.toFixed(2)} MXN</td>
                <td className="px-4 py-3">
                  {c.usedCount} {c.maxUses !== null ? `/ ${c.maxUses}` : ""}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      c.isActive
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-neutral-200 text-neutral-700"
                    }`}
                  >
                    {c.isActive ? "Activo" : "Inactivo"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleToggle(c.id)}
                    className="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs font-bold text-neutral-800 hover:bg-neutral-100"
                  >
                    {c.isActive ? "Desactivar" : "Activar"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
