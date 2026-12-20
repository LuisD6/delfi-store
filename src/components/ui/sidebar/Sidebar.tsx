'use client';

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { 
  IoAnalyticsOutline,
  IoBarcodeOutline,
  IoBookOutline,
  IoCloseOutline,
  IoCodeSlashOutline,
  IoDocumentTextOutline,
  IoLayersOutline,
  IoLogInOutline, 
  IoLogOutOutline, 
  IoPeopleOutline, 
  IoPersonOutline, 
  IoPricetagOutline,
  IoPricetagsOutline,
  IoReturnDownBackOutline,
  IoSearchOutline, 
  IoShirtOutline, 
  IoTicketOutline
} from "react-icons/io5";

import { useUIStore } from "@/store";
import clsx from "clsx";

export const Sidebar = () => {
  const router = useRouter();
  const isSideMenuOpen = useUIStore((state) => state.isSideMenuOpen);
  const closeMenu = useUIStore((state) => state.closeSideMenu);
  
  const { data: session } = useSession();
  const isAuthenticated = !!session?.user;
  const isAdmin = (session?.user as { role?: string } | undefined)?.role === "admin";

  const [searchVal, setSearchVal] = useState("");

  const onSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!e.nativeEvent.isComposing && e.key === "Enter" && searchVal.trim().length > 0) {
      router.push(`/search?q=${encodeURIComponent(searchVal.trim())}`);
      setSearchVal("");
      closeMenu();
    }
  };

  return (
    <div>
      {/* Background black */}
      {isSideMenuOpen && (
        <div className="fixed top-0 left-0 w-screen h-screen z-40 bg-black opacity-30" />
      )}

      {/* Blur */}
      {isSideMenuOpen && (
        <div
          className="fade-in fixed top-0 left-0 w-screen h-screen z-40 backdrop-filter backdrop-blur-sm"
          onClick={closeMenu}
        />
      )}

      {/* Sidemenu */}
      <nav
        className={clsx(
          "fixed px-5 pt-[calc(1.25rem+env(safe-area-inset-top))] pb-[calc(1.5rem+env(safe-area-inset-bottom))] right-0 top-0 w-full max-w-[360px] sm:max-w-[440px] h-[100dvh] bg-white z-50 shadow-2xl transform transition-all duration-300 overflow-y-auto",
          {
            "translate-x-full": !isSideMenuOpen,
          }
        )}
      >
        <button
          type="button"
          aria-label="Cerrar menú"
          onClick={closeMenu}
          className="absolute top-[calc(0.75rem+env(safe-area-inset-top))] right-4 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-neutral-800 hover:bg-neutral-100"
        >
          <IoCloseOutline size={32} />
        </button>

        {/* Input de Búsqueda */}
        <div className="relative mt-14">
          <IoSearchOutline size={20} className="absolute top-2 left-2 text-gray-500" />
          <input
            type="text"
            placeholder="Buscar..."
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
            onKeyDown={onSearchKeyDown}
            className="w-full bg-gray-50 rounded pl-10 py-1 pr-10 border-b-2 text-xl border-gray-200 focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Categorías móviles */}
        <div className="sm:hidden mt-6 pb-4 border-b border-gray-200 flex flex-col gap-1">
          <span className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">
            Categorías
          </span>
          <Link href="/" onClick={closeMenu} className="p-2 hover:bg-gray-100 rounded text-lg font-medium">
            Todo el catálogo
          </Link>
          <Link href="/category/men" onClick={closeMenu} className="p-2 hover:bg-gray-100 rounded text-lg font-medium">
            Hombres
          </Link>
          <Link href="/category/women" onClick={closeMenu} className="p-2 hover:bg-gray-100 rounded text-lg font-medium">
            Mujeres
          </Link>
          <Link href="/category/kid" onClick={closeMenu} className="p-2 hover:bg-gray-100 rounded text-lg font-medium">
            Niños
          </Link>
          <Link href="/category/unisex" onClick={closeMenu} className="p-2 hover:bg-gray-100 rounded text-lg font-medium">
            Accesorios y Más
          </Link>
        </div>

        {/* Menu Items */}
        {isAuthenticated && (
          <>
            <Link
              href="/profile"
              onClick={closeMenu}
              className="flex items-center mt-10 p-2 hover:bg-gray-100 rounded transition-all"
            >
              <IoPersonOutline size={30} />
              <div className="flex flex-col ml-3">
                <span className="text-xl font-bold">{session.user?.name}</span>
                <span className="text-xs text-gray-400">Ver Perfil</span>
              </div>
            </Link>

            <Link
              href="/orders"
              onClick={closeMenu}
              className="flex items-center mt-10 p-2 hover:bg-gray-100 rounded transition-all"
            >
              <IoTicketOutline size={30} />
              <span className="ml-3 text-xl">Mis Ordenes</span>
            </Link>

            <Link
              href="/facturar"
              onClick={closeMenu}
              className="flex items-center mt-6 p-2 hover:bg-gray-100 rounded transition-all"
            >
              <IoDocumentTextOutline size={30} />
              <span className="ml-3 text-xl">Facturar compra</span>
            </Link>
          </>
        )}

        {!isAuthenticated ? (
          <Link
            href="/auth/login"
            onClick={closeMenu}
            className="flex items-center mt-10 p-2 hover:bg-gray-100 rounded transition-all text-blue-600 font-semibold"
          >
            <IoLogInOutline size={30} />
            <span className="ml-3 text-xl">Ingresar / Registrarse</span>
          </Link>
        ) : (
          <button
            onClick={() => {
              signOut();
              closeMenu();
            }}
            className="flex items-center mt-10 p-2 hover:bg-gray-100 rounded transition-all text-red-600 font-semibold w-full text-left"
          >
            <IoLogOutOutline size={30} />
            <span className="ml-3 text-xl">Salir de la cuenta</span>
          </button>
        )}

        <div className="w-full h-px bg-gray-200 my-6" />
        <div className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-2">
          Documentación y Manuales
        </div>
        <Link
          href="/manuales/usuario"
          onClick={closeMenu}
          className="flex items-center mt-2 p-2 hover:bg-gray-100 rounded transition-all"
        >
          <IoBookOutline size={26} />
          <span className="ml-3 text-lg">Manual de Usuario</span>
        </Link>
        <Link
          href="/manuales/tecnico"
          onClick={closeMenu}
          className="flex items-center mt-2 p-2 hover:bg-gray-100 rounded transition-all"
        >
          <IoCodeSlashOutline size={26} />
          <span className="ml-3 text-lg">Manual Técnico</span>
        </Link>

        {/* Admin Separator and Options */}
        {isAdmin && (
          <>
            {/* Line Separator */}
            <div className="w-full h-px bg-gray-200 my-10" />

            <div className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-4">
              Administración Tienda
            </div>

            <Link
              href="/admin"
              onClick={closeMenu}
              className="flex items-center mt-4 p-2 hover:bg-gray-100 rounded transition-all"
            >
              <IoAnalyticsOutline size={30} />
              <span className="ml-3 text-xl">Panel Ejecutivo</span>
            </Link>

            <Link
              href="/admin/pos"
              onClick={closeMenu}
              className="flex items-center mt-4 p-2 hover:bg-gray-100 rounded transition-all"
            >
              <IoBarcodeOutline size={30} />
              <span className="ml-3 text-xl">Caja Mostrador (POS)</span>
            </Link>

            <Link
              href="/admin/inventory"
              onClick={closeMenu}
              className="flex items-center mt-4 p-2 hover:bg-gray-100 rounded transition-all"
            >
              <IoLayersOutline size={30} />
              <span className="ml-3 text-xl">Inventario y Kardex</span>
            </Link>

            <Link
              href="/admin/coupons"
              onClick={closeMenu}
              className="flex items-center mt-4 p-2 hover:bg-gray-100 rounded transition-all"
            >
              <IoPricetagOutline size={30} />
              <span className="ml-3 text-xl">Cupones</span>
            </Link>

            <Link
              href="/admin/products"
              onClick={closeMenu}
              className="flex items-center mt-4 p-2 hover:bg-gray-100 rounded transition-all"
            >
              <IoShirtOutline size={30} />
              <span className="ml-3 text-xl">Productos</span>
            </Link>

            <Link
              href="/admin/categories"
              onClick={closeMenu}
              className="flex items-center mt-6 p-2 hover:bg-gray-100 rounded transition-all"
            >
              <IoPricetagsOutline size={30} />
              <span className="ml-3 text-xl">Categorías</span>
            </Link>

            <Link
              href="/admin/orders"
              onClick={closeMenu}
              className="flex items-center mt-6 p-2 hover:bg-gray-100 rounded transition-all"
            >
              <IoTicketOutline size={30} />
              <span className="ml-3 text-xl">Todas las Ordenes</span>
            </Link>

            <Link
              href="/admin/returns"
              onClick={closeMenu}
              className="flex items-center mt-4 p-2 hover:bg-gray-100 rounded transition-all"
            >
              <IoReturnDownBackOutline size={30} />
              <span className="ml-3 text-xl">Devoluciones (RMA)</span>
            </Link>

            <Link
              href="/admin/invoices"
              onClick={closeMenu}
              className="flex items-center mt-4 p-2 hover:bg-gray-100 rounded transition-all"
            >
              <IoDocumentTextOutline size={30} />
              <span className="ml-3 text-xl">Facturación CFDI</span>
            </Link>

            <Link
              href="/admin/users"
              onClick={closeMenu}
              className="flex items-center mt-6 p-2 hover:bg-gray-100 rounded transition-all"
            >
              <IoPeopleOutline size={30} />
              <span className="ml-3 text-xl">Usuarios del sistema</span>
            </Link>
          </>
        )}
      </nav>
    </div>
  );
};
