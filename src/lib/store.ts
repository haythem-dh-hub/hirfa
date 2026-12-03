import { create } from "zustand";
import { persist } from "zustand/middleware";

type CartState = {
  items: Record<string, number>;
  open: boolean;
  add: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
  setOpen: (open: boolean) => void;
};

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: {},
      open: false,
      add: (id) =>
        set((s) => ({ items: { ...s.items, [id]: (s.items[id] ?? 0) + 1 }, open: true })),
      setQty: (id, qty) =>
        set((s) => {
          const items = { ...s.items };
          if (qty <= 0) delete items[id];
          else items[id] = qty;
          return { items };
        }),
      remove: (id) =>
        set((s) => {
          const items = { ...s.items };
          delete items[id];
          return { items };
        }),
      clear: () => set({ items: {} }),
      setOpen: (open) => set({ open }),
    }),
    {
      name: "hirfa-cart",
      partialize: (s) => ({ items: s.items }),
      // Hydrated manually in <CartHydrator /> so server and client render the same first frame.
      skipHydration: true,
    },
  ),
);
