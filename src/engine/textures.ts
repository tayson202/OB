import * as THREE from "three";

interface PbrPack {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

const pbrCache = new Map<string, PbrPack>();

function pseudoRand(seed: number) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function finalizePack(
  key: string,
  colorCanvas: HTMLCanvasElement,
  bumpCanvas: HTMLCanvasElement,
  roughCanvas: HTMLCanvasElement,
  rx: number,
  ry: number
): PbrPack {
  const map = new THREE.CanvasTexture(colorCanvas);
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  for (const t of [map, bumpMap, roughnessMap]) {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    t.needsUpdate = true;
  }
  map.colorSpace = THREE.SRGBColorSpace;
  const pack = { map, bumpMap, roughnessMap };
  pbrCache.set(key, pack);
  return pack;
}

export function getConcreteTextures(): PbrPack | null {
  const key = "concrete-v1";
  const cached = pbrCache.get(key);
  if (cached) return cached;
  if (typeof document === "undefined") return null;

  const size = 512;
  const cC = document.createElement("canvas");
  const bC = document.createElement("canvas");
  const rC = document.createElement("canvas");
  cC.width = bC.width = rC.width = size;
  cC.height = bC.height = rC.height = size;
  const cCtx = cC.getContext("2d")!;
  const bCtx = bC.getContext("2d")!;
  const rCtx = rC.getContext("2d")!;

  cCtx.fillStyle = "#5b5853";
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = "#c8c8c8";
  rCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 65; i++) {
    const x = pseudoRand(i * 3.1) * size;
    const y = pseudoRand(i * 7.3) * size;
    const w = 60 + pseudoRand(i * 11.2) * 180;
    const h = 30 + pseudoRand(i * 5.7) * 90;
    const shade = 75 + Math.floor(pseudoRand(i * 13.7) * 32);
    cCtx.fillStyle = `rgba(${shade}, ${shade - 2}, ${shade - 5}, 0.14)`;
    cCtx.fillRect(x, y, w, h);
    const rs = 175 + Math.floor(pseudoRand(i * 19.3) * 55);
    rCtx.fillStyle = `rgba(${rs},${rs},${rs},0.18)`;
    rCtx.fillRect(x, y, w, h);
  }
  for (let i = 0; i < 4200; i++) {
    const x = pseudoRand(i * 1.37) * size;
    const y = pseudoRand(i * 2.91) * size;
    const v = 64 + Math.floor(pseudoRand(i * 4.13) * 56);
    cCtx.fillStyle = `rgba(${v},${v},${v - 2},0.2)`;
    cCtx.fillRect(x, y, 2, 2);
    const bv = 100 + Math.floor(pseudoRand(i * 6.07) * 60);
    bCtx.fillStyle = `rgba(${bv},${bv},${bv},0.35)`;
    bCtx.fillRect(x, y, 2, 2);
  }
  cCtx.strokeStyle = "rgba(32, 31, 29, 0.5)";
  cCtx.lineWidth = 2;
  bCtx.strokeStyle = "rgba(40, 40, 40, 0.9)";
  bCtx.lineWidth = 3;
  for (const pos of [0, 256, 512]) {
    cCtx.beginPath(); cCtx.moveTo(pos, 0); cCtx.lineTo(pos, size); cCtx.stroke();
    cCtx.beginPath(); cCtx.moveTo(0, pos); cCtx.lineTo(size, pos); cCtx.stroke();
    bCtx.beginPath(); bCtx.moveTo(pos, 0); bCtx.lineTo(pos, size); bCtx.stroke();
    bCtx.beginPath(); bCtx.moveTo(0, pos); bCtx.lineTo(size, pos); bCtx.stroke();
  }
  for (const hx of [48, 208, 304, 464]) {
    for (const hy of [48, 208, 304, 464]) {
      cCtx.fillStyle = "rgba(28,28,26,0.55)";
      cCtx.beginPath(); cCtx.arc(hx, hy, 4, 0, Math.PI * 2); cCtx.fill();
      bCtx.fillStyle = "#222222";
      bCtx.beginPath(); bCtx.arc(hx, hy, 5, 0, Math.PI * 2); bCtx.fill();
    }
  }
  return finalizePack(key, cC, bC, rC, 3, 2);
}

