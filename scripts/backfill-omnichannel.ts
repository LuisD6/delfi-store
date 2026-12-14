import { Size, CouponType } from "@prisma/client";
import prisma from "../src/lib/prisma";

function makeSlugCode(slug: string): string {
  const clean = slug.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
  return (clean.slice(0, 4) || "PROD").padEnd(4, "X");
}

function makeSku(slug: string, size: Size, productId: string): string {
  const slugPart = makeSlugCode(slug);
  const idPart = productId.replace(/[^a-zA-Z0-9]/g, "").slice(0, 4).toUpperCase();
  const sizePart = String(size).replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
  return `DS-${slugPart}-${sizePart}-${idPart}`;
}

function makeBarcode(seedIndex: number): string {
  // 13 dígitos determinísticos prefijo México 75090
  const body = String(10000000 + seedIndex).slice(-8);
  return `75090${body}`;
}

async function main() {
  const products = await prisma.product.findMany({
    orderBy: { id: "asc" },
    include: { ProductVariant: true },
  });

  let createdVariants = 0;
  let createdMovements = 0;
  let globalBarcodeCounter = 1000;

  // Buscar el mayor barcode numérico actual para evitar colisiones en ejecuciones repetidas
  const existingBarcodes = await prisma.productVariant.findMany({
    select: { barcode: true },
  });
  const usedBarcodes = new Set(existingBarcodes.map((b) => b.barcode));
  const nextUniqueBarcode = () => {
    while (true) {
      globalBarcodeCounter++;
      const candidate = makeBarcode(globalBarcodeCounter);
      if (!usedBarcodes.has(candidate)) {
        usedBarcodes.add(candidate);
        return candidate;
      }
    }
  };

  for (const product of products) {
    const sizes: Size[] = product.sizes.length > 0 ? product.sizes : [Size.UNICA];
    const existingBySize = new Map(product.ProductVariant.map((v) => [v.size, v]));
    const hadAnyVariants = product.ProductVariant.length > 0;

    // Distribuir inStock actual entre tallas solo si no tenía variantes aún
    const targetStocks = new Map<Size, number>();
    if (!hadAnyVariants) {
      const base = Math.floor(product.inStock / sizes.length);
      let remainder = product.inStock % sizes.length;
      for (const s of sizes) {
        const extra = remainder > 0 ? 1 : 0;
        if (remainder > 0) remainder--;
        targetStocks.set(s, Math.max(0, base + extra));
      }
    }

    for (const s of sizes) {
      if (!existingBySize.has(s)) {
        const sku = makeSku(product.slug, s, product.id);
        const barcode = nextUniqueBarcode();
        const stock = hadAnyVariants ? 0 : targetStocks.get(s) ?? 0;

        await prisma.productVariant.create({
          data: {
            productId: product.id,
            size: s,
            sku,
            barcode,
            stock,
          },
        });
        createdVariants++;
      }
    }

    // Recalcular inStock para garantizar paridad exacta SUM(variants.stock) === product.inStock
    const allVariants = await prisma.productVariant.findMany({
      where: { productId: product.id },
      orderBy: { size: "asc" },
    });
    const totalVariantStock = allVariants.reduce((acc, v) => acc + v.stock, 0);
    if (totalVariantStock !== product.inStock) {
      await prisma.product.update({
        where: { id: product.id },
        data: { inStock: totalVariantStock },
      });
    }

    // Registrar saldo inicial en Kardex si el producto no tiene movimientos previos
    const movCount = await prisma.stockMovement.count({
      where: { productId: product.id },
    });
    if (movCount === 0 && totalVariantStock > 0) {
      await prisma.stockMovement.create({
        data: {
          productId: product.id,
          variantId: allVariants[0]?.id ?? null,
          type: "INITIAL_BALANCE",
          quantity: totalVariantStock,
          previousStock: 0,
          newStock: totalVariantStock,
          note: `Saldo inicial migrado (${allVariants.length} SKUs)`,
          createdBy: "system:backfill",
        },
      });
      createdMovements++;
    }
  }

  // Sembrar 3 cupones de prueba idempotentes
  const coupons: Array<{
    code: string;
    description: string;
    type: CouponType;
    value: number;
    minOrderAmount: number;
  }> = [
    {
      code: "BIENVENIDO10",
      description: "10% de descuento en compras mayores a $200 MXN",
      type: CouponType.PERCENTAGE,
      value: 10,
      minOrderAmount: 200,
    },
    {
      code: "TLAPA50",
      description: "$50 MXN de descuento en pedidos desde $400 MXN",
      type: CouponType.FIXED,
      value: 50,
      minOrderAmount: 400,
    },
    {
      code: "ENVIOGRATIS",
      description: "Envío local gratis en Tlapa desde $300 MXN",
      type: CouponType.FREE_SHIPPING,
      value: 0,
      minOrderAmount: 300,
    },
  ];

  for (const c of coupons) {
    await prisma.coupon.upsert({
      where: { code: c.code },
      update: {
        description: c.description,
        type: c.type,
        value: c.value,
        minOrderAmount: c.minOrderAmount,
      },
      create: {
        code: c.code,
        description: c.description,
        type: c.type,
        value: c.value,
        minOrderAmount: c.minOrderAmount,
        isActive: true,
      },
    });
  }

  const totalVariants = await prisma.productVariant.count();
  const totalCoupons = await prisma.coupon.count();
  console.log(
    JSON.stringify({
      ok: true,
      productsProcessed: products.length,
      createdVariants,
      totalVariants,
      createdMovements,
      totalCoupons,
    })
  );
}

main()
  .catch((err) => {
    console.error("BACKFILL_FAIL:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
