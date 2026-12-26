"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { GarmentArchetype } from "@/types/database";

export interface CartItem {
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  sku: string;
  colorName: string;
  colorHex: string;
  finishKey: string;
  size: string;
  unitPriceCents: number;
  quantity: number;
  maxStock: number;
  imageUrl: string;
  modelArchetype: GarmentArchetype;
}

interface CartState {
  items: CartItem[];
  isHydrated: boolean;
  addItem: (item: Omit<CartItem, "quantity">, qty?: number) => void;
  removeItem: (variantId: string) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  clearCart: () => void;
  setHydrated: (value: boolean) => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isHydrated: false,
      addItem: (incoming, qty = 1) => {
        const items = get().items;
        const existing = items.find((i) => i.variantId === incoming.variantId);
        if (existing) {
          const nextQty = Math.min(existing.quantity + qty, incoming.maxStock);
          set({
            items: items.map((i) =>
              i.variantId === incoming.variantId
                ? { ...i, quantity: Math.max(1, nextQty) }
                : i
            ),
          });
          return;
        }
        set({
          items: [
            ...items,
            {
              ...incoming,
              quantity: Math.min(Math.max(1, qty), Math.max(1, incoming.maxStock)),
            },
          ],
        });
      },
      removeItem: (variantId) =>
        set({ items: get().items.filter((i) => i.variantId !== variantId) }),
      updateQuantity: (variantId, quantity) => {
        if (quantity <= 0) {
          set({ items: get().items.filter((i) => i.variantId !== variantId) });
          return;
        }
        set({
          items: get().items.map((i) =>
            i.variantId === variantId
              ? { ...i, quantity: Math.min(quantity, Math.max(1, i.maxStock)) }
              : i
          ),
        });
      },
      clearCart: () => set({ items: [] }),
      setHydrated: (value) => set({ isHydrated: value }),
    }),
    {
      name: "khora-bag-v1",
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    }
  )
);

export function computeCartTotals(items: CartItem[]) {
  const subtotalCents = items.reduce(
    (sum, item) => sum + item.unitPriceCents * item.quantity,
    0
  );
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const shippingCents =
    subtotalCents === 0 ? 0 : subtotalCents >= 150000 ? 0 : 4500;
  const taxCents = Math.round(subtotalCents * 0.08);
  const totalCents = subtotalCents + shippingCents + taxCents;

  return { subtotalCents, shippingCents, taxCents, totalCents, itemCount };
}
