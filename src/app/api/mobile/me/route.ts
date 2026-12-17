import { NextResponse } from "next/server";
import bcryptjs from "bcryptjs";
import prisma from "@/lib/prisma";
import { getMobileAuthUser, MOBILE_NO_STORE_HEADERS } from "@/lib/mobile-auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const user = await getMobileAuthUser(req);
  if (!user) {
    return NextResponse.json(
      { ok: false, message: "No autenticado" },
      { status: 401, headers: MOBILE_NO_STORE_HEADERS }
    );
  }

  const [address, deliveryZones] = await Promise.all([
    prisma.userAddress.findUnique({
      where: { userId: user.id },
      include: { deliveryZone: true },
    }),
    prisma.deliveryZone.findMany({ orderBy: { name: "asc" } }),
  ]);

  return NextResponse.json(
    { ok: true, user, address, deliveryZones },
    { headers: MOBILE_NO_STORE_HEADERS }
  );
}

export async function PATCH(req: Request) {
  const authUser = await getMobileAuthUser(req);
  if (!authUser) {
    return NextResponse.json(
      { ok: false, message: "No autenticado" },
      { status: 401, headers: MOBILE_NO_STORE_HEADERS }
    );
  }

  const body = (await req.json().catch(() => ({}))) as {
    name?: string;
    phone?: string;
    currentPassword?: string;
    newPassword?: string;
  };

  const name = typeof body.name === "string" ? body.name.trim() : authUser.name;
  const phone =
    typeof body.phone === "string" ? body.phone.trim() : authUser.phone || "";

  if (name.length < 2) {
    return NextResponse.json(
      { ok: false, message: "El nombre debe tener al menos 2 caracteres" },
      { status: 400, headers: MOBILE_NO_STORE_HEADERS }
    );
  }

  let nextPasswordHash: string | undefined;
  if (typeof body.newPassword === "string" && body.newPassword.length > 0) {
    if (body.newPassword.length < 6) {
      return NextResponse.json(
        { ok: false, message: "La nueva contraseña debe tener al menos 6 caracteres" },
        { status: 400, headers: MOBILE_NO_STORE_HEADERS }
      );
    }
    const current = typeof body.currentPassword === "string" ? body.currentPassword : "";
    const fullUser = await prisma.user.findUnique({
      where: { id: authUser.id },
      select: { password: true },
    });
    if (!fullUser || !bcryptjs.compareSync(current, fullUser.password)) {
      return NextResponse.json(
        { ok: false, message: "La contraseña actual no coincide" },
        { status: 400, headers: MOBILE_NO_STORE_HEADERS }
      );
    }
    nextPasswordHash = bcryptjs.hashSync(body.newPassword);
  }

  const updated = await prisma.user.update({
    where: { id: authUser.id },
    data: {
      name,
      phone: phone || null,
      ...(nextPasswordHash ? { password: nextPasswordHash } : {}),
    },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
    },
  });

  return NextResponse.json(
    {
      ok: true,
      user: updated,
      message: nextPasswordHash
        ? "Perfil y contraseña actualizados"
        : "Perfil actualizado correctamente",
    },
    { headers: MOBILE_NO_STORE_HEADERS }
  );
}
