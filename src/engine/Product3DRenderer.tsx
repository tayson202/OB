"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { GarmentMesh } from "@/components/three/GarmentModels";
import { GltfModelLoader } from "@/components/three/GltfModelLoader";
import { resolveFinish } from "@/components/three/materialPresets";
import type { GarmentArchetype, MaterialParams } from "@/types/database";
import { worldStateRef } from "@/engine/worldState";

export interface Product3DRendererProps {
  archetype: GarmentArchetype;
  modelUrl?: string | null;
  finishKey?: string;
  colorHex?: string;
  materialParams?: MaterialParams | null;
  position?: [number, number, number];
  scale?: number;
  interactiveTurntable?: boolean;
  spinSpeed?: number;
  hoverGlow?: boolean;
  onSelect?: () => void;
}

export function Product3DRenderer({
  archetype,
  modelUrl = null,
  finishKey = "obsidian-wool",
  colorHex,
  materialParams,
  position = [0, 0, 0],
  scale = 1,
  interactiveTurntable = false,
  spinSpeed = 0.22,
  hoverGlow = true,
  onSelect,
}: Product3DRendererProps) {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const hovered = useRef(false);

  const finish = useMemo(
    () => resolveFinish(finishKey, colorHex, materialParams),
    [finishKey, colorHex, materialParams]
  );

  useFrame((_, delta) => {
    const g = groupRef.current;
    if (!g) return;

    if (interactiveTurntable) {
      if (worldStateRef.autoRotate && !worldStateRef.isDragging && worldStateRef.turntableDeg === 0) {
        g.rotation.y += delta * spinSpeed;
      } else {
        const targetRot =
          THREE.MathUtils.degToRad(worldStateRef.turntableDeg) +
          worldStateRef.dragOffsetY;
        g.rotation.y = THREE.MathUtils.lerp(
          g.rotation.y,
          targetRot,
          Math.min(delta * 6, 1)
        );
      }
    } else {
      g.rotation.y += delta * spinSpeed;
    }

    const targetScale = hovered.current && hoverGlow ? scale * 1.055 : scale;
    g.scale.x = THREE.MathUtils.lerp(g.scale.x, targetScale, Math.min(delta * 5, 1));
    g.scale.y = g.scale.x;
    g.scale.z = g.scale.x;

    if (ringRef.current) {
      ringRef.current.rotation.z += delta * (hovered.current ? 0.8 : 0.18);
    }
  });

  return (
    <group
      position={position}
      onPointerOver={(e) => {
        if (!onSelect) return;
        e.stopPropagation();
        hovered.current = true;
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        hovered.current = false;
        document.body.style.cursor = "auto";
      }}
      onClick={(e) => {
        if (!onSelect) return;
        e.stopPropagation();
        onSelect();
      }}
    >
      <group ref={groupRef} scale={scale}>
        {modelUrl ? (
          <GltfModelLoader url={modelUrl} finish={finish} />
        ) : (
          <GarmentMesh archetype={archetype} finish={finish} floatAnimation />
        )}
      </group>

      {/* Precision orbiting measurement ring beneath garment */}
      <mesh
        ref={ringRef}
        position={[0, -1.3 * scale, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[1.05 * scale, 1.09 * scale, 72]} />
        <meshBasicMaterial
          color={finishKey === "liquid-chrome" ? "#b7c6da" : "#d95543"}
          transparent
          opacity={0.55}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
