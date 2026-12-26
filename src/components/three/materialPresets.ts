import * as THREE from "three";
import type { MaterialParams } from "@/types/database";

export interface ResolvedFinish {
  key: string;
  label: string;
  color: string;
  roughness: number;
  metalness: number;
  clearcoat: number;
  clearcoatRoughness: number;
  sheen: number;
  sheenColor: string;
  bumpScale: number;
  textureType: "wool" | "chrome" | "knit" | "ripstop";
}

export const FINISH_PRESETS: Record<string, ResolvedFinish> = {
  "obsidian-wool": {
    key: "obsidian-wool",
    label: "Obsidian Wool",
    color: "#171b22",
    roughness: 0.84,
    metalness: 0.08,
    clearcoat: 0.04,
    clearcoatRoughness: 0.7,
    sheen: 0.65,
    sheenColor: "#465066",
    bumpScale: 0.018,
    textureType: "wool",
  },
  "liquid-chrome": {
    key: "liquid-chrome",
    label: "Liquid Chrome",
    color: "#a8b2be",
    roughness: 0.14,
    metalness: 0.94,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    sheen: 0.15,
    sheenColor: "#dce6f2",
    bumpScale: 0.008,
    textureType: "chrome",
  },
  "slate-navy": {
    key: "slate-navy",
    label: "Midnight Navy",
    color: "#162840",
    roughness: 0.8,
    metalness: 0.1,
    clearcoat: 0.08,
    clearcoatRoughness: 0.6,
    sheen: 0.7,
    sheenColor: "#3c5f8c",
    bumpScale: 0.016,
    textureType: "wool",
  },
  "crimson-oxide": {
    key: "crimson-oxide",
    label: "Coral Oxide",
    color: "#b44736",
    roughness: 0.34,
    metalness: 0.45,
    clearcoat: 0.7,
    clearcoatRoughness: 0.2,
    sheen: 0.4,
    sheenColor: "#e67c6c",
    bumpScale: 0.012,
    textureType: "ripstop",
  },
  "void-slate": {
    key: "void-slate",
    label: "Void Charcoal",
    color: "#22252b",
    roughness: 0.95,
    metalness: 0.02,
    clearcoat: 0,
    clearcoatRoughness: 1,
    sheen: 0.42,
    sheenColor: "#505662",
    bumpScale: 0.032,
    textureType: "knit",
  },
  "warm-bone": {
    key: "warm-bone",
    label: "Warm Bone",
    color: "#d4ccc0",
    roughness: 0.92,
    metalness: 0,
    clearcoat: 0,
    clearcoatRoughness: 1,
    sheen: 0.38,
    sheenColor: "#f7f3ed",
    bumpScale: 0.028,
    textureType: "knit",
  },
  "cotton-fleece": {
    key: "cotton-fleece",
    label: "Washed Charcoal Fleece",
    color: "#2b2c30",
    roughness: 0.96,
    metalness: 0.0,
    clearcoat: 0.0,
    clearcoatRoughness: 1.0,
    sheen: 0.48,
    sheenColor: "#63666f",
    bumpScale: 0.024,
    textureType: "wool",
  },
  "heavy-twill": {
    key: "heavy-twill",
    label: "Washed Black Twill",
    color: "#1b1c1f",
    roughness: 0.88,
    metalness: 0.02,
    clearcoat: 0.0,
    clearcoatRoughness: 1.0,
    sheen: 0.32,
    sheenColor: "#484a52",
    bumpScale: 0.02,
    textureType: "ripstop",
  },
  "crisp-poplin": {
    key: "crisp-poplin",
    label: "Bone Cotton Poplin",
    color: "#dcd6cb",
    roughness: 0.78,
    metalness: 0.0,
    clearcoat: 0.0,
    clearcoatRoughness: 1.0,
    sheen: 0.25,
    sheenColor: "#f5f1ea",
    bumpScale: 0.014,
    textureType: "wool",
  },
  "olive-earth": {
    key: "olive-earth",
    label: "Stone Olive",
    color: "#4d5243",
    roughness: 0.9,
    metalness: 0.02,
    clearcoat: 0.0,
    clearcoatRoughness: 1.0,
    sheen: 0.35,
    sheenColor: "#787e6c",
    bumpScale: 0.02,
    textureType: "wool",
  },
  "oxblood-burgundy": {
    key: "oxblood-burgundy",
    label: "Oxblood Burgundy",
    color: "#52141c",
    roughness: 0.94,
    metalness: 0.0,
    clearcoat: 0.0,
    clearcoatRoughness: 1.0,
    sheen: 0.52,
    sheenColor: "#8f323d",
    bumpScale: 0.022,
    textureType: "wool",
  },
  "compression-black": {
    key: "compression-black",
    label: "Compression Black",
    color: "#17191d",
    roughness: 0.42,
    metalness: 0.14,
    clearcoat: 0.18,
    clearcoatRoughness: 0.45,
    sheen: 0.45,
    sheenColor: "#464d59",
    bumpScale: 0.008,
    textureType: "ripstop",
  },
  "navy-jersey": {
    key: "navy-jersey",
    label: "Deep Navy Cotton",
    color: "#182332",
    roughness: 0.9,
    metalness: 0.0,
    clearcoat: 0.0,
    clearcoatRoughness: 1.0,
    sheen: 0.35,
    sheenColor: "#3c506b",
    bumpScale: 0.015,
    textureType: "wool",
  },
  "khaki-olive": {
    key: "khaki-olive",
    label: "Khaki Olive Twill",
    color: "#7c6d48",
    roughness: 0.88,
    metalness: 0.0,
    clearcoat: 0.0,
    clearcoatRoughness: 1.0,
    sheen: 0.32,
    sheenColor: "#a69771",
    bumpScale: 0.02,
    textureType: "ripstop",
  },
  "utility-black": {
    key: "utility-black",
    label: "Utility Black Twill",
    color: "#191a1e",
    roughness: 0.82,
    metalness: 0.04,
    clearcoat: 0.04,
    clearcoatRoughness: 0.7,
    sheen: 0.3,
    sheenColor: "#444750",
    bumpScale: 0.018,
    textureType: "ripstop",
  },
};

