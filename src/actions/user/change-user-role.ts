"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export const changeUserRole = async (userId: string, role: string) => {
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    return {
      ok: false,
      message: "Debe estar autenticado para realizar esta acción",
    };
  }

  const sessionUser = session.user as { id?: string; role?: string };
  if (sessionUser.role !== "admin") {
    return {
      ok: false,
      message: "No tiene permisos para modificar roles",
    };
  }

  try {
    const newRole = role === "admin" ? "admin" : "user";

    if (sessionUser.id === userId && newRole !== "admin") {
      return {
        ok: false,
        message: "No puedes revocar tu propio rol de administrador",
      };
    }

    await prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        role: newRole,
      },
    });

    revalidatePath("/admin/users");

    return {
      ok: true,
      message: "Rol actualizado con éxito",
    };
  } catch (error) {
    console.error("Error al actualizar el rol del usuario:", error);
    return {
      ok: false,
      message: "No se pudo actualizar el rol",
    };
  }
};
