"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, useTexture } from "@react-three/drei";
import * as THREE from "three";
import {
  getConcreteTextures,
  getFlutedWoodTextures,
  getLimePlasterTextures,
  getTerrazzoFloorTextures,
  getTravertineTextures,
  getWovenRugTextures,
} from "@/engine/textures";
import { useGlobalSceneStore } from "@/engine/GlobalSceneManager";
import { worldStateRef, type WorldEnvironment } from "@/engine/worldState";

const LIGHTING_PRESETS: Record<
  WorldEnvironment,
  {
    exposure: number;
    ambient: number;
    keyColor: string;
    keyIntensity: number;
    windowEmissive: number;
    fogColor: string;
    ceilingColor: string;
  }
> = {
  obsidian: {
    exposure: 0.96,
    ambient: 0.56,
    keyColor: "#fff4e4",
    keyIntensity: 1.9,
    windowEmissive: 0.72,
    fogColor: "#b9b1a5",
    ceilingColor: "#cfc8bc",
  },
  chrome: {
    exposure: 1.08,
    ambient: 0.72,
    keyColor: "#f6f8fc",
    keyIntensity: 2.3,
    windowEmissive: 0.95,
    fogColor: "#d0d3d8",
    ceilingColor: "#dadce0",
  },
  atelier: {
    exposure: 1.04,
    ambient: 0.64,
    keyColor: "#ffe8cc",
    keyIntensity: 2.2,
    windowEmissive: 0.88,
    fogColor: "#c9bdae",
    ceilingColor: "#d5cbbd",
  },
  void: {
    exposure: 0.72,
    ambient: 0.36,
    keyColor: "#e6ecf5",
    keyIntensity: 1.35,
    windowEmissive: 0.42,
    fogColor: "#63605c",
    ceilingColor: "#8c8780",
  },
};

/**
 * Generates a realistic draped pleated sheer linen curtain using sinusoidal folds
 * (used at the fitting room entrances so cloth looks woven & soft, never boxy).
 */
function buildPleatedCurtainGeometry(
  width: number,
  height: number,
  pleats = 12
): THREE.BufferGeometry {
  const segX = 72;
  const segY = 24;
  const geo = new THREE.PlaneGeometry(width, height, segX, segY);
  const pos = geo.attributes.position as THREE.BufferAttribute;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const u = (x + width / 2) / width;
    const v = (y + height / 2) / height; // 0 = floor, 1 = ceiling track
    const drapeAmp = 0.045 + (1 - v) * 0.032;
    const z =
      Math.sin(u * Math.PI * 2 * pleats) * drapeAmp +
      Math.cos(u * Math.PI * pleats * 0.5) * 0.012;
    pos.setZ(i, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Realistic sculpted curved hanger holding a soft draped garment shoulder silhouette.
 */
function HangingGarmentOnRail({
  position,
  color,
  length = 0.68,
  width = 0.46,
  roughness = 0.9,
}: {
  position: [number, number, number];
  color: string;
  length?: number;
  width?: number;
  roughness?: number;
}) {
  const garmentGeo = useMemo(() => {
    const shape = new THREE.Shape();
    const hw = width / 2;
    shape.moveTo(-0.07, 0.02);
    shape.quadraticCurveTo(-hw * 0.85, -0.04, -hw, -0.14);
    shape.lineTo(-hw * 0.94, -length);
    shape.lineTo(hw * 0.94, -length);
    shape.lineTo(hw, -0.14);
    shape.quadraticCurveTo(hw * 0.85, -0.04, 0.07, 0.02);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.042,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.012,
      bevelSegments: 3,
      curveSegments: 12,
    });
    geo.center();
    return geo;
  }, [width, length]);

  useEffect(() => {
    return () => {
      garmentGeo.dispose();
    };
  }, [garmentGeo]);

  return (
    <group position={position}>
      {/* Brushed stainless hook wrapping rail */}
      <mesh position={[0, 0.04, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.022, 0.0035, 8, 16, Math.PI * 1.15]} />
        <meshStandardMaterial color="#cfd3d8" metalness={0.94} roughness={0.2} />
      </mesh>
      {/* Hook stem */}
      <mesh position={[0, 0.0, 0]}>
        <cylinderGeometry args={[0.003, 0.003, 0.055, 8]} />
        <meshStandardMaterial color="#cfd3d8" metalness={0.94} roughness={0.2} />
      </mesh>
      {/* Natural walnut curved hanger wings */}
      <mesh position={[-0.1, -0.055, 0]} rotation={[0, 0, 0.34]}>
        <boxGeometry args={[0.22, 0.024, 0.018]} />
        <meshStandardMaterial color="#59402b" roughness={0.62} />
      </mesh>
      <mesh position={[0.1, -0.055, 0]} rotation={[0, 0, -0.34]}>
        <boxGeometry args={[0.22, 0.024, 0.018]} />
        <meshStandardMaterial color="#59402b" roughness={0.62} />
      </mesh>
      {/* Draped soft garment hanging naturally beneath hanger */}
      <mesh
        geometry={garmentGeo}
        position={[0, -0.06 - length / 2, 0]}
        rotation={[0, Math.PI / 2, 0]}
        castShadow
        receiveShadow
      >
        <meshPhysicalMaterial
          color={color}
          roughness={roughness}
          metalness={0.02}
          sheen={0.42}
          sheenRoughness={0.72}
          sheenColor="#6e6a64"
        />
      </mesh>
    </group>
  );
}

