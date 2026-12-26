"use client";

import { Component, Suspense, useState, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { getPerformanceProfile } from "@/engine/PerformanceManager";
import { useGlobalSceneStore } from "@/engine/GlobalSceneManager";
import { LightingManager } from "@/engine/LightingManager";
import { EnvironmentManager } from "@/engine/EnvironmentManager";
import { CameraController } from "@/engine/CameraController";
import { TransitionManager } from "@/engine/TransitionManager";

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
          className="fixed inset-0 z-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at 70% 30%, #162a47 0%, #070b12 68%)",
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

  // Completely unmount WebGL canvas inside Admin Console for max clarity & 0 GPU use
  if (isCanvasPaused) return null;

  if (!profile.webglSupported) {
    return (
      <div
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 72% 28%, #1a3052 0%, #090e18 55%, #05070c 100%)",
        }}
      />
    );
  }

  return (
    <WorldErrorBoundary>
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 overflow-hidden"
        style={{ backgroundColor: "#070c14" }}
      >
        <Canvas
          dpr={profile.dpr}
          camera={{ position: [-0.35, 0.65, 5.6], fov: profile.fovBase, near: 0.1, far: 180 }}
          gl={{
            antialias: profile.antialias,
            alpha: false,
            powerPreference: "high-performance",
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.22,
          }}
        >
          <LightingManager envResolution={profile.envResolution} />
          <Suspense fallback={null}>
            <EnvironmentManager
              particleCount={profile.particleCount}
              columnCount={profile.columnCount}
            />
          </Suspense>
          <CameraController fovBase={profile.fovBase} />
          <TransitionManager />
        </Canvas>

        {/* Subtle atmospheric edge vignette tying WebGL seamlessly into glassmorphic UI */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 45%, transparent 38%, rgba(4,7,12,0.58) 100%)",
          }}
        />
      </div>
    </WorldErrorBoundary>
  );
}
