import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const nextUrl = req.nextUrl;
    const token = req.nextauth.token;

    // Proteger rutas de administración
    if (nextUrl.pathname.startsWith("/admin")) {
      const user = token?.user as { role?: string } | undefined;
      if (user?.role !== "admin") {
        return NextResponse.redirect(new URL("/", req.url));
      }
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => {
        // Reclama que el usuario esté autenticado para coincidir con el matcher
        return !!token;
      },
    },
  }
);

export const config = {
  matcher: [
    "/checkout/:path*",
    "/orders/:path*",
    "/admin/:path*",
    "/profile/:path*",
  ],
};
