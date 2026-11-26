'use client';

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { IoArrowBackOutline } from "react-icons/io5";
import { Address } from "@/interfaces";
import { useAddressStore } from "@/store";
import { setUserAddress } from "@/actions";

const TlapaMapPicker = dynamic(
  () => import("./TlapaMapPicker").then((m) => m.TlapaMapPicker),
  {
    ssr: false,
    loading: () => (
      <div className="h-64 rounded-xl border border-neutral-200 bg-neutral-50 flex items-center justify-center text-xs text-neutral-500">
        Cargando mapa de Tlapa de Comonfort...
      </div>
    ),
  }
);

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

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    address: "",
    address2: "",
    postalCode: "",
    noStreetName: false,
    latitude: null as number | null,
    longitude: null as number | null,
    phone: "",
    zoneId: "",
  });

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const source = userAddress || addressStore;
    if (source) {
      setFormData({
        firstName: source.firstName || "",
        lastName: source.lastName || "",
        address: source.address || "",
        address2: source.address2 || "",
        postalCode: source.postalCode || "",
        noStreetName: Boolean(source.noStreetName),
        latitude: typeof source.latitude === "number" ? source.latitude : null,
        longitude: typeof source.longitude === "number" ? source.longitude : null,
        phone: source.phone || "",
        zoneId: source.zoneId || "",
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

  const onToggleNoStreetName = (checked: boolean) => {
    setFormData((prev) => ({
      ...prev,
      noStreetName: checked,
      address: checked ? prev.address || "Calle sin nombre" : prev.address === "Calle sin nombre" ? "" : prev.address,
    }));
  };

  const handleMapLocation = (lat: number, lng: number, suggestedStreet?: string) => {
    setFormData((prev) => ({
      ...prev,
      latitude: lat,
      longitude: lng,
      address:
        !prev.noStreetName && !prev.address.trim() && suggestedStreet
          ? suggestedStreet
          : prev.address,
    }));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const { firstName, lastName, address, address2, postalCode, noStreetName, phone, zoneId } = formData;

    if (!firstName.trim() || !lastName.trim() || !phone.trim() || !zoneId) {
      setError("Completa nombres, apellidos, teléfono y colonia.");
      return;
    }

    if (!noStreetName && !address.trim()) {
      setError("Escribe tu calle y número o marca 'Mi calle no tiene nombre'.");
      return;
    }

    if (noStreetName && address2.trim().length < 5) {
      setError("Cuando tu calle no tiene nombre, escribe referencias claras para llegar.");
      return;
    }

    if (postalCode.trim().length > 0 && !/^\d{5}$/.test(postalCode.trim())) {
      setError("El código postal opcional debe tener 5 dígitos (ej. 41300).");
      return;
    }

    setIsSubmitting(true);

    const addressData: Address = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      address: noStreetName ? address.trim() || "Calle sin nombre" : address.trim(),
      address2: address2.trim(),
      postalCode: postalCode.trim(),
      noStreetName,
      latitude: formData.latitude,
      longitude: formData.longitude,
      phone: phone.trim(),
      zoneId,
      city: "Tlapa de Comonfort",
      state: "Guerrero",
    };

    const result = await setUserAddress(addressData, userId);

    if (!result.ok) {
      setError(result.message || "Error al guardar la dirección");
      setIsSubmitting(false);
      return;
    }

    setAddressStore(addressData);
    setIsSubmitting(false);
    router.push("/checkout");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-neutral-100">
        <Link
          href="/cart"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-neutral-700 hover:text-neutral-950"
        >
          <IoArrowBackOutline className="w-4 h-4" />
          Volver al carrito
        </Link>
        <Link
          href="/"
          className="text-xs font-semibold text-neutral-500 hover:text-neutral-900 underline"
        >
          Seguir comprando
        </Link>
      </div>

      <form onSubmit={onSubmit} className="grid grid-cols-1 gap-3 sm:gap-5 sm:grid-cols-2">
        {error && (
          <div className="col-span-1 sm:col-span-2 bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg text-sm font-medium">
            {error}
          </div>
        )}

        <div className="flex flex-col">
          <label className="text-xs sm:text-sm font-semibold text-neutral-700 mb-1">Nombres *</label>
          <input
            name="firstName"
            value={formData.firstName}
            onChange={onInputChange}
            type="text"
            autoComplete="given-name"
            className="p-2.5 border border-neutral-200 rounded-lg bg-neutral-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900"
            required
          />
        </div>

        <div className="flex flex-col">
          <label className="text-xs sm:text-sm font-semibold text-neutral-700 mb-1">Apellidos *</label>
          <input
            name="lastName"
            value={formData.lastName}
            onChange={onInputChange}
            type="text"
            autoComplete="family-name"
            className="p-2.5 border border-neutral-200 rounded-lg bg-neutral-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900"
            required
          />
        </div>

        <div className="flex flex-col">
          <label className="text-xs sm:text-sm font-semibold text-neutral-700 mb-1">
            Colonia / Barrio / Localidad (Tlapa) *
          </label>
          <select
            name="zoneId"
            value={formData.zoneId}
            onChange={onInputChange}
            className="p-2.5 border border-neutral-200 rounded-lg bg-neutral-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900"
            required
          >
            <option value="">[ Selecciona tu colonia o retiro ]</option>
            {zones.map((zone) => (
              <option key={zone.id} value={zone.id}>
                {zone.name} {zone.deliveryFee > 0 ? `(+$${zone.deliveryFee} Envío)` : "(Envío gratis)"}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col">
          <label className="text-xs sm:text-sm font-semibold text-neutral-700 mb-1">Teléfono / WhatsApp *</label>
          <input
            name="phone"
            value={formData.phone}
            onChange={onInputChange}
            type="tel"
            autoComplete="tel"
            placeholder="Ej: 757 123 4567"
            className="p-2.5 border border-neutral-200 rounded-lg bg-neutral-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900"
            required
          />
        </div>

        <div className="flex flex-col">
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs sm:text-sm font-semibold text-neutral-700">
              Calle y número {formData.noStreetName ? "(Opcional)" : "*"}
            </label>
            <label className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-700 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.noStreetName}
                onChange={(e) => onToggleNoStreetName(e.target.checked)}
                className="rounded border-neutral-300"
              />
              Mi calle no tiene nombre
            </label>
          </div>
          <input
            name="address"
            value={formData.address}
            onChange={onInputChange}
            type="text"
            autoComplete="street-address"
            disabled={formData.noStreetName}
            placeholder={formData.noStreetName ? "Calle sin nombre" : "Ej: Calle Hidalgo #42"}
            className="p-2.5 border border-neutral-200 rounded-lg bg-neutral-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900 disabled:bg-neutral-100 disabled:text-neutral-500"
            required={!formData.noStreetName}
          />
        </div>

        <div className="flex flex-col">
          <label className="text-xs sm:text-sm font-semibold text-neutral-700 mb-1">
            Referencias visuales {formData.noStreetName ? "*" : "(Recomendado)"}
          </label>
          <input
            name="address2"
            value={formData.address2}
            onChange={onInputChange}
            type="text"
            placeholder="Ej: Casa portón café, frente a tienda o poste #4"
            className="p-2.5 border border-neutral-200 rounded-lg bg-neutral-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900"
            required={formData.noStreetName}
          />
        </div>

        <div className="flex flex-col">
          <label className="text-xs sm:text-sm font-semibold text-neutral-700 mb-1">
            Código postal (Opcional en Tlapa)
          </label>
          <input
            name="postalCode"
            value={formData.postalCode}
            onChange={onInputChange}
            type="text"
            maxLength={5}
            autoComplete="postal-code"
            placeholder="Ej: 41300 (puedes dejarlo vacío)"
            className="p-2.5 border border-neutral-200 rounded-lg bg-neutral-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900"
          />
        </div>

        <div className="col-span-1 sm:col-span-2">
          <TlapaMapPicker
            latitude={formData.latitude}
            longitude={formData.longitude}
            onSelectLocation={handleMapLocation}
          />
        </div>

        <div className="col-span-1 sm:col-span-2 flex flex-col sm:flex-row gap-3 pt-2">
          <Link
            href="/cart"
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-neutral-300 px-6 py-3 text-sm font-semibold text-neutral-800 hover:bg-neutral-100 transition-colors"
          >
            <IoArrowBackOutline className="w-4 h-4" />
            Regresar al carrito
          </Link>
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary flex-1 justify-center py-3 rounded-full text-sm sm:text-base font-bold"
          >
            {isSubmitting ? "Guardando..." : "Continuar al resumen"}
          </button>
        </div>
      </form>
    </div>
  );
};
