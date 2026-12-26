"use client";

import { useMemo } from "react";
import { useTexture } from "@react-three/drei";
import {
  getFlutedWoodTextures,
  getTravertineTextures,
  getWovenRugTextures,
} from "@/engine/textures";

/**
 * Physical Ceiling Track Light Rail with angled matte-black spotlight cans
 * and glowing warm recessed GU10 lenses aimed down into the showroom.
 */
export function CeilingTrackRail({
  position,
  length = 12,
  rotation = [0, 0, 0],
  spotCount = 4,
}: {
  position: [number, number, number];
  length?: number;
  rotation?: [number, number, number];
  spotCount?: number;
}) {
  const spots = Array.from({ length: spotCount }, (_, i) =>
    -length * 0.4 + (i * (length * 0.8)) / Math.max(1, spotCount - 1)
  );
  return (
    <group position={position} rotation={rotation}>
      {/* Suspension rods */}
      <mesh position={[-length * 0.36, 0.35, 0]}>
        <cylinderGeometry args={[0.014, 0.014, 0.7, 8]} />
        <meshStandardMaterial color="#1b1c1f" metalness={0.85} roughness={0.3} />
      </mesh>
      <mesh position={[length * 0.36, 0.35, 0]}>
        <cylinderGeometry args={[0.014, 0.014, 0.7, 8]} />
        <meshStandardMaterial color="#1b1c1f" metalness={0.85} roughness={0.3} />
      </mesh>
      {/* Main matte black track rail */}
      <mesh>
        <boxGeometry args={[length, 0.08, 0.08]} />
        <meshStandardMaterial color="#16171a" metalness={0.75} roughness={0.35} />
      </mesh>
      {/* Angled spotlight heads */}
      {spots.map((sx, idx) => (
        <group
          key={sx}
          position={[sx, -0.14, 0]}
          rotation={[idx % 2 === 0 ? 0.32 : -0.32, 0, idx % 2 === 0 ? -0.18 : 0.18]}
        >
          <mesh>
            <cylinderGeometry args={[0.065, 0.085, 0.24, 16]} />
            <meshStandardMaterial color="#1b1c1f" metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh position={[0, -0.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.062, 16]} />
            <meshStandardMaterial
              color="#fff6e6"
              emissive="#ffdfa8"
              emissiveIntensity={2.2}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Recessed Backlit Wall Display Shelving Unit holding folded clothing stacks
 * (hoodies, shirts, pants) and boutique matte-black archive boxes.
 */
export function BacklitDisplayShelving({
  position,
  rotation = [0, 0, 0],
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
}) {
  const wood = useMemo(() => getFlutedWoodTextures(), []);
  const travertine = useMemo(() => getTravertineTextures(), []);
  const stackColors = [
    ["#52141c", "#52141c", "#2b2c30", "#2b2c30"],
    ["#dcd6cb", "#dcd6cb", "#182332", "#182332"],
    ["#7c6d48", "#7c6d48", "#191a1e", "#191a1e"],
  ];

  return (
    <group position={position} rotation={rotation}>
      {/* Fluted oak backing cabinet */}
      <mesh position={[0, 1.4, -0.22]}>
        <boxGeometry args={[5.4, 5.8, 0.22]} />
        <meshStandardMaterial
          map={wood?.map}
          bumpMap={wood?.bumpMap}
          bumpScale={0.025}
          roughnessMap={wood?.roughnessMap}
          roughness={0.78}
        />
      </mesh>
      {/* Matte black architectural steel outer frame */}
      <mesh position={[-2.74, 1.4, 0]}>
        <boxGeometry args={[0.1, 6.0, 0.72]} />
        <meshStandardMaterial color="#18191c" metalness={0.75} roughness={0.35} />
      </mesh>
      <mesh position={[2.74, 1.4, 0]}>
        <boxGeometry args={[0.1, 6.0, 0.72]} />
        <meshStandardMaterial color="#18191c" metalness={0.75} roughness={0.35} />
      </mesh>
      <mesh position={[0, 4.38, 0]}>
        <boxGeometry args={[5.58, 0.1, 0.72]} />
        <meshStandardMaterial color="#18191c" metalness={0.75} roughness={0.35} />
      </mesh>

      {/* Low travertine credenza base cabinet */}
      <mesh position={[0, -1.0, 0.18]}>
        <boxGeometry args={[5.38, 1.24, 0.88]} />
        <meshStandardMaterial
          map={travertine?.map}
          bumpMap={travertine?.bumpMap}
          bumpScale={0.014}
          roughness={0.78}
        />
      </mesh>

      {/* 3 Illuminated Floating Shelves with Folded Garment Stacks */}
      {[0.35, 1.65, 2.95].map((sy, si) => (
        <group key={sy} position={[0, sy, 0.08]}>
          {/* Shelf slab */}
          <mesh>
            <boxGeometry args={[5.32, 0.08, 0.6]} />
            <meshStandardMaterial
              map={travertine?.map}
              roughness={0.74}
              color="#d6cab8"
            />
          </mesh>
          {/* Warm hidden recessed LED strip beneath shelf */}
          <mesh position={[0, -0.048, -0.22]}>
            <boxGeometry args={[5.1, 0.018, 0.04]} />
            <meshStandardMaterial
              color="#fff4de"
              emissive="#ffd79a"
              emissiveIntensity={1.6}
            />
          </mesh>

          {/* Folded Clothing Stacks */}
          {stackColors.map((colors, ci) => {
            const sx = -1.65 + ci * 1.15;
            return (
              <group key={ci} position={[sx, 0.04, 0]}>
                {colors.map((hex, li) => (
                  <mesh key={li} position={[0, 0.04 + li * 0.075, (li % 2) * 0.01]}>
                    <boxGeometry args={[0.68, 0.068, 0.44]} />
                    <meshStandardMaterial color={hex} roughness={0.94} />
                  </mesh>
                ))}
              </group>
            );
          })}

          {/* Boutique Matte-Black Archive Shoe / Accessory Boxes */}
          <mesh position={[1.75, 0.16 + (si % 2) * 0.04, 0]}>
            <boxGeometry args={[0.56, 0.24, 0.36]} />
            <meshStandardMaterial color="#18191d" roughness={0.62} />
          </mesh>
          <mesh position={[1.75, 0.28 + (si % 2) * 0.04, 0.185]}>
            <boxGeometry args={[0.24, 0.03, 0.01]} />
            <meshStandardMaterial color="#c4a678" metalness={0.85} roughness={0.3} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Real Flagship Clienteling & Checkout Counter
 * Fluted oak monolith base, travertine countertop, brass tray, POS stand & glowing lamp
 */
export function BoutiqueCheckoutCounter({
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
      {/* Fluted oak base body */}
      <mesh position={[0, -0.78, 0]}>
        <boxGeometry args={[4.4, 1.56, 1.15]} />
        <meshStandardMaterial
          map={wood?.map}
          bumpMap={wood?.bumpMap}
          bumpScale={0.03}
          roughness={0.76}
        />
      </mesh>
      {/* Brushed brass kickplate */}
      <mesh position={[0, -1.52, 0]}>
        <boxGeometry args={[4.44, 0.08, 1.19]} />
        <meshStandardMaterial color="#b09164" metalness={0.88} roughness={0.3} />
      </mesh>
      {/* Thick honed Roman travertine countertop */}
      <mesh position={[0, 0.08, 0]}>
        <boxGeometry args={[4.6, 0.18, 1.32]} />
        <meshStandardMaterial
          map={travertine?.map}
          bumpMap={travertine?.bumpMap}
          bumpScale={0.015}
          roughness={0.7}
        />
      </mesh>

      {/* Architectural Mushroom Brass Table Lamp */}
      <group position={[-1.55, 0.17, 0]}>
        <mesh position={[0, 0.24, 0]}>
          <cylinderGeometry args={[0.04, 0.06, 0.48, 16]} />
          <meshStandardMaterial color="#b39264" metalness={0.9} roughness={0.26} />
        </mesh>
        <mesh position={[0, 0.5, 0]}>
          <sphereGeometry args={[0.24, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          <meshStandardMaterial color="#b39264" metalness={0.88} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.42, 0]}>
          <sphereGeometry args={[0.09, 16, 16]} />
          <meshStandardMaterial
            color="#fff2d6"
            emissive="#ffd693"
            emissiveIntensity={2.0}
          />
        </mesh>
      </group>

      {/* Minimalist Sleek Aluminum POS Tablet Stand */}
      <group position={[0.4, 0.17, -0.05]}>
        <mesh position={[0, 0.18, 0]}>
          <boxGeometry args={[0.06, 0.36, 0.08]} />
          <meshStandardMaterial color="#25272c" metalness={0.8} roughness={0.32} />
        </mesh>
        <mesh position={[0, 0.38, 0.05]} rotation={[-0.35, 0, 0]}>
          <boxGeometry args={[0.44, 0.3, 0.024]} />
          <meshStandardMaterial color="#18191c" metalness={0.7} roughness={0.28} />
        </mesh>
      </group>

      {/* Folded Boutique Shopping Bags & Brass Card Tray */}
      <mesh position={[1.45, 0.2, 0.12]}>
        <boxGeometry args={[0.42, 0.03, 0.28]} />
        <meshStandardMaterial color="#a6885b" metalness={0.9} roughness={0.3} />
      </mesh>
    </group>
  );
}

/**
 * Framed Photorealistic Luxury Fashion Lookbook Poster mounted on gallery wall
 */
export function FramedLookbookPoster({
  imageUrl,
  position,
  rotation = [0, 0, 0],
  width = 2.6,
  height = 3.4,
}: {
  imageUrl: string;
  position: [number, number, number];
  rotation?: [number, number, number];
  width?: number;
  height?: number;
}) {
  const texture = useTexture(imageUrl);
  return (
    <group position={position} rotation={rotation}>
      {/* Matte black aluminum outer gallery frame */}
      <mesh position={[0, 0, -0.05]}>
        <boxGeometry args={[width + 0.16, height + 0.16, 0.1]} />
        <meshStandardMaterial color="#16171a" metalness={0.75} roughness={0.32} />
      </mesh>
      {/* Crisp photographic print */}
      <mesh position={[0, 0, 0.01]}>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial map={texture} roughness={0.48} metalness={0.04} />
      </mesh>
      {/* Overhead museum picture light bar */}
      <mesh position={[0, height / 2 + 0.18, 0.18]}>
        <boxGeometry args={[width * 0.55, 0.04, 0.05]} />
        <meshStandardMaterial
          color="#fff1d8"
          emissive="#ffdca2"
          emissiveIntensity={1.5}
        />
      </mesh>
    </group>
  );
}

/**
 * Floor-to-Ceiling Black Steel Boutique Window framing the sunlit Parisian street view
 */
export function StorefrontWindowView({
  imageUrl,
  position,
  width = 16.5,
  height = 7.6,
}: {
  imageUrl: string;
  position: [number, number, number];
  width?: number;
  height?: number;
}) {
  const texture = useTexture(imageUrl);
  return (
    <group position={position}>
      {/* Real daylight exterior photo glowing softly behind glass mullions */}
      <mesh position={[0, 0, -0.1]}>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial
          map={texture}
          emissive="#fff6ea"
          emissiveMap={texture}
          emissiveIntensity={0.62}
          roughness={0.3}
        />
      </mesh>
      {/* Black-steel architectural window mullions */}
      {[-width / 2, -width / 4, 0, width / 4, width / 2].map((mx) => (
        <mesh key={mx} position={[mx, 0, 0]}>
          <boxGeometry args={[0.14, height + 0.2, 0.24]} />
          <meshStandardMaterial color="#18191d" metalness={0.82} roughness={0.28} />
        </mesh>
      ))}
      <mesh position={[0, height / 2, 0]}>
        <boxGeometry args={[width + 0.2, 0.18, 0.24]} />
        <meshStandardMaterial color="#18191d" metalness={0.82} roughness={0.28} />
      </mesh>
      <mesh position={[0, 1.3, 0]}>
        <boxGeometry args={[width + 0.2, 0.1, 0.2]} />
        <meshStandardMaterial color="#18191d" metalness={0.82} roughness={0.28} />
      </mesh>
    </group>
  );
}

/**
 * Architectural Potted Olive / Ficus Tree inside a Travertine Planter
 */
export function PottedOliveTree({
  position,
  scale = 1,
}: {
  position: [number, number, number];
  scale?: number;
}) {
  const travertine = useMemo(() => getTravertineTextures(), []);
  const canopyOffsets: [number, number, number, number][] = [
    [0, 1.65, 0, 0.56],
    [-0.42, 1.38, 0.25, 0.44],
    [0.44, 1.44, -0.22, 0.48],
    [-0.22, 1.92, -0.24, 0.42],
    [0.24, 1.88, 0.28, 0.4],
  ];
  return (
    <group position={position} scale={scale}>
      {/* Travertine cylinder planter */}
      <mesh position={[0, -1.06, 0]}>
        <cylinderGeometry args={[0.56, 0.48, 1.12, 32]} />
        <meshStandardMaterial
          map={travertine?.map}
          bumpMap={travertine?.bumpMap}
          bumpScale={0.015}
          roughness={0.82}
        />
      </mesh>
      {/* Dark soil bed */}
      <mesh position={[0, -0.52, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.52, 24]} />
        <meshStandardMaterial color="#2a221a" roughness={0.98} />
      </mesh>
      {/* Sculpted curved main trunk */}
      <mesh position={[0, 0.42, 0]} rotation={[0.04, 0, 0.08]}>
        <cylinderGeometry args={[0.055, 0.095, 1.95, 12]} />
        <meshStandardMaterial color="#4e3d2f" roughness={0.92} />
      </mesh>
      <mesh position={[-0.22, 0.92, 0.12]} rotation={[0.25, 0, 0.55]}>
        <cylinderGeometry args={[0.032, 0.05, 0.9, 10]} />
        <meshStandardMaterial color="#4e3d2f" roughness={0.92} />
      </mesh>
      <mesh position={[0.24, 0.96, -0.1]} rotation={[-0.2, 0, -0.52]}>
        <cylinderGeometry args={[0.032, 0.05, 0.95, 10]} />
        <meshStandardMaterial color="#4e3d2f" roughness={0.92} />
      </mesh>
      {/* Layered muted olive-sage foliage */}
      {canopyOffsets.map(([cx, cy, cz, cr], idx) => (
        <mesh key={idx} position={[cx, cy, cz]} scale={[1.15, 0.72, 1.05]}>
          <dodecahedronGeometry args={[cr, 1]} />
          <meshStandardMaterial
            color={idx % 2 === 0 ? "#4f5e42" : "#5e6d4e"}
            roughness={0.86}
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Woven Oatmeal Boucle Showroom Rug anchored under display plinths
 */
export function ShowroomRug({
  position,
  width = 8.5,
  depth = 7.2,
}: {
  position: [number, number, number];
  width?: number;
  depth?: number;
}) {
  const rug = useMemo(() => getWovenRugTextures(), []);
  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[width, depth]} />
      <meshStandardMaterial
        map={rug?.map}
        bumpMap={rug?.bumpMap}
        bumpScale={0.018}
        roughnessMap={rug?.roughnessMap}
        roughness={0.96}
      />
    </mesh>
  );
}

/**
 * Upgraded Real Boutique Garment Rack with real triangular hangers & layered clothes
 */
export function DetailedBoutiqueRack({
  position,
  rotation = [0, 0, 0],
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
}) {
  const garments = [
    { hex: "#52141c", h: 1.5, w: 0.16, d: 0.56 }, // Oxblood Hoodie
    { hex: "#191a1e", h: 1.9, w: 0.14, d: 0.52 }, // Black Cargo / Coat
    { hex: "#182332", h: 1.38, w: 0.12, d: 0.54 }, // Navy Tee
    { hex: "#dcd6cb", h: 1.48, w: 0.14, d: 0.54 }, // Bone Shirt
    { hex: "#7c6d48", h: 1.72, w: 0.15, d: 0.52 }, // Khaki Olive Cargo
    { hex: "#2b2c30", h: 1.52, w: 0.16, d: 0.56 }, // Charcoal Hoodie
  ];

  return (
    <group position={position} rotation={rotation}>
      {/* Heavy stone plinth feet */}
      <mesh position={[-2.05, -1.52, 0]}>
        <boxGeometry args={[0.38, 0.16, 0.62]} />
        <meshStandardMaterial color="#252422" roughness={0.6} metalness={0.4} />
      </mesh>
      <mesh position={[2.05, -1.52, 0]}>
        <boxGeometry args={[0.38, 0.16, 0.62]} />
        <meshStandardMaterial color="#252422" roughness={0.6} metalness={0.4} />
      </mesh>
      {/* Brushed steel uprights & crossbar */}
      <mesh position={[-2.05, 0.02, 0]}>
        <cylinderGeometry args={[0.024, 0.024, 3.0, 12]} />
        <meshStandardMaterial color="#b4b8bf" metalness={0.92} roughness={0.22} />
      </mesh>
      <mesh position={[2.05, 0.02, 0]}>
        <cylinderGeometry args={[0.024, 0.024, 3.0, 12]} />
        <meshStandardMaterial color="#b4b8bf" metalness={0.92} roughness={0.22} />
      </mesh>
      <mesh position={[0, 1.5, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.024, 0.024, 4.18, 14]} />
        <meshStandardMaterial color="#c6cbd2" metalness={0.94} roughness={0.18} />
      </mesh>

      {/* Real Clothes on Wooden Hangers */}
      {garments.map((g, i) => {
        const hx = -1.45 + i * 0.58;
        return (
          <group key={i} position={[hx, 0.55, 0]} rotation={[0, 0.12, 0]}>
            {/* Wire hook */}
            <mesh position={[0, 0.88, 0]}>
              <torusGeometry args={[0.04, 0.007, 8, 16, Math.PI]} />
              <meshStandardMaterial color="#c6cbd2" metalness={0.94} roughness={0.2} />
            </mesh>
            {/* Sloped wood hanger bar */}
            <mesh position={[0, 0.78, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.018, 0.018, g.d + 0.06, 10]} />
              <meshStandardMaterial color="#5c422c" roughness={0.7} />
            </mesh>
            {/* Sculpted draped cloth body + shoulder rounding */}
            <mesh position={[0, 0.75 - g.h / 2, 0]}>
              <boxGeometry args={[g.w, g.h, g.d]} />
              <meshStandardMaterial color={g.hex} roughness={0.92} metalness={0.02} />
            </mesh>
            <mesh position={[0, 0.72 - g.h / 2, 0]}>
              <cylinderGeometry args={[g.w * 0.55, g.w * 0.72, g.h * 0.96, 12]} />
              <meshStandardMaterial color={g.hex} roughness={0.92} metalness={0.02} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

/**
 * Leaning Floor-to-Ceiling Boutique Fitting Mirror in matte black steel frame
 */
export function BoutiqueMirror({
  position,
  rotation = [0, 0, 0],
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
}) {
  return (
    <group position={position} rotation={rotation}>
      <mesh>
        <boxGeometry args={[1.95, 4.9, 0.1]} />
        <meshStandardMaterial color="#18191c" metalness={0.82} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0, 0.056]}>
        <planeGeometry args={[1.76, 4.72]} />
        <meshPhysicalMaterial
          color="#c8d0d8"
          metalness={0.96}
          roughness={0.06}
          clearcoat={1.0}
          clearcoatRoughness={0.04}
        />
      </mesh>
    </group>
  );
}
