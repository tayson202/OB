"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { GarmentArchetype } from "@/types/database";
import {
  getFabricBumpTexture,
  type ResolvedFinish,
} from "@/components/three/materialPresets";

/**
 * Generates a sculpted 3D garment torso/skirt shell using radial + vertical
 * architectural cross-sections (elliptical with shoulder broadening, waist taper,
 * pleated hem flare, and vertical cloth folds).
 */
function buildSculptedGarmentGeometry(config: {
  height: number;
  radialSegments: number;
  heightSegments: number;
  profile: (t: number, angle: number) => { rx: number; rz: number; yOffset?: number };
}): THREE.BufferGeometry {
  const { height, radialSegments, heightSegments, profile } = config;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iy = 0; iy <= heightSegments; iy++) {
    const v = iy / heightSegments; // 0 = bottom hem, 1 = collar/shoulder
    const baseY = (v - 0.5) * height;
    for (let ix = 0; ix <= radialSegments; ix++) {
      const u = ix / radialSegments;
      const angle = u * Math.PI * 2;
      const { rx, rz, yOffset = 0 } = profile(v, angle);
      const x = Math.cos(angle) * rx;
      const z = Math.sin(angle) * rz;
      positions.push(x, baseY + yOffset, z);
      uvs.push(u, v);
    }
  }

  const row = radialSegments + 1;
  for (let iy = 0; iy < heightSegments; iy++) {
    for (let ix = 0; ix < radialSegments; ix++) {
      const a = iy * row + ix;
      const b = a + 1;
      const c = a + row;
      const d = c + 1;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildSleeveGeometry(options: {
  length: number;
  topRadius: number;
  bottomRadius: number;
  bend: number;
  side: 1 | -1;
}): THREE.BufferGeometry {
  const { length, topRadius, bottomRadius, bend, side } = options;
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(side * 0.16, -length * 0.34, 0.04),
    new THREE.Vector3(side * (0.2 + bend), -length * 0.72, 0.11),
    new THREE.Vector3(side * (0.22 + bend * 0.8), -length, 0.15),
  ]);

  const segs = 28;
  const radSegs = 20;
  const tube = new THREE.TubeGeometry(curve, segs, 1, radSegs, false);
  const pos = tube.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();

  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const center = curve.getPointAt(t);
    const radius =
      THREE.MathUtils.lerp(topRadius, bottomRadius, Math.pow(t, 0.75)) *
      (1 + Math.sin(t * Math.PI) * 0.08);
    for (let j = 0; j <= radSegs; j++) {
      const idx = i * (radSegs + 1) + j;
      v.fromBufferAttribute(pos, idx).sub(center).multiplyScalar(radius);
      // Slight fabric crease ripple along elbow
      const crease = Math.sin(t * Math.PI * 6 + j * 0.5) * 0.006;
      v.multiplyScalar(1 + crease);
      pos.setXYZ(idx, center.x + v.x, center.y + v.y, center.z + v.z);
    }
  }
  tube.computeVertexNormals();
  return tube;
}

function useFabricMaterial(finish: ResolvedFinish) {
  const bumpMap = useMemo(
    () => getFabricBumpTexture(finish.textureType),
    [finish.textureType]
  );

  return useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(finish.color),
      roughness: finish.roughness,
      metalness: finish.metalness,
      clearcoat: finish.clearcoat,
      clearcoatRoughness: finish.clearcoatRoughness,
      sheen: finish.sheen,
      sheenRoughness: 0.65,
      sheenColor: new THREE.Color(finish.sheenColor),
      bumpMap: bumpMap ?? undefined,
      bumpScale: finish.bumpScale,
      side: THREE.DoubleSide,
    });
  }, [finish, bumpMap]);
}

function TitaniumHardware({
  position,
  rotation,
  size = [0.14, 0.032, 0.018],
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  size?: [number, number, number];
}) {
  return (
    <mesh position={position} rotation={rotation} castShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial
        color="#c6ccd4"
        metalness={0.94}
        roughness={0.24}
      />
    </mesh>
  );
}