export function resolveFinish(
  finishKey?: string | null,
  colorHex?: string | null,
  params?: MaterialParams | null
): ResolvedFinish {
  const base =
    (finishKey && FINISH_PRESETS[finishKey]) || FINISH_PRESETS["obsidian-wool"];
  return {
    ...base,
    color: colorHex || base.color,
    roughness: params?.roughness ?? base.roughness,
    metalness: params?.metalness ?? base.metalness,
    clearcoat: params?.clearcoat ?? base.clearcoat,
    clearcoatRoughness: params?.clearcoatRoughness ?? base.clearcoatRoughness,
    sheen: params?.sheen ?? base.sheen,
    sheenColor: params?.sheenColor ?? base.sheenColor,
    bumpScale: params?.bumpScale ?? base.bumpScale,
  };
}

const textureCache = new Map<string, THREE.CanvasTexture>();

export function getFabricBumpTexture(
  type: ResolvedFinish["textureType"]
): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const cached = textureCache.get(type);
  if (cached) return cached;

  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, size, size);

  if (type === "wool") {
    // Diagonal bonded twill weave
    for (let y = 0; y < size; y += 2) {
      for (let x = 0; x < size; x += 2) {
        const wave = ((x + y) % 8 < 4 ? 1 : -1) * 18;
        const grain = (Math.sin(x * 1.7 + y * 0.9) * 12) | 0;
        const v = Math.max(0, Math.min(255, 128 + wave + grain));
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(x, y, 2, 2);
      }
    }
  } else if (type === "knit") {
    // Deep vertical architectural rib channels
    for (let x = 0; x < size; x++) {
      const rib = Math.sin((x / size) * Math.PI * 32) * 0.5 + 0.5;
      for (let y = 0; y < size; y += 2) {
        const stitch = Math.sin((y / size) * Math.PI * 64 + (x % 8)) * 0.15;
        const v = Math.max(0, Math.min(255, Math.round((rib * 0.8 + stitch) * 235)));
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(x, y, 1, 2);
      }
    }
  } else if (type === "ripstop") {
    // Micro-grid technical ripstop
    ctx.fillStyle = "#7a7a7a";
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = "#b8b8b8";
    ctx.lineWidth = 2;
    for (let i = 0; i < size; i += 16) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(size, i);
      ctx.stroke();
    }
  } else {
    // Liquid chrome micro-brushed sheen ripple
    for (let y = 0; y < size; y++) {
      const ripple = Math.sin((y / size) * Math.PI * 10) * 16;
      const v = Math.max(0, Math.min(255, Math.round(128 + ripple)));
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(0, y, size, 1);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(type === "knit" ? 3 : 5, type === "knit" ? 2 : 5);
  texture.needsUpdate = true;

  textureCache.set(type, texture);
  return texture;
}

export type EnvironmentMode = "obsidian" | "chrome" | "atelier";

export interface EnvironmentLightingConfig {
  bg: string;
  fog: string;
  ambient: number;
  keyColor: string;
  keyIntensity: number;
  rimColor: string;
  rimIntensity: number;
  plinthColor: string;
  accentRing: string;
}

export const ENVIRONMENT_CONFIGS: Record<EnvironmentMode, EnvironmentLightingConfig> = {
  obsidian: {
    bg: "#090d14",
    fog: "#090d14",
    ambient: 0.42,
    keyColor: "#f7f3eb",
    keyIntensity: 2.8,
    rimColor: "#89a8d4",
    rimIntensity: 2.2,
    plinthColor: "#141820",
    accentRing: "#d95543",
  },
  chrome: {
    bg: "#0e131b",
    fog: "#0e131b",
    ambient: 0.52,
    keyColor: "#e6eef8",
    keyIntensity: 3.4,
    rimColor: "#c5d8ee",
    rimIntensity: 2.8,
    plinthColor: "#1c222c",
    accentRing: "#a8b6c7",
  },
  atelier: {
    bg: "#161412",
    fog: "#161412",
    ambient: 0.48,
    keyColor: "#ffe9cc",
    keyIntensity: 3.0,
    rimColor: "#d95543",
    rimIntensity: 1.5,
    plinthColor: "#24201c",
    accentRing: "#c9976c",
  },
};
