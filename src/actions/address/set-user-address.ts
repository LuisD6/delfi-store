"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { Address } from "@/interfaces";

export const setUserAddress = async (address: Address, userId: string) => {
  const session = await getServerSession(authOptions);
  const sessionUserId = (session?.user as { id?: string } | undefined)?.id;

  if (!session?.user || !sessionUserId || sessionUserId !== userId) {
    return {
      ok: false,
      message: "No autorizado para modificar esta dirección",
    };
  }

  const firstName = typeof address?.firstName === "string" ? address.firstName.trim() : "";
  const lastName = typeof address?.lastName === "string" ? address.lastName.trim() : "";
  const street = typeof address?.address === "string" ? address.address.trim() : "";
  const address2 = typeof address?.address2 === "string" ? address.address2.trim() : "";
  const postalCode = typeof address?.postalCode === "string" ? address.postalCode.trim() : "";
  const phone = typeof address?.phone === "string" ? address.phone.trim() : "";
  const zoneId = typeof address?.zoneId === "string" ? address.zoneId.trim() : "";

  if (!firstName || !lastName || !street || !postalCode || !phone || !zoneId) {
    return {
      ok: false,
      message: "Todos los campos obligatorios deben estar completos",
    };
  }

  if (firstName.length > 80 || lastName.length > 80 || street.length > 160 || address2.length > 120) {
    return {
      ok: false,
      message: "La longitud de los datos de dirección excede el límite permitido",
    };
  }

  if (!/^\d{5}$/.test(postalCode)) {
    return {
      ok: false,
      message: "El código postal debe contener exactamente 5 dígitos",
    };
  }

  if (!/^[0-9+\-\s()]{7,20}$/.test(phone)) {
    return {
      ok: false,
      message: "El formato del teléfono no es válido",
    };
  }

  try {
    const zone = await prisma.deliveryZone.findUnique({
      where: { id: zoneId },
      select: { id: true },
    });

    if (!zone) {
      return {
        ok: false,
        message: "La zona de entrega seleccionada no es válida",
      };
    }

    const savedAddress = await prisma.userAddress.upsert({
      where: { userId: sessionUserId },
      update: {
        firstName,
        lastName,
        address: street,
        address2,
        postalCode,
        phone,
        zoneId,
        city: "Tlapa de Comonfort",
        state: "Guerrero",
      },
      create: {
        userId: sessionUserId,
        firstName,
        lastName,
        address: street,
        address2,
        postalCode,
        phone,
        zoneId,
        city: "Tlapa de Comonfort",
        state: "Guerrero",
      },
    });

    return {
      ok: true,
      address: savedAddress,
      message: "Dirección guardada correctamente",
    };
  } catch (error) {
    console.error("Error al guardar dirección del usuario:", error);
    return {
      ok: false,
      message: "No se pudo guardar la dirección",
    };
  }
};
