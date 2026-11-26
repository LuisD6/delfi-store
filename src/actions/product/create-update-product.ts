"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { Gender, Product, Size } from "@prisma/client";
import { revalidatePath } from "next/cache";
import fs from "fs";
import path from "path";

class ProductValidationError extends Error {}

const ALLOWED_IMAGE_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);
const ALLOWED_IMAGE_EXTENSIONS = new Set(["jpg", "jpeg", "png", "webp", "avif"]);
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

// Validar y sanear el slug
const sanitizeSlug = (slug: string) => {
  return slug
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9 -]/g, "") // remover caracteres inválidos
    .replace(/\s+/g, "_") // cambiar espacios por guión bajo
    .replace(/-+/g, "_"); // cambiar guiones por guión bajo para consistencia del seed
};

export const createUpdateProduct = async (formData: FormData) => {
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    return {
      ok: false,
      message: "Debe estar autenticado",
    };
  }

  const role = (session.user as { role?: string }).role;
  if (role !== "admin") {
    return {
      ok: false,
      message: "No tiene permisos de administrador",
    };
  }

  // Extraer campos del formulario
  const id = (formData.get("id") as string)?.trim() || "";
  const title = ((formData.get("title") as string) || "").trim();
  const description = ((formData.get("description") as string) || "").trim();
  const price = Number(formData.get("price"));
  const inStockRaw = Number(formData.get("inStock"));
  const gender = formData.get("gender") as Gender;
  const categoryId = ((formData.get("categoryId") as string) || "").trim();

  // Procesar tags (se envían como string separado por comas)
  const tagsString = formData.get("tags") as string;
  const tags = tagsString
    ? tagsString.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean)
    : [];

  // Procesar sizes (se envían como array de checkboxes)
  const sizes = formData.getAll("sizes") as Size[];

  // Validar campos requeridos y valores numéricos válidos
  if (!title || !description || !Number.isFinite(price) || !Number.isInteger(inStockRaw) || !gender || !categoryId) {
    return {
      ok: false,
      message: "Faltan campos obligatorios o los valores numéricos no son válidos",
    };
  }

  if (price < 0 || inStockRaw < 0) {
    return {
      ok: false,
      message: "El precio y el inventario no pueden ser negativos",
    };
  }

  const inStock = inStockRaw;

  // Crear o sanear el slug
  const slugInput = formData.get("slug") as string;
  const slug = sanitizeSlug(slugInput || title);
  if (!slug) {
    return {
      ok: false,
      message: "El slug del producto no es válido",
    };
  }

  // Validar archivos subidos antes de iniciar la transacción
  const imageFiles = formData.getAll("images") as File[];
  for (const file of imageFiles) {
    if (!file || file.size === 0) continue;

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      return {
        ok: false,
        message: "Cada imagen debe pesar máximo 5 MB",
      };
    }

    const fileExtension = file.name.split(".").pop()?.toLowerCase() || "";
    if (!ALLOWED_IMAGE_EXTENSIONS.has(fileExtension) || !ALLOWED_IMAGE_MIMES.has(file.type)) {
      return {
        ok: false,
        message: "Formato de imagen no permitido. Usa JPG, PNG, WEBP o AVIF.",
      };
    }
  }

  try {
    const productData = {
      title,
      description,
      price,
      inStock,
      gender,
      categoryId,
      slug,
      tags,
      sizes,
    };

    let product: Product | undefined;

    await prisma.$transaction(async (tx) => {
      // 1. Guardar o actualizar producto
      if (id) {
        // Actualizar
        product = await tx.product.update({
          where: { id },
          data: productData,
        });
      } else {
        // Crear
        // Verificar si el slug ya existe
        const existingProduct = await tx.product.findUnique({
          where: { slug },
        });

        if (existingProduct) {
          throw new ProductValidationError("El slug del producto ya existe (debe ser único). Modifica el título o el slug.");
        }

        product = await tx.product.create({
          data: productData,
        });
      }

      // 2. Procesar e integrar imágenes subidas localmente
      if (imageFiles && imageFiles.length > 0 && imageFiles.some((f) => f && f.size > 0)) {
        const publicDir = path.join(process.cwd(), "public", "products");
        
        // Asegurar que la carpeta existe
        if (!fs.existsSync(publicDir)) {
          fs.mkdirSync(publicDir, { recursive: true });
        }

        for (const file of imageFiles) {
          if (!file || file.size === 0) continue;

          // Generar nombre de archivo único con extensión verificada
          const fileExtension = file.name.split(".").pop()?.toLowerCase() || "jpg";
          const uniqueFileName = `${slug}-${Date.now()}-${Math.random().toString(36).substring(2, 7)}.${fileExtension}`;
          const filePath = path.join(publicDir, uniqueFileName);

          // Escribir el buffer del archivo en disco
          const buffer = Buffer.from(await file.arrayBuffer());
          fs.writeFileSync(filePath, buffer);

          // Crear registro en la BD
          await tx.productImage.create({
            data: {
              url: uniqueFileName,
              productId: product.id,
            },
          });
        }
      }

      // 3. Procesar eliminación de imágenes seleccionadas (si existiera esa opción)
      const imagesToDelete = formData.getAll("imagesToDelete") as string[];
      if (imagesToDelete && imagesToDelete.length > 0) {
        for (const imageIdStr of imagesToDelete) {
          const imageId = parseInt(imageIdStr);
          if (isNaN(imageId)) continue;

          // Obtener la url de la imagen para borrarla del disco
          const imgRecord = await tx.productImage.findUnique({
            where: { id: imageId },
          });

          if (imgRecord) {
            const safeBaseName = path.basename(imgRecord.url);
            const localPath = path.join(process.cwd(), "public", "products", safeBaseName);
            if (fs.existsSync(localPath)) {
              fs.unlinkSync(localPath);
            }

            // Borrar registro de la BD
            await tx.productImage.delete({
              where: { id: imageId },
            });
          }
        }
      }
    });

    // Revalidar caché de las rutas correspondientes
    revalidatePath("/admin/products");
    revalidatePath(`/admin/product/${slug}`);
    revalidatePath(`/product/${slug}`);
    revalidatePath("/");

    return {
      ok: true,
      product,
    };
  } catch (error: unknown) {
    console.error("Error al guardar el producto:", error);
    return {
      ok: false,
      message:
        error instanceof ProductValidationError
          ? error.message
          : "No se pudo guardar el producto. Verifica que los campos sean válidos.",
    };
  }
};
