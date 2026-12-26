import type { GarmentArchetype, MaterialParams } from "@/types/database";
import type { EnvironmentMode } from "@/components/three/materialPresets";

export type RouteZone =
  | "home"
  | "collections"
  | "product"
  | "atelier"
  | "commerce"
  | "admin";

export type WorldEnvironment = EnvironmentMode | "void";

export interface ActiveWorldProduct {
  id?: string;
  slug: string;
  name: string;
  archetype: GarmentArchetype;
  finishKey: string;
  colorHex?: string;
  modelUrl?: string | null;
  materialParams?: MaterialParams | null;
}

/**
 * High-frequency mutable state read directly inside R3F useFrame loops.
 * Keeping this outside React/Zustand avoids triggering re-renders at 60fps.
 */
export const worldStateRef = {
  targetScroll: 0,
  scroll: 0,
  pointerX: 0,
  pointerY: 0,
  targetPointerX: 0,
  targetPointerY: 0,
  turntableDeg: 0,
  autoRotate: true,
  dragOffsetY: 0,
  portalPulse: 0,
  warpFovOffset: 0,
  routeProgress: 0,
  isDragging: false,
  lastPointerX: 0,
};

export function triggerPortalPulse(strength = 1) {
  worldStateRef.portalPulse = Math.max(worldStateRef.portalPulse, strength);
  worldStateRef.warpFovOffset = Math.max(worldStateRef.warpFovOffset, strength * 14);
}
