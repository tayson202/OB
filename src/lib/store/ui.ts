"use client";

import { create } from "zustand";

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone?: "default" | "accent" | "error";
}

interface UIState {
  isCartOpen: boolean;
  isSearchOpen: boolean;
  hasSeenIntro: boolean;
  toasts: ToastMessage[];
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  markIntroSeen: () => void;
  pushToast: (toast: Omit<ToastMessage, "id">) => void;
  dismissToast: (id: string) => void;
}

export const useUIStore = create<UIState>((set, get) => ({
  isCartOpen: false,
  isSearchOpen: false,
  hasSeenIntro: false,
  toasts: [],
  openCart: () => set({ isCartOpen: true, isSearchOpen: false }),
  closeCart: () => set({ isCartOpen: false }),
  toggleCart: () => set({ isCartOpen: !get().isCartOpen, isSearchOpen: false }),
  openSearch: () => set({ isSearchOpen: true, isCartOpen: false }),
  closeSearch: () => set({ isSearchOpen: false }),
  markIntroSeen: () => set({ hasSeenIntro: true }),
  pushToast: (toast) => {
    const id = Math.random().toString(36).slice(2, 9);
    set({ toasts: [...get().toasts, { ...toast, id }] });
    setTimeout(() => {
      get().dismissToast(id);
    }, 3800);
  },
  dismissToast: (id) =>
    set({ toasts: get().toasts.filter((t) => t.id !== id) }),
}));
