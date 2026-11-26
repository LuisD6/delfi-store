import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { Title } from "@/components";
import { ProfileClient } from "./ui/ProfileClient";

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);
  const sessionUser = session?.user as { id?: string } | undefined;

  if (!session || !sessionUser?.id) {
    redirect("/auth/login?callbackUrl=/profile");
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: sessionUser.id },
    select: {
      name: true,
      email: true,
      phone: true,
      role: true,
    },
  });

  if (!dbUser) {
    redirect("/auth/login?callbackUrl=/profile");
  }

  return (
    <div className="mb-20 px-4 sm:px-0 pt-2">
      <Title
        title="Mi Perfil"
        subtitle="Edita tu nombre, teléfono local y contraseña de acceso"
      />
      <ProfileClient
        initialName={dbUser.name}
        email={dbUser.email}
        initialPhone={dbUser.phone || ""}
        role={dbUser.role}
      />
    </div>
  );
}
