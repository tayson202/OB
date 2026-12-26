"use client";

import {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Image from "next/image";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
} from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import type { GarmentArchetype, MaterialParams } from "@/types/database";
import { GarmentMesh } from "@/components/three/GarmentModels";
import { GltfModelLoader } from "@/components/three/GltfModelLoader";
import {
  ENVIRONMENT_CONFIGS,
  resolveFinish,
  type EnvironmentMode,
} from "@/components/three/materialPresets";
import { cn } from "@/lib/utils";

export type CameraAngle = "hero" | "front" | "side" | "back" | "detail";

const CAMERA_PRESETS: Record<
  CameraAngle,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  hero: { pos: [1.45, 0.45, 4.15], target: [0, 0.08, 0] },
  front: { pos: [0, 0.22, 4.35], target: [0, 0.08, 0] },
  side: { pos: [3.95, 0.22, 0.4], target: [0, 0.08, 0] },
  back: { pos: [0, 0.25, -4.3], target: [0, 0.08, 0] },
  detail: { pos: [0.55, 0.92, 1.95], target: [0, 0.72, 0] },
};

class SceneErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function detectWebGL(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

function CameraController({
  angle,
  controlsRef,
  scrollProgress = 0,
}: {
  angle: CameraAngle;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
  scrollProgress?: number;
}) {
  const { camera } = useThree();
  const isTransitioning = useRef(true);
  const lastAngle = useRef<CameraAngle>(angle);

  useEffect(() => {
    if (lastAngle.current !== angle) {
      lastAngle.current = angle;
      isTransitioning.current = true;
    }
  }, [angle]);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    const stop = () => {
      isTransitioning.current = false;
    };
    controls.addEventListener("start", stop);
    return () => {
      controls.removeEventListener("start", stop);
    };
  }, [controlsRef]);

  useFrame((_, delta) => {
    const step = Math.min(delta * 4.2, 1);
    const preset = CAMERA_PRESETS[angle];

    if (isTransitioning.current) {
      const targetPos = new THREE.Vector3(
        preset.pos[0],
        preset.pos[1] - scrollProgress * 0.25,
        preset.pos[2] - scrollProgress * 0.45
      );
      camera.position.lerp(targetPos, step);
      if (controlsRef.current) {
        controlsRef.current.target.lerp(
          new THREE.Vector3(...preset.target),
          step
        );
        controlsRef.current.update();
      }
      if (camera.position.distanceTo(targetPos) < 0.025) {
        isTransitioning.current = false;
      }
    }
  });

  return null;
}

function TurntableGroup({
  children,
  rotationOffsetDeg = 0,
  autoRotate = true,
  scrollProgress = 0,
}: {
  children: ReactNode;
  rotationOffsetDeg?: number;
  autoRotate?: boolean;
  scrollProgress?: number;
}) {
  const ref = useRef<THREE.Group>(null);
  const baseRad = THREE.MathUtils.degToRad(rotationOffsetDeg);

  useFrame((state, delta) => {
    if (!ref.current) return;
    if (autoRotate && rotationOffsetDeg === 0) {
      ref.current.rotation.y += delta * 0.24;
    } else {
      const targetY = baseRad + scrollProgress * Math.PI * 0.65;
      ref.current.rotation.y = THREE.MathUtils.lerp(
        ref.current.rotation.y,
        targetY,
        Math.min(delta * 6, 1)
      );
    }
  });

  return <group ref={ref}>{children}</group>;
}

function StudioPlinth({ env }: { env: EnvironmentMode }) {
  const cfg = ENVIRONMENT_CONFIGS[env];
  return (
    <group position={[0, -1.36, 0]}>
      <mesh receiveShadow>
        <cylinderGeometry args={[1.25, 1.32, 0.14, 64]} />
        <meshStandardMaterial
          color={cfg.plinthColor}
          roughness={0.62}
          metalness={0.28}
        />
      </mesh>
      <mesh position={[0, 0.072, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.19, 1.21, 72]} />
        <meshBasicMaterial color={cfg.accentRing} transparent opacity={0.55} />
      </mesh>
    </group>
  );
}

export interface GarmentSceneProps {
  archetype?: GarmentArchetype;
  modelUrl?: string | null;
  finishKey?: string;
  colorHex?: string;
  materialParams?: MaterialParams | null;
  environment?: EnvironmentMode;
  cameraAngle?: CameraAngle;
  rotationDeg?: number;
  autoRotate?: boolean;
  enableZoom?: boolean;
  scrollProgress?: number;
  fallbackImage?: string;
  fallbackAlt?: string;
  className?: string;
  showPlinth?: boolean;
}

