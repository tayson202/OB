"use client";

import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { worldStateRef } from "@/engine/worldState";

/**
 * Decays shader portal transition pulses & FOV warp surges smoothly each frame.
 */
export function TransitionManager() {
  useFrame((_, delta) => {
    const k = Math.min(delta * 2.4, 1);
    worldStateRef.portalPulse = THREE.MathUtils.lerp(
      worldStateRef.portalPulse,
      0,
      k
    );
    worldStateRef.warpFovOffset = THREE.MathUtils.lerp(
      worldStateRef.warpFovOffset,
      0,
      Math.min(delta * 3.0, 1)
    );
  });

  return null;
}
