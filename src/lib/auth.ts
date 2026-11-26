import type { NextAuthOptions, Session } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import prisma from "@/lib/prisma";
import bcryptjs from "bcryptjs";

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
  },

  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email.toLowerCase() }
        });

        if (!user) return null;

        // Verificar contraseña encriptada con bcryptjs
        const isValid = bcryptjs.compareSync(credentials.password, user.password);

        if (!isValid) return null;

        // Retornar el usuario para guardarlo en la sesión (excluyendo password)
        return {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          emailVerified: user.emailVerified,
          image: user.image,
        };
      }
    })
  ],

  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.user = user;
      }
      if (trigger === "update" && session && token.user) {
        const current = token.user as Record<string, unknown>;
        const patch = session as { name?: string; phone?: string | null };
        token.user = {
          ...current,
          ...(typeof patch.name === "string" ? { name: patch.name } : {}),
          ...(patch.phone !== undefined ? { phone: patch.phone } : {}),
        };
      }
      return token;
    },
    async session({ session, token }) {
      if (token && token.user) {
        session.user = token.user as Session["user"];
      }
      return session;
    }
  },

  pages: {
    signIn: "/auth/login",
    newUser: "/auth/new-account",
  }
};