export function GarmentScene({
  archetype = "trench",
  modelUrl = null,
  finishKey = "obsidian-wool",
  colorHex,
  materialParams,
  environment = "obsidian",
  cameraAngle = "hero",
  rotationDeg = 0,
  autoRotate = true,
  enableZoom = true,
  scrollProgress = 0,
  fallbackImage = "/images/capsule-obsidian.jpg",
  fallbackAlt = "KHORA 3D Garment Preview",
  className,
  showPlinth = true,
}: GarmentSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const [webglSupported] = useState(() =>
    typeof window !== "undefined" ? detectWebGL() : true
  );
  const [inView, setInView] = useState(true);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < 768 : false
  );
  const [reducedMotion] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  );

  const finish = useMemo(
    () => resolveFinish(finishKey, colorHex, materialParams),
    [finishKey, colorHex, materialParams]
  );

  const envCfg = ENVIRONMENT_CONFIGS[environment];

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const staticFallback = (
    <div className="relative w-full h-full overflow-hidden bg-obsidian">
      <Image
        src={fallbackImage}
        alt={fallbackAlt}
        fill
        className="object-cover opacity-90"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-obsidian/70 via-transparent to-transparent" />
      <div className="absolute bottom-4 left-4 font-mono text-[9px] uppercase tracking-[0.22em] text-alabaster/70">
        Static Studio Preview
      </div>
    </div>
  );

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative w-full h-full select-none overflow-hidden",
        className
      )}
      style={{ backgroundColor: envCfg.bg }}
    >
      {!webglSupported ? (
        staticFallback
      ) : (
        <SceneErrorBoundary fallback={staticFallback}>
          <Canvas
            shadows={isMobile ? false : "percentage"}
            dpr={isMobile ? [1, 1.4] : [1, 2]}
            frameloop={inView ? "always" : "never"}
            camera={{
              position: CAMERA_PRESETS[cameraAngle].pos,
              fov: isMobile ? 42 : 36,
              near: 0.1,
              far: 40,
            }}
            gl={{
              antialias: true,
              alpha: false,
              powerPreference: "high-performance",
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.18,
            }}
          >
            <color attach="background" args={[envCfg.bg]} />
            <fog attach="fog" args={[envCfg.fog, 7, 18]} />

            <ambientLight intensity={envCfg.ambient} />
            <hemisphereLight
              args={["#dfe7f2", "#1a1815", 0.55]}
            />
            <directionalLight
              position={[4.2, 5.8, 3.8]}
              intensity={envCfg.keyIntensity}
              color={envCfg.keyColor}
              castShadow={!isMobile}
              shadow-mapSize={isMobile ? [512, 512] : [1024, 1024]}
              shadow-bias={-0.0004}
            />
            <directionalLight
              position={[-4.5, 3.2, -3.5]}
              intensity={envCfg.rimIntensity}
              color={envCfg.rimColor}
            />
            <pointLight
              position={[0, 1.6, 2.8]}
              intensity={0.9}
              color="#fff6ec"
              distance={8}
            />

            {/* Procedural HDR-style Studio Lightformers (no external network dependency) */}
            <Environment resolution={256} frames={1}>
              <Lightformer
                form="rect"
                intensity={2.6}
                color="#ffffff"
                scale={[6, 8, 1]}
                position={[4, 3, 4]}
                target={[0, 0, 0]}
              />
              <Lightformer
                form="rect"
                intensity={2.0}
                color={environment === "atelier" ? "#ffdfc2" : "#b8d0f0"}
                scale={[6, 6, 1]}
                position={[-5, 2, -3]}
                target={[0, 0, 0]}
              />
              <Lightformer
                form="ring"
                intensity={1.6}
                color="#ffffff"
                scale={8}
                position={[0, 6, 0]}
                rotation={[Math.PI / 2, 0, 0]}
              />
              <Lightformer
                form="rect"
                intensity={environment === "chrome" ? 3.2 : 0.9}
                color="#dce6f4"
                scale={[10, 1.5, 1]}
                position={[0, -2, 4]}
                target={[0, 0, 0]}
              />
            </Environment>

            <TurntableGroup
              rotationOffsetDeg={rotationDeg}
              autoRotate={autoRotate && !reducedMotion}
              scrollProgress={scrollProgress}
            >
              <Suspense fallback={null}>
                {modelUrl ? (
                  <GltfModelLoader url={modelUrl} finish={finish} />
                ) : (
                  <GarmentMesh
                    archetype={archetype}
                    finish={finish}
                    floatAnimation={!reducedMotion}
                  />
                )}
              </Suspense>
            </TurntableGroup>

            {showPlinth && <StudioPlinth env={environment} />}

            <ContactShadows
              position={[0, -1.285, 0]}
              opacity={0.55}
              scale={5.5}
              blur={2.2}
              far={3.5}
              color="#000000"
            />

            <CameraController
              angle={cameraAngle}
              controlsRef={controlsRef}
              scrollProgress={scrollProgress}
            />

            <OrbitControls
              ref={controlsRef}
              enablePan={false}
              enableZoom={enableZoom}
              enableDamping
              dampingFactor={0.06}
              minDistance={1.9}
              maxDistance={6.8}
              minPolarAngle={Math.PI * 0.22}
              maxPolarAngle={Math.PI * 0.62}
            />
          </Canvas>
        </SceneErrorBoundary>
      )}
    </div>
  );
}
