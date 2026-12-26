"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useRouter } from "next/navigation";
import * as THREE from "three";
import { createLightBeamMaterial } from "@/engine/shaders";
import {
  getConcreteTextures,
  getTerrazzoFloorTextures,
  getTravertineTextures,
} from "@/engine/textures";
import { Product3DRenderer } from "@/engine/Product3DRenderer";
import { useGlobalSceneStore } from "@/engine/GlobalSceneManager";
import { getWorldPalette } from "@/engine/LightingManager";

const CAPSULE_SHOWCASE = [
  {
    slug: "oxblood-hoodie-10",
    archetype: "hoodie" as const,
    finishKey: "oxblood-burgundy",
    colorHex: "#52141c",
    x: -6.2,
    z: -51.8,
  },
  {
    slug: "utility-cargo-pants-11",
    archetype: "pants" as const,
    finishKey: "utility-black",
    colorHex: "#191a1e",
    x: -3.7,
    z: -54.8,
  },
  {
    slug: "compression-ss-shirt-12",
    archetype: "compression-ss" as const,
    finishKey: "compression-black",
    colorHex: "#17191d",
    x: -1.2,
    z: -56.2,
  },
  {
    slug: "navy-crew-tee-13",
    archetype: "tee" as const,
    finishKey: "navy-jersey",
    colorHex: "#182332",
    x: 1.3,
    z: -56.2,
  },
  {
    slug: "compression-ls-shirt-14",
    archetype: "compression-ls" as const,
    finishKey: "compression-black",
    colorHex: "#17191d",
    x: 3.8,
    z: -54.8,
  },
  {
    slug: "olive-cargo-joggers-15",
    archetype: "jogger" as const,
    finishKey: "khaki-olive",
    colorHex: "#7c6d48",
    x: 6.2,
    z: -51.8,
  },
];

function SunlitDustMotes({ count = 420 }: { count: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const motes = useMemo(() => {
    const arr = [];
    for (let i = 0; i < count; i++) {
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233) * 43758.5453;
      const s3 = Math.sin(i * 45.164) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);
      arr.push({
        x: (r1 - 0.5) * 19,
        y: r2 * 8 - 0.8,
        z: 8 - r3 * 84,
        speed: 0.1 + (i % 6) * 0.03,
        phase: r1 * Math.PI * 2,
        scale: 0.008 + (i % 4) * 0.004,
      });
    }
    return arr;
  }, [count]);

  useFrame((state) => {
    const mesh = ref.current;
    if (!mesh) return;
    const t = state.clock.getElapsedTime();
    for (let i = 0; i < motes.length; i++) {
      const p = motes[i];
      dummy.position.set(
        p.x + Math.sin(t * p.speed + p.phase) * 0.25,
        p.y + Math.cos(t * p.speed * 0.7 + p.phase) * 0.3,
        p.z
      );
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}>
      <sphereGeometry args={[1, 6, 6]} />
      <meshBasicMaterial color="#fff3df" transparent opacity={0.28} />
    </instancedMesh>
  );
}

/**
 * Architectural Gallery Garment Rack displaying real clothes along the showroom wall
 */