export function getTerrazzoFloorTextures(): PbrPack | null {
  const key = "terrazzo-floor-v1";
  const cached = pbrCache.get(key);
  if (cached) return cached;
  if (typeof document === "undefined") return null;

  const size = 512;
  const cC = document.createElement("canvas");
  const bC = document.createElement("canvas");
  const rC = document.createElement("canvas");
  cC.width = bC.width = rC.width = size;
  cC.height = bC.height = rC.height = size;
  const cCtx = cC.getContext("2d")!;
  const bCtx = bC.getContext("2d")!;
  const rCtx = rC.getContext("2d")!;

  cCtx.fillStyle = "#2a2b2e";
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#888888";
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = "#686868";
  rCtx.fillRect(0, 0, size, size);

  const fleckColors = ["#524d46", "#7a7064", "#1b1c1e", "#3e4147", "#968a7a"];
  for (let i = 0; i < 3600; i++) {
    const x = pseudoRand(i * 5.13) * size;
    const y = pseudoRand(i * 2.17) * size;
    const r = 0.8 + pseudoRand(i * 9.31) * 2.8;
    cCtx.fillStyle = fleckColors[i % fleckColors.length];
    cCtx.globalAlpha = 0.36;
    cCtx.beginPath(); cCtx.arc(x, y, r, 0, Math.PI * 2); cCtx.fill();
  }
  cCtx.globalAlpha = 1;
  cCtx.strokeStyle = "#161719";
  cCtx.lineWidth = 2;
  bCtx.strokeStyle = "#303030";
  bCtx.lineWidth = 3;
  rCtx.strokeStyle = "#dcdcdc";
  rCtx.lineWidth = 3;
  for (const pos of [0, 256]) {
    for (const ctx of [cCtx, bCtx, rCtx]) {
      ctx.beginPath(); ctx.moveTo(pos, 0); ctx.lineTo(pos, size); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, pos); ctx.lineTo(size, pos); ctx.stroke();
    }
  }
  return finalizePack(key, cC, bC, rC, 14, 22);
}

export function getTravertineTextures(): PbrPack | null {
  const key = "travertine-v1";
  const cached = pbrCache.get(key);
  if (cached) return cached;
  if (typeof document === "undefined") return null;

  const size = 512;
  const cC = document.createElement("canvas");
  const bC = document.createElement("canvas");
  const rC = document.createElement("canvas");
  cC.width = bC.width = rC.width = size;
  cC.height = bC.height = rC.height = size;
  const cCtx = cC.getContext("2d")!;
  const bCtx = bC.getContext("2d")!;
  const rCtx = rC.getContext("2d")!;

  rCtx.fillStyle = "#b8b8b8";
  rCtx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y += 2) {
    const wave =
      Math.sin(y * 0.09) * 14 +
      Math.sin(y * 0.27) * 7 +
      (pseudoRand(y * 3.3) - 0.5) * 12;
    const r = Math.min(242, Math.max(130, Math.round(212 + wave)));
    const g = Math.min(232, Math.max(118, Math.round(199 + wave * 0.92)));
    const b = Math.min(218, Math.max(102, Math.round(180 + wave * 0.85)));
    cCtx.fillStyle = `rgb(${r},${g},${b})`;
    cCtx.fillRect(0, y, size, 2);
    const bv = Math.min(220, Math.max(80, Math.round(135 + wave * 1.5)));
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(0, y, size, 2);
  }
  for (let i = 0; i < 900; i++) {
    const x = pseudoRand(i * 4.4) * size;
    const y = pseudoRand(i * 8.1) * size;
    const w = 4 + pseudoRand(i * 2.2) * 18;
    cCtx.fillStyle = "rgba(130, 114, 96, 0.24)";
    cCtx.fillRect(x, y, w, 1.5);
    bCtx.fillStyle = "rgba(55, 55, 55, 0.48)";
    bCtx.fillRect(x, y, w, 1.5);
  }
  return finalizePack(key, cC, bC, rC, 2, 1.5);
}

