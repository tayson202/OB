"use client";

import { useEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import type { ResolvedFinish } from "@/components/three/materialPresets";

export interface GltfModelLoaderProps {
  url: string;
  finish?: ResolvedFinish | null;
  applyColorOverride?: boolean;
}

/**
 * Genuine GLB/GLTF 3D Garment Loader.
 * Preserves baked PBR maps (albedo, normal, roughness, metalness, AO, sheen),
 * applies maximum anisotropic filtering for crisp fabric weaves, normalizes
 * scale/centering cleanly above the contact shadow plane, and enables soft shadows.
 */
export function GltfModelLoader({
  url,
  finish = null,
  applyColorOverride = false,
}: GltfModelLoaderProps) {
  const { gl } = useThree();
  // Drei enables Draco decoding automatically when draco=true
  const { scene } = useGLTF(url, true);

  const normalized = useMemo(() => {
    const clone = scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scale = 2.45 / maxDim;

    clone.scale.setScalar(scale);
    // Align bottom of garment neatly above contact shadow plane
    clone.position.set(
      -center.x * scale,
      -box.min.y * scale - 1.18,
      -center.z * scale
    );

    const maxAnisotropy = gl.capabilities.getMaxAnisotropy();

    clone.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      obj.castShadow = true;
      obj.receiveShadow = true;

      const materials = Array.isArray(obj.material)
        ? obj.material
        : [obj.material];

      const cloned = materials.map((m) => {
        if (!(m instanceof THREE.MeshStandardMaterial)) return m;
        const mat = m.clone();

        // Preserve original garment textures & enhance fabric sharpness
        for (const tex of [
          mat.map,
          mat.normalMap,
          mat.roughnessMap,
          mat.metalnessMap,
          mat.aoMap,
        ]) {
          if (tex) {
            tex.anisotropy = Math.min(8, maxAnisotropy);
            tex.needsUpdate = true;
          }
        }

        // Only override color/roughness when user explicitly picks a finish tint
        if (applyColorOverride && finish) {
          mat.color.set(finish.color);
          mat.roughness = finish.roughness;
          mat.metalness = finish.metalness;
        }
        return mat;
      });

      obj.material = Array.isArray(obj.material) ? cloned : cloned[0];
    });

    return clone;
  }, [scene, gl, finish, applyColorOverride]);

  useEffect(() => {
    return () => {
      normalized.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => m.dispose?.());
        }
      });
    };
  }, [normalized]);

  return <primitive object={normalized} />;
}
