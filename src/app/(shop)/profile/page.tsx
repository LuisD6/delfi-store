import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Title } from "@/components";

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    redirect("/auth/login?callbackUrl=/profile");
  }

  const user = session.user as { name?: string | null; email?: string | null; role?: string };

  return (
    <div className="flex flex-col mb-20 px-4 sm:px-0 items-center justify-center min-h-[500px]">
      <div className="w-full max-w-lg bg-white p-8 rounded-2xl shadow-xl border border-gray-100">
        <Title title="Mi Perfil" subtitle="Detalles de tu cuenta local" />

        <div className="mt-6 space-y-4">
          <div className="flex flex-col border-b pb-3">
            <span className="text-sm text-gray-400 font-bold uppercase">Nombre Completo</span>
            <span className="text-lg font-semibold text-gray-800">{user.name}</span>
          </div>

          <div className="flex flex-col border-b pb-3">
            <span className="text-sm text-gray-400 font-bold uppercase">Correo Electrónico</span>
            <span className="text-lg font-semibold text-gray-800">{user.email}</span>
          </div>

          <div className="flex flex-col pb-3">
            <span className="text-sm text-gray-400 font-bold uppercase">Rol del Sistema</span>
            <span className="text-lg font-semibold capitalize text-blue-700 font-bold">{user.role}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
