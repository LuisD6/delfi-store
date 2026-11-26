"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export const getUserAddress = async (userId: string) => {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return null;
  }

  const sessionUser = session.user as { id?: string; role?: string };
  if (!sessionUser.id || (sessionUser.id !== userId && sessionUser.role !== "admin")) {
    return null;
  }

  try {
    const address = await prisma.userAddress.findUnique({
      where: { userId },
    });

    if (!address) return null;

    return {
      firstName: address.firstName,
      lastName: address.lastName,
      address: address.address,
      address2: address.address2 || "",
      postalCode: address.postalCode || "",
      noStreetName: address.noStreetName,
      latitude: address.latitude,
      longitude: address.longitude,
      phone: address.phone,
      city: address.city,
      state: address.state,
      zoneId: address.zoneId,
    };
  } catch (error) {
    console.error("Error al obtener dirección del usuario:", error);
    return null;
  }
};
