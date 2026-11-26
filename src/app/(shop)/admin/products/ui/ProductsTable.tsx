'use client';

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toggleProductActive } from "@/actions";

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

  const onToggleActive = async (productId: string, currentActive: boolean) => {
    setBusyId(productId);
    const resp = await toggleProductActive(productId, !currentActive);
    setBusyId(null);
    if (resp.ok) {
      router.refresh();
    }
  };
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("es-MX", {
      style: "currency",
      currency: "MXN",
    }).format(value);
  };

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
    <div className="overflow-x-auto bg-white rounded-xl shadow border border-gray-100">
      {products.length === 0 ? (
        <div className="text-center py-12 text-gray-500 font-medium bg-gray-50">
          No hay productos en el catálogo.
        </div>
      ) : (
        <table className="min-w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-100 text-gray-700">
            <tr>
              <th scope="col" className="text-sm font-semibold px-6 py-4">Imagen</th>
              <th scope="col" className="text-sm font-semibold px-6 py-4">Título del Producto</th>
              <th scope="col" className="text-sm font-semibold px-6 py-4">Precio</th>
              <th scope="col" className="text-sm font-semibold px-6 py-4">Género</th>
              <th scope="col" className="text-sm font-semibold px-6 py-4">Inventario</th>
              <th scope="col" className="text-sm font-semibold px-6 py-4">Tallas</th>
              <th scope="col" className="text-sm font-semibold px-6 py-4">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {products.map((product) => {
              const imageSrc = product.images[0]
                ? product.images[0].startsWith("http")
                  ? product.images[0]
                  : `/products/${product.images[0]}`
                : "/imgs/starman_750x750.png";

              return (
                <tr
                  key={product.id}
                  className="hover:bg-gray-50/50 transition-colors"
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Link href={`/product/${product.slug}`}>
                      <Image
                        src={imageSrc}
                        alt={product.title}
                        width={60}
                        height={60}
                        style={{
                          width: "60px",
                          height: "60px",
                        }}
                        className="rounded object-cover border border-gray-100"
                      />
                    </Link>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                    <Link
                      href={`/admin/product/${product.slug}`}
                      className="hover:text-blue-600 hover:underline transition-colors"
                    >
                      {product.title}
                    </Link>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-blue-700">
                    {formatCurrency(product.price)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {getGenderLabel(product.gender)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-800">
                    {product.inStock} uds
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-mono">
                    {product.sizes.join(", ") || "N/A"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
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
                        ? "Activo (Desactivar)"
                        : "Inactivo (Activar)"}
                    </button>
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
