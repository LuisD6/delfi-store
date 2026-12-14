"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { recordStockMovement } from "@/actions";
import { formatSizeLabel } from "@/utils";

interface VariantRow {
  id: string;
  productId: string;
  productTitle: string;
  categoryName: string;
  isActive: boolean;
  size: string;
  sku: string;
  barcode: string;
  stock: number;
  reserved: number;
  weightGrams: number;
}

interface MovementRow {
  id: string;
  productTitle: string;
  sku: string;
  size: string;
  type: string;
  quantity: number;
  previousStock: number;
  newStock: number;
  note: string;
  createdBy: string;
  createdAt: string;
}

interface Props {
  summary: {
    totalSkus: number;
    totalUnits: number;
    lowStockCount: number;
    outOfStockCount: number;
  };
  variants: VariantRow[];
  movements: MovementRow[];
}

const MOVEMENT_LABELS: Record<string, { label: string; cls: string }> = {
  INITIAL_BALANCE: { label: "Saldo inicial", cls: "bg-neutral-100 text-neutral-700" },
  PURCHASE_IN: { label: "Entrada compra", cls: "bg-emerald-50 text-emerald-800" },
  WEB_SALE_OUT: { label: "Venta Web", cls: "bg-blue-50 text-blue-800" },
  POS_SALE_OUT: { label: "Venta POS", cls: "bg-indigo-50 text-indigo-800" },
  CANCEL_RESTORE: { label: "Cancelación", cls: "bg-amber-50 text-amber-800" },
  RETURN_IN: { label: "Devolución", cls: "bg-teal-50 text-teal-800" },
  ADJUSTMENT: { label: "Ajuste", cls: "bg-slate-100 text-slate-800" },
  SHRINKAGE: { label: "Merma", cls: "bg-red-50 text-red-700" },
};

