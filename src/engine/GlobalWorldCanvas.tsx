"use client";

import { Component, Suspense, useState, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { getPerformanceProfile } from "@/engine/PerformanceManager";
import { useGlobalSceneStore } from "@/engine/GlobalSceneManager";
import { LuxuryBoutique3D } from "@/engine/LuxuryBoutique3D";

class WorldErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div
          className="fixed inset-0 z-0 pointer-events-none bg-cover bg-center"
          style={{
            backgroundImage:
              "linear-gradient(rgba(16,15,13,0.42), rgba(16,15,13,0.62)), url(/images/boutique-interior.jpg)",
          }}
        />
      );
    }
    return this.props.children;
  }
}

export function GlobalWorldCanvas() {
  const isCanvasPaused = useGlobalSceneStore((s) => s.isCanvasPaused);
  const [profile] = useState(() => getPerformanceProfile());

  if (isCanvasPaused) return null;

  if (!profile.webglSupported) {
    return (
      <div
        className="fixed inset-0 z-0 pointer-events-none bg-cover bg-center"
        style={{
          backgroundImage:
            "linear-gradient(rgba(16,15,13,0.42), rgba(16,15,13,0.62)), url(/images/boutique-interior.jpg)",
        }}
      />
    );
  }

  return (
    <WorldErrorBoundary>
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 overflow-hidden bg-[#b9b1a5]"
      >
        <Canvas
          shadows
          dpr={profile.dpr}
          camera={{ position: [0.32, 1.58, 3.1], fov: 40, near: 0.1, far: 60 }}
          gl={{
            antialias: true,
            alpha: false,
            powerPreference: "high-performance",
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 0.96,
          }}
        >
          <Suspense fallback={null}>
            <LuxuryBoutique3D />
          </Suspense>
        </Canvas>

        {/* Subtle photographic edge scrim for serene editorial UI contrast */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(16,14,12,0.44) 0%, rgba(16,14,12,0.22) 48%, rgba(16,14,12,0.52) 100%)",
          }}
        />
      </div>
    </WorldErrorBoundary>
  );
}
