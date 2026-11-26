"use server";

import prisma from "@/lib/prisma";
import bcryptjs from "bcryptjs";

interface RegisterUserDto {
  name: string;
  email: string;
  password?: string;
}

export const registerUser = async ({ name, email, password }: RegisterUserDto) => {
  try {
    if (!name || !email || !password) {
      return {
        ok: false,
        message: "Todos los campos son obligatorios",
      };
    }

    if (password.length < 6) {
      return {
        ok: false,
        message: "La contraseña debe tener al menos 6 caracteres",
      };
    }

    // Buscar si el email ya existe
    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (existingUser) {
      return {
        ok: false,
        message: "El correo electrónico ya está registrado",
      };
    }

    // Encriptar contraseña
    const hashedPassword = bcryptjs.hashSync(password, 10);

    // Crear usuario en base de datos
    const user = await prisma.user.create({
      data: {
        name,
        email: email.toLowerCase(),
        password: hashedPassword,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    return {
      ok: true,
      user,
      message: "Usuario registrado con éxito",
    };
  } catch (error) {
    console.error(error);
    return {
      ok: false,
      message: "No se pudo registrar el usuario",
    };
  }
};
