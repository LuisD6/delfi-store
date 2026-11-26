import { getPaginatedUsers } from "@/actions";
import { Title } from "@/components";
import { redirect } from "next/navigation";
import { UsersTable } from "./ui/UsersTable";

export default async function UsersAdminPage() {
  const { ok, users = [] } = await getPaginatedUsers();

  if (!ok) {
    redirect("/");
  }

  return (
    <div className="mb-10 px-4 sm:px-0">
      <Title title="Mantenimiento de Usuarios" subtitle="Administración de cuentas en Tlapa de Comonfort" />

      <div className="mt-5">
        <UsersTable users={users} />
      </div>
    </div>
  );
}
