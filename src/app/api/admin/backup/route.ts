import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
};

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json(
      { error: "No autenticado" },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  const role = (session.user as { role?: string }).role;
  if (role !== "admin") {
    return NextResponse.json(
      { error: "No autorizado" },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  const [categories, deliveryZones, products, users, orders] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.deliveryZone.findMany({ orderBy: { name: "asc" } }),
    prisma.product.findMany({
      orderBy: { title: "asc" },
      include: { ProductImage: true },
    }),
    prisma.user.findMany({
      orderBy: { email: "asc" },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        emailVerified: true,
      },
    }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        OrderItem: true,
        OrderAddress: true,
      },
    }),
  ]);

  const payload = {
    system: "Delfi Store",
    client: "Tienda Ortiz",
    exportedAt: new Date().toISOString(),
    counts: {
      categories: categories.length,
      deliveryZones: deliveryZones.length,
      products: products.length,
      users: users.length,
      orders: orders.length,
    },
    data: {
      categories,
      deliveryZones,
      products,
      users,
      orders,
    },
  };

  const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");

  return new NextResponse(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="delfi-store-respaldo-${stamp}.json"`,
      ...NO_STORE_HEADERS,
    },
  });
}
