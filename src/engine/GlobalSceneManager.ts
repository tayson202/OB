"use client";

import { create } from "zustand";
import type { CameraAngle } from "@/components/three/GarmentScene";
import {
  triggerPortalPulse,
  worldStateRef,
  type ActiveWorldProduct,
  type RouteZone,
  type WorldEnvironment,
} from "@/engine/worldState";

interface GlobalSceneStore {
  routeZone: RouteZone;
  activeEnvironment: WorldEnvironment;
  activeProduct: ActiveWorldProduct;
  cameraAngle: CameraAngle;
  turntableDeg: number;
  autoRotate: boolean;
  isCanvasPaused: boolean;
  transitionCount: number;
  setRouteZone: (zone: RouteZone) => void;
  setEnvironment: (env: WorldEnvironment) => void;
  setActiveProduct: (product: Partial<ActiveWorldProduct>) => void;
  setCameraAngle: (angle: CameraAngle) => void;
  setTurntableDeg: (deg: number) => void;
  setAutoRotate: (value: boolean) => void;
  setCanvasPaused: (paused: boolean) => void;
  triggerTransition: (strength?: number) => void;
}

export const DEFAULT_WORLD_PRODUCT: ActiveWorldProduct = {
  slug: "oxblood-hoodie-10",
  name: "Oxblood Hoodie 10",
  archetype: "hoodie",
  finishKey: "oxblood-burgundy",
  colorHex: "#52141c",
  modelUrl: null,
  materialParams: { roughness: 0.94, metalness: 0.0, sheen: 0.52 },
};

export const useGlobalSceneStore = create<GlobalSceneStore>((set, get) => ({
  routeZone: "home",
  activeEnvironment: "obsidian",
  activeProduct: DEFAULT_WORLD_PRODUCT,
  cameraAngle: "hero",
  turntableDeg: 0,
  autoRotate: true,
  isCanvasPaused: false,
  transitionCount: 0,

  setRouteZone: (zone) => {
    const prev = get().routeZone;
    if (prev !== zone) {
      triggerPortalPulse(zone === "admin" ? 0 : 0.9);
      worldStateRef.dragOffsetY = 0;
    }
    set({
      routeZone: zone,
      isCanvasPaused: zone === "admin",
    });
  },

  setEnvironment: (env) => {
    if (get().activeEnvironment !== env) {
      triggerPortalPulse(0.65);
    }
    set({ activeEnvironment: env });
  },

  setActiveProduct: (partial) => {
    const current = get().activeProduct;
    const isNewModel =
      (partial.archetype && partial.archetype !== current.archetype) ||
      (partial.slug && partial.slug !== current.slug);
    if (isNewModel) {
      triggerPortalPulse(0.45);
    }
    set({
      activeProduct: {
        ...current,
        ...partial,
      },
    });
  },

  setCameraAngle: (angle) => {
    set({ cameraAngle: angle });
  },

  setTurntableDeg: (deg) => {
    worldStateRef.turntableDeg = deg;
    set({ turntableDeg: deg });
  },

  setAutoRotate: (value) => {
    worldStateRef.autoRotate = value;
    set({ autoRotate: value });
  },

  setCanvasPaused: (paused) => set({ isCanvasPaused: paused }),

  triggerTransition: (strength = 1) => {
    triggerPortalPulse(strength);
    set({ transitionCount: get().transitionCount + 1 });
  },
}));
