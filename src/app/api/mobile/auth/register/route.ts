import { NextResponse } from "next/server";
import bcryptjs from "bcryptjs";
import prisma from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { MOBILE_NO_STORE_HEADERS, signMobileToken } from "@/lib/mobile-auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`mobile-register:${ip}`, 10, 5 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { ok: false, message: "Demasiados registros seguidos. Intenta en unos minutos." },
        {
          status: 429,
          headers: {
            ...MOBILE_NO_STORE_HEADERS,
            "Retry-After": String(rl.retryAfterSeconds),
          },
        }
      );
    }

    const body = (await req.json().catch(() => ({}))) as {
      name?: string;
      email?: string;
      password?: string;
      phone?: string;
    };

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";

    if (name.length < 2) {
      return NextResponse.json(
        { ok: false, message: "Ingresa tu nombre completo" },
        { status: 400, headers: MOBILE_NO_STORE_HEADERS }
      );
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { ok: false, message: "Ingresa un correo electrónico válido" },
        { status: 400, headers: MOBILE_NO_STORE_HEADERS }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { ok: false, message: "La contraseña debe tener al menos 6 caracteres" },
        { status: 400, headers: MOBILE_NO_STORE_HEADERS }
      );
    }

    const exists = await prisma.user.findUnique({ where: { email }, select: { id: true } });
    if (exists) {
      return NextResponse.json(
        { ok: false, message: "Este correo electrónico ya está registrado" },
        { status: 409, headers: MOBILE_NO_STORE_HEADERS }
      );
    }

    const created = await prisma.user.create({
      data: {
        name,
        email,
        phone: phone || null,
        password: bcryptjs.hashSync(password),
        role: "user",
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
      },
    });

    const token = signMobileToken({
      sub: created.id,
      email: created.email,
      role: created.role,
    });

    return NextResponse.json(
      { ok: true, token, user: created },
      { status: 201, headers: MOBILE_NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("Error en /api/mobile/auth/register:", error);
    return NextResponse.json(
      { ok: false, message: "No se pudo crear la cuenta" },
      { status: 500, headers: MOBILE_NO_STORE_HEADERS }
    );
  }
}