/**
 * Recessed architectural ceiling spotlight can (real 3200K luxury retail fixture)
 */
function RecessedDownlight({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.045, 0.072, 24]} />
        <meshStandardMaterial color="#1f2022" metalness={0.65} roughness={0.4} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, -0.004, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.046, 20]} />
        <meshStandardMaterial color="#fff7ea" emissive="#ffe5bc" emissiveIntensity={1.6} />
      </mesh>
    </group>
  );
}

/**
 * Freestanding Minimalist Brushed Stainless-Steel Garment Rail (real proportions!)
 * Grounded cleanly at y = 0.
 */
function StainlessGarmentRail({
  position,
  rotation = [0, 0, 0],
  width = 2.0,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  width?: number;
}) {
  const height = 1.56;
  const footDepth = 0.48;
  const items = [
    { x: -0.66, color: "#52141c", length: 0.72, width: 0.5 }, // Oxblood Burgundy Hoodie
    { x: -0.34, color: "#191b1f", length: 0.96, width: 0.44 }, // Black Utility Cargo
    { x: -0.02, color: "#182332", length: 0.68, width: 0.46 }, // Deep Navy Tee
    { x: 0.3, color: "#dcd6cb", length: 0.74, width: 0.48 }, // Bone Overshirt
    { x: 0.62, color: "#7c6d48", length: 0.92, width: 0.44 }, // Khaki Olive Cargo
  ];

  return (
    <group position={position} rotation={rotation}>
      {/* Grounded solid brushed-steel base feet */}
      <mesh position={[-width / 2, 0.015, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.042, 0.03, footDepth]} />
        <meshStandardMaterial color="#b9bdc2" metalness={0.92} roughness={0.28} />
      </mesh>
      <mesh position={[width / 2, 0.015, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.042, 0.03, footDepth]} />
        <meshStandardMaterial color="#b9bdc2" metalness={0.92} roughness={0.28} />
      </mesh>
      {/* Left & right vertical steel uprights */}
      <mesh position={[-width / 2, height / 2, 0]} castShadow>
        <boxGeometry args={[0.032, height, 0.032]} />
        <meshStandardMaterial color="#c4c8ce" metalness={0.94} roughness={0.24} />
      </mesh>
      <mesh position={[width / 2, height / 2, 0]} castShadow>
        <boxGeometry args={[0.032, height, 0.032]} />
        <meshStandardMaterial color="#c4c8ce" metalness={0.94} roughness={0.24} />
      </mesh>
      {/* Top brushed-steel hanging bar */}
      <mesh position={[0, height - 0.016, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.016, 0.016, width + 0.032, 16]} />
        <meshStandardMaterial color="#d2d5da" metalness={0.96} roughness={0.2} />
      </mesh>
      {/* Lower shoe / box display crossbar */}
      <mesh position={[0, 0.14, 0]}>
        <boxGeometry args={[width, 0.022, 0.24]} />
        <meshStandardMaterial color="#272625" roughness={0.62} metalness={0.35} />
      </mesh>

      {/* Hanging garments on natural walnut hangers */}
      {items.map((item) => (
        <HangingGarmentOnRail
          key={item.x}
          position={[item.x, height - 0.02, 0]}
          color={item.color}
          length={item.length}
          width={item.width}
        />
      ))}
    </group>
  );
}

