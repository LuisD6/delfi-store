'use client';

import { useEffect } from "react";

interface CapacitorGlobal {
  isNativePlatform?: () => boolean;
}

export const PwaRegistrar = () => {
  useEffect(() => {
    if (typeof window === "undefined") return;
    const cap = (window as unknown as { Capacitor?: CapacitorGlobal }).Capacitor;
    if (cap?.isNativePlatform?.()) return;
    if (!("serviceWorker" in navigator)) return;

    const registerSw = async () => {
      try {
        await navigator.serviceWorker.register("/sw.js", { scope: "/" });
      } catch {
        // Silencioso si el entorno bloquea Service Worker
      }
    };

    void registerSw();
  }, []);

  return null;
};
