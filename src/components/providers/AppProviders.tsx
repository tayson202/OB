"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { ToastStack } from "@/components/ui/ToastStack";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { SearchOverlay } from "@/components/layout/SearchOverlay";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <SmoothScrollProvider>
        {children}
        <CartDrawer />
        <SearchOverlay />
        <ToastStack />
      </SmoothScrollProvider>
    </MotionConfig>
  );
}
