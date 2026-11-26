"use server";

import prisma from "@/lib/prisma";

export const getDeliveryZones = async () => {
  try {
    const zones = await prisma.deliveryZone.findMany({
      orderBy: {
        name: "asc",
      },
    });
    return zones;
  } catch (error) {
    console.error("Error al obtener zonas de entrega:", error);
    return [];
  }
};
