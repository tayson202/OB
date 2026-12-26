"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { ToastStack } from "@/components/ui/ToastStack";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { SearchOverlay } from "@/components/layout/SearchOverlay";
import { LazyGlobalWorldCanvas } from "@/engine/LazyGlobalWorldCanvas";
import { ScrollAnimationController } from "@/engine/ScrollAnimationController";
import { InteractionManager } from "@/engine/InteractionManager";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <SmoothScrollProvider>
        <ScrollAnimationController />
        <InteractionManager />
        <LazyGlobalWorldCanvas />
        <div className="relative z-10 flex flex-col min-h-screen">
          {children}
        </div>
        <CartDrawer />
        <SearchOverlay />
        <ToastStack />
      </SmoothScrollProvider>
    </MotionConfig>
  );
}
