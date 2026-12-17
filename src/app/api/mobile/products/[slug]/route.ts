import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import {
  getRequestOrigin,
  MOBILE_NO_STORE_HEADERS,
  resolveAbsoluteImageUrl,
} from "@/lib/mobile-auth";

export const dynamic = "force-dynamic";

export async function GET(
  req: Request,
  { params }: { params: { slug: string } }
) {
  try {
    const cleanSlug = (params.slug || "").trim();
    if (!cleanSlug) {
      return NextResponse.json(
        { ok: false, message: "Producto inválido" },
        { status: 400, headers: MOBILE_NO_STORE_HEADERS }
      );
    }

    const origin = getRequestOrigin(req);
    const product = await prisma.product.findFirst({
      where: { slug: cleanSlug, isActive: true },
      include: {
        category: { select: { id: true, name: true } },
        ProductImage: { select: { url: true }, orderBy: { id: "asc" } },
        ProductVariant: {
          orderBy: { size: "asc" },
          select: { id: true, size: true, sku: true, stock: true },
        },
      },
    });

    if (!product) {
      return NextResponse.json(
        { ok: false, message: "Producto no encontrado" },
        { status: 404, headers: MOBILE_NO_STORE_HEADERS }
      );
    }

    const relatedRaw = await prisma.product.findMany({
      where: {
        isActive: true,
        id: { not: product.id },
        OR: [{ categoryId: product.categoryId }, { gender: product.gender }],
      },
      take: 6,
      orderBy: { inStock: "desc" },
      include: {
        category: { select: { id: true, name: true } },
        ProductImage: { select: { url: true }, take: 1, orderBy: { id: "asc" } },
        ProductVariant: {
          orderBy: { size: "asc" },
          select: { id: true, size: true, sku: true, stock: true },
        },
      },
    });

    const serialize = (p: typeof product) => ({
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
      images: p.ProductImage.map((i) => resolveAbsoluteImageUrl(i.url, origin)),
      variants: p.ProductVariant,
    });

    return NextResponse.json(
      {
        ok: true,
        product: serialize(product),
        related: relatedRaw.map(serialize),
      },
      { headers: MOBILE_NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("Error en /api/mobile/products/[slug]:", error);
    return NextResponse.json(
      { ok: false, message: "Error al cargar el producto" },
      { status: 500, headers: MOBILE_NO_STORE_HEADERS }
    );
  }
}
