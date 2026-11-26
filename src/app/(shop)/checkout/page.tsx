import { Title } from "@/components";
import { getDeliveryZones } from "@/actions";
import { PlaceOrder } from "./ui/PlaceOrder";

export default async function CheckoutPage() {
  const zones = await getDeliveryZones();

  return (
    <div className="flex justify-center items-center mb-72 px-4 sm:px-0">
      <div className="flex flex-col w-full max-w-[1000px]">
        <Title title="Verificar orden" subtitle="Revisa los detalles antes de confirmar" />

        <PlaceOrder zones={zones} />
      </div>
    </div>
  );
}