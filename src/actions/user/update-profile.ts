"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

interface UpdateProfileInput {
  name: string;
  phone?: string;
}

export const updateUserProfile = async ({ name, phone }: UpdateProfileInput) => {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string } | undefined)?.id;

  if (!session?.user || !userId) {
    return { ok: false, message: "Debe iniciar sesión para actualizar su perfil" };
  }

  const cleanName = typeof name === "string" ? name.trim() : "";
  const cleanPhone = typeof phone === "string" ? phone.trim() : "";

  if (cleanName.length < 2 || cleanName.length > 80) {
    return { ok: false, message: "El nombre debe tener entre 2 y 80 caracteres" };
  }

  if (cleanPhone && !/^[0-9+\-\s()]{7,20}$/.test(cleanPhone)) {
    return { ok: false, message: "El teléfono ingresado no tiene un formato válido" };
  }

  try {
    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        name: cleanName,
        phone: cleanPhone || null,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
      },
    });

    revalidatePath("/profile");
    return {
      ok: true,
      user: updated,
      message: "Perfil actualizado correctamente",
    };
  } catch (error: unknown) {
    console.error("Error al actualizar perfil:", error);
    return { ok: false, message: "No se pudo actualizar el perfil" };
  }
};
