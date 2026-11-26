import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Address } from "@/interfaces";

interface State {
  address: Address | null;
  setAddress: (address: Address) => void;
  clearAddress: () => void;
}

export const useAddressStore = create<State>()(
  persist(
    (set) => ({
      address: null,
      setAddress: (address) => set({ address }),
      clearAddress: () => set({ address: null }),
    }),
    {
      name: "address-storage",
    }
  )
);
