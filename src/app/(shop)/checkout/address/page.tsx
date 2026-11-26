import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Title } from "@/components";
import { getDeliveryZones, getUserAddress } from "@/actions";
import { AddressForm } from "./ui/AddressForm";
import { redirect } from "next/navigation";

export default async function AddressPage() {
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    redirect("/auth/login?callbackUrl=/checkout/address");
  }

  const userId = (session.user as { id?: string }).id;
  if (!userId) {
    redirect("/auth/login?callbackUrl=/checkout/address");
  }

  const userAddress = await getUserAddress(userId);
  const zones = await getDeliveryZones();

  return (
    <div className="flex flex-col sm:justify-center sm:items-center mb-72 px-4 sm:px-0">
      <div className="w-full xl:w-[1000px] flex flex-col justify-center text-left">
        <Title title="Dirección" subtitle="Dirección de entrega en Tlapa de Comonfort" />

        <AddressForm zones={zones} userAddress={userAddress} userId={userId} />
      </div>
    </div>
  );
}
