import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import {
  getRequestOrigin,
  MOBILE_NO_STORE_HEADERS,
  resolveAbsoluteImageUrl,
} from "@/lib/mobile-auth";
import { FREE_SHIPPING_THRESHOLD_MXN } from "@/lib/pricing";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const q = (searchParams.get("q") || "").trim();
    const category = (searchParams.get("category") || "").trim();
    const gender = (searchParams.get("gender") || "").trim();
    const inStockOnly = searchParams.get("inStock") === "1";
    const sort = (searchParams.get("sort") || "name_asc").trim();

    const origin = getRequestOrigin(req);

    const where: Prisma.ProductWhereInput = {
      isActive: true,
      ...(inStockOnly ? { inStock: { gt: 0 } } : {}),
      ...(category ? { category: { name: category } } : {}),
      ...(gender && ["men", "women", "kid", "unisex"].includes(gender)
        ? { gender: gender as "men" | "women" | "kid" | "unisex" }
        : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { description: { contains: q, mode: "insensitive" } },
              { tags: { has: q.toLowerCase() } },
              { category: { name: { contains: q, mode: "insensitive" } } },
            ],
          }
        : {}),
    };

    const orderBy: Prisma.ProductOrderByWithRelationInput =
      sort === "price_asc"
        ? { price: "asc" }
        : sort === "price_desc"
        ? { price: "desc" }
        : sort === "stock_desc"
        ? { inStock: "desc" }
        : { title: "asc" };

    const [categories, deliveryZones, products] = await Promise.all([
      prisma.category.findMany({ orderBy: { name: "asc" } }),
      prisma.deliveryZone.findMany({ orderBy: { name: "asc" } }),
      prisma.product.findMany({
        where,
        orderBy,
        include: {
          category: { select: { id: true, name: true } },
          ProductImage: { select: { url: true }, orderBy: { id: "asc" } },
          ProductVariant: {
            orderBy: { size: "asc" },
            select: { id: true, size: true, sku: true, stock: true },
          },
        },
      }),
    ]);

    const mappedProducts = products.map((p) => ({
      id: p.id,
      title: p.title,
      description: p.description,
      price: p.price,
      inStock: p.inStock,
      sizes: p.sizes,
      slug: p.slug,
      tags: p.tags,
      gender: p.gender,
      categoryId: p.categoryId,
      categoryName: p.category.name,
      images: p.ProductImage.map((img) => resolveAbsoluteImageUrl(img.url, origin)),
      variants: p.ProductVariant.map((v) => ({
        id: v.id,
        size: v.size,
        sku: v.sku,
        stock: v.stock,
      })),
    }));

    return NextResponse.json(
      {
        ok: true,
        freeShippingThresholdMXN: FREE_SHIPPING_THRESHOLD_MXN,
        whatsappNumber: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "522227584482").replace(/\D/g, ""),
        categories,
        deliveryZones,
        products: mappedProducts,
      },
      { headers: MOBILE_NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("Error en /api/mobile/catalog:", error);
    return NextResponse.json(
      { ok: false, message: "No se pudo cargar el catálogo" },
      { status: 500, headers: MOBILE_NO_STORE_HEADERS }
    );
  }
}
