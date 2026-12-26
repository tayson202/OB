"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { useGlobalSceneStore } from "@/engine/GlobalSceneManager";
import type { WorldEnvironment } from "@/engine/worldState";

const ENV_PALETTES: Record<
  WorldEnvironment,
  {
    bg: string;
    fog: string;
    ambient: number;
    keyColor: string;
    keyIntensity: number;
    rimColor: string;
    rimIntensity: number;
    accentColor: string;
    skylightColor: string;
    fogDensity: number;
  }
> = {
  obsidian: {
    bg: "#16181c",
    fog: "#181a1e",
    ambient: 0.72,
    keyColor: "#fff4e6",
    keyIntensity: 3.1,
    rimColor: "#c5d6ec",
    rimIntensity: 2.0,
    accentColor: "#d95543",
    skylightColor: "#f0ece4",
    fogDensity: 0.014,
  },
  chrome: {
    bg: "#232830",
    fog: "#252b34",
    ambient: 0.88,
    keyColor: "#eef4fb",
    keyIntensity: 3.6,
    rimColor: "#d6e4f7",
    rimIntensity: 2.6,
    accentColor: "#a6b8ce",
    skylightColor: "#f5f8fc",
    fogDensity: 0.012,
  },
  atelier: {
    bg: "#241e19",
    fog: "#28211b",
    ambient: 0.84,
    keyColor: "#ffe4c0",
    keyIntensity: 3.4,
    rimColor: "#e6b892",
    rimIntensity: 1.9,
    accentColor: "#d4986a",
    skylightColor: "#ffeed9",
    fogDensity: 0.013,
  },
  void: {
    bg: "#0c0e12",
    fog: "#0e1015",
    ambient: 0.48,
    keyColor: "#e2e6ee",
    keyIntensity: 2.7,
    rimColor: "#8ea8cc",
    rimIntensity: 1.8,
    accentColor: "#d95543",
    skylightColor: "#cbd4e2",
    fogDensity: 0.018,
  },
};

export function getWorldPalette(env: WorldEnvironment) {
  return ENV_PALETTES[env];
}

export function LightingManager({ envResolution = 256 }: { envResolution?: number }) {
  const activeEnvironment = useGlobalSceneStore((s) => s.activeEnvironment);

  const bgRef = useRef<THREE.Color>(null);
  const fogRef = useRef<THREE.FogExp2>(null);
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const keyRef = useRef<THREE.DirectionalLight>(null);
  const rimRef = useRef<THREE.DirectionalLight>(null);
  const tmpColor = useRef(new THREE.Color());

  useFrame((_, delta) => {
    const p = ENV_PALETTES[activeEnvironment];
    const k = Math.min(delta * 2.6, 1);

    if (bgRef.current) {
      bgRef.current.lerp(tmpColor.current.set(p.bg), k);
    }
    if (fogRef.current) {
      fogRef.current.color.lerp(tmpColor.current.set(p.fog), k);
      fogRef.current.density = THREE.MathUtils.lerp(
        fogRef.current.density,
        p.fogDensity,
        k
      );
    }
    if (ambientRef.current) {
      ambientRef.current.intensity = THREE.MathUtils.lerp(
        ambientRef.current.intensity,
        p.ambient,
        k
      );
    }
    if (keyRef.current) {
      keyRef.current.intensity = THREE.MathUtils.lerp(
        keyRef.current.intensity,
        p.keyIntensity,
        k
      );
      keyRef.current.color.lerp(tmpColor.current.set(p.keyColor), k);
    }
    if (rimRef.current) {
      rimRef.current.intensity = THREE.MathUtils.lerp(
        rimRef.current.intensity,
        p.rimIntensity,
        k
      );
      rimRef.current.color.lerp(tmpColor.current.set(p.rimColor), k);
    }
  });

  return (
    <>
      <color ref={bgRef} attach="background" args={["#16181c"]} />
      <fogExp2 ref={fogRef} attach="fog" args={["#181a1e", 0.014]} />

      <ambientLight ref={ambientRef} intensity={0.72} />
      <hemisphereLight args={["#f7f3eb", "#2c2824", 0.78]} />

      {/* Warm museum skylight key light */}
      <directionalLight
        ref={keyRef}
        position={[7, 13, 9]}
        intensity={3.1}
        color="#fff4e6"
      />
      <directionalLight
        ref={rimRef}
        position={[-9, 8, -12]}
        intensity={2.0}
        color="#c5d6ec"
      />

      {/* Individual gallery track lights above each showroom chamber */}
      <pointLight position={[1.7, 5.5, -0.5]} intensity={16} distance={22} decay={1.25} color="#fff5e8" />
      <pointLight position={[0, 5.5, -18]} intensity={15} distance={24} decay={1.25} color="#f5ece0" />
      <pointLight position={[-1.4, 5.5, -34]} intensity={18} distance={24} decay={1.25} color="#fff4e6" />
      <pointLight position={[0, 5.5, -54]} intensity={20} distance={28} decay={1.2} color="#f8f2e8" />
      <pointLight position={[0, 5.4, -71]} intensity={24} distance={28} decay={1.15} color="#ffe9c9" />
      {/* Warm local glow from Checkout Counter Brass Lamp */}
      <pointLight position={[4.2, 1.3, -64.5]} intensity={5.5} distance={10} decay={1.5} color="#ffd594" />

      {/* Realistic architectural gallery softbox environment reflections */}
      <Environment resolution={envResolution} frames={1}>
        <Lightformer
          form="rect"
          intensity={3.0}
          color="#fff9f0"
          scale={[12, 18, 1]}
          position={[0, 9, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.0}
          color="#ffffff"
          scale={[6, 8, 1]}
          position={[8, 4, 4]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          color={activeEnvironment === "atelier" ? "#ffe0bd" : "#d8e4f2"}
          scale={[6, 8, 1]}
          position={[-8, 4, -4]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={0.9}
          color="#b5aa99"
          scale={[20, 4, 1]}
          position={[0, -3, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        />
      </Environment>
    </>
  );
}
