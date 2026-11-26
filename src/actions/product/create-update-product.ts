"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { Gender, Product, Size } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { del, put } from "@vercel/blob";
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
const ALLOWED_GENDERS = new Set<string>(Object.values(Gender));
const ALLOWED_SIZES = new Set<string>(Object.values(Size));
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

const sanitizeSlug = (slug: string) => {
  return slug
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9 -]/g, "")
    .replace(/\s+/g, "_")
    .replace(/-+/g, "_");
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

  const id = (formData.get("id") as string)?.trim() || "";
  const title = ((formData.get("title") as string) || "").trim();
  const description = ((formData.get("description") as string) || "").trim();
  const price = Number(formData.get("price"));
  const inStockRaw = Number(formData.get("inStock"));
  const genderRaw = ((formData.get("gender") as string) || "").trim();
  const categoryId = ((formData.get("categoryId") as string) || "").trim();

  if (!ALLOWED_GENDERS.has(genderRaw)) {
    return {
      ok: false,
      message: "El género seleccionado no es válido",
    };
  }
  const gender = genderRaw as Gender;

  const tagsString = formData.get("tags") as string;
  const tags = tagsString
    ? tagsString.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean)
    : [];

  const rawSizes = formData.getAll("sizes").map((s) => String(s));
  if (rawSizes.length === 0 || rawSizes.some((s) => !ALLOWED_SIZES.has(s))) {
    return {
      ok: false,
      message: "Selecciona al menos una talla válida",
    };
  }
  const sizes = rawSizes as Size[];

  if (!title || !description || !Number.isFinite(price) || !Number.isInteger(inStockRaw) || !categoryId) {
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

  const slugInput = formData.get("slug") as string;
  const slug = sanitizeSlug(slugInput || title);
  if (!slug) {
    return {
      ok: false,
      message: "El slug del producto no es válido",
    };
  }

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
      if (id) {
        const collision = await tx.product.findFirst({
          where: { slug, NOT: { id } },
          select: { id: true },
        });
        if (collision) {
          throw new ProductValidationError("Otro producto ya utiliza ese slug. Cámbialo antes de guardar.");
        }
        product = await tx.product.update({
          where: { id },
          data: productData,
        });
      } else {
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

      // 2. Procesar e integrar imágenes (Vercel Blob si está configurado, luego Cloudinary o disco local)
      if (imageFiles && imageFiles.length > 0 && imageFiles.some((f) => f && f.size > 0)) {
        const blobToken = process.env.BLOB_READ_WRITE_TOKEN?.trim();
        const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
        const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET?.trim();
        const publicDir = path.join(process.cwd(), "public", "products");

        if (!blobToken && (!cloudName || !uploadPreset)) {
          if (!fs.existsSync(publicDir)) {
            fs.mkdirSync(publicDir, { recursive: true });
          }
        }

        for (const file of imageFiles) {
          if (!file || file.size === 0) continue;

          const fileExtension = file.name.split(".").pop()?.toLowerCase() || "png";
          const uniqueFileName = `${slug}-${Date.now()}-${Math.random().toString(36).substring(2, 7)}.${fileExtension}`;
          let savedUrl = "";

          if (blobToken) {
            const uploaded = await put(`products/${uniqueFileName}`, file, {
              access: "public",
              token: blobToken,
            });
            savedUrl = uploaded.url;
          } else if (cloudName && uploadPreset) {
            const cloudBody = new FormData();
            cloudBody.append("file", file);
            cloudBody.append("upload_preset", uploadPreset);
            const cloudResp = await fetch(
              `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
              { method: "POST", body: cloudBody }
            );
            if (!cloudResp.ok) {
              throw new ProductValidationError("No se pudo subir la imagen al almacenamiento en la nube");
            }
            const cloudJson = (await cloudResp.json()) as { secure_url?: string };
            if (!cloudJson.secure_url) {
              throw new ProductValidationError("Respuesta inválida del almacenamiento de imágenes");
            }
            savedUrl = cloudJson.secure_url;
          } else {
            const filePath = path.join(publicDir, uniqueFileName);
            const buffer = Buffer.from(await file.arrayBuffer());
            fs.writeFileSync(filePath, buffer);
            savedUrl = uniqueFileName;
          }

          await tx.productImage.create({
            data: {
              url: savedUrl,
              productId: product.id,
            },
          });
        }
      }

      const imagesToDelete = formData.getAll("imagesToDelete") as string[];
      if (imagesToDelete && imagesToDelete.length > 0 && product) {
        for (const imageIdStr of imagesToDelete) {
          const imageId = parseInt(imageIdStr);
          if (isNaN(imageId)) continue;

          const imgRecord = await tx.productImage.findUnique({
            where: { id: imageId },
          });

          if (imgRecord && imgRecord.productId === product.id) {
            await tx.productImage.delete({
              where: { id: imageId },
            });

            if (imgRecord.url.includes(".public.blob.vercel-storage.com")) {
              const otherRefs = await tx.productImage.count({
                where: { url: imgRecord.url },
              });
              const blobToken = process.env.BLOB_READ_WRITE_TOKEN?.trim();
              if (otherRefs === 0 && blobToken) {
                await del(imgRecord.url, { token: blobToken }).catch(() => undefined);
              }
            } else if (!imgRecord.url.startsWith("http://") && !imgRecord.url.startsWith("https://")) {
              const otherRefs = await tx.productImage.count({
                where: { url: imgRecord.url },
              });
              if (otherRefs === 0) {
                const safeBaseName = path.basename(imgRecord.url);
                const localPath = path.join(process.cwd(), "public", "products", safeBaseName);
                if (fs.existsSync(localPath)) {
                  fs.unlinkSync(localPath);
                }
              }
            }
          }
        }
      }
    });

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
