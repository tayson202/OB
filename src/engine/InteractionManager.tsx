"use client";

import { useEffect } from "react";
import { worldStateRef } from "@/engine/worldState";

export function InteractionManager() {
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      worldStateRef.targetPointerX = (e.clientX / window.innerWidth) * 2 - 1;
      worldStateRef.targetPointerY = -((e.clientY / window.innerHeight) * 2 - 1);

      if (worldStateRef.isDragging) {
        const dx = e.clientX - worldStateRef.lastPointerX;
        worldStateRef.dragOffsetY += dx * 0.0085;
        worldStateRef.lastPointerX = e.clientX;
      }
    };

    const onUp = () => {
      worldStateRef.isDragging = false;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  return null;
}
