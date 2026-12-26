"use client";

import { Component, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { getPerformanceProfile } from "@/engine/PerformanceManager";
import { useGlobalSceneStore } from "@/engine/GlobalSceneManager";
import { worldStateRef, type WorldEnvironment } from "@/engine/worldState";

const GRADE_TINTS: Record<WorldEnvironment, { tint: string; exposure: number; darkness: number }> = {
  obsidian: { tint: "#dce3ed", exposure: 0.78, darkness: 0.44 },
  chrome: { tint: "#eef3f8", exposure: 0.92, darkness: 0.34 },
  atelier: { tint: "#fff0da", exposure: 0.88, darkness: 0.36 },
  void: { tint: "#b8c2d2", exposure: 0.62, darkness: 0.56 },
};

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
              "linear-gradient(rgba(10,12,15,0.48), rgba(10,12,15,0.68)), url(/images/boutique-interior.jpg)",
          }}
        />
      );
    }
    return this.props.children;
  }
}

/**
 * Photorealistic Architectural Backdrop Shader Plane.
 * Uses real high-resolution luxury boutique architectural photography with
 * smooth scroll-linked crossfading, cover-aspect framing, subtle parallax
 * depth drift, calibrated color grading, and zero cartoonish low-poly geometry.
 */
function ArchitecturalPhotoBackdrop() {
  const { size, gl } = useThree();
  const activeEnvironment = useGlobalSceneStore((s) => s.activeEnvironment);
  const routeZone = useGlobalSceneStore((s) => s.routeZone);

  const [mainTex, galleryTex, atelierTex] = useTexture([
    "/images/boutique-interior.jpg",
    "/images/store-window.jpg",
    "/images/atelier-hero.jpg",
  ]);

  const meshRef = useRef<THREE.Mesh>(null);
  const tmpTint = useRef(new THREE.Color());

  useEffect(() => {
    const maxAniso = gl.capabilities.getMaxAnisotropy();
    for (const t of [mainTex, galleryTex, atelierTex]) {
      t.colorSpace = THREE.SRGBColorSpace;
      t.minFilter = THREE.LinearFilter;
      t.magFilter = THREE.LinearFilter;
      t.anisotropy = Math.min(8, maxAniso);
      t.needsUpdate = true;
    }
  }, [mainTex, galleryTex, atelierTex, gl]);

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTexA: { value: mainTex },
        uTexB: { value: galleryTex },
        uTexC: { value: atelierTex },
        uBlendB: { value: 0 },
        uBlendC: { value: 0 },
        uResolution: { value: new THREE.Vector2(1, 1) },
        uImgAspect: { value: 16 / 9 },
        uParallax: { value: new THREE.Vector2(0, 0) },
        uZoom: { value: 1.06 },
        uTint: { value: new THREE.Color("#dce3ed") },
        uExposure: { value: 0.78 },
        uDarkness: { value: 0.44 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uTexA;
        uniform sampler2D uTexB;
        uniform sampler2D uTexC;
        uniform float uBlendB;
        uniform float uBlendC;
        uniform vec2 uResolution;
        uniform float uImgAspect;
        uniform vec2 uParallax;
        uniform float uZoom;
        uniform vec3 uTint;
        uniform float uExposure;
        uniform float uDarkness;
        varying vec2 vUv;

        vec2 coverUv(vec2 uv, float screenAspect, float imgAspect) {
          vec2 s = uv - 0.5;
          if (screenAspect > imgAspect) {
            s.y *= imgAspect / screenAspect;
          } else {
            s.x *= screenAspect / imgAspect;
          }
          return s / uZoom + 0.5 + uParallax;
        }

        void main() {
          float aspect = uResolution.x / max(uResolution.y, 1.0);
          vec2 uv = clamp(coverUv(vUv, aspect, uImgAspect), 0.002, 0.998);

          vec3 colA = texture2D(uTexA, uv).rgb;
          vec3 colB = texture2D(uTexB, uv).rgb;
          vec3 colC = texture2D(uTexC, uv).rgb;

          vec3 col = mix(colA, colB, clamp(uBlendB, 0.0, 1.0));
          col = mix(col, colC, clamp(uBlendC, 0.0, 1.0));

          // Natural photographic exposure & subtle architectural tint
          col *= uTint * uExposure;

          // Subtle edge vignette for serene luxury typography contrast
          vec2 vigUv = vUv - 0.5;
          float vig = smoothstep(0.2, 0.95, length(vigUv * vec2(1.15, 1.0)));
          col *= mix(1.0 - uDarkness * 0.45, 1.0 - uDarkness * 0.92, vig);

          // Soft filmic shoulder to prevent blown highlights
          col = col / (col + vec3(0.18)) * 1.12;

          gl_FragColor = vec4(col, 1.0);
        }
      `,
      depthWrite: false,
      depthTest: false,
    });
  }, [mainTex, galleryTex, atelierTex]);

  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

  useFrame((state, delta) => {
    const mesh = meshRef.current;
    if (!mesh || !(mesh.material instanceof THREE.ShaderMaterial)) return;
    const mat = mesh.material;
    const dt = Math.min(delta, 0.05);

    worldStateRef.scroll = THREE.MathUtils.lerp(
      worldStateRef.scroll,
      worldStateRef.targetScroll,
      Math.min(dt * 4, 1)
    );
    worldStateRef.pointerX = THREE.MathUtils.lerp(
      worldStateRef.pointerX,
      worldStateRef.targetPointerX,
      Math.min(dt * 3, 1)
    );
    worldStateRef.pointerY = THREE.MathUtils.lerp(
      worldStateRef.pointerY,
      worldStateRef.targetPointerY,
      Math.min(dt * 3, 1)
    );

    const t = state.clock.getElapsedTime();
    const grade = GRADE_TINTS[activeEnvironment];

    const targetBlendB =
      routeZone === "collections"
        ? 0.55
        : routeZone === "home"
          ? THREE.MathUtils.smoothstep(worldStateRef.scroll, 0.25, 0.65) * 0.65
          : 0.0;
    const targetBlendC =
      routeZone === "atelier"
        ? 0.45
        : routeZone === "home"
          ? THREE.MathUtils.smoothstep(worldStateRef.scroll, 0.72, 1.0) * 0.55
          : 0.0;

    mat.uniforms.uResolution.value.set(size.width, size.height);
    mat.uniforms.uBlendB.value = THREE.MathUtils.lerp(
      mat.uniforms.uBlendB.value,
      targetBlendB,
      Math.min(dt * 2.5, 1)
    );
    mat.uniforms.uBlendC.value = THREE.MathUtils.lerp(
      mat.uniforms.uBlendC.value,
      targetBlendC,
      Math.min(dt * 2.5, 1)
    );
    mat.uniforms.uParallax.value.set(
      worldStateRef.pointerX * 0.012 + Math.sin(t * 0.14) * 0.004,
      worldStateRef.pointerY * 0.008 - worldStateRef.scroll * 0.018
    );
    mat.uniforms.uZoom.value = 1.06 + worldStateRef.scroll * 0.055;
    mat.uniforms.uTint.value.lerp(tmpTint.current.set(grade.tint), Math.min(dt * 2.5, 1));
    mat.uniforms.uExposure.value = THREE.MathUtils.lerp(
      mat.uniforms.uExposure.value,
      routeZone === "commerce" ? grade.exposure * 0.72 : grade.exposure,
      Math.min(dt * 2.5, 1)
    );
    mat.uniforms.uDarkness.value = THREE.MathUtils.lerp(
      mat.uniforms.uDarkness.value,
      routeZone === "commerce" ? Math.min(0.75, grade.darkness + 0.18) : grade.darkness,
      Math.min(dt * 2.5, 1)
    );
  });

  return (
    <mesh ref={meshRef} material={material} frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  );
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
            "linear-gradient(rgba(10,12,15,0.45), rgba(10,12,15,0.68)), url(/images/boutique-interior.jpg)",
        }}
      />
    );
  }

  return (
    <WorldErrorBoundary>
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 overflow-hidden bg-[#121110]"
      >
        <Canvas
          dpr={profile.dpr}
          orthographic
          camera={{ position: [0, 0, 1], zoom: 1 }}
          gl={{
            antialias: true,
            alpha: false,
            powerPreference: "high-performance",
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.0,
          }}
        >
          <Suspense fallback={null}>
            <ArchitecturalPhotoBackdrop />
          </Suspense>
        </Canvas>
      </div>
    </WorldErrorBoundary>
  );
}
