import crypto from "crypto";
import prisma from "@/lib/prisma";

export const MOBILE_NO_STORE_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
};

interface MobileJwtClaims {
  sub: string;
  email: string;
  role: string;
  iat: number;
  exp: number;
}

const getSecret = (): string => {
  const secret = process.env.NEXTAUTH_SECRET?.trim() || process.env.MOBILE_JWT_SECRET?.trim() || "";
  if (!secret) {
    throw new Error("Falta NEXTAUTH_SECRET para firmar sesiones móviles.");
  }
  return secret;
};

const base64UrlEncode = (input: Buffer | string): string => {
  const buf = typeof input === "string" ? Buffer.from(input, "utf8") : input;
  return buf
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
};

const base64UrlDecode = (input: string): Buffer => {
  const pad = (4 - (input.length % 4)) % 4;
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat(pad);
  return Buffer.from(normalized, "base64");
};

export const signMobileToken = (payload: {
  sub: string;
  email: string;
  role: string;
}): string => {
  const nowSec = Math.floor(Date.now() / 1000);
  const claims: MobileJwtClaims = {
    sub: payload.sub,
    email: payload.email,
    role: payload.role,
    iat: nowSec,
    exp: nowSec + 60 * 60 * 24 * 30,
  };
  const headerB64 = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payloadB64 = base64UrlEncode(JSON.stringify(claims));
  const signingInput = `${headerB64}.${payloadB64}`;
  const sig = crypto.createHmac("sha256", getSecret()).update(signingInput).digest();
  return `${signingInput}.${base64UrlEncode(sig)}`;
};

export const verifyMobileToken = (token: string): MobileJwtClaims | null => {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const [headerB64, payloadB64, sigB64] = parts;
    const signingInput = `${headerB64}.${payloadB64}`;
    const expected = crypto.createHmac("sha256", getSecret()).update(signingInput).digest();
    const provided = base64UrlDecode(sigB64);
    if (expected.length !== provided.length || !crypto.timingSafeEqual(expected, provided)) {
      return null;
    }
    const claims = JSON.parse(base64UrlDecode(payloadB64).toString("utf8")) as MobileJwtClaims;
    if (!claims?.sub || !claims?.exp || claims.exp <= Math.floor(Date.now() / 1000)) {
      return null;
    }
    return claims;
  } catch {
    return null;
  }
};

export const getMobileAuthUser = async (req: Request) => {
  const authHeader = req.headers.get("authorization") || "";
  if (!authHeader.toLowerCase().startsWith("bearer ")) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  if (!token) return null;

  const claims = verifyMobileToken(token);
  if (!claims) return null;

  const user = await prisma.user.findUnique({
    where: { id: claims.sub },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      image: true,
    },
  });

  return user;
};

export const getRequestOrigin = (req: Request): string => {
  const forwardedHost = req.headers.get("x-forwarded-host");
  const forwardedProto = req.headers.get("x-forwarded-proto") || "https";
  if (forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`.replace(/\/$/, "");
  }
  const host = req.headers.get("host");
  if (host) {
    const proto = host.includes("localhost") || host.startsWith("127.") ? "http" : "https";
    return `${proto}://${host}`.replace(/\/$/, "");
  }
  return (process.env.NEXTAUTH_URL || "https://delfi-store-nine.vercel.app").replace(/\/$/, "");
};

export const resolveAbsoluteImageUrl = (
  rawUrl: string | null | undefined,
  origin: string
): string => {
  if (!rawUrl || !rawUrl.trim()) {
    return `${origin}/imgs/delfi-placeholder.png`;
  }
  const clean = rawUrl.trim();
  if (clean.startsWith("http://") || clean.startsWith("https://")) {
    return clean;
  }
  if (clean.startsWith("/")) {
    return `${origin}${clean}`;
  }
  return `${origin}/products/${clean}`;
};
