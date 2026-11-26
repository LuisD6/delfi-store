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
  const noStreetName = Boolean(address?.noStreetName);
  const rawStreet = typeof address?.address === "string" ? address.address.trim() : "";
  const street = noStreetName ? rawStreet || "Calle sin nombre" : rawStreet;
  const address2 = typeof address?.address2 === "string" ? address.address2.trim() : "";
  const postalCode = typeof address?.postalCode === "string" ? address.postalCode.trim() : "";
  const phone = typeof address?.phone === "string" ? address.phone.trim() : "";
  const zoneId = typeof address?.zoneId === "string" ? address.zoneId.trim() : "";

  const hasLat = address?.latitude !== undefined && address?.latitude !== null;
  const hasLng = address?.longitude !== undefined && address?.longitude !== null;
  let latitude: number | null = null;
  let longitude: number | null = null;

  if (hasLat !== hasLng) {
    return {
      ok: false,
      message: "Las coordenadas del mapa están incompletas",
    };
  }

  if (hasLat && hasLng) {
    const lat = Number(address.latitude);
    const lng = Number(address.longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < 14 || lat > 33 || lng < -119 || lng > -86) {
      return {
        ok: false,
        message: "Las coordenadas seleccionadas deben ubicarse dentro de la región válida",
      };
    }
    latitude = lat;
    longitude = lng;
  }

  if (!firstName || !lastName || !phone || !zoneId) {
    return {
      ok: false,
      message: "Nombre, apellidos, teléfono y colonia son obligatorios",
    };
  }

  if (!noStreetName && !street) {
    return {
      ok: false,
      message: "Ingresa el nombre de tu calle o marca la casilla 'Mi calle no tiene nombre'",
    };
  }

  if (noStreetName && address2.length < 5) {
    return {
      ok: false,
      message: "Cuando tu calle no tiene nombre, las referencias visuales son obligatorias (mínimo 5 caracteres)",
    };
  }

  if (firstName.length > 80 || lastName.length > 80 || street.length > 160 || address2.length > 180) {
    return {
      ok: false,
      message: "La longitud de los datos de dirección excede el límite permitido",
    };
  }

  if (postalCode.length > 0 && !/^\d{5}$/.test(postalCode)) {
    return {
      ok: false,
      message: "El código postal opcional debe contener exactamente 5 dígitos",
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
        postalCode: postalCode || null,
        noStreetName,
        latitude,
        longitude,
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
        postalCode: postalCode || null,
        noStreetName,
        latitude,
        longitude,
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
