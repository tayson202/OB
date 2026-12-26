import * as THREE from "three";

const pbrCache = new Map<string, { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture }>();

function pseudoRand(seed: number) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/**
 * Generates seamless-looking architectural Board-Formed Concrete PBR textures
 * with subtle aggregate noise, vertical formwork seams, and tie-rod dimples.
 */
export function getConcreteTextures() {
  const key = "concrete-v1";
  const cached = pbrCache.get(key);
  if (cached) return cached;
  if (typeof document === "undefined") return null;

  const size = 512;
  const colorCanvas = document.createElement("canvas");
  const bumpCanvas = document.createElement("canvas");
  const roughCanvas = document.createElement("canvas");
  colorCanvas.width = bumpCanvas.width = roughCanvas.width = size;
  colorCanvas.height = bumpCanvas.height = roughCanvas.height = size;

  const cCtx = colorCanvas.getContext("2d")!;
  const bCtx = bumpCanvas.getContext("2d")!;
  const rCtx = roughCanvas.getContext("2d")!;

  cCtx.fillStyle = "#484846";
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = "#c8c8c8";
  rCtx.fillRect(0, 0, size, size);

  // Subtle horizontal pouring mottling
  for (let i = 0; i < 65; i++) {
    const x = pseudoRand(i * 3.1) * size;
    const y = pseudoRand(i * 7.3) * size;
    const w = 60 + pseudoRand(i * 11.2) * 180;
    const h = 30 + pseudoRand(i * 5.7) * 90;
    const shade = 60 + Math.floor(pseudoRand(i * 13.7) * 32);
    cCtx.fillStyle = `rgba(${shade}, ${shade - 1}, ${shade - 3}, 0.14)`;
    cCtx.fillRect(x, y, w, h);

    const rShade = 175 + Math.floor(pseudoRand(i * 19.3) * 55);
    rCtx.fillStyle = `rgba(${rShade},${rShade},${rShade},0.18)`;
    rCtx.fillRect(x, y, w, h);
  }

  // Fine mineral aggregate speckle
  for (let i = 0; i < 4800; i++) {
    const x = pseudoRand(i * 1.37) * size;
    const y = pseudoRand(i * 2.91) * size;
    const v = 52 + Math.floor(pseudoRand(i * 4.13) * 56);
    cCtx.fillStyle = `rgba(${v},${v},${v - 2},0.22)`;
    cCtx.fillRect(x, y, 2, 2);

    const bv = 100 + Math.floor(pseudoRand(i * 6.07) * 60);
    bCtx.fillStyle = `rgba(${bv},${bv},${bv},0.35)`;
    bCtx.fillRect(x, y, 2, 2);
  }

  // Architectural panel seams
  cCtx.strokeStyle = "rgba(28, 28, 27, 0.55)";
  cCtx.lineWidth = 2;
  bCtx.strokeStyle = "rgba(40, 40, 40, 0.9)";
  bCtx.lineWidth = 3;
  for (let x = 0; x <= size; x += 256) {
    cCtx.beginPath();
    cCtx.moveTo(x, 0);
    cCtx.lineTo(x, size);
    cCtx.stroke();
    bCtx.beginPath();
    bCtx.moveTo(x, 0);
    bCtx.lineTo(x, size);
    bCtx.stroke();
  }
  for (let y = 0; y <= size; y += 256) {
    cCtx.beginPath();
    cCtx.moveTo(0, y);
    cCtx.lineTo(size, y);
    cCtx.stroke();
    bCtx.beginPath();
    bCtx.moveTo(0, y);
    bCtx.lineTo(size, y);
    bCtx.stroke();
  }

  // Tie-rod dimples (classic Tadao Ando gallery concrete signature)
  const holes = [
    [48, 48], [208, 48], [304, 48], [464, 48],
    [48, 208], [208, 208], [304, 208], [464, 208],
    [48, 304], [208, 304], [304, 304], [464, 304],
    [48, 464], [208, 464], [304, 464], [464, 464],
  ];
  for (const [hx, hy] of holes) {
    cCtx.fillStyle = "rgba(26, 26, 25, 0.6)";
    cCtx.beginPath();
    cCtx.arc(hx, hy, 4, 0, Math.PI * 2);
    cCtx.fill();
    bCtx.fillStyle = "#222222";
    bCtx.beginPath();
    bCtx.arc(hx, hy, 5, 0, Math.PI * 2);
    bCtx.fill();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  for (const t of [map, bumpMap, roughnessMap]) {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3, 2);
    t.needsUpdate = true;
  }
  map.colorSpace = THREE.SRGBColorSpace;

  const pack = { map, bumpMap, roughnessMap };
  pbrCache.set(key, pack);
  return pack;
}

/**
 * Honed Dark Basalt / Terrazzo Gallery Floor PBR Textures
 */
