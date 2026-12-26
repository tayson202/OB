"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useRouter } from "next/navigation";
import * as THREE from "three";
import { createLightBeamMaterial } from "@/engine/shaders";
import {
  getConcreteTextures,
  getFlutedWoodTextures,
  getLimePlasterTextures,
  getTerrazzoFloorTextures,
  getTravertineTextures,
} from "@/engine/textures";
import {
  BacklitDisplayShelving,
  BoutiqueCheckoutCounter,
  BoutiqueMirror,
  CeilingTrackRail,
  DetailedBoutiqueRack,
  FramedLookbookPoster,
  PottedOliveTree,
  ShowroomRug,
  StorefrontWindowView,
} from "@/engine/StoreDetails";
import { Product3DRenderer } from "@/engine/Product3DRenderer";
import { useGlobalSceneStore } from "@/engine/GlobalSceneManager";
import { getWorldPalette } from "@/engine/LightingManager";

const CAPSULE_SHOWCASE = [
  {
    slug: "oxblood-hoodie-10",
    archetype: "hoodie" as const,
    finishKey: "oxblood-burgundy",
    colorHex: "#52141c",
    x: -6.1,
    z: -51.8,
  },
  {
    slug: "utility-cargo-pants-11",
    archetype: "pants" as const,
    finishKey: "utility-black",
    colorHex: "#191a1e",
    x: -3.65,
    z: -54.6,
  },
  {
    slug: "compression-ss-shirt-12",
    archetype: "compression-ss" as const,
    finishKey: "compression-black",
    colorHex: "#17191d",
    x: -1.2,
    z: -56.0,
  },
  {
    slug: "navy-crew-tee-13",
    archetype: "tee" as const,
    finishKey: "navy-jersey",
    colorHex: "#182332",
    x: 1.25,
    z: -56.0,
  },
  {
    slug: "compression-ls-shirt-14",
    archetype: "compression-ls" as const,
    finishKey: "compression-black",
    colorHex: "#17191d",
    x: 3.7,
    z: -54.6,
  },
  {
    slug: "olive-cargo-joggers-15",
    archetype: "jogger" as const,
    finishKey: "khaki-olive",
    colorHex: "#7c6d48",
    x: 6.1,
    z: -51.8,
  },
];

function SunlitDustMotes({ count = 300 }: { count: number }) {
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
        x: (r1 - 0.5) * 18,
        y: r2 * 7 - 0.6,
        z: 6 - r3 * 80,
        speed: 0.08 + (i % 6) * 0.025,
        phase: r1 * Math.PI * 2,
        scale: 0.007 + (i % 3) * 0.003,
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
        p.x + Math.sin(t * p.speed + p.phase) * 0.2,
        p.y + Math.cos(t * p.speed * 0.7 + p.phase) * 0.25,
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
      <meshBasicMaterial color="#fff6e6" transparent opacity={0.22} />
    </instancedMesh>
  );
}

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
        <cylinderGeometry args={[radius, radius * 1.03, height, 64]} />
        <meshStandardMaterial
          color="#d6cab8"
          map={travertine?.map}
          bumpMap={travertine?.bumpMap}
          bumpScale={0.018}
          roughnessMap={travertine?.roughnessMap}
          roughness={0.76}
          metalness={0.03}
        />
      </mesh>
      <mesh position={[0, -height / 2 + 0.018, 0]}>
        <cylinderGeometry args={[radius * 1.035, radius * 1.035, 0.032, 64]} />
        <meshStandardMaterial color="#ae9064" metalness={0.88} roughness={0.3} />
      </mesh>
    </group>
  );
}

