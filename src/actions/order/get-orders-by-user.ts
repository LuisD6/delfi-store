"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export const getOrdersByUser = async () => {
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    return {
      ok: false,
      message: "Debe estar autenticado",
    };
  }

  const userId = (session.user as { id?: string }).id;

  try {
    const orders = await prisma.order.findMany({
      where: {
        userId,
      },
      include: {
        OrderAddress: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return {
      ok: true,
      orders,
    };
  } catch (error) {
    console.error("Error al obtener órdenes del usuario:", error);
    return {
      ok: false,
      message: "No se pudieron obtener las órdenes",
    };
  }
};
