import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export interface CartItem {
  id: string;
  name: string;
  price: number;
  image?: string;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  add: (item: Omit<CartItem, "quantity">) => void;
  remove: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
  total: () => number;
  count: () => number;
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      add: (item) =>
        set((s) => {
          const existing = s.items.find((i) => i.id === item.id);
          if (existing) {
            return {
              items: s.items.map((i) =>
                i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i,
              ),
            };
          }
          return { items: [...s.items, { ...item, quantity: 1 }] };
        }),
      remove: (id) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
      setQty: (id, qty) =>
        set((s) => ({
          items:
            qty <= 0
              ? s.items.filter((i) => i.id !== id)
              : s.items.map((i) => (i.id === id ? { ...i, quantity: qty } : i)),
        })),
      clear: () => set({ items: [] }),
      total: () => get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),
      count: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
    }),
    {
      name: "rclub-cart",
      storage: createJSONStorage(() => ({
        getItem: (name) => {
          const table = new URLSearchParams(window.location.search).get("mesa");
          const scope = table ? "mesa-" + table : "externo";
          return localStorage.getItem(name + ":" + scope);
        },
        setItem: (name, value) => {
          const table = new URLSearchParams(window.location.search).get("mesa");
          const scope = table ? "mesa-" + table : "externo";
          localStorage.setItem(name + ":" + scope, value);
        },
        removeItem: (name) => {
          const table = new URLSearchParams(window.location.search).get("mesa");
          const scope = table ? "mesa-" + table : "externo";
          localStorage.removeItem(name + ":" + scope);
        },
      })),
    },
  ),
);