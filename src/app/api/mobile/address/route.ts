import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getMobileAuthUser, MOBILE_NO_STORE_HEADERS } from "@/lib/mobile-auth";

export const dynamic = "force-dynamic";

export async function PUT(req: Request) {
  const user = await getMobileAuthUser(req);
  if (!user) {
    return NextResponse.json(
      { ok: false, message: "No autenticado" },
      { status: 401, headers: MOBILE_NO_STORE_HEADERS }
    );
  }

  const body = (await req.json().catch(() => ({}))) as {
    firstName?: string;
    lastName?: string;
    address?: string;
    address2?: string;
    postalCode?: string | null;
    noStreetName?: boolean;
    latitude?: number | null;
    longitude?: number | null;
    phone?: string;
    zoneId?: string;
  };

  const firstName = typeof body.firstName === "string" ? body.firstName.trim() : "";
  const lastName = typeof body.lastName === "string" ? body.lastName.trim() : "";
  const noStreetName = Boolean(body.noStreetName);
  const rawStreet = typeof body.address === "string" ? body.address.trim() : "";
  const street = noStreetName ? rawStreet || "Calle sin nombre" : rawStreet;
  const address2 = typeof body.address2 === "string" ? body.address2.trim() : "";
  const postalCode = typeof body.postalCode === "string" ? body.postalCode.trim() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  const zoneId = typeof body.zoneId === "string" ? body.zoneId.trim() : "";

  if (!firstName || !lastName || !phone || !zoneId || (!noStreetName && !street)) {
    return NextResponse.json(
      { ok: false, message: "Completa nombre, apellidos, teléfono, zona y calle." },
      { status: 400, headers: MOBILE_NO_STORE_HEADERS }
    );
  }

  if (noStreetName && address2.length < 5) {
    return NextResponse.json(
      { ok: false, message: "Indica referencias claras cuando la calle no tiene nombre." },
      { status: 400, headers: MOBILE_NO_STORE_HEADERS }
    );
  }

  if (postalCode.length > 0 && !/^\d{5}$/.test(postalCode)) {
    return NextResponse.json(
      { ok: false, message: "El código postal opcional debe tener 5 dígitos." },
      { status: 400, headers: MOBILE_NO_STORE_HEADERS }
    );
  }

  const hasLat = body.latitude !== undefined && body.latitude !== null;
  const hasLng = body.longitude !== undefined && body.longitude !== null;
  let latitude: number | null = null;
  let longitude: number | null = null;
  if (hasLat !== hasLng) {
    return NextResponse.json(
      { ok: false, message: "Coordenadas de mapa incompletas." },
      { status: 400, headers: MOBILE_NO_STORE_HEADERS }
    );
  }
  if (hasLat && hasLng) {
    const lat = Number(body.latitude);
    const lng = Number(body.longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < 14 || lat > 33 || lng < -119 || lng > -86) {
      return NextResponse.json(
        { ok: false, message: "Las coordenadas deben ubicarse dentro de México." },
        { status: 400, headers: MOBILE_NO_STORE_HEADERS }
      );
    }
    latitude = lat;
    longitude = lng;
  }

  const zone = await prisma.deliveryZone.findUnique({ where: { id: zoneId } });
  if (!zone) {
    return NextResponse.json(
      { ok: false, message: "Selecciona una zona de entrega válida." },
      { status: 400, headers: MOBILE_NO_STORE_HEADERS }
    );
  }

  const saved = await prisma.userAddress.upsert({
    where: { userId: user.id },
    update: {
      firstName,
      lastName,
      address: street,
      address2: address2 || null,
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
      userId: user.id,
      firstName,
      lastName,
      address: street,
      address2: address2 || null,
      postalCode: postalCode || null,
      noStreetName,
      latitude,
      longitude,
      phone,
      zoneId,
      city: "Tlapa de Comonfort",
      state: "Guerrero",
    },
    include: { deliveryZone: true },
  });

  return NextResponse.json(
    { ok: true, address: saved, message: "Dirección guardada en tu cuenta" },
    { headers: MOBILE_NO_STORE_HEADERS }
  );
}
