'use client';

import { useEffect, useState } from "react";
import { IoCloseOutline, IoPhonePortraitOutline, IoShareOutline } from "react-icons/io5";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "delfi-install-banner-dismissed-v1";

export const InstallAppBanner = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showIosGuide, setShowIosGuide] = useState(false);
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
    if (cap?.isNativePlatform?.()) return;

    const isStandalone =
      window.matchMedia?.("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    if (isStandalone) return;

    try {
      if (localStorage.getItem(DISMISS_KEY) === "1") return;
    } catch {
      // Ignorar si storage bloqueado
    }

    setDismissed(false);

    const ua = window.navigator.userAgent || "";
    const isIos = /iPhone|iPad|iPod/i.test(ua) && !/CriOS|FxiOS/i.test(ua);
    if (isIos) {
      setShowIosGuide(true);
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
    };
  }, []);

  const handleDismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // Ignorar
    }
  };

  const handleAndroidInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    handleDismiss();
  };

  if (dismissed || (!deferredPrompt && !showIosGuide)) {
    return null;
  }

  return (
    <div
      role="region"
      aria-label="Instalar aplicación Delfi Store"
      className="print:hidden mx-4 sm:mx-0 mt-3 rounded-2xl border border-neutral-200 bg-neutral-950 text-white p-3.5 shadow-sm flex items-center justify-between gap-3"
    >
      <div className="flex items-start gap-2.5 min-w-0">
        <IoPhonePortraitOutline className="w-5 h-5 shrink-0 text-neutral-300 mt-0.5" />
        <div className="text-xs leading-snug">
          <p className="font-bold">Instala Delfi Store en tu celular</p>
          {deferredPrompt ? (
            <p className="text-neutral-300 mt-0.5">
              Ábrela directo desde tu pantalla de inicio en un toque.
            </p>
          ) : (
            <p className="text-neutral-300 mt-0.5 flex flex-wrap items-center gap-1">
              <span>En iPhone toca</span>
              <IoShareOutline className="w-3.5 h-3.5 inline" />
              <span><strong>Compartir → Agregar a pantalla de inicio</strong></span>
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {deferredPrompt && (
          <button
            type="button"
            onClick={handleAndroidInstall}
            className="min-h-[40px] rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-neutral-950 hover:bg-neutral-200"
          >
            Instalar
          </button>
        )}
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Cerrar aviso de instalación"
          className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-neutral-400 hover:bg-neutral-800 hover:text-white"
        >
          <IoCloseOutline className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
