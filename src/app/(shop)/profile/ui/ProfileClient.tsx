'use client';

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { changeUserPassword, updateUserProfile } from "@/actions";

interface Props {
  initialName: string;
  email: string;
  initialPhone: string;
  role: string;
}

export const ProfileClient = ({
  initialName,
  email,
  initialPhone,
  role,
}: Props) => {
  const router = useRouter();
  const { update } = useSession();

  const [name, setName] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone);
  const [profileMsg, setProfileMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passMsg, setPassMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [savingPass, setSavingPass] = useState(false);

  const onSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg(null);

    const res = await updateUserProfile({ name, phone });
    setSavingProfile(false);
    setProfileMsg({ ok: res.ok, text: res.message });

    if (res.ok && res.user) {
      await update({ name: res.user.name, phone: res.user.phone });
      router.refresh();
    }
  };

  const onChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPass(true);
    setPassMsg(null);

    const res = await changeUserPassword({
      currentPassword,
      newPassword,
      confirmPassword,
    });
    setSavingPass(false);
    setPassMsg({ ok: res.ok, text: res.message });

    if (res.ok) {
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
      {/* Datos de perfil editables */}
      <form
        onSubmit={onSaveProfile}
        className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm flex flex-col gap-4"
      >
        <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
          <h2 className="text-lg font-bold text-neutral-950">Datos de cuenta</h2>
          <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-bold uppercase text-neutral-700">
            {role === "admin" ? "Administrador" : "Cliente"}
          </span>
        </div>

        {profileMsg && (
          <div
            className={`rounded-lg p-3 text-xs font-semibold ${
              profileMsg.ok ? "bg-green-50 text-green-800 border border-green-200" : "bg-red-50 text-red-700 border border-red-200"
            }`}
          >
            {profileMsg.text}
          </div>
        )}

        <div>
          <label htmlFor="profile-email" className="block text-xs font-bold uppercase text-neutral-500 mb-1">
            Correo electrónico
          </label>
          <input
            id="profile-email"
            type="email"
            value={email}
            disabled
            className="w-full rounded-lg border border-neutral-200 bg-neutral-100 px-3.5 py-2.5 text-sm text-neutral-600 cursor-not-allowed"
          />
        </div>

        <div>
          <label htmlFor="profile-name" className="block text-xs font-bold uppercase text-neutral-500 mb-1">
            Nombre completo *
          </label>
          <input
            id="profile-name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            minLength={2}
            maxLength={80}
            className="w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
          />
        </div>

        <div>
          <label htmlFor="profile-phone" className="block text-xs font-bold uppercase text-neutral-500 mb-1">
            Teléfono / WhatsApp (Tlapa)
          </label>
          <input
            id="profile-phone"
            type="tel"
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Ej: 757 123 4567"
            className="w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
          />
        </div>

        <button
          type="submit"
          disabled={savingProfile}
          className="btn-primary w-full py-2.5 text-sm font-bold disabled:bg-neutral-400"
        >
          {savingProfile ? "Guardando cambios..." : "Guardar cambios"}
        </button>

        <div className="pt-3 border-t border-neutral-100 flex flex-wrap gap-2 text-xs font-semibold">
          <Link href="/orders" className="btn-secondary px-3 py-2">
            Mis pedidos
          </Link>
          <Link href="/favorites" className="btn-secondary px-3 py-2">
            Mis favoritos
          </Link>
          {role === "admin" && (
            <Link href="/admin/orders" className="btn-secondary px-3 py-2">
              Panel administrador
            </Link>
          )}
        </div>
      </form>

      {/* Cambio de contraseña */}
      <form
        onSubmit={onChangePassword}
        className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm flex flex-col gap-4"
      >
        <div className="border-b border-neutral-100 pb-3">
          <h2 className="text-lg font-bold text-neutral-950">Cambiar contraseña</h2>
          <p className="text-xs text-neutral-500 mt-0.5">
            Por seguridad ingresa tu contraseña actual antes de definir una nueva.
          </p>
        </div>

        {passMsg && (
          <div
            className={`rounded-lg p-3 text-xs font-semibold ${
              passMsg.ok ? "bg-green-50 text-green-800 border border-green-200" : "bg-red-50 text-red-700 border border-red-200"
            }`}
          >
            {passMsg.text}
          </div>
        )}

        <div>
          <label htmlFor="current-password" className="block text-xs font-bold uppercase text-neutral-500 mb-1">
            Contraseña actual *
          </label>
          <input
            id="current-password"
            type="password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
            className="w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
          />
        </div>

        <div>
          <label htmlFor="new-password" className="block text-xs font-bold uppercase text-neutral-500 mb-1">
            Nueva contraseña * (mínimo 6 caracteres)
          </label>
          <input
            id="new-password"
            type="password"
            autoComplete="new-password"
            minLength={6}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            className="w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
          />
        </div>

        <div>
          <label htmlFor="confirm-password" className="block text-xs font-bold uppercase text-neutral-500 mb-1">
            Confirmar nueva contraseña *
          </label>
          <input
            id="confirm-password"
            type="password"
            autoComplete="new-password"
            minLength={6}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            className="w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
          />
        </div>

        <button
          type="submit"
          disabled={savingPass}
          className="btn-primary w-full py-2.5 text-sm font-bold disabled:bg-neutral-400 mt-auto"
        >
          {savingPass ? "Actualizando contraseña..." : "Actualizar contraseña"}
        </button>
      </form>
    </div>
  );
};