export function getTerrazzoFloorTextures() {
  const key = "terrazzo-floor-v1";
  const cached = pbrCache.get(key);
  if (cached) return cached;
  if (typeof document === "undefined") return null;

  const size = 512;
  const colorCanvas = document.createElement("canvas");
  const bumpCanvas = document.createElement("canvas");
  const roughCanvas = document.createElement("canvas");
  colorCanvas.width = bumpCanvas.width = roughCanvas.width = size;
  colorCanvas.height = bumpCanvas.height = roughCanvas.height = size;

  const cCtx = colorCanvas.getContext("2d")!;
  const bCtx = bumpCanvas.getContext("2d")!;
  const rCtx = roughCanvas.getContext("2d")!;

  cCtx.fillStyle = "#242528";
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#888888";
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = "#6e6e6e";
  rCtx.fillRect(0, 0, size, size);

  // Subtle large stone slab tonal differences
  const slabs = [
    [0, 0, 256, 256, "#28292c"],
    [256, 0, 256, 256, "#232427"],
    [0, 256, 256, 256, "#222326"],
    [256, 256, 256, 256, "#292a2e"],
  ] as const;
  for (const [x, y, w, h, color] of slabs) {
    cCtx.fillStyle = color;
    cCtx.fillRect(x, y, w, h);
  }

  // Natural terrazzo mineral flecks
  const fleckColors = ["#4d4a45", "#6e665c", "#18191b", "#393c42", "#8e8375"];
  for (let i = 0; i < 3600; i++) {
    const x = pseudoRand(i * 5.13) * size;
    const y = pseudoRand(i * 2.17) * size;
    const r = 0.8 + pseudoRand(i * 9.31) * 2.6;
    cCtx.fillStyle = fleckColors[i % fleckColors.length];
    cCtx.globalAlpha = 0.35;
    cCtx.beginPath();
    cCtx.arc(x, y, r, 0, Math.PI * 2);
    cCtx.fill();

    const rv = 70 + Math.floor(pseudoRand(i * 7.7) * 70);
    rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
    rCtx.globalAlpha = 0.25;
    rCtx.fillRect(x, y, r * 2, r * 2);
  }
  cCtx.globalAlpha = 1;
  rCtx.globalAlpha = 1;

  // Crisp honed stone tile grout lines
  cCtx.strokeStyle = "#121315";
  cCtx.lineWidth = 2;
  bCtx.strokeStyle = "#303030";
  bCtx.lineWidth = 3;
  rCtx.strokeStyle = "#e0e0e0";
  rCtx.lineWidth = 3;
  for (const pos of [0, 256]) {
    for (const ctx of [cCtx, bCtx, rCtx]) {
      ctx.beginPath();
      ctx.moveTo(pos, 0);
      ctx.lineTo(pos, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, pos);
      ctx.lineTo(size, pos);
      ctx.stroke();
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  for (const t of [map, bumpMap, roughnessMap]) {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(14, 22);
    t.needsUpdate = true;
  }
  map.colorSpace = THREE.SRGBColorSpace;

  const pack = { map, bumpMap, roughnessMap };
  pbrCache.set(key, pack);
  return pack;
}

/**
 * Honed Warm Roman Travertine PBR Textures for Plinths & Monoliths
 */
export function getTravertineTextures() {
  const key = "travertine-v1";
  const cached = pbrCache.get(key);
  if (cached) return cached;
  if (typeof document === "undefined") return null;

  const size = 512;
  const colorCanvas = document.createElement("canvas");
  const bumpCanvas = document.createElement("canvas");
  const roughCanvas = document.createElement("canvas");
  colorCanvas.width = bumpCanvas.width = roughCanvas.width = size;
  colorCanvas.height = bumpCanvas.height = roughCanvas.height = size;

  const cCtx = colorCanvas.getContext("2d")!;
  const bCtx = bumpCanvas.getContext("2d")!;
  const rCtx = roughCanvas.getContext("2d")!;

  cCtx.fillStyle = "#cfc3b2";
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#8c8c8c";
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = "#b8b8b8";
  rCtx.fillRect(0, 0, size, size);

  // Horizontal sedimentary veining
  for (let y = 0; y < size; y += 2) {
    const wave =
      Math.sin(y * 0.09) * 14 +
      Math.sin(y * 0.27) * 7 +
      (pseudoRand(y * 3.3) - 0.5) * 12;
    const r = Math.min(240, Math.max(120, Math.round(206 + wave)));
    const g = Math.min(230, Math.max(110, Math.round(192 + wave * 0.92)));
    const b = Math.min(215, Math.max(96, Math.round(174 + wave * 0.85)));
    cCtx.fillStyle = `rgb(${r},${g},${b})`;
    cCtx.fillRect(0, y, size, 2);

    const bv = Math.min(220, Math.max(80, Math.round(135 + wave * 1.5)));
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(0, y, size, 2);
  }

  // Travertine pores
  for (let i = 0; i < 900; i++) {
    const x = pseudoRand(i * 4.4) * size;
    const y = pseudoRand(i * 8.1) * size;
    const w = 4 + pseudoRand(i * 2.2) * 18;
    cCtx.fillStyle = "rgba(130, 114, 96, 0.25)";
    cCtx.fillRect(x, y, w, 1.5);
    bCtx.fillStyle = "rgba(55, 55, 55, 0.5)";
    bCtx.fillRect(x, y, w, 1.5);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  for (const t of [map, bumpMap, roughnessMap]) {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2, 1.5);
    t.needsUpdate = true;
  }
  map.colorSpace = THREE.SRGBColorSpace;

  const pack = { map, bumpMap, roughnessMap };
  pbrCache.set(key, pack);
  return pack;
}