/**
 * Low Honed Travertine & Smoked Oak Center Display Table (y = 0 grounded)
 */
function CenterDisplayTable({ position }: { position: [number, number, number] }) {
  const travertine = useMemo(() => getTravertineTextures(), []);
  const wood = useMemo(() => getFlutedWoodTextures(), []);

  return (
    <group position={position}>
      {/* Two recessed smoked oak slab plinth legs */}
      <mesh position={[-0.86, 0.34, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.26, 0.68, 0.78]} />
        <meshStandardMaterial
          map={wood?.map}
          bumpMap={wood?.bumpMap}
          bumpScale={0.02}
          roughness={0.72}
          color="#6e563f"
        />
      </mesh>
      <mesh position={[0.86, 0.34, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.26, 0.68, 0.78]} />
        <meshStandardMaterial
          map={wood?.map}
          bumpMap={wood?.bumpMap}
          bumpScale={0.02}
          roughness={0.72}
          color="#6e563f"
        />
      </mesh>
      {/* Honed Roman travertine tabletop slab (78cm real retail display height) */}
      <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.5, 0.085, 1.06]} />
        <meshStandardMaterial
          map={travertine?.map}
          bumpMap={travertine?.bumpMap}
          bumpScale={0.014}
          roughness={0.68}
          color="#d9cec0"
        />
      </mesh>

      {/* Neatly folded garment stacks (actual collection colors) */}
      {["#52141c", "#52141c", "#2b2c30"].map((hex, i) => (
        <mesh key={`s1-${i}`} position={[-0.68, 0.79 + i * 0.044, -0.04]} castShadow receiveShadow>
          <boxGeometry args={[0.42, 0.04, 0.32]} />
          <meshPhysicalMaterial color={hex} roughness={0.94} sheen={0.4} />
        </mesh>
      ))}
      {["#182332", "#182332", "#dcd6cb", "#dcd6cb"].map((hex, i) => (
        <mesh key={`s2-${i}`} position={[-0.12, 0.78 + i * 0.032, 0.08]} rotation={[0, 0.04, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.38, 0.028, 0.28]} />
          <meshPhysicalMaterial color={hex} roughness={0.92} sheen={0.35} />
        </mesh>
      ))}
      {["#7c6d48", "#191a1e"].map((hex, i) => (
        <mesh key={`s3-${i}`} position={[0.52, 0.79 + i * 0.046, -0.1]} castShadow receiveShadow>
          <boxGeometry args={[0.44, 0.042, 0.34]} />
          <meshPhysicalMaterial color={hex} roughness={0.9} sheen={0.3} />
        </mesh>
      ))}

      {/* Minimalist art monograph hardcover book stack */}
      <mesh position={[0.78, 0.785, 0.26]} rotation={[0, -0.12, 0]} castShadow>
        <boxGeometry args={[0.32, 0.045, 0.24]} />
        <meshStandardMaterial color="#ece7de" roughness={0.8} />
      </mesh>
      <mesh position={[0.78, 0.822, 0.26]} rotation={[0, -0.08, 0]} castShadow>
        <boxGeometry args={[0.28, 0.028, 0.21]} />
        <meshStandardMaterial color="#252423" roughness={0.72} />
      </mesh>
    </group>
  );
}

/**
 * Recessed Oak & Travertine Wall Shelving Bay (y = 0 grounded)
 */
