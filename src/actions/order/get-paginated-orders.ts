"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export const getPaginatedOrders = async () => {
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    return {
      ok: false,
      message: "Debe estar autenticado para realizar esta acción",
    };
  }

  const role = (session.user as { role?: string }).role;
  if (role !== "admin") {
    return {
      ok: false,
      message: "No tiene permisos para acceder a esta información",
    };
  }

  try {
    const orders = await prisma.order.findMany({
      orderBy: {
        createdAt: "desc",
      },
      include: {
        OrderAddress: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    return {
      ok: true,
      orders,
    };
  } catch (error) {
    console.error("Error al obtener las órdenes:", error);
    return {
      ok: false,
      message: "No se pudieron obtener las órdenes",
    };
  }
};