export const InventoryKardexClient = ({ summary, variants, movements }: Props) => {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [onlyLow, setOnlyLow] = useState(false);
  const [activeVariant, setActiveVariant] = useState<VariantRow | null>(null);
  const [movType, setMovType] = useState<
    "PURCHASE_IN" | "RETURN_IN" | "ADJUSTMENT" | "SHRINKAGE"
  >("PURCHASE_IN");
  const [qty, setQty] = useState("5");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const filteredVariants = useMemo(() => {
    const q = search.trim().toLowerCase();
    return variants.filter((v) => {
      if (onlyLow && v.stock > 3) return false;
      if (!q) return true;
      return (
        v.productTitle.toLowerCase().includes(q) ||
        v.sku.toLowerCase().includes(q) ||
        v.barcode.toLowerCase().includes(q) ||
        v.categoryName.toLowerCase().includes(q)
      );
    });
  }, [variants, search, onlyLow]);

  const handleSaveMovement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeVariant) return;
    setBusy(true);
    setFeedback(null);

    const res = await recordStockMovement({
      variantId: activeVariant.id,
      type: movType,
      quantity: Number(qty),
      note,
    });

    setBusy(false);
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      setActiveVariant(null);
      setNote("");
      router.refresh();
    }
  };

  return (
    <div className="mt-4 space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-bold uppercase text-neutral-500">SKUs Activos</p>
          <p className="text-2xl font-bold text-neutral-950 mt-1">{summary.totalSkus}</p>
        </div>
        <div className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-bold uppercase text-neutral-500">Unidades totales</p>
          <p className="text-2xl font-bold text-neutral-950 mt-1">{summary.totalUnits}</p>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 shadow-sm">
          <p className="text-[11px] font-bold uppercase text-amber-700">Stock bajo (&le; 3)</p>
          <p className="text-2xl font-bold text-amber-900 mt-1">{summary.lowStockCount}</p>
        </div>
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 shadow-sm">
          <p className="text-[11px] font-bold uppercase text-red-700">Agotados (0)</p>
          <p className="text-2xl font-bold text-red-900 mt-1">{summary.outOfStockCount}</p>
        </div>
      </div>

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

      {activeVariant && (
        <form
          onSubmit={handleSaveMovement}
          className="rounded-2xl border border-neutral-900 bg-neutral-50 p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-neutral-950">
              Movimiento Kardex · {activeVariant.productTitle} ({formatSizeLabel(activeVariant.size)}) — SKU{" "}
              <span className="font-mono">{activeVariant.sku}</span> (Stock actual: {activeVariant.stock})
            </h3>
            <button
              type="button"
              onClick={() => setActiveVariant(null)}
              className="text-xs font-bold text-neutral-600 hover:underline"
            >
              Cancelar
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="movType" className="block text-xs font-bold text-neutral-700 mb-1">
                Tipo de movimiento
              </label>
              <select
                id="movType"
                value={movType}
                onChange={(e) =>
                  setMovType(
                    e.target.value as "PURCHASE_IN" | "RETURN_IN" | "ADJUSTMENT" | "SHRINKAGE"
                  )
                }
                className="w-full min-h-[42px] rounded-xl border border-neutral-300 bg-white px-3 text-sm"
              >
                <option value="PURCHASE_IN">Entrada proveedor (+)</option>
                <option value="RETURN_IN">Reingreso devolución (+)</option>
                <option value="ADJUSTMENT">Ajuste manual (+/-)</option>
                <option value="SHRINKAGE">Merma / daño (-)</option>
              </select>
            </div>
            <div>
              <label htmlFor="movQty" className="block text-xs font-bold text-neutral-700 mb-1">
                Cantidad
              </label>
              <input
                id="movQty"
                type="number"
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                required
                className="w-full min-h-[42px] rounded-xl border border-neutral-300 bg-white px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="movNote" className="block text-xs font-bold text-neutral-700 mb-1">
                Motivo / Referencia
              </label>
              <input
                id="movNote"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Ej. Resurtido factura #F-104"
                required
                minLength={3}
                className="w-full min-h-[42px] rounded-xl border border-neutral-300 bg-white px-3 text-sm"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={busy}
            className="btn-primary rounded-full px-5 py-2 text-xs font-bold"
          >
            {busy ? "Guardando asiento..." : "Registrar movimiento en Kardex"}
          </button>
        </form>
      )}

      {/* Filtros SKUs */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por producto, SKU o código de barras..."
          className="flex-1 min-h-[44px] rounded-xl border border-neutral-300 bg-white px-4 text-sm"
        />
        <label className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl border border-neutral-300 bg-white text-xs font-bold cursor-pointer">
          <input
            type="checkbox"
            checked={onlyLow}
            onChange={(e) => setOnlyLow(e.target.checked)}
            className="w-4 h-4 accent-neutral-950"
          />
          Solo stock bajo (&le; 3)
        </label>
      </div>

      {/* Tabla SKUs */}
      <div className="overflow-x-auto bg-white rounded-2xl border border-neutral-200 shadow-sm">
        <table className="min-w-full text-left text-xs sm:text-sm">
          <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 uppercase text-[11px]">
            <tr>
              <th className="px-4 py-3">SKU / Código</th>
              <th className="px-4 py-3">Producto</th>
              <th className="px-4 py-3">Talla</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Peso</th>
              <th className="px-4 py-3">Kardex</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {filteredVariants.slice(0, 60).map((v) => (
              <tr key={v.id} className="hover:bg-neutral-50/70">
                <td className="px-4 py-3 font-mono text-xs">
                  <p className="font-bold text-neutral-900">{v.sku}</p>
                  <p className="text-[11px] text-neutral-500">{v.barcode}</p>
                </td>
                <td className="px-4 py-3">
                  <p className="font-semibold text-neutral-900">{v.productTitle}</p>
                  <p className="text-[11px] text-neutral-500">{v.categoryName}</p>
                </td>
                <td className="px-4 py-3 font-semibold">{formatSizeLabel(v.size)}</td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      v.stock === 0
                        ? "bg-red-100 text-red-700"
                        : v.stock <= 3
                        ? "bg-amber-100 text-amber-800"
                        : "bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    {v.stock}
                  </span>
                </td>
                <td className="px-4 py-3 text-neutral-600">{v.weightGrams} g</td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveVariant(v);
                      setMovType("PURCHASE_IN");
                      setQty("5");
                    }}
                    className="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs font-bold text-neutral-900 hover:bg-neutral-950 hover:text-white transition-colors"
                  >
                    Ajustar / Entrada
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Historial Inmutable Kardex */}
      <div className="space-y-2">
        <h2 className="text-base font-bold text-neutral-950">
          Últimos movimientos del Kardex inmutable
        </h2>
        <div className="overflow-x-auto bg-white rounded-2xl border border-neutral-200 shadow-sm">
          <table className="min-w-full text-left text-xs">
            <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 uppercase text-[11px]">
              <tr>
                <th className="px-4 py-3">Fecha</th>
                <th className="px-4 py-3">Tipo</th>
                <th className="px-4 py-3">SKU / Producto</th>
                <th className="px-4 py-3">Mov.</th>
                <th className="px-4 py-3">Saldo</th>
                <th className="px-4 py-3">Nota</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {movements.map((m) => {
                const badge = MOVEMENT_LABELS[m.type] || {
                  label: m.type,
                  cls: "bg-gray-100 text-gray-800",
                };
                return (
                  <tr key={m.id}>
                    <td className="px-4 py-2.5 whitespace-nowrap text-neutral-500">
                      {new Intl.DateTimeFormat("es-MX", {
                        dateStyle: "short",
                        timeStyle: "short",
                      }).format(new Date(m.createdAt))}
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap">
                      <span className={`rounded-full px-2 py-0.5 font-bold ${badge.cls}`}>
                        {badge.label}
                      </span>
                    </td>
                    <td className="px-4 py-2.5">
                      <p className="font-semibold text-neutral-900">{m.productTitle}</p>
                      <p className="font-mono text-[11px] text-neutral-500">{m.sku}</p>
                    </td>
                    <td
                      className={`px-4 py-2.5 font-bold ${
                        m.quantity > 0 ? "text-emerald-700" : "text-red-700"
                      }`}
                    >
                      {m.quantity > 0 ? `+${m.quantity}` : m.quantity}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-neutral-700">
                      {m.previousStock} &rarr; <strong>{m.newStock}</strong>
                    </td>
                    <td className="px-4 py-2.5 text-neutral-600">{m.note}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
