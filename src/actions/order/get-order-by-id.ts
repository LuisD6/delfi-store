"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export const getOrderById = async (id: string) => {
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    return null;
  }

  const sessionUser = session.user as { id?: string; role?: string };
  const userId = sessionUser.id;
  const role = sessionUser.role;

  try {
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        OrderAddress: {
          include: {
            deliveryZone: true,
          },
        },
        ReturnRequest: {
          orderBy: { createdAt: "desc" },
        },
        OrderItem: {
          include: {
            product: {
              include: {
                ProductImage: {
                  take: 1,
                  select: {
                    url: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!order) return null;

    // Si no es el propietario de la orden ni administrador, no permitir acceso
    if (order.userId !== userId && role !== "admin") {
      throw new Error("No tienes permisos para ver esta orden");
    }

    return order;
  } catch (error) {
    console.error("Error al obtener la orden por ID:", error);
    return null;
  }
};