export function GarmentMesh({
  archetype,
  finish,
  floatAnimation = true,
}: {
  archetype: GarmentArchetype;
  finish: ResolvedFinish;
  floatAnimation?: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const fabricMat = useFabricMaterial(finish);

  useFrame((state) => {
    if (!groupRef.current || !floatAnimation) return;
    const t = state.clock.getElapsedTime();
    groupRef.current.position.y = Math.sin(t * 0.85) * 0.035;
    groupRef.current.rotation.z = Math.sin(t * 0.5) * 0.012;
  });

  if (archetype === "shell") {
    return (
      <group ref={groupRef}>
        <ChromeShellGeometry material={fabricMat} finish={finish} />
      </group>
    );
  }

  if (archetype === "cape") {
    return (
      <group ref={groupRef}>
        <KineticCapeGeometry material={fabricMat} />
      </group>
    );
  }

  if (archetype === "knit") {
    return (
      <group ref={groupRef}>
        <VoidKnitGeometry material={fabricMat} />
      </group>
    );
  }

  if (archetype === "hoodie") {
    return (
      <group ref={groupRef}>
        <BoxyHoodieGeometry material={fabricMat} />
      </group>
    );
  }

  if (archetype === "pants") {
    return (
      <group ref={groupRef}>
        <CargoPantsGeometry material={fabricMat} />
      </group>
    );
  }

  if (archetype === "shirt") {
    return (
      <group ref={groupRef}>
        <StructuredShirtGeometry material={fabricMat} />
      </group>
    );
  }

  if (archetype === "tee") {
    return (
      <group ref={groupRef}>
        <CrewneckTeeGeometry material={fabricMat} />
      </group>
    );
  }

  if (archetype === "compression-ss") {
    return (
      <group ref={groupRef}>
        <CompressionShirtGeometry material={fabricMat} longSleeve={false} />
      </group>
    );
  }

  if (archetype === "compression-ls") {
    return (
      <group ref={groupRef}>
        <CompressionShirtGeometry material={fabricMat} longSleeve />
      </group>
    );
  }

  if (archetype === "jogger") {
    return (
      <group ref={groupRef}>
        <CargoJoggerGeometry material={fabricMat} />
      </group>
    );
  }

  return (
    <group ref={groupRef}>
      <MonolithTrenchGeometry material={fabricMat} />
    </group>
  );
}

function MonolithTrenchGeometry({
  material,
}: {
  material: THREE.MeshPhysicalMaterial;
}) {
  const bodyGeo = useMemo(
    () =>
      buildSculptedGarmentGeometry({
        height: 2.38,
        radialSegments: 72,
        heightSegments: 48,
        profile: (t, angle) => {
          // Architectural A-line coat silhouette with crisp waist cinch
          const hemFlare = Math.pow(1 - t, 1.35) * 0.28;
          const waistCinch = -Math.exp(-Math.pow((t - 0.57) / 0.14, 2)) * 0.11;
          const shoulderBuild = Math.exp(-Math.pow((t - 0.88) / 0.12, 2)) * 0.18;
          const necklineTaper = t > 0.92 ? (t - 0.92) * 2.2 : 0;

          const baseRx =
            0.34 + hemFlare + waistCinch + shoulderBuild - necklineTaper * 0.18;
          const baseRz =
            0.22 + hemFlare * 0.62 + waistCinch * 0.72 + shoulderBuild * 0.36 - necklineTaper * 0.12;

          // Subtle architectural vertical coat pleats lower half
          const pleat =
            Math.pow(1 - t, 1.1) *
            Math.sin(angle * 8 + Math.sin(angle * 2) * 0.6) *
            0.022;
          // Crisp double-breasted front flatness
          const frontFlat = Math.sin(angle) > 0.45 ? -0.024 * t : 0;

          return {
            rx: Math.max(0.14, baseRx + pleat),
            rz: Math.max(0.11, baseRz + pleat * 0.6 + frontFlat),
            yOffset: Math.sin(angle * 2) * (1 - t) * 0.02,
          };
        },
      }),
    []
  );

  const collarGeo = useMemo(
    () =>
      buildSculptedGarmentGeometry({
        height: 0.34,
        radialSegments: 48,
        heightSegments: 16,
        profile: (t, angle) => {
          const flare = Math.pow(t, 1.3) * 0.055;
          const frontDip = Math.max(0, Math.sin(angle)) * -0.045 * t;
          return {
            rx: 0.21 + flare,
            rz: 0.17 + flare * 0.85,
            yOffset: frontDip,
          };
        },
      }),
    []
  );

  const sleeveL = useMemo(
    () =>
      buildSleeveGeometry({
        length: 1.18,
        topRadius: 0.145,
        bottomRadius: 0.092,
        bend: 0.07,
        side: -1,
      }),
    []
  );

  const sleeveR = useMemo(
    () =>
      buildSleeveGeometry({
        length: 1.18,
        topRadius: 0.145,
        bottomRadius: 0.092,
        bend: 0.07,
        side: 1,
      }),
    []
  );

  const lapelMat = useMemo(() => {
    const clone = material.clone();
    clone.roughness = Math.max(0.12, clone.roughness - 0.08);
    return clone;
  }, [material]);

  return (
    <group position={[0, 0.08, 0]}>
      {/* Main coat body */}
      <mesh geometry={bodyGeo} material={material} castShadow receiveShadow />

      {/* High sculptural storm collar */}
      <mesh
        geometry={collarGeo}
        material={lapelMat}
        position={[0, 1.24, -0.01]}
        castShadow
        receiveShadow
      />

      {/* Structured left & right shoulder epaulette caps */}
      <mesh
        position={[-0.37, 0.94, 0.01]}
        rotation={[0.04, 0.12, 0.26]}
        material={lapelMat}
        castShadow
      >
        <boxGeometry args={[0.29, 0.07, 0.28]} />
      </mesh>
      <mesh
        position={[0.37, 0.94, 0.01]}
        rotation={[0.04, -0.12, -0.26]}
        material={lapelMat}
        castShadow
      >
        <boxGeometry args={[0.29, 0.07, 0.28]} />
      </mesh>

      {/* Articulated sleeves */}
      <mesh
        geometry={sleeveL}
        material={material}
        position={[-0.41, 0.89, 0]}
        castShadow
        receiveShadow
      />
      <mesh
        geometry={sleeveR}
        material={material}
        position={[0.41, 0.89, 0]}
        castShadow
        receiveShadow
      />

      {/* Double-breasted overlapping lapels */}
      <mesh
        position={[-0.1, 0.72, 0.22]}
        rotation={[0.14, -0.24, -0.22]}
        material={lapelMat}
        castShadow
      >
        <boxGeometry args={[0.19, 0.62, 0.032]} />
      </mesh>
      <mesh
        position={[0.1, 0.72, 0.22]}
        rotation={[0.14, 0.24, 0.22]}
        material={lapelMat}
        castShadow
      >
        <boxGeometry args={[0.19, 0.62, 0.032]} />
      </mesh>

      {/* Front storm placket seam */}
      <mesh position={[0, -0.12, 0.25]} material={lapelMat} castShadow>
        <boxGeometry args={[0.13, 1.56, 0.025]} />
      </mesh>

      {/* Rear architectural storm flap */}
      <mesh
        position={[0, 0.64, -0.25]}
        rotation={[-0.08, 0, 0]}
        material={lapelMat}
        castShadow
      >
        <boxGeometry args={[0.64, 0.42, 0.028]} />
      </mesh>

      {/* Sculpted waist belt + brushed titanium clasp */}
      <mesh
        position={[0, 0.16, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[1.05, 0.73, 1]}
        material={lapelMat}
        castShadow
      >
        <torusGeometry args={[0.315, 0.042, 14, 64]} />
      </mesh>
      <TitaniumHardware position={[0, 0.16, 0.27]} size={[0.13, 0.055, 0.022]} />
      <TitaniumHardware position={[-0.08, 0.56, 0.235]} size={[0.028, 0.028, 0.02]} />
      <TitaniumHardware position={[0.08, 0.56, 0.235]} size={[0.028, 0.028, 0.02]} />
      <TitaniumHardware position={[-0.08, 0.36, 0.245]} size={[0.028, 0.028, 0.02]} />
      <TitaniumHardware position={[0.08, 0.36, 0.245]} size={[0.028, 0.028, 0.02]} />
      <TitaniumHardware position={[-0.08, 0.88, 0.225]} size={[0.07, 0.02, 0.02]} />
      <TitaniumHardware position={[0.08, 0.88, 0.225]} size={[0.07, 0.02, 0.02]} />

      {/* Minimalist floating internal titanium yoke bar */}
      <mesh position={[0, 1.44, 0]} castShadow>
        <cylinderGeometry args={[0.008, 0.008, 0.34, 16]} />
        <meshStandardMaterial color="#8f97a3" metalness={0.92} roughness={0.28} />
      </mesh>
    </group>
  );
}

function ChromeShellGeometry({
  material,
  finish,
}: {
  material: THREE.MeshPhysicalMaterial;
  finish: ResolvedFinish;
}) {
  const shellGeo = useMemo(
    () =>
      buildSculptedGarmentGeometry({
        height: 1.48,
        radialSegments: 64,
        heightSegments: 36,
        profile: (t, angle) => {
          // Boxy cropped technical shell with faceted rib seams
          const boxy = 0.42 + Math.sin(t * Math.PI * 0.92) * 0.1;
          const hemCinched = t < 0.12 ? (0.12 - t) * 0.42 : 0;
          const collarIn = t > 0.88 ? (t - 0.88) * 1.6 : 0;
          const facet = Math.abs(Math.sin(angle * 4)) * 0.024;
          return {
            rx: Math.max(0.18, boxy - hemCinched - collarIn * 0.15 + facet),
            rz: Math.max(0.14, boxy * 0.64 - hemCinched * 0.6 - collarIn * 0.1 + facet * 0.6),
          };
        },
      }),
    []
  );

  const hoodCollar = useMemo(
    () =>
      buildSculptedGarmentGeometry({
        height: 0.36,
        radialSegments: 48,
        heightSegments: 14,
        profile: (t) => ({
          rx: 0.24 + t * 0.04,
          rz: 0.2 + t * 0.035,
        }),
      }),
    []
  );

  const sleeveL = useMemo(
    () =>
      buildSleeveGeometry({
        length: 1.06,
        topRadius: 0.168,
        bottomRadius: 0.102,
        bend: 0.12,
        side: -1,
      }),
    []
  );
  const sleeveR = useMemo(
    () =>
      buildSleeveGeometry({
        length: 1.06,
        topRadius: 0.168,
        bottomRadius: 0.102,
        bend: 0.12,
        side: 1,
      }),
    []
  );

  return (
    <group position={[0, 0.26, 0]}>
      <mesh geometry={shellGeo} material={material} castShadow receiveShadow />
      <mesh
        geometry={hoodCollar}
        material={material}
        position={[0, 0.84, -0.02]}
        castShadow
      />
      <mesh
        geometry={sleeveL}
        material={material}
        position={[-0.45, 0.56, 0]}
        castShadow
      />
      <mesh
        geometry={sleeveR}
        material={material}
        position={[0.45, 0.56, 0]}
        castShadow
      />

      {/* Articulated chest baffle harness */}
      <mesh position={[0, 0.14, 0.3]} castShadow>
        <boxGeometry args={[0.028, 1.38, 0.024]} />
        <meshStandardMaterial
          color={finish.key === "crimson-oxide" ? "#16191f" : "#d95543"}
          metalness={0.5}
          roughness={0.3}
        />
      </mesh>
      <TitaniumHardware position={[-0.18, 0.24, 0.285]} size={[0.16, 0.022, 0.02]} />
      <TitaniumHardware position={[0.18, 0.24, 0.285]} size={[0.16, 0.022, 0.02]} />
      <TitaniumHardware position={[0, -0.68, 0.265]} size={[0.24, 0.028, 0.022]} />
      {/* Sculpted shoulder armor pads */}
      <mesh position={[-0.42, 0.62, 0]} rotation={[0, 0, 0.3]} material={material} castShadow>
        <sphereGeometry args={[0.18, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
      </mesh>
      <mesh position={[0.42, 0.62, 0]} rotation={[0, 0, -0.3]} material={material} castShadow>
        <sphereGeometry args={[0.18, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
      </mesh>
    </group>
  );
}

function KineticCapeGeometry({
  material,
}: {
  material: THREE.MeshPhysicalMaterial;
}) {
  const capeGeo = useMemo(
    () =>
      buildSculptedGarmentGeometry({
        height: 2.25,
        radialSegments: 96,
        heightSegments: 48,
        profile: (t, angle) => {
          const flare = Math.pow(1 - t, 0.92) * 0.72 + 0.19;
          // Deep sculptural razor pleats
          const folds =
            Math.pow(1 - t, 0.85) *
            (Math.sin(angle * 10) * 0.075 + Math.cos(angle * 5) * 0.038);
          // Asymmetric architectural hem sweep
          const sweep = Math.sin(angle + 0.7) * (1 - t) * 0.22;
          return {
            rx: flare + folds,
            rz: flare * 0.72 + folds * 0.8,
            yOffset: sweep,
          };
        },
      }),
    []
  );

  const yokeGeo = useMemo(
    () =>
      buildSculptedGarmentGeometry({
        height: 0.26,
        radialSegments: 48,
        heightSegments: 12,
        profile: (t) => ({
          rx: 0.42 - t * 0.18,
          rz: 0.28 - t * 0.1,
        }),
      }),
    []
  );

  return (
    <group position={[0, 0.06, 0]}>
      <mesh geometry={capeGeo} material={material} castShadow receiveShadow />
      <mesh
        geometry={yokeGeo}
        material={material}
        position={[0, 1.18, 0]}
        castShadow
      />
      <TitaniumHardware position={[0.04, 1.09, 0.24]} size={[0.16, 0.04, 0.03]} />
    </group>
  );
}

function VoidKnitGeometry({
  material,
}: {
  material: THREE.MeshPhysicalMaterial;
}) {
  const bodyGeo = useMemo(
    () =>
      buildSculptedGarmentGeometry({
        height: 1.56,
        radialSegments: 72,
        heightSegments: 40,
        profile: (t, angle) => {
          const rib = Math.sin(angle * 28) * 0.012;
          const chest = Math.sin(t * Math.PI) * 0.06;
          const collar = t > 0.86 ? (t - 0.86) * 1.4 : 0;
          return {
            rx: Math.max(0.18, 0.36 + chest - collar * 0.18 + rib),
            rz: Math.max(0.14, 0.24 + chest * 0.7 - collar * 0.11 + rib),
          };
        },
      }),
    []
  );

  const neckGeo = useMemo(
    () =>
      buildSculptedGarmentGeometry({
        height: 0.38,
        radialSegments: 64,
        heightSegments: 16,
        profile: (t, angle) => ({
          rx: 0.18 + Math.sin(angle * 24) * 0.008 + t * 0.015,
          rz: 0.16 + Math.sin(angle * 24) * 0.008 + t * 0.012,
        }),
      }),
    []
  );

  const sleeveL = useMemo(
    () =>
      buildSleeveGeometry({
        length: 1.12,
        topRadius: 0.145,
        bottomRadius: 0.088,
        bend: 0.06,
        side: -1,
      }),
    []
  );
  const sleeveR = useMemo(
    () =>
      buildSleeveGeometry({
        length: 1.12,
        topRadius: 0.145,
        bottomRadius: 0.088,
        bend: 0.06,
        side: 1,
      }),
    []
  );

  return (
    <group position={[0, 0.2, 0]}>
      <mesh geometry={bodyGeo} material={material} castShadow receiveShadow />
      <mesh
        geometry={neckGeo}
        material={material}
        position={[0, 0.88, 0]}
        castShadow
      />
      <mesh
        geometry={sleeveL}
        material={material}
        position={[-0.38, 0.56, 0]}
        castShadow
      />
      <mesh
        geometry={sleeveR}
        material={material}
        position={[0.38, 0.56, 0]}
        castShadow
      />
      {/* Bottom architectural ribbed band */}
      <mesh
        position={[0, -0.76, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[1.0, 0.68, 1]}
        material={material}
      >
        <torusGeometry args={[0.355, 0.036, 14, 64]} />
      </mesh>
    </group>
  );
}

/**
 * Heavyweight Boxy Pullover Hoodie (Double-layer draped hood, kangaroo pocket,
 * braided cotton drawstrings with metal aglets, dropped sleeves & ribbed cuffs)
 */
function BoxyHoodieGeometry({
  material,
}: {
  material: THREE.MeshPhysicalMaterial;
}) {
  const bodyGeo = useMemo(
    () =>
      buildSculptedGarmentGeometry({
        height: 1.54,
        radialSegments: 64,
        heightSegments: 36,
        profile: (t, angle) => {
          const boxy = 0.44 + Math.sin(t * Math.PI * 0.85) * 0.09;
          const hemCinched = t < 0.14 ? (0.14 - t) * 0.55 : 0;
          const dropShoulder = t > 0.82 ? (t - 0.82) * 0.55 : 0;
          const softFold = Math.sin(angle * 6) * (1 - t) * 0.015;
          return {
            rx: Math.max(0.2, boxy - hemCinched - dropShoulder * 0.35 + softFold),
            rz: Math.max(0.16, boxy * 0.64 - hemCinched * 0.5 - dropShoulder * 0.18 + softFold * 0.7),
          };
        },
      }),
    []
  );

  // Draped double-layer hood resting behind collar
  const hoodCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.18, 0.78, 0.15),
        new THREE.Vector3(-0.24, 0.96, -0.05),
        new THREE.Vector3(0, 1.08, -0.26),
        new THREE.Vector3(0.24, 0.96, -0.05),
        new THREE.Vector3(0.18, 0.78, 0.15),
      ]),
    []
  );

  const sleeveL = useMemo(
    () =>
      buildSleeveGeometry({
        length: 1.16,
        topRadius: 0.175,
        bottomRadius: 0.092,
        bend: 0.12,
        side: -1,
      }),
    []
  );
  const sleeveR = useMemo(
    () =>
      buildSleeveGeometry({
        length: 1.16,
        topRadius: 0.175,
        bottomRadius: 0.092,
        bend: 0.12,
        side: 1,
      }),
    []
  );

  const ribMat = useMemo(() => {
    const clone = material.clone();
    clone.roughness = Math.min(1, clone.roughness + 0.05);
    return clone;
  }, [material]);

  return (
    <group position={[0, 0.16, 0]}>
      <mesh geometry={bodyGeo} material={material} castShadow receiveShadow />

      {/* Dropped oversized sleeves */}
      <mesh geometry={sleeveL} material={material} position={[-0.45, 0.56, 0]} castShadow />
      <mesh geometry={sleeveR} material={material} position={[0.45, 0.56, 0]} castShadow />

      {/* Ribbed sleeve cuffs */}
      <mesh position={[-0.73, -0.58, 0.15]} rotation={[Math.PI / 2 - 0.15, 0, 0.12]} material={ribMat}>
        <torusGeometry args={[0.09, 0.022, 12, 28]} />
      </mesh>
      <mesh position={[0.73, -0.58, 0.15]} rotation={[Math.PI / 2 - 0.15, 0, -0.12]} material={ribMat}>
        <torusGeometry args={[0.09, 0.022, 12, 28]} />
      </mesh>

      {/* Ribbed waist hem */}
      <mesh
        position={[0, -0.76, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[1.0, 0.65, 1]}
        material={ribMat}
        castShadow
      >
        <torusGeometry args={[0.375, 0.048, 14, 64]} />
      </mesh>

      {/* Sculptural Draped Hood */}
      <mesh material={material} castShadow>
        <tubeGeometry args={[hoodCurve, 32, 0.16, 18, false]} />
      </mesh>
      <mesh position={[0, 0.88, -0.16]} rotation={[0.4, 0, 0]} material={material} castShadow>
        <sphereGeometry args={[0.25, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
      </mesh>

      {/* Kangaroo front pouch pocket */}
      <mesh position={[0, -0.34, 0.275]} material={ribMat} castShadow>
        <boxGeometry args={[0.48, 0.34, 0.06]} />
      </mesh>
      <mesh position={[-0.24, -0.33, 0.26]} rotation={[0, 0, -0.25]} material={ribMat}>
        <boxGeometry args={[0.09, 0.32, 0.055]} />
      </mesh>
      <mesh position={[0.24, -0.33, 0.26]} rotation={[0, 0, 0.25]} material={ribMat}>
        <boxGeometry args={[0.09, 0.32, 0.055]} />
      </mesh>
    </group>
  );
}

/**
 * Architectural Pleated Wide-Leg Cargo Pants (Two distinct tailored legs,
 * structured waistband, belt loops, twin cargo flap pockets & titanium buckle)
 */
function CargoPantsGeometry({
  material,
}: {
  material: THREE.MeshPhysicalMaterial;
}) {
  const buildLeg = (side: 1 | -1) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.17, 0.62, 0),
      new THREE.Vector3(side * 0.205, 0.12, 0.02),
      new THREE.Vector3(side * 0.225, -0.52, 0.04),
      new THREE.Vector3(side * 0.24, -1.18, 0.02),
    ]);
    const segs = 32;
    const radSegs = 28;
    const geo = new THREE.TubeGeometry(curve, segs, 1, radSegs, false);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const v = new THREE.Vector3();

    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const c = curve.getPointAt(t);
      const radius = THREE.MathUtils.lerp(0.225, 0.19, t) * (1 + Math.sin(t * Math.PI) * 0.08);
      for (let j = 0; j <= radSegs; j++) {
        const idx = i * (radSegs + 1) + j;
        v.fromBufferAttribute(pos, idx).sub(c);
        const angle = Math.atan2(v.z, v.x);
        // Natural front architectural crease & slight vertical drape fold
        const crease = Math.cos(angle * 2) * 0.014;
        v.x *= radius * 0.94 + crease;
        v.z *= radius * 1.02 + crease * 0.7;
        v.y *= radius;
        pos.setXYZ(idx, c.x + v.x, c.y + v.y, c.z + v.z);
      }
    }
    geo.computeVertexNormals();
    return geo;
  };

  const legL = useMemo(() => buildLeg(-1), []);
  const legR = useMemo(() => buildLeg(1), []);

  const pelvisGeo = useMemo(
    () =>
      buildSculptedGarmentGeometry({
        height: 0.44,
        radialSegments: 48,
        heightSegments: 16,
        profile: (t) => ({
          rx: 0.36 + (1 - t) * 0.055,
          rz: 0.22 + (1 - t) * 0.025,
        }),
      }),
    []
  );

  const pocketMat = useMemo(() => {
    const clone = material.clone();
    clone.roughness = Math.max(0.2, clone.roughness - 0.05);
    return clone;
  }, [material]);

  return (
    <group position={[0, 0.05, 0]}>
      {/* Pelvis / hip block */}
      <mesh geometry={pelvisGeo} material={material} position={[0, 0.86, 0]} castShadow receiveShadow />

      {/* Structured Waistband */}
      <mesh
        position={[0, 1.08, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[1.05, 0.65, 1]}
        material={pocketMat}
        castShadow
      >
        <torusGeometry args={[0.34, 0.044, 14, 56]} />
      </mesh>
      <TitaniumHardware position={[0, 1.08, 0.25]} size={[0.11, 0.06, 0.025]} />

      {/* Belt loops */}
      {[-0.22, -0.1, 0.1, 0.22].map((bx) => (
        <mesh key={bx} position={[bx, 1.08, 0.22]} material={pocketMat}>
          <boxGeometry args={[0.022, 0.095, 0.028]} />
        </mesh>
      ))}

      {/* Front fly placket */}
      <mesh position={[0, 0.82, 0.23]} material={pocketMat}>
        <boxGeometry args={[0.04, 0.38, 0.025]} />
      </mesh>

      {/* Left & Right Wide-Leg Trousers */}
      <mesh geometry={legL} material={material} castShadow receiveShadow />
      <mesh geometry={legR} material={material} castShadow receiveShadow />

      {/* Architectural Side Cargo Pockets with Flaps */}
      <mesh position={[-0.41, 0.08, 0.02]} rotation={[0, 0.15, 0.05]} material={pocketMat} castShadow>
        <boxGeometry args={[0.075, 0.38, 0.24]} />
      </mesh>
      <mesh position={[0.41, 0.08, 0.02]} rotation={[0, -0.15, -0.05]} material={pocketMat} castShadow>
        <boxGeometry args={[0.075, 0.38, 0.24]} />
      </mesh>
      <TitaniumHardware position={[-0.445, 0.2, 0.02]} size={[0.02, 0.028, 0.05]} />
      <TitaniumHardware position={[0.445, 0.2, 0.02]} size={[0.02, 0.028, 0.05]} />

      {/* Articulated Hem Cuffs */}
      <mesh position={[-0.24, -1.16, 0.02]} rotation={[Math.PI / 2, 0, 0]} material={pocketMat}>
        <torusGeometry args={[0.185, 0.018, 10, 36]} />
      </mesh>
      <mesh position={[0.24, -1.16, 0.02]} rotation={[Math.PI / 2, 0, 0]} material={pocketMat}>
        <torusGeometry args={[0.185, 0.018, 10, 36]} />
      </mesh>
    </group>
  );
}

/**
 * Heavyweight Boxy Poplin Overshirt (Pointed collar, button placket,
 * chest patch pocket, short tailored sleeves & curved shirttail hem)
 */
function StructuredShirtGeometry({
  material,
}: {
  material: THREE.MeshPhysicalMaterial;
}) {
  const bodyGeo = useMemo(
    () =>
      buildSculptedGarmentGeometry({
        height: 1.48,
        radialSegments: 64,
        heightSegments: 32,
        profile: (t, angle) => {
          const baseRx = 0.41 + Math.sin(t * Math.PI * 0.7) * 0.035;
          const baseRz = 0.23 + Math.sin(t * Math.PI * 0.7) * 0.025;
          const neckIn = t > 0.9 ? (t - 0.9) * 1.9 : 0;
          // Subtle curved shirttail hem dip front & back
          const hemCurve = (1 - t) * Math.abs(Math.sin(angle)) * -0.055;
          return {
            rx: Math.max(0.18, baseRx - neckIn * 0.16),
            rz: Math.max(0.14, baseRz - neckIn * 0.09),
            yOffset: hemCurve,
          };
        },
      }),
    []
  );

  const sleeveL = useMemo(
    () =>
      buildSleeveGeometry({
        length: 0.68,
        topRadius: 0.16,
        bottomRadius: 0.14,
        bend: 0.14,
        side: -1,
      }),
    []
  );
  const sleeveR = useMemo(
    () =>
      buildSleeveGeometry({
        length: 0.68,
        topRadius: 0.16,
        bottomRadius: 0.14,
        bend: 0.14,
        side: 1,
      }),
    []
  );

  const collarMat = useMemo(() => {
    const clone = material.clone();
    clone.roughness = Math.max(0.25, clone.roughness - 0.06);
    return clone;
  }, [material]);

  return (
    <group position={[0, 0.2, 0]}>
      <mesh geometry={bodyGeo} material={material} castShadow receiveShadow />

      {/* Crisp Short Tailored Sleeves */}
      <mesh geometry={sleeveL} material={material} position={[-0.41, 0.56, 0]} castShadow />
      <mesh geometry={sleeveR} material={material} position={[0.41, 0.56, 0]} castShadow />

      {/* Collar Stand */}
      <mesh position={[0, 0.8, 0]} material={collarMat} castShadow>
        <cylinderGeometry args={[0.175, 0.2, 0.1, 40, 1, true]} />
      </mesh>
      {/* Left & Right Folded Point Collar Wings */}
      <mesh
        position={[-0.125, 0.77, 0.16]}
        rotation={[0.45, -0.35, -0.5]}
        material={collarMat}
        castShadow
      >
        <boxGeometry args={[0.18, 0.12, 0.024]} />
      </mesh>
      <mesh
        position={[0.125, 0.77, 0.16]}
        rotation={[0.45, 0.35, 0.5]}
        material={collarMat}
        castShadow
      >
        <boxGeometry args={[0.18, 0.12, 0.024]} />
      </mesh>

      {/* Center Button Placket */}
      <mesh position={[0, 0.02, 0.25]} material={collarMat}>
        <boxGeometry args={[0.075, 1.42, 0.02]} />
      </mesh>

      {/* Matte Horn Buttons */}
      {[0.58, 0.36, 0.14, -0.08, -0.3, -0.52].map((by) => (
        <mesh key={by} position={[0, by, 0.264]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.014, 0.014, 0.01, 14]} />
          <meshStandardMaterial color="#1f1e1c" roughness={0.4} metalness={0.15} />
        </mesh>
      ))}

      {/* Structured Chest Patch Pocket */}
      <mesh position={[0.19, 0.32, 0.235]} material={collarMat} castShadow>
        <boxGeometry args={[0.16, 0.19, 0.025]} />
      </mesh>
    </group>
  );
}

/**
 * Clean Essential Crewneck T-Shirt (Organic Cotton Jersey, ribbed crew neck,
 * short tailored sleeves & straight clean hem)
 */
function CrewneckTeeGeometry({
  material,
}: {
  material: THREE.MeshPhysicalMaterial;
}) {
  const bodyGeo = useMemo(
    () =>
      buildSculptedGarmentGeometry({
        height: 1.48,
        radialSegments: 64,
        heightSegments: 32,
        profile: (t) => {
          const chest = Math.sin(t * Math.PI * 0.85) * 0.045;
          const shoulder = Math.exp(-Math.pow((t - 0.88) / 0.14, 2)) * 0.04;
          const neckIn = t > 0.9 ? (t - 0.9) * 1.7 : 0;
          return {
            rx: Math.max(0.18, 0.39 + chest + shoulder - neckIn * 0.16),
            rz: Math.max(0.13, 0.22 + chest * 0.65 - neckIn * 0.09),
          };
        },
      }),
    []
  );

  const sleeveL = useMemo(
    () =>
      buildSleeveGeometry({
        length: 0.56,
        topRadius: 0.155,
        bottomRadius: 0.132,
        bend: 0.16,
        side: -1,
      }),
    []
  );
  const sleeveR = useMemo(
    () =>
      buildSleeveGeometry({
        length: 0.56,
        topRadius: 0.155,
        bottomRadius: 0.132,
        bend: 0.16,
        side: 1,
      }),
    []
  );

  return (
    <group position={[0, 0.18, 0]}>
      <mesh geometry={bodyGeo} material={material} castShadow receiveShadow />
      <mesh geometry={sleeveL} material={material} position={[-0.39, 0.56, 0]} castShadow />
      <mesh geometry={sleeveR} material={material} position={[0.39, 0.56, 0]} castShadow />
      {/* Ribbed crew neck collar ring */}
      <mesh position={[0, 0.75, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.1, 0.86, 1]} material={material}>
        <torusGeometry args={[0.175, 0.025, 12, 48]} />
      </mesh>
    </group>
  );
}

/**
 * Athletic Compression Shirt (Short-sleeve or Long-sleeve)
 * Sculpted anatomical chest contour, tapered waist, raglan seam lines & stretch sheen
 */
function CompressionShirtGeometry({
  material,
  longSleeve,
}: {
  material: THREE.MeshPhysicalMaterial;
  longSleeve: boolean;
}) {
  const torsoGeo = useMemo(
    () =>
      buildSculptedGarmentGeometry({
        height: 1.5,
        radialSegments: 72,
        heightSegments: 44,
        profile: (t, angle) => {
          // Strong athletic V-taper (broad chest, slim waist)
          const chestBuild = Math.exp(-Math.pow((t - 0.72) / 0.18, 2)) * 0.1;
          const waistTaper = -Math.exp(-Math.pow((t - 0.34) / 0.18, 2)) * 0.085;
          const neckIn = t > 0.9 ? (t - 0.9) * 1.9 : 0;

          // Subtle sculpted anatomical chest & abs relief on front face
          const isFront = Math.sin(angle) > 0.25 ? Math.sin(angle) : 0;
          const pecRelief =
            isFront *
            Math.exp(-Math.pow((t - 0.7) / 0.085, 2)) *
            Math.abs(Math.cos(angle * 2)) *
            0.036;
          const absRelief =
            isFront *
            Math.exp(-Math.pow((t - 0.42) / 0.16, 2)) *
            (Math.sin(t * 36) * 0.009 + 0.012) *
            Math.abs(Math.cos(angle));

          return {
            rx: Math.max(0.16, 0.355 + chestBuild + waistTaper - neckIn * 0.14),
            rz: Math.max(0.12, 0.205 + chestBuild * 0.72 + waistTaper * 0.6 + pecRelief + absRelief - neckIn * 0.08),
          };
        },
      }),
    []
  );

  const sleeveL = useMemo(
    () =>
      buildSleeveGeometry({
        length: longSleeve ? 1.18 : 0.48,
        topRadius: 0.142,
        bottomRadius: longSleeve ? 0.072 : 0.118,
        bend: longSleeve ? 0.06 : 0.15,
        side: -1,
      }),
    [longSleeve]
  );
  const sleeveR = useMemo(
    () =>
      buildSleeveGeometry({
        length: longSleeve ? 1.18 : 0.48,
        topRadius: 0.142,
        bottomRadius: longSleeve ? 0.072 : 0.118,
        bend: longSleeve ? 0.06 : 0.15,
        side: 1,
      }),
    [longSleeve]
  );

  const seamMat = useMemo(() => {
    const clone = material.clone();
    clone.roughness = Math.max(0.2, clone.roughness - 0.08);
    return clone;
  }, [material]);

  return (
    <group position={[0, 0.18, 0]}>
      <mesh geometry={torsoGeo} material={material} castShadow receiveShadow />
      <mesh geometry={sleeveL} material={material} position={[-0.39, 0.56, 0]} castShadow />
      <mesh geometry={sleeveR} material={material} position={[0.39, 0.56, 0]} castShadow />

      {/* Crew neck binding */}
      <mesh position={[0, 0.75, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.08, 0.85, 1]} material={seamMat}>
        <torusGeometry args={[0.162, 0.018, 12, 48]} />
      </mesh>
      {/* Subtle athletic raglan shoulder seams */}
      <mesh position={[-0.24, 0.62, 0.14]} rotation={[0.1, 0, 0.62]} material={seamMat}>
        <boxGeometry args={[0.012, 0.36, 0.012]} />
      </mesh>
      <mesh position={[0.24, 0.62, 0.14]} rotation={[0.1, 0, -0.62]} material={seamMat}>
        <boxGeometry args={[0.012, 0.36, 0.012]} />
      </mesh>
    </group>
  );
}

/**
 * Khaki Olive Drawstring Cargo Joggers
 * Elasticized gathered waistband with off-white flat cotton drawstring,
 * relaxed tapered legs, twin flap cargo pockets & elasticized ankle cuffs
 */
function CargoJoggerGeometry({
  material,
}: {
  material: THREE.MeshPhysicalMaterial;
}) {
  const buildLeg = (side: 1 | -1) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.175, 0.62, 0),
      new THREE.Vector3(side * 0.21, 0.14, 0.025),
      new THREE.Vector3(side * 0.215, -0.5, 0.04),
      new THREE.Vector3(side * 0.19, -1.14, 0.02),
    ]);
    const segs = 32;
    const radSegs = 28;
    const geo = new THREE.TubeGeometry(curve, segs, 1, radSegs, false);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const v = new THREE.Vector3();

    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const c = curve.getPointAt(t);
      // Relaxed upper thigh tapering sharply into gathered elastic cuff at bottom
      const radius =
        t < 0.78
          ? THREE.MathUtils.lerp(0.24, 0.205, t / 0.78)
          : THREE.MathUtils.lerp(0.205, 0.128, (t - 0.78) / 0.22);
      for (let j = 0; j <= radSegs; j++) {
        const idx = i * (radSegs + 1) + j;
        v.fromBufferAttribute(pos, idx).sub(c);
        const angle = Math.atan2(v.z, v.x);
        const gather = t > 0.86 ? Math.sin(angle * 16) * 0.01 : 0;
        v.x *= radius * 0.96 + gather;
        v.z *= radius * 1.0 + gather;
        v.y *= radius;
        pos.setXYZ(idx, c.x + v.x, c.y + v.y, c.z + v.z);
      }
    }
    geo.computeVertexNormals();
    return geo;
  };

  const legL = useMemo(() => buildLeg(-1), []);
  const legR = useMemo(() => buildLeg(1), []);

  const pelvisGeo = useMemo(
    () =>
      buildSculptedGarmentGeometry({
        height: 0.44,
        radialSegments: 48,
        heightSegments: 16,
        profile: (t, angle) => ({
          rx: 0.365 + (1 - t) * 0.055 + Math.sin(angle * 20) * (t > 0.7 ? 0.008 : 0),
          rz: 0.22 + (1 - t) * 0.03 + Math.sin(angle * 20) * (t > 0.7 ? 0.006 : 0),
        }),
      }),
    []
  );

  return (
    <group position={[0, 0.05, 0]}>
      <mesh geometry={pelvisGeo} material={material} position={[0, 0.86, 0]} castShadow receiveShadow />

      {/* Elasticized Gathered Waistband */}
      <mesh
        position={[0, 1.08, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[1.05, 0.65, 1]}
        material={material}
        castShadow
      >
        <torusGeometry args={[0.34, 0.05, 14, 56]} />
      </mesh>

      {/* Off-white flat cotton drawstring hanging at center */}
      <mesh position={[-0.035, 0.86, 0.25]} rotation={[0.04, 0, -0.09]}>
        <boxGeometry args={[0.032, 0.46, 0.01]} />
        <meshStandardMaterial color="#ece8df" roughness={0.95} />
      </mesh>
      <mesh position={[0.04, 0.84, 0.25]} rotation={[0.04, 0, 0.14]}>
        <boxGeometry args={[0.032, 0.5, 0.01]} />
        <meshStandardMaterial color="#ece8df" roughness={0.95} />
      </mesh>

      {/* Tapered Jogger Legs */}
      <mesh geometry={legL} material={material} castShadow receiveShadow />
      <mesh geometry={legR} material={material} castShadow receiveShadow />

      {/* Twin Side Cargo Flap Pockets */}
      <mesh position={[-0.39, 0.08, 0.02]} rotation={[0, 0.12, 0.04]} material={material} castShadow>
        <boxGeometry args={[0.065, 0.36, 0.23]} />
      </mesh>
      <mesh position={[0.39, 0.08, 0.02]} rotation={[0, -0.12, -0.04]} material={material} castShadow>
        <boxGeometry args={[0.065, 0.36, 0.23]} />
      </mesh>

      {/* Elasticized Gathered Ankle Cuffs */}
      <mesh position={[-0.19, -1.14, 0.02]} rotation={[Math.PI / 2, 0, 0]} material={material}>
        <torusGeometry args={[0.126, 0.032, 12, 36]} />
      </mesh>
      <mesh position={[0.19, -1.14, 0.02]} rotation={[Math.PI / 2, 0, 0]} material={material}>
        <torusGeometry args={[0.126, 0.032, 12, 36]} />
      </mesh>
    </group>
  );
}
