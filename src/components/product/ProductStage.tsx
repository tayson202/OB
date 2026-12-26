"use client";

import { Component, Suspense, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { Canvas } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
} from "@react-three/drei";
import { Box, Camera, Maximize2, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import * as THREE from "three";
import { GltfModelLoader } from "@/components/three/GltfModelLoader";
import { resolveFinish } from "@/components/three/materialPresets";
import type { MaterialParams, ProductImageRecord } from "@/types/database";
import { cn } from "@/lib/utils";

class GlbErrorBoundary extends Component<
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

export interface ProductStageProps {
  name: string;
  modelUrl?: string | null;
  images: ProductImageRecord[];
  finishKey?: string;
  colorHex?: string;
  materialParams?: MaterialParams | null;
  className?: string;
  compact?: boolean;
  onExpand?: () => void;
}

/**
 * Honest, Photorealistic Product Stage.
 * - If the product has a genuine GLB/GLTF 3D model (`modelUrl`), renders a true
 *   ACESFilmic HDR-lit R3F 3D studio turntable with soft shadows and orbit zoom.
 * - If the product only has 2D photography (`modelUrl` is null), NEVER renders a
 *   low-poly placeholder mesh — instead renders a crisp, high-resolution luxury
 *   studio photographic viewer with interactive zoom/pan loupe inspection.
 */
export function ProductStage({
  name,
  modelUrl = null,
  images,
  finishKey,
  colorHex,
  materialParams,
  className,
  compact = false,
  onExpand,
}: ProductStageProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const [mode, setMode] = useState<"3d" | "photo">(modelUrl ? "3d" : "photo");
  const stageRef = useRef<HTMLDivElement>(null);

  const primaryImage =
    images[activeIdx] ??
    images.find((i) => i.is_primary) ??
    images[0] ?? {
      id: "fallback",
      url: "/images/product-burgundy-hoodie.webp",
      alt_text: name,
    };

  const finish = resolveFinish(finishKey, colorHex, materialParams);
  const hasReal3D = Boolean(modelUrl && modelUrl.trim().length > 0);

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!zoomed || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setOrigin({ x, y });
  }

  const photoViewer = (
    <div className="relative w-full h-full flex flex-col">
      <div
        ref={stageRef}
        onClick={() => setZoomed((z) => !z)}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => {
          if (zoomed) setOrigin({ x: 50, y: 50 });
        }}
        className={cn(
          "relative flex-1 w-full overflow-hidden bg-[#f6f4f0] flex items-center justify-center select-none",
          zoomed ? "cursor-zoom-out" : "cursor-zoom-in"
        )}
      >
        <div
          className="relative w-full h-full transition-transform duration-300 ease-out"
          style={{
            transform: zoomed ? "scale(2.15)" : "scale(1)",
            transformOrigin: `${origin.x}% ${origin.y}%`,
          }}
        >
          <Image
            src={primaryImage.url}
            alt={primaryImage.alt_text || name}
            fill
            sizes="(max-width: 1024px) 100vw, 55vw"
            priority={!compact}
            className="object-contain p-6 sm:p-10 drop-shadow-[0_24px_38px_rgba(18,20,24,0.16)]"
          />
        </div>

        {/* Subtle realistic studio floor gradient vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#eae5dc]/65 to-transparent"
        />

        {/* Top controls bar */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2 pointer-events-none">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/88 backdrop-blur-md border border-black/10 font-mono text-[9px] uppercase tracking-[0.2em] text-[#1c1c1e]">
            <Camera className="w-3 h-3" />
            <span>Studio Photography</span>
          </span>

          <div className="pointer-events-auto flex items-center gap-1.5">
            {hasReal3D && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setMode("3d");
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#111318] text-white font-mono text-[9px] uppercase tracking-[0.18em] cursor-pointer"
              >
                <Box className="w-3 h-3" />
                <span>3D View</span>
              </button>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setZoomed((z) => !z);
              }}
              aria-label={zoomed ? "Zoom out" : "Zoom in to inspect fabric"}
              className="w-8 h-8 inline-flex items-center justify-center bg-white/90 hover:bg-white border border-black/10 text-[#1c1c1e] cursor-pointer transition-colors"
            >
              {zoomed ? (
                <ZoomOut className="w-3.5 h-3.5" />
              ) : (
                <ZoomIn className="w-3.5 h-3.5" />
              )}
            </button>
            {onExpand && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onExpand();
                }}
                aria-label="Open fullscreen product view"
                className="w-8 h-8 inline-flex items-center justify-center bg-white/90 hover:bg-white border border-black/10 text-[#1c1c1e] cursor-pointer transition-colors"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Bottom hint */}
        {!compact && (
          <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.18em] text-[#524e47]">
            <span>
              {zoomed ? "Move cursor to inspect weave · Click to reset" : "Click image to zoom 2.15×"}
            </span>
            {images.length > 1 && (
              <span>
                {String(activeIdx + 1).padStart(2, "0")} /{" "}
                {String(images.length).padStart(2, "0")}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Multi-angle thumbnail selector */}
      {images.length > 1 && (
        <div className="flex items-center gap-2.5 p-3 bg-[#f1ede6] border-t border-black/10 overflow-x-auto">
          {images.map((img, i) => (
            <button
              key={img.id}
              type="button"
              onClick={() => {
                setActiveIdx(i);
                setZoomed(false);
              }}
              className={cn(
                "relative w-16 h-20 bg-white border shrink-0 overflow-hidden cursor-pointer transition-all",
                activeIdx === i
                  ? "border-[#111318] ring-1 ring-[#111318]"
                  : "border-black/10 opacity-70 hover:opacity-100"
              )}
            >
              <Image
                src={img.url}
                alt={img.alt_text || name}
                fill
                sizes="64px"
                className="object-contain p-1"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );

  if (!hasReal3D || mode === "photo") {
    return (
      <div
        className={cn(
          "relative w-full h-full overflow-hidden border border-black/10 bg-[#f6f4f0]",
          className
        )}
      >
        {photoViewer}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative w-full h-full overflow-hidden border border-black/10 bg-[#efece6]",
        className
      )}
    >
      <GlbErrorBoundary fallback={photoViewer}>
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [0.8, 0.35, 3.8], fov: 36, near: 0.1, far: 40 }}
          gl={{
            antialias: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
        >
          <color attach="background" args={["#efece6"]} />
          <ambientLight intensity={0.45} />
          <directionalLight
            position={[4, 6, 4]}
            intensity={2.4}
            color="#fff9f0"
            castShadow
            shadow-mapSize={[1024, 1024]}
            shadow-bias={-0.0004}
          />
          <directionalLight
            position={[-4, 3, -3]}
            intensity={1.1}
            color="#dfe8f5"
          />

          <Environment resolution={256} frames={1}>
            <Lightformer
              form="rect"
              intensity={2.5}
              color="#ffffff"
              scale={[8, 8, 1]}
              position={[0, 6, 0]}
              rotation={[Math.PI / 2, 0, 0]}
            />
            <Lightformer
              form="rect"
              intensity={1.8}
              color="#fff6ea"
              scale={[6, 8, 1]}
              position={[5, 2, 4]}
              target={[0, 0, 0]}
            />
            <Lightformer
              form="rect"
              intensity={1.4}
              color="#dbe6f5"
              scale={[6, 8, 1]}
              position={[-5, 2, -3]}
              target={[0, 0, 0]}
            />
          </Environment>

          <Suspense fallback={null}>
            <GltfModelLoader url={modelUrl!} finish={finish} />
          </Suspense>

          <ContactShadows
            position={[0, -1.18, 0]}
            opacity={0.42}
            scale={4.8}
            blur={2.4}
            far={3}
          />

          <OrbitControls
            enablePan={false}
            enableDamping
            dampingFactor={0.06}
            minDistance={1.8}
            maxDistance={6.2}
            minPolarAngle={Math.PI * 0.18}
            maxPolarAngle={Math.PI * 0.62}
          />
        </Canvas>
      </GlbErrorBoundary>

      <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2 pointer-events-none">
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/90 backdrop-blur-md border border-black/10 font-mono text-[9px] uppercase tracking-[0.2em] text-[#111318]">
          <RotateCcw className="w-3 h-3" />
          <span>Interactive 3D GLB · Drag 360°</span>
        </span>
        <button
          type="button"
          onClick={() => setMode("photo")}
          className="pointer-events-auto inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-white/90 hover:bg-white border border-black/10 font-mono text-[9px] uppercase tracking-[0.18em] text-[#111318] cursor-pointer"
        >
          <Camera className="w-3 h-3" />
          <span>Photo</span>
        </button>
      </div>
    </div>
  );
}
