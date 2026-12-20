'use client';

import { IoPrintOutline } from "react-icons/io5";

export const PrintManualButton = () => {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="print:hidden inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border border-neutral-300 bg-white text-sm font-medium text-neutral-900 hover:bg-neutral-50 transition-colors"
    >
      <IoPrintOutline size={18} />
      <span>Imprimir / Guardar PDF</span>
    </button>
  );
};
