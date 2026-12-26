export type PerformanceTier = "high" | "medium" | "low";

export interface PerformanceProfile {
  tier: PerformanceTier;
  isMobile: boolean;
  reducedMotion: boolean;
  webglSupported: boolean;
  dpr: [number, number];
  particleCount: number;
  columnCount: number;
  enableShadows: boolean;
  shadowMapSize: number;
  envResolution: number;
  antialias: boolean;
  fovBase: number;
}

export function detectWebGLSupport(): boolean {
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

export function getPerformanceProfile(): PerformanceProfile {
  if (typeof window === "undefined") {
    return {
      tier: "high",
      isMobile: false,
      reducedMotion: false,
      webglSupported: true,
      dpr: [1, 2],
      particleCount: 900,
      columnCount: 16,
      enableShadows: true,
      shadowMapSize: 1024,
      envResolution: 256,
      antialias: true,
      fovBase: 44,
    };
  }

  const webglSupported = detectWebGLSupport();
  const isMobile = window.innerWidth < 768;
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  const cores = navigator.hardwareConcurrency || 4;
  const memory = (navigator as unknown as { deviceMemory?: number }).deviceMemory ?? 8;

  let tier: PerformanceTier = "high";
  if (isMobile || cores <= 4 || memory <= 4) {
    tier = "medium";
  }
  if (!webglSupported || (isMobile && memory <= 2)) {
    tier = "low";
  }

  if (tier === "low") {
    return {
      tier,
      isMobile,
      reducedMotion,
      webglSupported,
      dpr: [1, 1],
      particleCount: 220,
      columnCount: 8,
      enableShadows: false,
      shadowMapSize: 256,
      envResolution: 128,
      antialias: false,
      fovBase: 50,
    };
  }

  if (tier === "medium") {
    return {
      tier,
      isMobile,
      reducedMotion,
      webglSupported,
      dpr: [1, 1.4],
      particleCount: 480,
      columnCount: 12,
      enableShadows: false,
      shadowMapSize: 512,
      envResolution: 128,
      antialias: true,
      fovBase: isMobile ? 52 : 46,
    };
  }

  return {
    tier,
    isMobile,
    reducedMotion,
    webglSupported,
    dpr: [1, 2],
    particleCount: 950,
    columnCount: 16,
    enableShadows: true,
    shadowMapSize: 1024,
    envResolution: 256,
    antialias: true,
    fovBase: 44,
  };
}
