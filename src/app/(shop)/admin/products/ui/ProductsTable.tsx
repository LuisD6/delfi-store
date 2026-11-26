'use client';

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { deleteProduct, toggleProductActive } from "@/actions";
import { formatSizeLabel, resolveProductImage } from "@/utils";

interface Product {
  id: string;
  title: string;
  price: number;
  inStock: number;
  sizes: string[];
  slug: string;
  gender: string;
  isActive: boolean;
  images: string[];
}

interface Props {
  products: Product[];
}

export const ProductsTable = ({ products }: Props) => {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const onToggleActive = async (productId: string, currentActive: boolean) => {
    setBusyId(productId);
    setFeedback(null);
    const resp = await toggleProductActive(productId, !currentActive);
    setBusyId(null);
    if (resp.ok) {
      router.refresh();
    } else {
      setFeedback({ ok: false, text: resp.message || "No se pudo cambiar el estado" });
    }
  };

  const onDelete = async (productId: string) => {
    setBusyId(productId);
    setFeedback(null);
    const resp = await deleteProduct(productId);
    setBusyId(null);
    setConfirmDeleteId(null);
    setFeedback({ ok: resp.ok, text: resp.message });
    if (resp.ok) {
      router.refresh();
    }
  };

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("es-MX", {
      style: "currency",
      currency: "MXN",
    }).format(value);

  const getGenderLabel = (gender: string) => {
    switch (gender) {
      case "men":
        return "Hombre";
      case "women":
        return "Mujer";
      case "kid":
        return "Niño";
      case "unisex":
        return "Unisex";
      default:
        return gender;
    }
  };

  return (
    <div className="space-y-3">
      {feedback && (
        <div
          className={`rounded-xl p-3 text-xs sm:text-sm font-semibold border ${
            feedback.ok
              ? "bg-green-50 border-green-200 text-green-800"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="overflow-x-auto bg-white rounded-2xl shadow-sm border border-neutral-200">
        {products.length === 0 ? (
          <div className="text-center py-12 text-gray-500 font-medium bg-gray-50">
            No hay productos en el catálogo con ese filtro.
          </div>
        ) : (
          <table className="min-w-full text-left">
            <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-700 text-xs uppercase">
              <tr>
                <th scope="col" className="font-bold px-4 py-3.5">Imagen</th>
                <th scope="col" className="font-bold px-4 py-3.5">Producto</th>
                <th scope="col" className="font-bold px-4 py-3.5">Precio</th>
                <th scope="col" className="font-bold px-4 py-3.5">Género</th>
                <th scope="col" className="font-bold px-4 py-3.5">Stock</th>
                <th scope="col" className="font-bold px-4 py-3.5">Tallas</th>
                <th scope="col" className="font-bold px-4 py-3.5">Estado</th>
                <th scope="col" className="font-bold px-4 py-3.5">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {products.map((product) => {
                const imageSrc = resolveProductImage(product.images[0]);

                return (
                  <tr
                    key={product.id}
                    className="hover:bg-neutral-50/60 transition-colors"
                  >
                    <td className="px-4 py-3 whitespace-nowrap">
                      <Link href={`/product/${product.slug}`}>
                        <Image
                          src={imageSrc}
                          alt={product.title}
                          width={56}
                          height={56}
                          style={{ width: "56px", height: "56px" }}
                          className="rounded-lg object-contain bg-neutral-50 border border-neutral-100"
                        />
                      </Link>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm font-semibold text-neutral-900">
                      <Link
                        href={`/admin/product/${product.slug}`}
                        className="hover:underline"
                      >
                        {product.title}
                      </Link>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm font-bold text-neutral-950">
                      {formatCurrency(product.price)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-xs sm:text-sm text-neutral-600">
                      {getGenderLabel(product.gender)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-xs sm:text-sm font-medium text-neutral-800">
                      {product.inStock} uds
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-xs text-neutral-600 font-mono">
                      {product.sizes.map(formatSizeLabel).join(", ") || "N/A"}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-xs">
                      <button
                        type="button"
                        disabled={busyId === product.id}
                        onClick={() => onToggleActive(product.id, product.isActive)}
                        className={`rounded-full px-3 py-1 text-xs font-bold border transition-colors ${
                          product.isActive
                            ? "bg-green-50 text-green-700 border-green-200 hover:bg-green-100"
                            : "bg-gray-100 text-gray-600 border-gray-300 hover:bg-gray-200"
                        }`}
                      >
                        {busyId === product.id
                          ? "..."
                          : product.isActive
                          ? "Activo"
                          : "Oculto"}
                      </button>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-xs">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/admin/product/${product.slug}`}
                          className="rounded-full border border-neutral-300 px-3 py-1 font-semibold text-neutral-800 hover:bg-neutral-100"
                        >
                          Editar
                        </Link>
                        {confirmDeleteId === product.id ? (
                          <>
                            <button
                              type="button"
                              disabled={busyId === product.id}
                              onClick={() => onDelete(product.id)}
                              className="rounded-full bg-red-600 px-3 py-1 font-bold text-white hover:bg-red-700"
                            >
                              Confirmar
                            </button>
                            <button
                              type="button"
                              disabled={busyId === product.id}
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded-full border border-neutral-300 px-3 py-1 font-semibold text-neutral-700"
                            >
                              No
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            disabled={busyId === product.id}
                            onClick={() => setConfirmDeleteId(product.id)}
                            className="rounded-full border border-red-200 px-3 py-1 font-semibold text-red-700 hover:bg-red-50"
                          >
                            Eliminar
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
