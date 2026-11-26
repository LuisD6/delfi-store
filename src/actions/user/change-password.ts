"use server";

import { getServerSession } from "next-auth";
import bcryptjs from "bcryptjs";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export const changeUserPassword = async ({
  currentPassword,
  newPassword,
  confirmPassword,
}: ChangePasswordInput) => {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string } | undefined)?.id;

  if (!session?.user || !userId) {
    return { ok: false, message: "Debe iniciar sesión para cambiar su contraseña" };
  }

  if (!currentPassword || !newPassword || !confirmPassword) {
    return { ok: false, message: "Completa todos los campos de contraseña" };
  }

  if (newPassword.length < 6 || newPassword.length > 72) {
    return { ok: false, message: "La nueva contraseña debe tener entre 6 y 72 caracteres" };
  }

  if (newPassword !== confirmPassword) {
    return { ok: false, message: "Las nuevas contraseñas no coinciden" };
  }

  if (newPassword === currentPassword) {
    return { ok: false, message: "La nueva contraseña debe ser diferente a la actual" };
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, password: true },
    });

    if (!user) {
      return { ok: false, message: "Usuario no encontrado" };
    }

    const isCurrentValid = bcryptjs.compareSync(currentPassword, user.password);
    if (!isCurrentValid) {
      return { ok: false, message: "La contraseña actual es incorrecta" };
    }

    const hashedPassword = bcryptjs.hashSync(newPassword, 10);
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    return { ok: true, message: "Contraseña actualizada con éxito" };
  } catch (error: unknown) {
    console.error("Error al cambiar contraseña:", error);
    return { ok: false, message: "No se pudo actualizar la contraseña" };
  }
};
