'use client';

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Address } from "@/interfaces";
import { useAddressStore } from "@/store";
import { setUserAddress } from "@/actions";

interface Zone {
  id: string;
  name: string;
  deliveryFee: number;
}

interface Props {
  zones: Zone[];
  userAddress?: Address | null;
  userId: string;
}

export const AddressForm = ({ zones, userAddress, userId }: Props) => {
  const router = useRouter();
  const setAddressStore = useAddressStore((state) => state.setAddress);
  const addressStore = useAddressStore((state) => state.address);

  // Inicializar estado con datos guardados en DB o en store local
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    address: "",
    address2: "",
    postalCode: "",
    phone: "",
    zoneId: "",
  });

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (userAddress) {
      setFormData({
        firstName: userAddress.firstName,
        lastName: userAddress.lastName,
        address: userAddress.address,
        address2: userAddress.address2 || "",
        postalCode: userAddress.postalCode,
        phone: userAddress.phone,
        zoneId: userAddress.zoneId,
      });
    } else if (addressStore) {
      setFormData({
        firstName: addressStore.firstName,
        lastName: addressStore.lastName,
        address: addressStore.address,
        address2: addressStore.address2 || "",
        postalCode: addressStore.postalCode,
        phone: addressStore.phone,
        zoneId: addressStore.zoneId,
      });
    }
  }, [userAddress, addressStore]);

  const onInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const { firstName, lastName, address, postalCode, phone, zoneId } = formData;

    if (!firstName || !lastName || !address || !postalCode || !phone || !zoneId) {
      setError("Todos los campos obligatorios deben estar completos");
      return;
    }

    setIsSubmitting(true);

    const addressData: Address = {
      ...formData,
      city: "Tlapa de Comonfort",
      state: "Guerrero",
    };

    // 1. Guardar en base de datos usando Server Action
    const result = await setUserAddress(addressData, userId);

    if (!result.ok) {
      setError(result.message || "Error al guardar la dirección");
      setIsSubmitting(false);
      return;
    }

    // 2. Guardar en el store de Zustand para uso inmediato en checkout
    setAddressStore(addressData);

    setIsSubmitting(false);

    // 3. Redirigir al checkout
    router.push("/checkout");
  };

  return (
    <form onSubmit={onSubmit} className="grid grid-cols-1 gap-2 sm:gap-5 sm:grid-cols-2">
      {error && (
        <div className="col-span-1 sm:col-span-2 bg-red-100 text-red-700 p-3 rounded mb-2 font-medium">
          {error}
        </div>
      )}

      <div className="flex flex-col mb-2">
        <span>Nombres *</span>
        <input
          name="firstName"
          value={formData.firstName}
          onChange={onInputChange}
          type="text"
          autoComplete="given-name"
          className="p-2 border rounded-md bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
      </div>

      <div className="flex flex-col mb-2">
        <span>Apellidos *</span>
        <input
          name="lastName"
          value={formData.lastName}
          onChange={onInputChange}
          type="text"
          autoComplete="family-name"
          className="p-2 border rounded-md bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
      </div>

      <div className="flex flex-col mb-2">
        <span>Dirección (Calle y Número) *</span>
        <input
          name="address"
          value={formData.address}
          onChange={onInputChange}
          type="text"
          autoComplete="street-address"
          className="p-2 border rounded-md bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
      </div>

      <div className="flex flex-col mb-2">
        <span>Referencias (Indicaciones adicionales)</span>
        <input
          name="address2"
          value={formData.address2}
          onChange={onInputChange}
          type="text"
          placeholder="Ej: Portón café, frente a papelería"
          className="p-2 border rounded-md bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="flex flex-col mb-2">
        <span>Código postal *</span>
        <input
          name="postalCode"
          value={formData.postalCode}
          onChange={onInputChange}
          type="text"
          autoComplete="postal-code"
          className="p-2 border rounded-md bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
      </div>

      <div className="flex flex-col mb-2">
        <span>Colonia / Barrio (Zona de entrega) *</span>
        <select
          name="zoneId"
          value={formData.zoneId}
          onChange={onInputChange}
          className="p-2 border rounded-md bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        >
          <option value="">[ Selecciona tu colonia ]</option>
          {zones.map((zone) => (
            <option key={zone.id} value={zone.id}>
              {zone.name} {zone.deliveryFee > 0 ? `(+$${zone.deliveryFee} Envío)` : "(Envío gratis)"}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col mb-2">
        <span>Teléfono local *</span>
        <input
          name="phone"
          value={formData.phone}
          onChange={onInputChange}
          type="tel"
          autoComplete="tel"
          placeholder="Ej: 757 123 4567"
          className="p-2 border rounded-md bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
      </div>

      <div className="flex flex-col mb-2 sm:mt-10 col-span-1 sm:col-span-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary flex w-full sm:w-1/2 justify-center py-3 rounded-lg font-bold"
        >
          {isSubmitting ? "Guardando..." : "Siguiente"}
        </button>
      </div>
    </form>
  );
};