function ShowroomGarmentRack({
  position,
  rotation = [0, 0, 0],
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
}) {
  const colors = ["#1b1d22", "#dcd5c9", "#303237", "#4d5243", "#182436", "#a8b2be"];
  return (
    <group position={position} rotation={rotation}>
      {/* Brushed steel floor base bar */}
      <mesh position={[0, -1.56, 0]}>
        <boxGeometry args={[4.4, 0.06, 0.42]} />
        <meshStandardMaterial color="#8f949b" metalness={0.85} roughness={0.28} />
      </mesh>
      {/* Left & Right uprights */}
      <mesh position={[-2.05, -0.05, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 3.05, 12]} />
        <meshStandardMaterial color="#8f949b" metalness={0.88} roughness={0.24} />
      </mesh>
      <mesh position={[2.05, -0.05, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 3.05, 12]} />
        <meshStandardMaterial color="#8f949b" metalness={0.88} roughness={0.24} />
      </mesh>
      {/* Horizontal hanging rail */}
      <mesh position={[0, 1.46, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.022, 0.022, 4.18, 12]} />
        <meshStandardMaterial color="#b4b9c0" metalness={0.92} roughness={0.2} />
      </mesh>

      {/* Hanging draped garments with metallic hangers */}
      {colors.map((hex, i) => {
        const hx = -1.45 + i * 0.58;
        const height = i % 3 === 0 ? 1.85 : i % 2 === 0 ? 1.45 : 1.55;
        return (
          <group key={i} position={[hx, 0.55, 0]}>
            <mesh position={[0, 0.85, 0]}>
              <cylinderGeometry args={[0.008, 0.008, 0.16, 8]} />
              <meshStandardMaterial color="#b8bec6" metalness={0.9} roughness={0.22} />
            </mesh>
            <mesh position={[0, 0.72 - height / 2, 0]} rotation={[0, 0.15, 0]}>
              <boxGeometry args={[0.14, height, 0.54]} />
              <meshStandardMaterial color={hex} roughness={0.88} metalness={0.04} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

/**
 * Architectural Travertine Pedestal Plinth
 */
function TravertinePlinth({
  position,
  radius = 1.4,
  height = 0.28,
}: {
  position: [number, number, number];
  radius?: number;
  height?: number;
}) {
  const travertine = useMemo(() => getTravertineTextures(), []);
  return (
    <group position={position}>
      <mesh>
        <cylinderGeometry args={[radius, radius * 1.04, height, 64]} />
        <meshStandardMaterial
          color="#d2c6b6"
          map={travertine?.map}
          bumpMap={travertine?.bumpMap}
          bumpScale={0.018}
          roughnessMap={travertine?.roughnessMap}
          roughness={0.78}
          metalness={0.04}
        />
      </mesh>
      {/* Slim recessed brushed brass trim ring */}
      <mesh position={[0, -height / 2 + 0.018, 0]}>
        <cylinderGeometry args={[radius * 1.045, radius * 1.045, 0.032, 64]} />
        <meshStandardMaterial color="#a68a64" metalness={0.88} roughness={0.32} />
      </mesh>
    </group>
  );
}

export function EnvironmentManager({
  particleCount = 420,
}: {
  particleCount?: number;
  columnCount?: number;
}) {
  const router = useRouter();
  const activeEnvironment = useGlobalSceneStore((s) => s.activeEnvironment);
  const activeProduct = useGlobalSceneStore((s) => s.activeProduct);
  const routeZone = useGlobalSceneStore((s) => s.routeZone);
  const setActiveProduct = useGlobalSceneStore((s) => s.setActiveProduct);

  const concrete = useMemo(() => getConcreteTextures(), []);
  const terrazzo = useMemo(() => getTerrazzoFloorTextures(), []);
  const travertine = useMemo(() => getTravertineTextures(), []);
  const beamMat = useMemo(() => createLightBeamMaterial(), []);

  useEffect(() => {
    return () => {
      beamMat.dispose();
    };
  }, [beamMat]);

  const tmpColor = useRef(new THREE.Color());

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const palette = getWorldPalette(activeEnvironment);
    const k = Math.min(delta * 2.5, 1);

    state.scene.traverse((obj) => {
      if (
        obj.name === "khora-beam" &&
        obj instanceof THREE.Mesh &&
        obj.material instanceof THREE.ShaderMaterial
      ) {
        obj.material.uniforms.uTime.value = t;
        obj.material.uniforms.uOpacity.value = 0.085;
        obj.material.uniforms.uColor.value.lerp(
          tmpColor.current.set(palette.skylightColor),
          k
        );
      }
    });
  });

  const showInteractiveStudioFocus =
    routeZone === "product" || routeZone === "home";

  // Positions of real gallery pillars & ceiling skylight coffers along Z
  const bayZs = [4, -8, -20, -32, -44, -56, -68];
  const skylightZs = [-0.5, -18, -34, -54, -70];

  return (
    <group>
      {/* ============================================================
          1. REAL HONED DARK TERRAZZO / BASALT GALLERY FLOOR
          ============================================================ */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.62, -34]} receiveShadow>
        <planeGeometry args={[28, 118]} />
        <meshPhysicalMaterial
          color="#303134"
          map={terrazzo?.map}
          bumpMap={terrazzo?.bumpMap}
          bumpScale={0.012}
          roughnessMap={terrazzo?.roughnessMap}
          roughness={0.38}
          metalness={0.08}
          clearcoat={0.28}
          clearcoatRoughness={0.42}
        />
      </mesh>

      {/* Warm travertine stone walkway runner slab down the gallery centerline */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.608, -34]}>
        <planeGeometry args={[5.8, 102]} />
        <meshStandardMaterial
          color="#c9bfb0"
          map={travertine?.map}
          bumpMap={travertine?.bumpMap}
          bumpScale={0.01}
          roughness={0.72}
          metalness={0.04}
        />
      </mesh>

      {/* Brushed brass architectural expansion trim strips flanking runner */}
      <mesh position={[-2.92, -1.605, -34]}>
        <boxGeometry args={[0.045, 0.01, 102]} />
        <meshStandardMaterial color="#a68a64" metalness={0.86} roughness={0.3} />
      </mesh>
      <mesh position={[2.92, -1.605, -34]}>
        <boxGeometry args={[0.045, 0.01, 102]} />
        <meshStandardMaterial color="#a68a64" metalness={0.86} roughness={0.3} />
      </mesh>

      {/* ============================================================
          2. REAL BOARD-FORMED CONCRETE SHOWROOM WALLS & BASEBOARDS
          ============================================================ */}
      {/* Left Gallery Wall */}
      <mesh position={[-11.2, 3.6, -34]}>
        <boxGeometry args={[0.8, 11.2, 112]} />
        <meshStandardMaterial
          color="#6e6b66"
          map={concrete?.map}
          bumpMap={concrete?.bumpMap}
          bumpScale={0.032}
          roughnessMap={concrete?.roughnessMap}
          roughness={0.92}
        />
      </mesh>
      {/* Right Gallery Wall */}
      <mesh position={[11.2, 3.6, -34]}>
        <boxGeometry args={[0.8, 11.2, 112]} />
        <meshStandardMaterial
          color="#6e6b66"
          map={concrete?.map}
          bumpMap={concrete?.bumpMap}
          bumpScale={0.032}
          roughnessMap={concrete?.roughnessMap}
          roughness={0.92}
        />
      </mesh>
      {/* Back monumental concrete gallery wall */}
      <mesh position={[0, 3.6, -80]}>
        <boxGeometry args={[24, 11.2, 0.9]} />
        <meshStandardMaterial
          color="#5f5c57"
          map={concrete?.map}
          bumpMap={concrete?.bumpMap}
          bumpScale={0.036}
          roughness={0.94}
        />
      </mesh>

      {/* Recessed bronze skirting baseboards */}
      <mesh position={[-10.75, -1.48, -34]}>
        <boxGeometry args={[0.12, 0.28, 112]} />
        <meshStandardMaterial color="#3c342b" metalness={0.5} roughness={0.5} />
      </mesh>
      <mesh position={[10.75, -1.48, -34]}>
        <boxGeometry args={[0.12, 0.28, 112]} />
        <meshStandardMaterial color="#3c342b" metalness={0.5} roughness={0.5} />
      </mesh>

      {/* ============================================================
          3. MONUMENTAL COFFERED CEILING, COLUMNS & SKYLIGHTS
          ============================================================ */}
      {/* Concrete Ceiling Slab */}
      <mesh position={[0, 8.8, -34]}>
        <boxGeometry args={[24, 0.8, 112]} />
        <meshStandardMaterial color="#3b3a38" roughness={0.95} />
      </mesh>

      {bayZs.map((z) => (
        <group key={z} position={[0, 0, z]}>
          {/* Structural concrete columns on both walls */}
          <mesh position={[-9.8, 3.6, 0]}>
            <boxGeometry args={[1.15, 10.6, 1.35]} />
            <meshStandardMaterial
              color="#7b756c"
              map={concrete?.map}
              bumpMap={concrete?.bumpMap}
              bumpScale={0.025}
              roughness={0.9}
            />
          </mesh>
          <mesh position={[9.8, 3.6, 0]}>
            <boxGeometry args={[1.15, 10.6, 1.35]} />
            <meshStandardMaterial
              color="#7b756c"
              map={concrete?.map}
              bumpMap={concrete?.bumpMap}
              bumpScale={0.025}
              roughness={0.9}
            />
          </mesh>
          {/* Overhead concrete crossbeam */}
          <mesh position={[0, 8.0, 0]}>
            <boxGeometry args={[21.4, 0.9, 1.25]} />
            <meshStandardMaterial color="#504d49" roughness={0.92} />
          </mesh>
          {/* Warm vertical architectural wall sconce strips */}
          <mesh position={[-9.18, 2.2, 0]}>
            <boxGeometry args={[0.04, 4.4, 0.06]} />
            <meshStandardMaterial
              color="#ffe5be"
              emissive="#ffce94"
              emissiveIntensity={1.2}
            />
          </mesh>
          <mesh position={[9.18, 2.2, 0]}>
            <boxGeometry args={[0.04, 4.4, 0.06]} />
            <meshStandardMaterial
              color="#ffe5be"
              emissive="#ffce94"
              emissiveIntensity={1.2}
            />
          </mesh>
        </group>
      ))}

      {/* Glowing Frosted Museum Skylight Diffuser Panels */}
      {skylightZs.map((z) => (
        <group key={`sky-${z}`} position={[0, 8.32, z]}>
          <mesh>
            <boxGeometry args={[7.8, 0.14, 5.2]} />
            <meshStandardMaterial
              color="#fff6ea"
              emissive="#ffeed8"
              emissiveIntensity={1.15}
              roughness={0.25}
            />
          </mesh>
          <mesh position={[0, -0.05, 0]}>
            <boxGeometry args={[8.1, 0.12, 0.14]} />
            <meshStandardMaterial color="#272523" metalness={0.6} roughness={0.4} />
          </mesh>
        </group>
      ))}

      {/* Sunlit subtle museum dust motes */}
      <SunlitDustMotes count={Math.min(particleCount, 460)} />

      {/* ============================================================
          4. REAL SHOWROOM CLOTHING RACKS (Side Alcoves)
          ============================================================ */}
      <ShowroomGarmentRack position={[-8.6, 0, -4]} rotation={[0, Math.PI / 2, 0]} />
      <ShowroomGarmentRack position={[8.6, 0, -26]} rotation={[0, -Math.PI / 2, 0]} />
      <ShowroomGarmentRack position={[-8.6, 0, -42]} rotation={[0, Math.PI / 2, 0]} />

      {/* ============================================================
          CHAMBER 01 — HERO ATRIUM (z = 0)
          ============================================================ */}
      <group position={[1.7, 0.08, -0.5]}>
        <Product3DRenderer
          archetype={activeProduct.archetype}
          modelUrl={activeProduct.modelUrl}
          finishKey={activeProduct.finishKey}
          colorHex={activeProduct.colorHex}
          materialParams={activeProduct.materialParams}
          scale={1.08}
          interactiveTurntable={routeZone === "home"}
          spinSpeed={0.26}
        />
        <TravertinePlinth position={[0, -1.48, 0]} radius={1.42} height={0.32} />
        <mesh name="khora-beam" position={[0, 3.6, 0]} material={beamMat}>
          <cylinderGeometry args={[1.4, 3.8, 10.6, 32, 1, true]} />
        </mesh>
      </group>

      {/* Travertine architectural bench on left */}
      <mesh position={[-5.2, -1.16, -2.5]}>
        <boxGeometry args={[1.2, 0.65, 3.8]} />
        <meshStandardMaterial
          color="#cfc3b2"
          map={travertine?.map}
          bumpMap={travertine?.bumpMap}
          bumpScale={0.015}
          roughness={0.78}
        />
      </mesh>

      {/* ============================================================
          CHAMBER 02 — MONUMENTAL TRAVERTINE ARCHWAY (z = -18)
          ============================================================ */}
      <group position={[0, 0, -18]}>
        {/* Left & Right framing travertine monolith slabs */}
        <mesh position={[-6.8, 2.8, 0]}>
          <boxGeometry args={[4.8, 9.2, 1.4]} />
          <meshStandardMaterial
            color="#cbbca8"
            map={travertine?.map}
            bumpMap={travertine?.bumpMap}
            bumpScale={0.024}
            roughness={0.82}
          />
        </mesh>
        <mesh position={[6.8, 2.8, 0]}>
          <boxGeometry args={[4.8, 9.2, 1.4]} />
          <meshStandardMaterial
            color="#cbbca8"
            map={travertine?.map}
            bumpMap={travertine?.bumpMap}
            bumpScale={0.024}
            roughness={0.82}
          />
        </mesh>
        {/* Top lintel beam */}
        <mesh position={[0, 6.7, 0]}>
          <boxGeometry args={[18.4, 1.9, 1.4]} />
          <meshStandardMaterial
            color="#cbbca8"
            map={travertine?.map}
            bumpMap={travertine?.bumpMap}
            bumpScale={0.024}
            roughness={0.82}
          />
        </mesh>
        {/* Coral recessed linear brass light edge */}
        <mesh position={[-4.38, 2.0, 0.72]}>
          <boxGeometry args={[0.05, 7.2, 0.04]} />
          <meshStandardMaterial
            color="#d95543"
            emissive="#d95543"
            emissiveIntensity={1.1}
          />
        </mesh>
        <mesh position={[4.38, 2.0, 0.72]}>
          <boxGeometry args={[0.05, 7.2, 0.04]} />
          <meshStandardMaterial
            color="#d95543"
            emissive="#d95543"
            emissiveIntensity={1.1}
          />
        </mesh>
      </group>

      {/* ============================================================
          CHAMBER 03 — INTERACTIVE 3D ATELIER STUDIO (z = -34)
          ============================================================ */}
      {showInteractiveStudioFocus && (
        <group position={[routeZone === "product" ? -1.4 : -1.8, 0.14, -34]}>
          <Product3DRenderer
            archetype={activeProduct.archetype}
            modelUrl={activeProduct.modelUrl}
            finishKey={activeProduct.finishKey}
            colorHex={activeProduct.colorHex}
            materialParams={activeProduct.materialParams}
            scale={1.2}
            interactiveTurntable
            spinSpeed={0.2}
          />
          <TravertinePlinth position={[0, -1.5, 0]} radius={1.95} height={0.34} />
          <mesh name="khora-beam" position={[0, 3.8, 0]} material={beamMat}>
            <cylinderGeometry args={[1.5, 4.2, 10.6, 32, 1, true]} />
          </mesh>
        </group>
      )}

      {/* ============================================================
          CHAMBER 04 — CAPSULE SANCTUARY (6 REAL CLOTHES ON PLINTHS)
          ============================================================ */}
      <group>
        {CAPSULE_SHOWCASE.map((item) => (
          <group key={item.slug} position={[item.x, 0.1, item.z]}>
            <Product3DRenderer
              archetype={item.archetype}
              finishKey={item.finishKey}
              colorHex={item.colorHex}
              scale={0.86}
              spinSpeed={0.22}
              onSelect={() => {
                setActiveProduct({
                  slug: item.slug,
                  archetype: item.archetype,
                  finishKey: item.finishKey,
                  colorHex: item.colorHex,
                });
                router.push(`/products/${item.slug}`);
              }}
            />
            <TravertinePlinth position={[0, -1.48, 0]} radius={0.96} height={0.3} />
            <mesh name="khora-beam" position={[0, 3.7, 0]} material={beamMat}>
              <cylinderGeometry args={[0.75, 2.2, 10.4, 24, 1, true]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ============================================================
          CHAMBER 05 — HORIZON TRAVERTINE MONOLITH (z = -72)
          ============================================================ */}
      <group position={[0, 0, -73]}>
        <mesh position={[0, 2.4, 0]}>
          <boxGeometry args={[6.4, 8.2, 0.9]} />
          <meshStandardMaterial
            color="#cbbca8"
            map={travertine?.map}
            bumpMap={travertine?.bumpMap}
            bumpScale={0.025}
            roughness={0.82}
          />
        </mesh>
        <mesh position={[0, 2.4, 0.47]}>
          <boxGeometry args={[0.09, 6.2, 0.04]} />
          <meshStandardMaterial
            color="#d95543"
            emissive="#d95543"
            emissiveIntensity={1.2}
          />
        </mesh>
        <mesh position={[0, -1.2, 4.2]}>
          <boxGeometry args={[4.2, 0.85, 1.4]} />
          <meshStandardMaterial
            color="#d4c7b4"
            map={travertine?.map}
            bumpMap={travertine?.bumpMap}
            bumpScale={0.015}
            roughness={0.78}
          />
        </mesh>
      </group>
    </group>
  );
}