function WallShelvingBay({
  position,
  rotation = [0, 0, 0],
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
}) {
  const travertine = useMemo(() => getTravertineTextures(), []);
  const wood = useMemo(() => getFlutedWoodTextures(), []);

  return (
    <group position={position} rotation={rotation}>
      {/* Walnut slatted rear backing */}
      <mesh position={[0, 1.85, -0.22]} receiveShadow>
        <boxGeometry args={[3.4, 3.7, 0.06]} />
        <meshStandardMaterial
          map={wood?.map}
          bumpMap={wood?.bumpMap}
          bumpScale={0.02}
          roughness={0.76}
          color="#7c634b"
        />
      </mesh>
      {/* Left & right vertical oak divider fins */}
      <mesh position={[-1.72, 1.85, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.06, 3.7, 0.46]} />
        <meshStandardMaterial color="#594533" roughness={0.72} />
      </mesh>
      <mesh position={[1.72, 1.85, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.06, 3.7, 0.46]} />
        <meshStandardMaterial color="#594533" roughness={0.72} />
      </mesh>

      {/* Low travertine credenza base cabinet */}
      <mesh position={[0, 0.34, 0.06]} castShadow receiveShadow>
        <boxGeometry args={[3.38, 0.68, 0.56]} />
        <meshStandardMaterial
          map={travertine?.map}
          bumpMap={travertine?.bumpMap}
          bumpScale={0.012}
          roughness={0.74}
          color="#d8cdc0"
        />
      </mesh>

      {/* 3 Travertine shelves with warm hidden under-shelf grazing LED & folded stacks */}
      {[1.32, 2.02, 2.72].map((sy, idx) => (
        <group key={sy} position={[0, sy, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[3.38, 0.045, 0.44]} />
            <meshStandardMaterial map={travertine?.map} roughness={0.72} color="#d6cab8" />
          </mesh>
          <mesh position={[0, -0.026, -0.15]}>
            <boxGeometry args={[3.24, 0.01, 0.02]} />
            <meshStandardMaterial color="#fff3dc" emissive="#ffd99e" emissiveIntensity={1.2} />
          </mesh>
          {/* Folded clothing stacks */}
          {[-1.08, -0.36, 0.36].map((sx, ci) => {
            const palettes = [
              ["#52141c", "#52141c", "#2b2c30"],
              ["#182332", "#dcd6cb", "#dcd6cb"],
              ["#7c6d48", "#7c6d48", "#191a1e"],
            ];
            return (
              <group key={ci} position={[sx, 0.022, 0.02]}>
                {palettes[(ci + idx) % 3].map((hex, li) => (
                  <mesh key={li} position={[0, 0.024 + li * 0.048, 0]} castShadow receiveShadow>
                    <boxGeometry args={[0.42, 0.042, 0.3]} />
                    <meshPhysicalMaterial color={hex} roughness={0.94} sheen={0.35} />
                  </mesh>
                ))}
              </group>
            );
          })}
          {/* Minimalist stone-white boutique archive box */}
          <mesh position={[1.12, 0.105, 0.02]} castShadow>
            <boxGeometry args={[0.46, 0.16, 0.3]} />
            <meshStandardMaterial color="#ebe6dc" roughness={0.78} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Ergonomic Checkout / Clienteling Counter (y = 0 grounded, real 94cm height)
 */
function CheckoutCounter({
  position,
  rotation = [0, 0, 0],
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
}) {
  const wood = useMemo(() => getFlutedWoodTextures(), []);
  const travertine = useMemo(() => getTravertineTextures(), []);

  return (
    <group position={position} rotation={rotation}>
      {/* Recessed bronze toe-kick */}
      <mesh position={[0, 0.045, 0]}>
        <boxGeometry args={[2.24, 0.09, 0.62]} />
        <meshStandardMaterial color="#3c3329" metalness={0.6} roughness={0.45} />
      </mesh>
      {/* Fluted walnut body */}
      <mesh position={[0, 0.49, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.32, 0.8, 0.68]} />
        <meshStandardMaterial
          map={wood?.map}
          bumpMap={wood?.bumpMap}
          bumpScale={0.022}
          roughness={0.72}
          color="#72573e"
        />
      </mesh>
      {/* Honed travertine countertop slab */}
      <mesh position={[0, 0.92, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.46, 0.065, 0.78]} />
        <meshStandardMaterial
          map={travertine?.map}
          bumpMap={travertine?.bumpMap}
          bumpScale={0.012}
          roughness={0.65}
          color="#dcd2c4"
        />
      </mesh>
      {/* Minimalist matte-black POS stand */}
      <mesh position={[0.35, 1.02, -0.06]}>
        <boxGeometry args={[0.04, 0.14, 0.06]} />
        <meshStandardMaterial color="#1f2023" metalness={0.75} roughness={0.35} />
      </mesh>
      <mesh position={[0.35, 1.12, -0.02]} rotation={[-0.3, 0, 0]}>
        <boxGeometry args={[0.32, 0.22, 0.016]} />
        <meshStandardMaterial color="#18191c" metalness={0.7} roughness={0.28} />
      </mesh>
      {/* Warm brushed-brass desk lamp */}
      <mesh position={[-0.82, 1.09, -0.06]}>
        <cylinderGeometry args={[0.022, 0.036, 0.28, 16]} />
        <meshStandardMaterial color="#b39567" metalness={0.88} roughness={0.28} />
      </mesh>
      <mesh position={[-0.82, 1.24, -0.06]}>
        <sphereGeometry args={[0.13, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
        <meshStandardMaterial color="#b39567" metalness={0.86} roughness={0.3} />
      </mesh>
      <mesh position={[-0.82, 1.19, -0.06]}>
        <sphereGeometry args={[0.045, 12, 12]} />
        <meshStandardMaterial color="#fff3dc" emissive="#ffd99a" emissiveIntensity={1.6} />
      </mesh>
    </group>
  );
}

function FramedArtwork({
  imageUrl,
  position,
  rotation = [0, 0, 0],
  width = 1.45,
  height = 1.95,
}: {
  imageUrl: string;
  position: [number, number, number];
  rotation?: [number, number, number];
  width?: number;
  height?: number;
}) {
  const tex = useTexture(imageUrl);
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0, -0.025]} castShadow>
        <boxGeometry args={[width + 0.07, height + 0.07, 0.048]} />
        <meshStandardMaterial color="#1b1c1e" metalness={0.6} roughness={0.38} />
      </mesh>
      <mesh position={[0, 0, 0.002]}>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial map={tex} roughness={0.55} />
      </mesh>
    </group>
  );
}

/**
 * Complete Realistic Luxury European Fashion Boutique Interior.
 * Human eye-level proportions: 9.4m wide × 4.0m ceiling × 20m deep.
 */
export function LuxuryBoutique3D() {
  const activeEnvironment = useGlobalSceneStore((s) => s.activeEnvironment);
  const routeZone = useGlobalSceneStore((s) => s.routeZone);

  const plaster = useMemo(() => getLimePlasterTextures(), []);
  const concrete = useMemo(() => getConcreteTextures(), []);
  const floorTex = useMemo(() => getTerrazzoFloorTextures(), []);
  const travertine = useMemo(() => getTravertineTextures(), []);
  const rugTex = useMemo(() => getWovenRugTextures(), []);
  const curtainGeo = useMemo(() => buildPleatedCurtainGeometry(2.35, 3.85, 11), []);
  const windowTex = useTexture("/images/store-window.jpg");

  useEffect(() => {
    return () => {
      curtainGeo.dispose();
    };
  }, [curtainGeo]);

  const ambientRef = useRef<THREE.AmbientLight>(null);
  const keyRef = useRef<THREE.DirectionalLight>(null);
  const fogRef = useRef<THREE.FogExp2>(null);
  const bgRef = useRef<THREE.Color>(null);
  const windowMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const lookRef = useRef(new THREE.Vector3(0, 1.38, -6.5));
  const posRef = useRef(new THREE.Vector3(0.45, 1.58, 3.2));
  const tmpColor = useRef(new THREE.Color());

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const preset = LIGHTING_PRESETS[activeEnvironment];
    const k = Math.min(dt * 3, 1);

    // Smooth lighting transitions
    if (ambientRef.current) {
      ambientRef.current.intensity = THREE.MathUtils.lerp(
        ambientRef.current.intensity,
        preset.ambient,
        k
      );
    }
    if (keyRef.current) {
      keyRef.current.intensity = THREE.MathUtils.lerp(
        keyRef.current.intensity,
        preset.keyIntensity,
        k
      );
      keyRef.current.color.lerp(tmpColor.current.set(preset.keyColor), k);
    }
    if (fogRef.current) {
      fogRef.current.color.lerp(tmpColor.current.set(preset.fogColor), k);
    }
    if (bgRef.current) {
      bgRef.current.lerp(tmpColor.current.set(preset.fogColor), k);
    }
    if (windowMatRef.current) {
      windowMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        windowMatRef.current.emissiveIntensity,
        preset.windowEmissive,
        k
      );
    }

    // Gentle human eye-level scroll camera track through the boutique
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

    const s = THREE.MathUtils.clamp(worldStateRef.scroll, 0, 1);
    const baseZ =
      routeZone === "home"
        ? THREE.MathUtils.lerp(3.1, -5.2, s)
        : routeZone === "collections"
          ? -1.2 - s * 2.2
          : routeZone === "atelier"
            ? -5.8 - s * 2.2
            : 0.4;

    posRef.current.set(
      0.32 + worldStateRef.pointerX * 0.48 - s * 0.42,
      1.58 + worldStateRef.pointerY * 0.14,
      baseZ
    );
    lookRef.current.set(
      worldStateRef.pointerX * 0.25 - 0.1,
      1.38 + worldStateRef.pointerY * 0.08,
      baseZ - 8.5
    );

    state.camera.position.lerp(posRef.current, Math.min(dt * 3.5, 1));
    state.camera.lookAt(lookRef.current);
  });

  const downlightRows = [1.0, -2.2, -5.6, -9.0, -12.4];

  return (
    <group>
      <color ref={bgRef} attach="background" args={["#b9b1a5"]} />
      <fogExp2 ref={fogRef} attach="fog" args={["#b9b1a5", 0.022]} />

      {/* Warm-neutral professional retail architectural lighting */}
      <ambientLight ref={ambientRef} intensity={0.56} color="#f5f0e8" />
      <hemisphereLight args={["#faf6ee", "#6e6559", 0.72]} />
      <directionalLight
        ref={keyRef}
        position={[2.5, 3.8, -11.5]}
        intensity={1.9}
        color="#fff4e4"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-bias={-0.0005}
      />
      {/* Warm localized gallery ceiling light pools */}
      <pointLight position={[0, 3.45, -2.0]} intensity={9} distance={10} decay={1.6} color="#ffeed6" />
      <pointLight position={[0, 3.45, -6.8]} intensity={10} distance={11} decay={1.6} color="#fff1dc" />
      <pointLight position={[1.9, 2.2, -11.5]} intensity={5.5} distance={9} decay={1.7} color="#ffe4bd" />

      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.2} color="#fff7ea" scale={[8, 12, 1]} position={[0, 4, -5]} rotation={[Math.PI / 2, 0, 0]} />
        <Lightformer form="rect" intensity={2.6} color="#f5f0e8" scale={[7, 3.8, 1]} position={[0, 2, -15]} target={[0, 1.5, 0]} />
        <Lightformer form="rect" intensity={1.0} color="#cfc6b8" scale={[12, 3, 1]} position={[-4.5, 1.8, -5]} rotation={[0, Math.PI / 2, 0]} />
        <Lightformer form="rect" intensity={1.0} color="#cfc6b8" scale={[12, 3, 1]} position={[4.5, 1.8, -5]} rotation={[0, -Math.PI / 2, 0]} />
      </Environment>

      {/* ============================================================
          1. FLOOR (y = 0) — Honed Warm Microcement / Stone + Woven Rug
          ============================================================ */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -6]} receiveShadow>
        <planeGeometry args={[10.4, 22]} />
        <meshPhysicalMaterial
          color="#a8a095"
          map={floorTex?.map}
          bumpMap={floorTex?.bumpMap}
          bumpScale={0.008}
          roughnessMap={floorTex?.roughnessMap}
          roughness={0.44}
          metalness={0.05}
          clearcoat={0.18}
          clearcoatRoughness={0.48}
        />
      </mesh>
      <ContactShadows position={[0, 0.003, -6]} opacity={0.34} scale={18} blur={2.4} far={2.5} />

      {/* Natural woven oatmeal rug under center display table */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, -2.2]} receiveShadow>
        <planeGeometry args={[3.9, 2.7]} />
        <meshStandardMaterial
          map={rugTex?.map}
          bumpMap={rugTex?.bumpMap}
          bumpScale={0.012}
          roughnessMap={rugTex?.roughnessMap}
          roughness={0.96}
        />
      </mesh>

      {/* ============================================================
          2. REALISTIC PLASTER & MICROCEMENT WALLS (4.0m ceiling height)
          ============================================================ */}
      {/* Left wall */}
      <mesh position={[-4.7, 2.0, -6]} receiveShadow>
        <boxGeometry args={[0.2, 4.0, 22]} />
        <meshStandardMaterial
          map={plaster?.map}
          bumpMap={plaster?.bumpMap}
          bumpScale={0.016}
          roughnessMap={plaster?.roughnessMap}
          roughness={0.9}
          color="#d2cabd"
        />
      </mesh>
      {/* Right wall */}
      <mesh position={[4.7, 2.0, -6]} receiveShadow>
        <boxGeometry args={[0.2, 4.0, 22]} />
        <meshStandardMaterial
          map={plaster?.map}
          bumpMap={plaster?.bumpMap}
          bumpScale={0.016}
          roughnessMap={plaster?.roughnessMap}
          roughness={0.9}
          color="#d2cabd"
        />
      </mesh>
      {/* Shadow-gap bronze baseboards (real luxury architectural detail) */}
      <mesh position={[-4.58, 0.04, -6]}>
        <boxGeometry args={[0.04, 0.08, 22]} />
        <meshStandardMaterial color="#3c3732" roughness={0.55} metalness={0.45} />
      </mesh>
      <mesh position={[4.58, 0.04, -6]}>
        <boxGeometry args={[0.04, 0.08, 22]} />
        <meshStandardMaterial color="#3c3732" roughness={0.55} metalness={0.45} />
      </mesh>

      {/* Structural architectural microcement pilasters along walls */}
      {[-0.2, -5.8, -11.4].map((pz) => (
        <group key={pz}>
          <mesh position={[-4.45, 2.0, pz]} castShadow receiveShadow>
            <boxGeometry args={[0.38, 4.0, 0.42]} />
            <meshStandardMaterial map={concrete?.map} bumpMap={concrete?.bumpMap} bumpScale={0.018} roughness={0.86} color="#b4aba0" />
          </mesh>
          <mesh position={[4.45, 2.0, pz]} castShadow receiveShadow>
            <boxGeometry args={[0.38, 4.0, 0.42]} />
            <meshStandardMaterial map={concrete?.map} bumpMap={concrete?.bumpMap} bumpScale={0.018} roughness={0.86} color="#b4aba0" />
          </mesh>
        </group>
      ))}

      {/* ============================================================
          3. CEILING (y = 4.0m) WITH RECESSED TRACK SLOTS & DOWNLIGHTS
          ============================================================ */}
      <mesh position={[0, 4.0, -6]} receiveShadow>
        <boxGeometry args={[10.0, 0.16, 22]} />
        <meshStandardMaterial color="#cfc8bc" roughness={0.94} />
      </mesh>
      {/* Two recessed dark aluminum architectural ceiling track reveals */}
      <mesh position={[-2.1, 3.91, -6]}>
        <boxGeometry args={[0.075, 0.04, 18]} />
        <meshStandardMaterial color="#232220" metalness={0.65} roughness={0.4} />
      </mesh>
      <mesh position={[2.1, 3.91, -6]}>
        <boxGeometry args={[0.075, 0.04, 18]} />
        <meshStandardMaterial color="#232220" metalness={0.65} roughness={0.4} />
      </mesh>
      {downlightRows.map((rz) => (
        <group key={rz}>
          <RecessedDownlight position={[-2.1, 3.9, rz]} />
          <RecessedDownlight position={[0, 3.91, rz]} />
          <RecessedDownlight position={[2.1, 3.9, rz]} />
        </group>
      ))}

      {/* ============================================================
          4. REAR STOREFRONT WINDOW WALL (z = -16.0m)
          ============================================================ */}
      <mesh position={[0, 2.0, -16.2]}>
        <boxGeometry args={[9.8, 4.1, 0.25]} />
        <meshStandardMaterial map={plaster?.map} roughness={0.92} color="#cdc5b8" />
      </mesh>
      {/* Floor-to-ceiling black-steel divided-light courtyard window */}
      <group position={[0, 1.9, -15.96]}>
        <mesh position={[0, 0, -0.06]}>
          <planeGeometry args={[7.2, 3.55]} />
          <meshStandardMaterial
            ref={windowMatRef}
            map={windowTex}
            emissive="#fff6ea"
            emissiveMap={windowTex}
            emissiveIntensity={0.72}
            roughness={0.35}
          />
        </mesh>
        {[-3.6, -1.8, 0, 1.8, 3.6].map((mx) => (
          <mesh key={mx} position={[mx, 0, 0]}>
            <boxGeometry args={[0.065, 3.65, 0.12]} />
            <meshStandardMaterial color="#1f2022" metalness={0.78} roughness={0.32} />
          </mesh>
        ))}
        <mesh position={[0, 1.8, 0]}>
          <boxGeometry args={[7.32, 0.08, 0.12]} />
          <meshStandardMaterial color="#1f2022" metalness={0.78} roughness={0.32} />
        </mesh>
        <mesh position={[0, -1.78, 0]}>
          <boxGeometry args={[7.32, 0.08, 0.12]} />
          <meshStandardMaterial color="#1f2022" metalness={0.78} roughness={0.32} />
        </mesh>
      </group>

      {/* ============================================================
          5. REAL RETAIL FURNITURE (100% grounded at y = 0)
          ============================================================ */}
      {/* Center Honed Travertine & Smoked Oak Display Table */}
      <CenterDisplayTable position={[0, 0, -2.2]} />

      {/* Midground Brushed Stainless-Steel Garment Rail with Real Hanging Clothes */}
      <StainlessGarmentRail position={[0, 0, -6.8]} width={2.15} />

      {/* Left Wall: Shelving Niche + Leaning Boutique Mirror + Framed Campaign Poster */}
      <WallShelvingBay position={[-4.34, 0, -3.0]} rotation={[0, Math.PI / 2, 0]} />
      <FramedArtwork
        imageUrl="/images/store-poster-1.jpg"
        position={[-4.56, 1.88, -8.5]}
        rotation={[0, Math.PI / 2, 0]}
        width={1.35}
        height={1.85}
      />
      {/* Leaning tall boutique mirror in matte dark frame (grounded on floor!) */}
      <group position={[-4.46, 1.15, -13.1]} rotation={[0.06, Math.PI / 2, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.05, 2.3, 0.055]} />
          <meshStandardMaterial color="#232220" metalness={0.7} roughness={0.36} />
        </mesh>
        <mesh position={[0, 0, 0.032]}>
          <planeGeometry args={[0.96, 2.22]} />
          <meshPhysicalMaterial color="#cfd4d9" metalness={0.96} roughness={0.05} clearcoat={1} />
        </mesh>
      </group>

      {/* Right Wall: Shelving Bay + Framed Still Life + Fitting Room Drapery Entrance */}
      <WallShelvingBay position={[4.34, 0, -3.0]} rotation={[0, -Math.PI / 2, 0]} />
      <FramedArtwork
        imageUrl="/images/store-poster-2.jpg"
        position={[4.56, 1.88, -8.5]}
        rotation={[0, -Math.PI / 2, 0]}
        width={1.35}
        height={1.85}
      />
      {/* Fitting Room Entrance with Real Pleated Sheer Linen Drapery */}
      <group position={[4.45, 0, -13.2]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh position={[0, 3.88, 0.08]}>
          <boxGeometry args={[2.55, 0.06, 0.08]} />
          <meshStandardMaterial color="#232220" metalness={0.7} roughness={0.4} />
        </mesh>
        <mesh geometry={curtainGeo} position={[0, 1.92, 0.08]} receiveShadow>
          <meshPhysicalMaterial
            color="#e8e2d7"
            roughness={0.94}
            sheen={0.55}
            sheenRoughness={0.8}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* Rear Right: Real Checkout / Clienteling Counter */}
      <CheckoutCounter position={[2.1, 0, -11.4]} rotation={[0, -0.22, 0]} />

      {/* Rear Left: Minimalist Travertine & Oak Seating Bench */}
      <group position={[-2.1, 0, -11.4]} rotation={[0, 0.22, 0]}>
        <mesh position={[0, 0.21, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.65, 0.42, 0.54]} />
          <meshStandardMaterial
            map={travertine?.map}
            bumpMap={travertine?.bumpMap}
            bumpScale={0.012}
            roughness={0.74}
            color="#d8cdc0"
          />
        </mesh>
        {/* Bouclé upholstered top cushion */}
        <mesh position={[0, 0.445, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.6, 0.07, 0.5]} />
          <meshStandardMaterial map={rugTex?.map} roughness={0.96} color="#cfc5b4" />
        </mesh>
      </group>
    </group>
  );
}
