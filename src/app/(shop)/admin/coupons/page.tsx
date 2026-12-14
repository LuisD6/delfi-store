import { redirect } from "next/navigation";
import { getCouponsAdmin } from "@/actions";
import { Title } from "@/components";
import { CouponsManager } from "./ui/CouponsManager";

export const dynamic = "force-dynamic";

export default async function AdminCouponsPage() {
  const res = await getCouponsAdmin();

  if (!res.ok) {
    redirect("/");
  }

  return (
    <div className="mb-14 px-4 sm:px-0">
      <Title
        title="Cupones y Promociones"
        subtitle="Códigos promocionales, montos mínimos y control de usos en Web y POS"
      />

      <CouponsManager
        initialCoupons={res.coupons.map((c) => ({
          id: c.id,
          code: c.code,
          description: c.description,
          type: c.type,
          value: c.value,
          minOrderAmount: c.minOrderAmount,
          maxUses: c.maxUses,
          usedCount: c.usedCount,
          isActive: c.isActive,
        }))}
      />
    </div>
  );
}
