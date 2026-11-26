import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface WishlistItem {
  id: string;
  slug: string;
  title: string;
  price: number;
  image: string;
  inStock: number;
}

interface State {
  items: WishlistItem[];
  toggleFavorite: (item: WishlistItem) => void;
  removeFavorite: (id: string) => void;
  isFavorite: (id: string) => boolean;
}

export const useWishlistStore = create<State>()(
  persist(
    (set, get) => ({
      items: [],
      toggleFavorite: (item) => {
        const exists = get().items.some((x) => x.id === item.id);
        set({
          items: exists
            ? get().items.filter((x) => x.id !== item.id)
            : [item, ...get().items],
        });
      },
      removeFavorite: (id) => {
        set({ items: get().items.filter((x) => x.id !== id) });
      },
      isFavorite: (id) => get().items.some((x) => x.id === id),
    }),
    { name: "delfi-wishlist" }
  )
);
