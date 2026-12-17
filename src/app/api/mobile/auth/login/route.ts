import { NextResponse } from "next/server";
import bcryptjs from "bcryptjs";
import prisma from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { MOBILE_NO_STORE_HEADERS, signMobileToken } from "@/lib/mobile-auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`mobile-login:${ip}`, 15, 5 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { ok: false, message: "Demasiados intentos. Espera un momento e intenta de nuevo." },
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
      email?: string;
      password?: string;
    };

    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!email || !password) {
      return NextResponse.json(
        { ok: false, message: "Ingresa tu correo y contraseña" },
        { status: 400, headers: MOBILE_NO_STORE_HEADERS }
      );
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !bcryptjs.compareSync(password, user.password)) {
      return NextResponse.json(
        { ok: false, message: "Correo o contraseña incorrectos" },
        { status: 401, headers: MOBILE_NO_STORE_HEADERS }
      );
    }

    const token = signMobileToken({ sub: user.id, email: user.email, role: user.role });

    return NextResponse.json(
      {
        ok: true,
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
        },
      },
      { headers: MOBILE_NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("Error en /api/mobile/auth/login:", error);
    return NextResponse.json(
      { ok: false, message: "No se pudo iniciar sesión" },
      { status: 500, headers: MOBILE_NO_STORE_HEADERS }
    );
  }
}
