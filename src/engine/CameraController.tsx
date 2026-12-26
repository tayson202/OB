"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useGlobalSceneStore } from "@/engine/GlobalSceneManager";
import { worldStateRef } from "@/engine/worldState";
import type { CameraAngle } from "@/components/three/GarmentScene";

const STUDIO_ORIGIN = new THREE.Vector3(-1.8, 0.15, -34);
const PRODUCT_ORIGIN = new THREE.Vector3(-1.4, 0.15, -34);

const ANGLE_OFFSETS: Record<CameraAngle, [number, number, number]> = {
  hero: [1.65, 0.55, 4.5],
  front: [0, 0.25, 4.65],
  side: [4.35, 0.28, 0.3],
  back: [0, 0.35, -4.65],
  detail: [0.65, 1.05, 2.2],
};

export function CameraController({ fovBase = 44 }: { fovBase?: number }) {
  const routeZone = useGlobalSceneStore((s) => s.routeZone);
  const cameraAngle = useGlobalSceneStore((s) => s.cameraAngle);

  const { posCurve, lookCurve } = useMemo(() => {
    const posCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.35, 0.65, 5.6),
      new THREE.Vector3(0.1, 1.05, -9.2),
      new THREE.Vector3(0.0, 1.15, -21.5),
      new THREE.Vector3(1.1, 0.62, -29.2),
      new THREE.Vector3(0.0, 1.55, -45.2),
      new THREE.Vector3(0.0, 1.35, -63.8),
    ]);

    const lookCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.85, 0.2, -0.5),
      new THREE.Vector3(0.0, 0.9, -18.0),
      new THREE.Vector3(-0.5, 0.5, -34.0),
      new THREE.Vector3(-1.3, 0.25, -34.0),
      new THREE.Vector3(0.0, 0.15, -54.5),
      new THREE.Vector3(0.0, 1.1, -74.0),
    ]);

    return { posCurve, lookCurve };
  }, []);

  const targetPosRef = useRef(new THREE.Vector3());
  const targetLookRef = useRef(new THREE.Vector3());
  const currentLookRef = useRef(new THREE.Vector3(0.85, 0.2, -0.5));

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    const cam = state.camera;
    const targetPos = targetPosRef.current;
    const targetLook = targetLookRef.current;
    const currentLook = currentLookRef.current;

    worldStateRef.scroll = THREE.MathUtils.lerp(
      worldStateRef.scroll,
      worldStateRef.targetScroll,
      Math.min(dt * 4.5, 1)
    );
    worldStateRef.pointerX = THREE.MathUtils.lerp(
      worldStateRef.pointerX,
      worldStateRef.targetPointerX,
      Math.min(dt * 4, 1)
    );
    worldStateRef.pointerY = THREE.MathUtils.lerp(
      worldStateRef.pointerY,
      worldStateRef.targetPointerY,
      Math.min(dt * 4, 1)
    );

    const pX = worldStateRef.pointerX;
    const pY = worldStateRef.pointerY;

    if (routeZone === "home") {
      const s = THREE.MathUtils.clamp(worldStateRef.scroll, 0, 1);
      posCurve.getPointAt(s, targetPos);
      lookCurve.getPointAt(s, targetLook);
      targetPos.x += pX * 0.65;
      targetPos.y += pY * 0.35 + Math.sin(t * 0.5) * 0.08;
    } else if (routeZone === "collections") {
      targetPos.set(
        Math.sin(t * 0.16) * 1.4 + pX * 1.2,
        1.45 + pY * 0.45,
        -43.2 + worldStateRef.scroll * -3.5
      );
      targetLook.set(0, 0.15, -54.5);
    } else if (routeZone === "product") {
      const offset = ANGLE_OFFSETS[cameraAngle];
      targetPos.set(
        PRODUCT_ORIGIN.x + offset[0] + pX * 0.25 + 1.05,
        PRODUCT_ORIGIN.y + offset[1] + pY * 0.2,
        PRODUCT_ORIGIN.z + offset[2]
      );
      targetLook.set(
        PRODUCT_ORIGIN.x + (cameraAngle === "detail" ? 0.2 : 0.85),
        PRODUCT_ORIGIN.y + (cameraAngle === "detail" ? 0.72 : 0.12),
        PRODUCT_ORIGIN.z
      );
    } else if (routeZone === "atelier") {
      targetPos.set(
        Math.sin(t * 0.18) * 1.6 + pX * 0.8,
        1.35 + pY * 0.35,
        -60.5 - worldStateRef.scroll * 6.5
      );
      targetLook.set(0, 1.15, -74.0);
    } else if (routeZone === "commerce") {
      targetPos.set(
        -0.6 + pX * 0.4,
        1.4 + Math.sin(t * 0.35) * 0.1,
        -11.2
      );
      targetLook.set(0, 0.7, -28);
    } else {
      targetPos.copy(STUDIO_ORIGIN);
      targetLook.set(0, 0, -34);
    }

    cam.position.lerp(targetPos, Math.min(dt * 3.4, 1));
    currentLook.lerp(targetLook, Math.min(dt * 4.2, 1));
    cam.lookAt(currentLook);

    if (cam instanceof THREE.PerspectiveCamera) {
      const desiredFov = fovBase + worldStateRef.warpFovOffset;
      if (Math.abs(cam.fov - desiredFov) > 0.02) {
        cam.fov = THREE.MathUtils.lerp(cam.fov, desiredFov, Math.min(dt * 5, 1));
        cam.updateProjectionMatrix();
      }
    }
  });

  return null;
}