export function getFlutedWoodTextures(): PbrPack | null {
  const key = "fluted-wood-v1";
  const cached = pbrCache.get(key);
  if (cached) return cached;
  if (typeof document === "undefined") return null;

  const size = 512;
  const cC = document.createElement("canvas");
  const bC = document.createElement("canvas");
  const rC = document.createElement("canvas");
  cC.width = bC.width = rC.width = size;
  cC.height = bC.height = rC.height = size;
  const cCtx = cC.getContext("2d")!;
  const bCtx = bC.getContext("2d")!;
  const rCtx = rC.getContext("2d")!;

  const slatWidth = 16;
  for (let x = 0; x < size; x++) {
    const pos = x % slatWidth;
    if (pos < 4) {
      cCtx.fillStyle = "#1d150f"; cCtx.fillRect(x, 0, 1, size);
      bCtx.fillStyle = "#181818"; bCtx.fillRect(x, 0, 1, size);
      rCtx.fillStyle = "#e0e0e0"; rCtx.fillRect(x, 0, 1, size);
    } else {
      const curve = Math.sin(((pos - 4) / (slatWidth - 4)) * Math.PI);
      const shift = (pseudoRand(Math.floor(x / slatWidth) * 19.7) - 0.5) * 20;
      const r = Math.min(210, Math.max(60, Math.round(108 + curve * 36 + shift)));
      const g = Math.min(180, Math.max(45, Math.round(79 + curve * 28 + shift * 0.8)));
      const b = Math.min(145, Math.max(32, Math.round(56 + curve * 19 + shift * 0.6)));
      cCtx.fillStyle = `rgb(${r},${g},${b})`; cCtx.fillRect(x, 0, 1, size);
      const bv = Math.round(90 + curve * 145);
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`; bCtx.fillRect(x, 0, 1, size);
      const rv = Math.round(180 - curve * 38);
      rCtx.fillStyle = `rgb(${rv},${rv},${rv})`; rCtx.fillRect(x, 0, 1, size);
    }
  }
  for (let i = 0; i < 600; i++) {
    const x = Math.floor(pseudoRand(i * 3.9) * size);
    if (x % slatWidth < 4) continue;
    const y = Math.floor(pseudoRand(i * 7.1) * size);
    cCtx.fillStyle = "rgba(42,27,16,0.22)";
    cCtx.fillRect(x, y, 1, 30 + Math.floor(pseudoRand(i * 2.7) * 90));
  }
  return finalizePack(key, cC, bC, rC, 2.5, 1);
}

export function getWovenRugTextures(): PbrPack | null {
  const key = "woven-rug-v1";
  const cached = pbrCache.get(key);
  if (cached) return cached;
  if (typeof document === "undefined") return null;

  const size = 256;
  const cC = document.createElement("canvas");
  const bC = document.createElement("canvas");
  const rC = document.createElement("canvas");
  cC.width = bC.width = rC.width = size;
  cC.height = bC.height = rC.height = size;
  const cCtx = cC.getContext("2d")!;
  const bCtx = bC.getContext("2d")!;
  const rCtx = rC.getContext("2d")!;

  rCtx.fillStyle = "#ebebeb";
  rCtx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y += 2) {
    for (let x = 0; x < size; x += 2) {
      const weave = ((x / 2 + y / 2) % 2 === 0 ? 1 : -1) * 14;
      const speck = (pseudoRand(x * 13.7 + y * 5.3) - 0.5) * 18;
      const r = Math.max(130, Math.min(225, Math.round(190 + weave + speck)));
      const g = Math.max(120, Math.min(215, Math.round(178 + weave + speck)));
      const b = Math.max(104, Math.min(198, Math.round(160 + weave + speck)));
      cCtx.fillStyle = `rgb(${r},${g},${b})`; cCtx.fillRect(x, y, 2, 2);
      const bv = Math.max(40, Math.min(220, Math.round(128 + weave * 3 + speck)));
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`; bCtx.fillRect(x, y, 2, 2);
    }
  }
  return finalizePack(key, cC, bC, rC, 8, 8);
}

export function getLimePlasterTextures(): PbrPack | null {
  const key = "lime-plaster-v1";
  const cached = pbrCache.get(key);
  if (cached) return cached;
  if (typeof document === "undefined") return null;

  const size = 512;
  const cC = document.createElement("canvas");
  const bC = document.createElement("canvas");
  const rC = document.createElement("canvas");
  cC.width = bC.width = rC.width = size;
  cC.height = bC.height = rC.height = size;
  const cCtx = cC.getContext("2d")!;
  const bCtx = bC.getContext("2d")!;
  const rCtx = rC.getContext("2d")!;

  cCtx.fillStyle = "#c8c0b4";
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = "#d4d4d4";
  rCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 180; i++) {
    const x = pseudoRand(i * 4.3) * size;
    const y = pseudoRand(i * 9.7) * size;
    const rx = 40 + pseudoRand(i * 2.1) * 110;
    const ry = 18 + pseudoRand(i * 6.9) * 45;
    const shade = 180 + Math.floor(pseudoRand(i * 11.4) * 34);
    cCtx.fillStyle = `rgba(${shade}, ${shade - 8}, ${shade - 18}, 0.14)`;
    cCtx.beginPath(); cCtx.ellipse(x, y, rx, ry, pseudoRand(i) * Math.PI, 0, Math.PI * 2); cCtx.fill();
    const bs = 100 + Math.floor(pseudoRand(i * 8.8) * 60);
    bCtx.fillStyle = `rgba(${bs},${bs},${bs},0.16)`;
    bCtx.beginPath(); bCtx.ellipse(x, y, rx, ry, pseudoRand(i) * Math.PI, 0, Math.PI * 2); bCtx.fill();
  }
  return finalizePack(key, cC, bC, rC, 4, 2);
}
