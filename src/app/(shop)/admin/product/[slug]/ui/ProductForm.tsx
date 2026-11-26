'use client';

import { createUpdateProduct, deleteProduct } from "@/actions";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { IoArrowBackOutline } from "react-icons/io5";

interface Category {
  id: string;
  name: string;
}

interface ProductImage {
  id: number;
  url: string;
}

interface Product {
  id: string;
  title: string;
  description: string;
  inStock: number;
  price: number;
  sizes: string[];
  slug: string;
  tags: string[];
  gender: string;
  categoryId: string;
  images: string[];
  ProductImage?: ProductImage[];
}

interface Props {
  product: Product | null;
  categories: Category[];
}

import { formatSizeLabel, resolveProductImage } from "@/utils";

const sizesList = [
  "XS",
  "S",
  "M",
  "L",
  "XL",
  "XXL",
  "XXXL",
  "UNICA",
  "MX_22",
  "MX_23",
  "MX_24",
  "MX_25",
  "MX_26",
  "MX_27",
  "MX_28",
  "MX_29",
  "MX_30",
];

export const ProductForm = ({ product, categories }: Props) => {
  const router = useRouter();

  // Estados de formulario
  const [title, setTitle] = useState(product?.title || "");
  const [slug, setSlug] = useState(product?.slug || "");
  const [description, setDescription] = useState(product?.description || "");
  const [price, setPrice] = useState(product?.price?.toString() || "0");
  const [inStock, setInStock] = useState(product?.inStock?.toString() || "0");
  const [gender, setGender] = useState(product?.gender || "unisex");
  const [categoryId, setCategoryId] = useState(product?.categoryId || "");
  const [tags, setTags] = useState(product?.tags?.join(", ") || "");

  // Tallas seleccionadas
  const [selectedSizes, setSelectedSizes] = useState<string[]>(product?.sizes || []);

  // Imágenes
  const [newImages, setNewImages] = useState<FileList | null>(null);
  const [existingImages, setExistingImages] = useState<ProductImage[]>(
    product?.ProductImage || []
  );
  const [imagesToDelete, setImagesToDelete] = useState<number[]>([]);

  // Feedback
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const onDeleteProduct = async () => {
    if (!product?.id) return;
    setIsDeleting(true);
    setError("");
    const resp = await deleteProduct(product.id);
    setIsDeleting(false);
    if (resp.ok) {
      router.replace("/admin/products");
      router.refresh();
    } else {
      setError(resp.message || "No se pudo eliminar el producto");
      setConfirmDelete(false);
    }
  };

  const onSizeToggle = (size: string) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  const onImageDelete = (id: number) => {
    setImagesToDelete((prev) => [...prev, id]);
    setExistingImages((prev) => prev.filter((img) => img.id !== id));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!title || !description || !price || !inStock || !gender || !categoryId) {
      setError("Todos los campos marcados con * son obligatorios");
      return;
    }

    if (selectedSizes.length === 0) {
      setError("Debes seleccionar al menos una talla");
      return;
    }

    setIsSubmitting(true);

    const formData = new FormData();
    if (product?.id) {
      formData.append("id", product.id);
    }
    formData.append("title", title);
    formData.append("slug", slug);
    formData.append("description", description);
    formData.append("price", price);
    formData.append("inStock", inStock);
    formData.append("gender", gender);
    formData.append("categoryId", categoryId);
    formData.append("tags", tags);

    // Agregar tallas seleccionadas
    selectedSizes.forEach((size) => {
      formData.append("sizes", size);
    });

    // Agregar nuevas imágenes subidas
    if (newImages) {
      for (let i = 0; i < newImages.length; i++) {
        formData.append("images", newImages[i]);
      }
    }

    // Agregar IDs de imágenes a borrar
    imagesToDelete.forEach((id) => {
      formData.append("imagesToDelete", id.toString());
    });

    const result = await createUpdateProduct(formData);

    if (result.ok) {
      router.replace("/admin/products");
      router.refresh();
    } else {
      setError(result.message || "Ocurrió un error al guardar el producto");
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={onSubmit}
      className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-white p-8 rounded-2xl shadow border border-gray-100 mt-5"
    >
      {/* Columna Izquierda: Datos del Producto */}
      <div className="flex flex-col gap-4">
        {error && (
          <div className="bg-red-100 text-red-700 p-3 rounded font-medium text-sm">
            {error}
          </div>
        )}

        <div className="flex flex-col">
          <label className="font-semibold text-gray-700 text-sm mb-1">Título del Producto *</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="p-2.5 border rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Ej: Men's Cybertruck Tee"
            required
          />
        </div>

        <div className="flex flex-col">
          <label className="font-semibold text-gray-700 text-sm mb-1">Slug (Ruta única o auto-generado)</label>
          <input
            type="text"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="p-2.5 border rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Ej: mens_cybertruck_tee"
          />
          <span className="text-[10px] text-gray-400 mt-0.5">Dejar vacío para auto-generar según el título</span>
        </div>

        <div className="flex flex-col">
          <label className="font-semibold text-gray-700 text-sm mb-1">Descripción del Producto *</label>
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="p-2.5 border rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            placeholder="Escribe la descripción del producto..."
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col">
            <label className="font-semibold text-gray-700 text-sm mb-1">Precio (MXN) *</label>
            <input
              type="number"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="p-2.5 border rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div className="flex flex-col">
            <label className="font-semibold text-gray-700 text-sm mb-1">Inventario (Stock) *</label>
            <input
              type="number"
              value={inStock}
              onChange={(e) => setInStock(e.target.value)}
              className="p-2.5 border rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col">
            <label className="font-semibold text-gray-700 text-sm mb-1">Género *</label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="p-2.5 border rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="men">Hombre</option>
              <option value="women">Mujer</option>
              <option value="kid">Niño</option>
              <option value="unisex">Unisex</option>
            </select>
          </div>

          <div className="flex flex-col">
            <label className="font-semibold text-gray-700 text-sm mb-1">Categoría *</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="p-2.5 border rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="">[ Selecciona Categoría ]</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Columna Derecha: Tallas, Etiquetas e Imágenes */}
      <div className="flex flex-col gap-5">
        {/* Tallas */}
        <div>
          <label className="font-semibold text-gray-700 text-sm mb-2 block">Tallas Disponibles *</label>
          <div className="flex flex-wrap gap-2">
            {sizesList.map((size) => {
              const active = selectedSizes.includes(size);
              return (
                <button
                  type="button"
                  key={size}
                  onClick={() => onSizeToggle(size)}
                  className={`px-3.5 py-2 rounded-lg border text-xs sm:text-sm font-semibold transition-all ${
                    active
                      ? "bg-neutral-950 border-neutral-950 text-white shadow"
                      : "bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  {formatSizeLabel(size)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tags */}
        <div className="flex flex-col">
          <label className="font-semibold text-gray-700 text-sm mb-1">Etiquetas (Tags, separadas por comas)</label>
          <input
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            className="p-2.5 border rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Ej: camisas, ropa, algodon"
          />
        </div>

        {/* Subida de nuevas imágenes */}
        <div className="flex flex-col">
          <label className="font-semibold text-gray-700 text-sm mb-1">
            Subir Nuevas Imágenes (PNG, JPG, WEBP, AVIF · máx. 5 MB)
          </label>
          <input
            type="file"
            multiple
            accept="image/png,image/jpeg,image/webp,image/avif"
            onChange={(e) => setNewImages(e.target.files)}
            className="p-2 border border-dashed border-gray-300 rounded-lg bg-gray-50 text-sm focus:outline-none"
          />
        </div>

        {/* Imágenes existentes */}
        {existingImages.length > 0 && (
          <div>
            <label className="font-semibold text-gray-700 text-sm mb-2 block">Imágenes Existentes</label>
            <div className="grid grid-cols-3 gap-4">
              {existingImages.map((img) => (
                <div key={img.id} className="relative group rounded-lg overflow-hidden border bg-neutral-50">
                  <Image
                    src={resolveProductImage(img.url)}
                    alt={title}
                    width={150}
                    height={150}
                    style={{
                      width: "100%",
                      height: "120px",
                    }}
                    className="object-contain p-1"
                  />
                  <button
                    type="button"
                    onClick={() => onImageDelete(img.id)}
                    className="absolute inset-0 bg-red-600/80 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center font-bold text-xs transition-opacity duration-200"
                  >
                    Borrar Imagen
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Botón de Guardado y Navegación */}
        <div className="mt-auto space-y-2.5 pt-2">
          <button
            type="submit"
            disabled={isSubmitting || isDeleting}
            className="btn-primary w-full py-3.5 rounded-full text-base font-bold shadow disabled:bg-gray-400"
          >
            {isSubmitting ? "Guardando producto..." : "Guardar Producto"}
          </button>

          <Link
            href="/admin/products"
            className="flex items-center justify-center gap-1.5 w-full py-2.5 rounded-full border border-neutral-300 text-xs sm:text-sm font-semibold text-neutral-800 hover:bg-neutral-50"
          >
            <IoArrowBackOutline className="w-4 h-4" />
            Volver a productos
          </Link>

          {product?.id && (
            confirmDelete ? (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 space-y-2">
                <p className="text-xs font-bold text-red-800">
                  ¿Eliminar este producto? (Si ya tiene pedidos previos, se archivará como oculto).
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={onDeleteProduct}
                    className="rounded-full bg-red-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-red-700 disabled:bg-gray-400"
                  >
                    {isDeleting ? "Eliminando..." : "Confirmar eliminación"}
                  </button>
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={() => setConfirmDelete(false)}
                    className="rounded-full border border-neutral-300 bg-white px-4 py-1.5 text-xs font-semibold text-neutral-700"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                disabled={isSubmitting || isDeleting}
                onClick={() => setConfirmDelete(true)}
                className="w-full py-2.5 rounded-full border border-red-200 text-xs sm:text-sm font-semibold text-red-700 hover:bg-red-50"
              >
                Eliminar producto
              </button>
            )
          )}
        </div>
      </div>
    </form>
  );
};
