'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  IoBagOutline,
  IoHeartOutline,
  IoHomeOutline,
  IoPersonOutline,
  IoSearchOutline,
} from "react-icons/io5";
import { useCartStore, useWishlistStore } from "@/store";

export const MobileBottomNav = () => {
  const pathname = usePathname();
  const [loaded, setLoaded] = useState(false);
  const totalItems = useCartStore((s) => s.getTotalItems());
  const totalFavorites = useWishlistStore((s) => s.items.length);

  useEffect(() => {
    setLoaded(true);
  }, []);

  const navItems = [
    { href: "/", label: "Inicio", icon: IoHomeOutline, badge: 0 },
    { href: "/search", label: "Buscar", icon: IoSearchOutline, badge: 0 },
    {
      href: "/favorites",
      label: "Favoritos",
      icon: IoHeartOutline,
      badge: loaded ? totalFavorites : 0,
    },
    {
      href: loaded && totalItems === 0 ? "/empty" : "/cart",
      label: "Bolsa",
      icon: IoBagOutline,
      badge: loaded ? totalItems : 0,
    },
    { href: "/profile", label: "Cuenta", icon: IoPersonOutline, badge: 0 },
  ];

  return (
    <nav
      aria-label="Navegación móvil"
      className="print:hidden sm:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-neutral-200 bg-white/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 min-h-[60px]">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href.replace("/empty", "/cart"));
          return (
            <Link
              key={item.label}
              href={item.href}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                active ? "text-neutral-950 font-bold" : "text-neutral-500"
              }`}
            >
              <div className="relative">
                <Icon size={22} />
                {item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-neutral-950 text-white text-[10px] font-bold flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </div>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
