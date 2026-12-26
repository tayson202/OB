"use client";

import { useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import type { ResolvedFinish } from "@/components/three/materialPresets";

export function GltfModelLoader({
  url,
  finish,
}: {
  url: string;
  finish: ResolvedFinish;
}) {
  const { scene } = useGLTF(url);

  const normalized = useMemo(() => {
    const clone = scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scale = 2.4 / maxDim;

    clone.scale.setScalar(scale);
    clone.position.set(
      -center.x * scale,
      -center.y * scale + 0.05,
      -center.z * scale
    );

    clone.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
        if (obj.material instanceof THREE.MeshStandardMaterial) {
          const mat = obj.material.clone();
          mat.color.set(finish.color);
          mat.roughness = finish.roughness;
          mat.metalness = finish.metalness;
          obj.material = mat;
        }
      }
    });

    return clone;
  }, [scene, finish.color, finish.metalness, finish.roughness]);

  return <primitive object={normalized} />;
}