export function EnvironmentManager({
  particleCount = 300,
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
  const flutedWood = useMemo(() => getFlutedWoodTextures(), []);
  const plaster = useMemo(() => getLimePlasterTextures(), []);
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
        obj.material.uniforms.uOpacity.value = 0.065;
        obj.material.uniforms.uColor.value.lerp(
          tmpColor.current.set(palette.skylightColor),
          k
        );
      }
    });
  });

  const showInteractiveStudioFocus =
    routeZone === "product" || routeZone === "home";

  const bayZs = [4, -8, -20, -32, -44, -56, -68];
  const skylightZs = [-0.5, -18, -34, -54, -68];

  return (
    <group>
      {/* ============================================================
          1. REAL HONED TERRAZZO FLOOR, TRAVERTINE RUNNER & WOVEN RUGS
          ============================================================ */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.62, -34]} receiveShadow>
        <planeGeometry args={[28, 118]} />
        <meshPhysicalMaterial
          color="#38393c"
          map={terrazzo?.map}
          bumpMap={terrazzo?.bumpMap}
          bumpScale={0.012}
          roughnessMap={terrazzo?.roughnessMap}
          roughness={0.34}
          metalness={0.08}
          clearcoat={0.32}
          clearcoatRoughness={0.38}
        />
      </mesh>

      {/* Warm travertine stone walkway slab */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.608, -34]}>
        <planeGeometry args={[5.8, 102]} />
        <meshStandardMaterial
          color="#cec3b3"
          map={travertine?.map}
          bumpMap={travertine?.bumpMap}
          bumpScale={0.01}
          roughness={0.72}
        />
      </mesh>
      <mesh position={[-2.92, -1.604, -34]}>
        <boxGeometry args={[0.045, 0.01, 102]} />
        <meshStandardMaterial color="#b39467" metalness={0.88} roughness={0.28} />
      </mesh>
      <mesh position={[2.92, -1.604, -34]}>
        <boxGeometry args={[0.045, 0.01, 102]} />
        <meshStandardMaterial color="#b39467" metalness={0.88} roughness={0.28} />
      </mesh>

      {/* Woven Oatmeal Bouclé Showroom Area Rugs */}
      <ShowroomRug position={[1.7, -1.602, -0.5]} width={6.8} depth={6.2} />
      <ShowroomRug position={[-1.4, -1.602, -34]} width={7.2} depth={7.2} />
      <ShowroomRug position={[0, -1.602, -54.5]} width={15.2} depth={8.4} />

      {/* ============================================================
          2. REAL BOUTIQUE WALLS (CONCRETE, LIME PLASTER & FLUTED OAK)
          ============================================================ */}
      <mesh position={[-11.2, 3.6, -34]}>
        <boxGeometry args={[0.8, 11.2, 112]} />
        <meshStandardMaterial
          color="#7a746c"
          map={concrete?.map}
          bumpMap={concrete?.bumpMap}
          bumpScale={0.032}
          roughnessMap={concrete?.roughnessMap}
          roughness={0.9}
        />
      </mesh>
      <mesh position={[11.2, 3.6, -34]}>
        <boxGeometry args={[0.8, 11.2, 112]} />
        <meshStandardMaterial
          color="#7a746c"
          map={concrete?.map}
          bumpMap={concrete?.bumpMap}
          bumpScale={0.032}
          roughnessMap={concrete?.roughnessMap}
          roughness={0.9}
        />
      </mesh>

      {/* Warm Fluted Oak Feature Wall Bays alternating down the showroom */}
      {[-14, -38, -62].map((wz) => (
        <group key={`wood-${wz}`}>
          <mesh position={[-10.72, 2.8, wz]}>
            <boxGeometry args={[0.14, 8.8, 8.5]} />
            <meshStandardMaterial
              map={flutedWood?.map}
              bumpMap={flutedWood?.bumpMap}
              bumpScale={0.032}
              roughnessMap={flutedWood?.roughnessMap}
              roughness={0.76}
            />
          </mesh>
          <mesh position={[10.72, 2.8, wz]}>
            <boxGeometry args={[0.14, 8.8, 8.5]} />
            <meshStandardMaterial
              map={flutedWood?.map}
              bumpMap={flutedWood?.bumpMap}
              bumpScale={0.032}
              roughnessMap={flutedWood?.roughnessMap}
              roughness={0.76}
            />
          </mesh>
        </group>
      ))}

      {/* Back wall framing the floor-to-ceiling Parisian Street Storefront Window */}
      <mesh position={[0, 3.6, -80]}>
        <boxGeometry args={[24, 11.2, 0.9]} />
        <meshStandardMaterial
          map={plaster?.map}
          bumpMap={plaster?.bumpMap}
          bumpScale={0.02}
          roughness={0.92}
        />
      </mesh>
      <StorefrontWindowView
        imageUrl="/images/store-window.jpg"
        position={[0, 2.4, -79.4]}
        width={17.2}
        height={7.8}
      />

      {/* Recessed Bronze Skirting Baseboards */}
      <mesh position={[-10.74, -1.48, -34]}>
        <boxGeometry args={[0.14, 0.28, 112]} />
        <meshStandardMaterial color="#3c3329" metalness={0.55} roughness={0.48} />
      </mesh>
      <mesh position={[10.74, -1.48, -34]}>
        <boxGeometry args={[0.14, 0.28, 112]} />
        <meshStandardMaterial color="#3c3329" metalness={0.55} roughness={0.48} />
      </mesh>

      {/* ============================================================
          3. COFFERED CEILING, COLUMNS, SKYLIGHTS & TRACK LIGHTING
          ============================================================ */}
      <mesh position={[0, 8.8, -34]}>
        <boxGeometry args={[24, 0.8, 112]} />
        <meshStandardMaterial color="#45423e" roughness={0.94} />
      </mesh>

      {bayZs.map((z) => (
        <group key={z} position={[0, 0, z]}>
          <mesh position={[-9.8, 3.6, 0]}>
            <boxGeometry args={[1.15, 10.6, 1.35]} />
            <meshStandardMaterial
              color="#857d72"
              map={concrete?.map}
              bumpMap={concrete?.bumpMap}
              bumpScale={0.025}
              roughness={0.88}
            />
          </mesh>
          <mesh position={[9.8, 3.6, 0]}>
            <boxGeometry args={[1.15, 10.6, 1.35]} />
            <meshStandardMaterial
              color="#857d72"
              map={concrete?.map}
              bumpMap={concrete?.bumpMap}
              bumpScale={0.025}
              roughness={0.88}
            />
          </mesh>
          <mesh position={[0, 8.0, 0]}>
            <boxGeometry args={[21.4, 0.9, 1.25]} />
            <meshStandardMaterial color="#58544e" roughness={0.92} />
          </mesh>
          <mesh position={[-9.18, 2.2, 0]}>
            <boxGeometry args={[0.04, 4.4, 0.06]} />
            <meshStandardMaterial
              color="#ffe9c8"
              emissive="#ffd29c"
              emissiveIntensity={1.35}
            />
          </mesh>
          <mesh position={[9.18, 2.2, 0]}>
            <boxGeometry args={[0.04, 4.4, 0.06]} />
            <meshStandardMaterial
              color="#ffe9c8"
              emissive="#ffd29c"
              emissiveIntensity={1.35}
            />
          </mesh>
        </group>
      ))}

      {/* Physical Ceiling Track Lighting Rails */}
      <CeilingTrackRail position={[0, 7.65, -2]} length={11} spotCount={4} />
      <CeilingTrackRail position={[0, 7.65, -26]} length={12} spotCount={5} />
      <CeilingTrackRail position={[0, 7.65, -34]} length={11} spotCount={4} />
      <CeilingTrackRail position={[0, 7.65, -52]} length={15} spotCount={6} />
      <CeilingTrackRail position={[0, 7.65, -66]} length={12} spotCount={4} />

      {/* Glowing Frosted Museum Skylight Diffuser Panels */}
      {skylightZs.map((z) => (
        <group key={`sky-${z}`} position={[0, 8.32, z]}>
          <mesh>
            <boxGeometry args={[7.8, 0.14, 5.2]} />
            <meshStandardMaterial
              color="#fff8ee"
              emissive="#ffefd8"
              emissiveIntensity={1.28}
              roughness={0.22}
            />
          </mesh>
        </group>
      ))}

      <SunlitDustMotes count={Math.min(particleCount, 320)} />

      {/* ============================================================
          4. REAL LUXURY BOUTIQUE FIXTURES, RACKS, SHELVES & TREES
          ============================================================ */}
      {/* Backlit Shelving Units stocked with folded hoodies, shirts & pants */}
      <BacklitDisplayShelving position={[-10.3, 0, -14]} rotation={[0, Math.PI / 2, 0]} />
      <BacklitDisplayShelving position={[10.3, 0, -14]} rotation={[0, -Math.PI / 2, 0]} />
      <BacklitDisplayShelving position={[-10.3, 0, -38]} rotation={[0, Math.PI / 2, 0]} />
      <BacklitDisplayShelving position={[10.3, 0, -62]} rotation={[0, -Math.PI / 2, 0]} />

      {/* Upgraded Detailed Garment Racks with real hangers & layered clothes */}
      <DetailedBoutiqueRack position={[-8.4, 0, -3]} rotation={[0, Math.PI / 2, 0]} />
      <DetailedBoutiqueRack position={[8.4, 0, -26]} rotation={[0, -Math.PI / 2, 0]} />
      <DetailedBoutiqueRack position={[-8.4, 0, -49]} rotation={[0, Math.PI / 2, 0]} />
      <DetailedBoutiqueRack position={[8.4, 0, -49]} rotation={[0, -Math.PI / 2, 0]} />

      {/* Framed Photorealistic Lookbook Campaign Lightboxes */}
      <FramedLookbookPoster
        imageUrl="/images/store-poster-1.jpg"
        position={[10.68, 2.3, -2]}
        rotation={[0, -Math.PI / 2, 0]}
        width={2.9}
        height={3.9}
      />
      <FramedLookbookPoster
        imageUrl="/images/store-poster-2.jpg"
        position={[-10.68, 2.3, -26]}
        rotation={[0, Math.PI / 2, 0]}
        width={2.9}
        height={3.9}
      />
      <FramedLookbookPoster
        imageUrl="/images/product-burgundy-hoodie.webp"
        position={[10.68, 2.3, -38]}
        rotation={[0, -Math.PI / 2, 0]}
        width={2.4}
        height={3.2}
      />
      <FramedLookbookPoster
        imageUrl="/images/product-black-cargo.jpg"
        position={[-10.68, 2.3, -62]}
        rotation={[0, Math.PI / 2, 0]}
        width={2.4}
        height={3.2}
      />

      {/* Leaning Floor-to-Ceiling Boutique Fitting Mirrors */}
      <BoutiqueMirror position={[8.8, 0.85, -36.5]} rotation={[0.06, -Math.PI / 2 + 0.14, 0]} />
      <BoutiqueMirror position={[-8.8, 0.85, -24.5]} rotation={[0.06, Math.PI / 2 - 0.14, 0]} />

      {/* Potted Architectural Olive Trees in Travertine Planters */}
      <PottedOliveTree position={[-6.8, 0, -9.8]} scale={1.08} />
      <PottedOliveTree position={[6.8, 0, -9.8]} scale={1.0} />
      <PottedOliveTree position={[6.8, 0, -42.5]} scale={1.12} />
      <PottedOliveTree position={[-6.8, 0, -69.5]} scale={1.18} />
      <PottedOliveTree position={[6.8, 0, -69.5]} scale={1.15} />

      {/* Real Fluted-Oak & Travertine Boutique Checkout / Clienteling Counter */}
      <BoutiqueCheckoutCounter position={[5.6, 0, -65.5]} rotation={[0, -0.32, 0]} />

      {/* Travertine Architectural Seating Bench in Atrium */}
      <mesh position={[-5.4, -1.24, -2.5]}>
        <boxGeometry args={[1.3, 0.68, 3.8]} />
        <meshStandardMaterial
          color="#d2c6b6"
          map={travertine?.map}
          bumpMap={travertine?.bumpMap}
          bumpScale={0.015}
          roughness={0.78}
        />
      </mesh>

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
        <TravertinePlinth position={[0, -1.48, 0]} radius={1.44} height={0.32} />
        <mesh name="khora-beam" position={[0, 3.6, 0]} material={beamMat}>
          <cylinderGeometry args={[1.4, 3.8, 10.6, 32, 1, true]} />
        </mesh>
      </group>

      {/* ============================================================
          CHAMBER 02 — MONUMENTAL TRAVERTINE ARCHWAY (z = -18)
          ============================================================ */}
      <group position={[0, 0, -18]}>
        <mesh position={[-6.8, 2.8, 0]}>
          <boxGeometry args={[4.8, 9.2, 1.4]} />
          <meshStandardMaterial
            color="#d0c2af"
            map={travertine?.map}
            bumpMap={travertine?.bumpMap}
            bumpScale={0.024}
            roughness={0.8}
          />
        </mesh>
        <mesh position={[6.8, 2.8, 0]}>
          <boxGeometry args={[4.8, 9.2, 1.4]} />
          <meshStandardMaterial
            color="#d0c2af"
            map={travertine?.map}
            bumpMap={travertine?.bumpMap}
            bumpScale={0.024}
            roughness={0.8}
          />
        </mesh>
        <mesh position={[0, 6.7, 0]}>
          <boxGeometry args={[18.4, 1.9, 1.4]} />
          <meshStandardMaterial
            color="#d0c2af"
            map={travertine?.map}
            bumpMap={travertine?.bumpMap}
            bumpScale={0.024}
            roughness={0.8}
          />
        </mesh>
        <mesh position={[-4.38, 2.0, 0.72]}>
          <boxGeometry args={[0.045, 7.2, 0.04]} />
          <meshStandardMaterial color="#b39467" metalness={0.9} roughness={0.28} />
        </mesh>
        <mesh position={[4.38, 2.0, 0.72]}>
          <boxGeometry args={[0.045, 7.2, 0.04]} />
          <meshStandardMaterial color="#b39467" metalness={0.9} roughness={0.28} />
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
    </group>
  );
}
