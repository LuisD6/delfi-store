"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export const getPaginatedUsers = async () => {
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
      message: "No tiene permisos para ver esta sección",
    };
  }

  try {
    const users = await prisma.user.findMany({
      orderBy: {
        name: "asc",
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        emailVerified: true,
        image: true,
      },
    });

    return {
      ok: true,
      users,
    };
  } catch (error) {
    console.error("Error al obtener usuarios:", error);
    return {
      ok: false,
      message: "No se pudieron obtener los usuarios",
    };
  }
};
